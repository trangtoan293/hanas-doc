---
title: Nạp dữ liệu vào lakehouse (Ingestion)
sidebar_label: Ingestion
sidebar_position: 3
description: Tạo luồng nạp vào bảng Iceberg, chọn engine, kiểm tra nguồn và đích, rồi cấu hình quyền chia sẻ.
---

Ingestion của **Hanas Data Platform** đọc dữ liệu từ hệ thống nguồn và ghi vào bảng Apache Iceberg. Trang này hướng dẫn data engineer tạo luồng nạp trong **Hanas Console** và chọn cách đọc, cách ghi cho từng bảng.

## Khái niệm

| Khái niệm | Ý nghĩa |
|---|---|
| Luồng nạp | Cấu hình gồm kết nối nguồn, Iceberg catalog đích, namespace, engine và danh sách bảng. |
| Stream | Một đơn vị nạp có cấu hình riêng, chẳng hạn bảng database, collection, topic Kafka hoặc endpoint REST. |
| Run | Một lần thực thi luồng. Xem [Lịch chạy, checkpoint và chạy lại](./ingestion-schedules.md). |

## Engine và chế độ nạp

| Nguồn | Engine | Chế độ |
|---|---|---|
| PostgreSQL, MySQL, SQL Server, MongoDB | OLake | Full refresh, incremental, CDC hoặc CDC only, tuỳ bảng và cấu hình nguồn. |
| Oracle, S3 | OLake | Full refresh hoặc incremental. Với S3, incremental dựa trên thời điểm sửa tệp. Tệp ghi lại có thể được nạp toàn bộ lần nữa. |
| Kafka | OLake | Đọc bản tin qua các run. Có thể ghi nối tiếp hoặc merge theo khoá. |
| PostgreSQL, MySQL, SQL Server, Oracle | Debezium | CDC qua Kafka Connect. Áp dụng cả thao tác xoá vào bảng đích. |
| REST API | dlt | Full refresh hoặc incremental. Incremental dùng upsert nếu có khoá và append nếu thiếu khoá. |
| Kafka T24 | T24 | Đọc thay đổi từ topic theo tệp mapping của từng stream. |

**Full refresh** đọc lại toàn bảng. **Incremental** dùng cursor để đọc dữ liệu mới hoặc đã cập nhật. Cursor cần thay đổi khi dòng được cập nhật. Incremental dựa trên cursor không phát hiện thao tác xoá ở nguồn.

**CDC** đọc nhật ký thay đổi, gồm thao tác xoá. Với OLake trên database, **CDC only** bắt đầu từ cuối nhật ký tại lần đầu và bỏ qua dữ liệu đã có. Chọn chế độ này trong cấu hình từng bảng nếu bảng hỗ trợ.

:::note Điều kiện

- Bản triển khai phải bật mô-đun Ingestion. Dịch vụ cần truy cập được nguồn, catalog đích và vùng lưu trữ.
- Với OLake, PostgreSQL CDC cần logical WAL, publication và replication slot. SQL Server cần bật CDC trên database và bảng, có capture job và chạy SQL Server Agent.
- Debezium cần cấu hình Kafka và Kafka Connect. Wizard chỉ đưa ra lựa chọn này khi engine khả dụng.

:::

dlt chỉ hỗ trợ REST API. Nếu luồng cũ dùng dlt để đọc database, hãy tạo lại bằng OLake hoặc bằng Debezium khi nguồn đáp ứng điều kiện CDC.

### Kiểu số

OLake v1.2.2 giữ chính xác các kiểu decimal được hỗ trợ trong giới hạn 38 chữ số. Riêng Oracle, `NUMBER` không khai báo precision có thể thành `DOUBLE`. Kiểm tra cảnh báo về kiểu số trước khi nạp.

Với Debezium, PostgreSQL `numeric` không khai báo precision được ánh xạ thành `DECIMAL(38,9)`. Kiểu `numeric` khai báo precision lớn hơn 38 được giữ dưới dạng chuỗi. Giá trị vượt precision hoặc scale của kiểu decimal đích làm run thất bại.

