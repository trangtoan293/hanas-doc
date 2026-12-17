---
title: Nạp dữ liệu vào lakehouse (Ingestion)
sidebar_label: Ingestion
sidebar_position: 3
description: Tạo luồng nạp vào bảng Iceberg, chọn mục tiêu nạp, kiểm tra nguồn và đích, rồi cấu hình quyền chia sẻ.
---

Ingestion của **Hanas Data Platform** đọc dữ liệu từ hệ thống nguồn và ghi vào bảng Apache Iceberg. Trang này hướng dẫn data engineer tạo luồng nạp trong **Hanas Console** và chọn cách đọc, cách ghi cho từng bảng.

## Khái niệm

| Khái niệm | Ý nghĩa |
|---|---|
| Luồng nạp | Cấu hình gồm kết nối nguồn, Iceberg catalog đích, namespace, engine và danh sách bảng. |
| Stream | Một đơn vị nạp có cấu hình riêng, chẳng hạn bảng database, collection, topic Kafka hoặc endpoint REST. |
| Run | Một lần thực thi luồng. Xem [Lịch chạy, checkpoint và chạy lại](./ingestion-schedules.md). |

## Chọn mục tiêu nạp

Wizard đề xuất engine theo nguồn và mục tiêu bạn chọn. Kiểm tra chế độ thực tế của từng bảng, nhất là những bảng có nhãn **Differs from default**. Nếu bảng thiếu khóa hoặc không hỗ trợ mục tiêu chung, wizard có thể đề xuất chế độ khác.

| Nguồn | Engine | Chế độ |
|---|---|---|
| PostgreSQL, MySQL, SQL Server, MongoDB | OLake | Full refresh, incremental, CDC hoặc CDC only, tuỳ bảng và cấu hình nguồn. |
| Oracle, S3 | OLake | Full refresh hoặc incremental. Với S3, incremental dựa trên thời điểm sửa tệp. Tệp ghi lại có thể được nạp toàn bộ lần nữa. |
| Kafka | OLake | Đọc bản tin qua các run. Có thể ghi nối tiếp hoặc merge theo khoá. |
| PostgreSQL, MySQL, SQL Server, Oracle | Debezium | CDC qua Kafka Connect. Áp dụng cả thao tác xoá vào bảng đích. |
| REST API | dlt | Full refresh hoặc incremental. Incremental dùng upsert nếu có khoá và append nếu thiếu khoá. |
| Kafka T24 | T24 | Đọc thay đổi từ topic theo tệp mapping của từng stream. |

**Copy everything each run** đọc lại toàn bảng. **New and changed rows** dùng cursor để đọc dữ liệu mới hoặc đã cập nhật. Cursor cần thay đổi khi dòng được cập nhật. Incremental dựa trên cursor không phát hiện thao tác xoá ở nguồn.

**Follow the change log (CDC)** đọc nhật ký thay đổi, gồm thao tác xoá. Với OLake trên database, **New changes only (CDC only)** bắt đầu từ cuối nhật ký tại lần đầu và bỏ qua dữ liệu đã có. Chọn chế độ này trong cấu hình từng bảng nếu bảng hỗ trợ.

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

Mặc định, worker chạy OLake trong tiến trình con. Để chạy đồng bộ bằng Kubernetes Job riêng, bật `KUBERNETES_JOBS`, cấp vùng làm việc chung `ReadWriteMany` và quyền quản lý Job, đọc pod và log cho worker. Chart Helm chưa đóng gói chế độ này.

:::

## Tạo luồng nạp

Dùng nút **?** trên trang danh sách luồng để mở hướng dẫn từng bước của màn hình này.