Luồng OLake còn checkpoint cũ có thể tiếp tục ghi decimal dưới dạng `DOUBLE`. Đọc kết quả kiểm tra và xác nhận kiểu ở bảng đích trước khi dùng dữ liệu cần độ chính xác. Xem tác động của **Reload all** tại [Lịch chạy, checkpoint và chạy lại](./ingestion-schedules.md).

:::note Điều kiện

Theo cấu hình Helm hiện tại, OLake chạy trong pod của worker. Để chạy bước đồng bộ OLake bằng Kubernetes Job riêng, cần bật `KUBERNETES_JOBS`, cấp quyền cho worker quản lý Job và đọc pod, log, đồng thời cấp vùng làm việc dùng chung `ReadWriteMany`. Chart Helm hiện tại chưa đóng gói chế độ này.

:::

## Tạo luồng nạp

1. Mở **Ingestion Flows** và chọn **New ingestion**.
2. Trong **Source**, chọn source tương thích mà tài khoản của bạn thấy trong **Connections**. Với Kafka, REST API hoặc T24, chọn **Kafka / REST API / T24** để tạo kết nối trong wizard.
3. Trong **Destination**, chọn Iceberg REST Catalog hoặc catalog Iceberg qua Hive Metastore từ **Connections**.
4. Nhập **Namespace**, chẳng hạn `bronze_payments`. Namespace và tên bảng đích dùng chữ thường, chữ số và dấu gạch dưới. Mỗi tên bắt đầu bằng chữ cái và dài tối đa 63 ký tự.
5. Trong **Tables and load method**, chọn mục tiêu nạp chung rồi đánh dấu bảng cần nạp. Nếu vào từ **Load into Lakehouse**, kiểm tra bảng đã chọn.
6. Mở **Customize** để chỉnh chế độ nạp, tên bảng đích, cursor hoặc tuỳ chọn bảng mà engine cung cấp.
7. Trong **Settings and checks**, nhập **Name** và xem kết quả kiểm tra tự động. Xử lý mục chặn rồi chạy lại **Run checks**.
8. Kiểm tra **Run schedule** và **Start the first run now**. Luồng mới mặc định **Manual only**; chọn **Start the first run now** nếu muốn nạp ngay sau khi tạo.
9. Chọn **Create ingestion** để lưu luồng.

Khi duyệt, wizard đọc cấu hình qua phiên Federated Query của bạn. Nếu thiếu thông tin bị che, bổ sung và lưu trong hộp thoại kết nối. Run dùng bản sao đã lưu. Sau khi đổi source trong **Connections**, chủ kết nối có thể mở kết nối từ **Configuration**, kiểm tra các trường và lưu lại.

Kiểm tra đích xác minh catalog phản hồi và thử đọc namespace. Với Hive Metastore, warehouse phải dùng `s3a://`. Nếu namespace chưa tồn tại, lần chạy đầu mới thử tạo namespace và xác nhận quyền ghi trên thực tế.

## Cấu hình bảng OLake

| Tuỳ chọn | Tác dụng |
|---|---|
| **Current state (merge)** | Giữ phiên bản mới nhất theo khoá. Với CDC từ database, dòng xoá có dấu `_op_type = 'd'`. |
| **Change history (append)** | Ghi từng thay đổi thành một dòng. Một khoá có thể có nhiều dòng, gồm sự kiện xoá. |
| **Iceberg partitioning** | Chọn cột và phép biến đổi cho từng cấp. Trình chọn hỗ trợ `identity`, `year`, `month`, `day`, `hour`. Cấu hình có `bucket[N]` hoặc `truncate[N]` được hiển thị dưới dạng văn bản. |
| **Data filter** | Tối đa hai điều kiện nối bằng AND hoặc OR. Cần bật **Split into columns**. |
| Chọn cột | Giữ các cột khoá và cursor cần thiết. Có thể cấu hình việc nạp cột mới từ nguồn. |

Tuỳ chọn merge và append xuất hiện ngoài chế độ full refresh. Dùng **Bulk configure** trong **Tables** để sửa nhiều bảng OLake cùng lúc. Kiểm tra danh sách bảng được đánh dấu nạp lại trước khi lưu.

## Chia sẻ và quản lý luồng

Chủ luồng và người có role `ingest-admin` có **Manage**. Để cấp quyền theo luồng, mở **Share**, thêm người dùng theo email hoặc nhóm Keycloak, chọn mức quyền và lưu.

| Quyền | Thao tác bổ sung |
|---|---|
| **Can view** | Xem luồng, run, log, watermark và **Activity**. |
| **Can run** | Chạy ngay, huỷ run, tạm dừng hoặc bật lại lịch. |
| **Can edit** | Sửa cấu hình luồng và bảng, xoá dữ liệu đích hoặc nạp lại nếu engine hỗ trợ. |
| **Can manage** | Thay đổi quyền chia sẻ và xoá luồng. |

:::note Điều kiện

Người nhận cần mở Ingestion ít nhất một lần để dịch vụ biết email của họ. Chia sẻ nhóm cần claim `groups` của Keycloak. Kết nối vẫn thuộc chủ kết nối và quản trị viên Ingestion. Quyền luồng cũng độc lập với [quyền truy vấn bảng](../govern/access-control.md).

:::

Trong **Configuration**, đặt **Failure webhook (optional)** để nhận JSON khi run lỗi dứt điểm hoặc khi run chờ quá 5 phút vì thiếu worker phục vụ lane. Dùng URL HTTP(S) mà dịch vụ truy cập được. Xoá giá trị và lưu để tắt webhook riêng.

Dùng **Clone ingestion** để thay nguồn, đích, engine hoặc namespace. Kiểm tra bảng đích và lịch được điền sẵn trước khi tạo. Khi xoá, tuỳ chọn **Also permanently delete the Iceberg tables and their data** mặc định tắt và giữ lại bảng cùng dữ liệu. Nếu bật, dịch vụ xoá luồng trước, sau đó purge bảng đích và xoá namespace nếu nó trống. Console báo kết quả khi có mục bị giữ lại hoặc xoá lỗi.

## Lineage trong Hanas Catalog

:::note Điều kiện

Cần triển khai Hanas Catalog và cấp client role `ingest-changes-reader` cho tài khoản dịch vụ của runner thu thập metadata. Với Helm hiện tại, cần bổ sung biến `INGESTION_SERVICE_URL` trỏ tới dịch vụ Ingestion cho runner của catalog.

:::

Sau run thành công, Ingestion ghi yêu cầu làm mới metadata và lineage cho đích liên kết với **Connections**. Hanas Catalog đọc yêu cầu theo kỳ và xử lý các bảng thuộc phạm vi thu thập. Xem [Lineage](../govern/lineage.md) và [Thu thập metadata](../govern/metadata-ingestion.md).

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Thiếu source hoặc catalog trong wizard | Kiểm tra source có hiện trong **Connections** của bạn và có thuộc loại tương thích. |
| Kiểm tra đích không đạt | Kiểm tra URL, warehouse, secret và mạng từ Ingestion. Với Hive Metastore, dùng một URI Thrift không kèm SASL hoặc Kerberos. |
| Kiểm tra decimal chặn tạo luồng | Kiểm tra precision và scale ở nguồn. Nếu wizard đề xuất Debezium, kiểm tra điều kiện CDC trước khi đổi engine. |
| Không có nút sửa bảng | Sửa cấu hình bảng trong Console chỉ áp dụng cho OLake. Debezium còn cố định danh sách bảng sau khi tạo. |

## Tiếp theo

- [Lịch chạy, checkpoint và chạy lại](./ingestion-schedules.md)
- [Bảng Iceberg](../query/iceberg-tables.md)
- [dbt Studio](../transform/dbt-studio.md)
- [Lineage](../govern/lineage.md)