1. Mở **Ingestion Flows** và chọn **New ingestion**.
2. Trong **Read from**, chọn source tương thích mà tài khoản của bạn thấy trong **Connections**. Với Kafka, REST API hoặc T24, chọn **Kafka / REST API / T24** để tạo kết nối trong wizard.
3. Trong **Write to the lakehouse**, chọn Iceberg REST Catalog hoặc catalog Iceberg qua Hive Metastore từ **Connections**.
4. Nhập **Namespace**, chẳng hạn `bronze_payments`. Namespace và tên bảng đích dùng chữ thường, chữ số và dấu gạch dưới. Mỗi tên bắt đầu bằng chữ cái và dài tối đa 63 ký tự.
5. Chọn mục tiêu nạp và các bảng. Nếu đến từ **Load into Lakehouse**, kiểm tra bảng được chọn sẵn.
6. Chọn **Customize** để kiểm tra **Load method** và tên **Iceberg table**. Với incremental, chọn **Tracking column** thay đổi mỗi khi cập nhật dòng. Với OLake, chọn thêm cột dự phòng cho dòng thiếu cursor nếu cần.
7. Nhập **Name** và xem **Preflight**. Đọc **How to fix** ở mục **Blocking**, sửa cấu hình rồi chọn **Run checks**. Xem riêng các mục **Warning** và **Not checked** trước khi tiếp tục.
8. Kiểm tra **Run schedule**. Luồng mới dùng **Manual only** và chọn sẵn **Start the first run now**. Bỏ chọn nếu muốn lưu mà chưa nạp.
9. Chọn **Create ingestion** để lưu luồng.

Wizard dùng phiên Federated Query của bạn để đọc danh sách bảng và kiểm tra đích từ bản nháp chưa lưu. Nếu thiếu trường bị che, bổ sung và lưu trong hộp thoại kết nối. Khi tạo luồng, Ingestion lưu hoặc cập nhật bản sao dùng cho các lần chạy. Sau khi thay đổi source, chủ kết nối cần rà soát bản sao trong **Configuration**. Nếu nhiều luồng dùng chung kết nối, kiểm tra danh sách bị ảnh hưởng trước khi lưu.

Kiểm tra đích xác minh catalog phản hồi và thử đọc namespace. Với Hive Metastore, warehouse phải dùng `s3a://`. Nếu namespace chưa tồn tại, lần chạy đầu mới thử tạo namespace và xác nhận quyền ghi trên thực tế.

## Đọc phản hồi REST API

Ví dụ, khai báo endpoint `accounts:/accounts` và chọn **Authentication**. Trong **Advanced settings**, đặt **Records path (JSONPath)** là `data.items` nếu phản hồi chứa danh sách tại đó. Nếu `items` là object có khóa là mã tài khoản, dùng `data.items.*`.

Nếu API nhận tham số `page` từ 1 và trả tổng số trang ở `paging.total_page`, nhập cấu hình sau vào **Pagination (dlt paginator, JSON)**.

```json
{
   "type": "page_number",
   "base_page": 1,
   "page_param": "page",
   "total_path": "paging.total_page"
}
```

Các quy tắc áp dụng cho mọi endpoint của kết nối khi dò schema và nạp dữ liệu. Với cursor số nguyên như epoch, nhập số ở **First cursor value**, chẳng hạn `0`.

:::caution Giới hạn hiện tại

Nếu bỏ trống quy tắc, dlt tự nhận diện phản hồi và có thể chỉ đọc trang đầu khi không nhận ra kiểu phân trang. Đối chiếu số dòng sau lần nạp đầu. **Extra headers** lưu từng dòng `Name: value` không mã hóa và từ chối tên header có dấu hiệu chứa thông tin xác thực. Đặt token trong **Authentication**.

:::

## Cấu hình bảng OLake

| Tuỳ chọn | Tác dụng |
|---|---|
| **Current state (merge)** | Giữ phiên bản mới nhất theo khoá. Với CDC từ database, dòng xoá có dấu `_op_type = 'd'`. |
| **Change history (append)** | Ghi từng thay đổi thành một dòng. Một khoá có thể có nhiều dòng, gồm sự kiện xoá. |
| **Iceberg partitioning** | Dùng **Add a partition level** rồi chọn **Partition column** và **Split by**. Trình chọn hỗ trợ `identity`, `year`, `month`, `day`, `hour`. Cấu hình có `bucket[N]` hoặc `truncate[N]` được hiển thị dưới dạng văn bản. |
| **Data filter** | Tối đa hai điều kiện nối bằng AND hoặc OR. Cần bật **Split into columns**. |
| Chọn cột | Giữ các cột khoá và cursor cần thiết. Có thể cấu hình việc nạp cột mới từ nguồn. |

Kiểm tra cách ghi cho từng bảng theo tên đích. Ngoài full refresh, OLake mặc định dùng merge cho bảng database và append cho Kafka. Khi chọn merge cho Kafka, kiểm tra **Dedup keys**. Dùng **Bulk configure** trong **Tables** để sửa nhiều bảng OLake cùng lúc. Kiểm tra danh sách bảng được đánh dấu nạp lại trước khi lưu.

## Chia sẻ và quản lý luồng

Chủ luồng và người có role `ingest-admin` có **Can manage**. Để cấp quyền theo luồng, mở **Share**, thêm người dùng theo tên đăng nhập, email hoặc nhóm Keycloak, chọn mức quyền và lưu.

| Quyền | Thao tác bổ sung |
|---|---|
| **Can view** | Xem luồng, run, log, watermark và **Activity**. |
| **Can run** | Chạy ngay, huỷ run, tạm dừng hoặc bật lại lịch. |
| **Can edit** | Sửa cấu hình luồng và bảng, xoá dữ liệu đích hoặc nạp lại nếu engine hỗ trợ. |
| **Can manage** | Thay đổi quyền chia sẻ và xoá luồng. |

:::note Điều kiện

Người nhận cần mở Ingestion ít nhất một lần để xuất hiện trong gợi ý. Chia sẻ nhóm cần claim `groups` của Keycloak. Kết nối vẫn thuộc chủ kết nối và quản trị viên Ingestion. Quyền luồng cũng độc lập với [quyền truy vấn bảng](../govern/access-control.md).

:::

Trong **Configuration**, đặt **Failure webhook (optional)** để [nhận thông báo lỗi](./ingestion-schedules.md). Chủ luồng dùng **Clone ingestion** để đổi nguồn, đích hoặc namespace trên bản sao.

### Xóa luồng và bảng Iceberg

1. Kiểm tra Pipeline liên quan và hủy lần chạy đang thực thi. Mở **More actions** → **Delete**.
2. Kiểm tra danh sách bảng. Mặc định, xóa luồng vẫn giữ dữ liệu. Chỉ chọn **Also permanently delete the Iceberg tables and their data (and the namespace if empty)** nếu muốn xóa vĩnh viễn cả bảng và dữ liệu.
3. Xác nhận và đọc báo cáo từng bảng. Dịch vụ giữ bảng nếu phát hiện luồng khác cùng ghi và chỉ xóa namespace trống khi catalog hỗ trợ.

:::caution Giới hạn hiện tại

Dịch vụ xóa luồng trước khi xóa bảng. Lỗi ở catalog có thể để lại một số bảng sau khi luồng đã bị xóa. Kiểm tra các tác vụ đọc bảng trước khi quyết định xóa dữ liệu.

:::

## Lineage trong Hanas Catalog

:::note Điều kiện

Runner thu thập metadata của Hanas Catalog cần kết nối đến Ingestion và client role `ingest-changes-reader`.

:::

Sau lần chạy thành công, Ingestion ghi danh sách bảng đã ghi ở đích liên kết với **Connections** và thông tin nguồn. Hanas Catalog định kỳ đọc thay đổi để cập nhật [lineage](../govern/lineage.md). Khi xác định được tên đăng nhập, chủ luồng là chủ các bảng mới trong catalog.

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
