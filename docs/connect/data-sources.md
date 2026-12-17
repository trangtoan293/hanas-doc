---
title: Nguồn dữ liệu truy vấn trực tiếp
sidebar_label: Nguồn dữ liệu
sidebar_position: 1
description: Thêm source trong Connections, cấu hình làm mới metadata và xem trước dữ liệu trước khi truy vấn bằng SQL.
---

Trang này hướng dẫn bạn kết nối nguồn dữ liệu với **Hanas Data Platform** để Federated Query truy vấn tại chỗ. Bạn có thể duyệt bảng, xem trước dữ liệu và mở bảng trong **SQL Studio** từ **Hanas Console**.

## Khái niệm

| Khái niệm | Ý nghĩa |
|---|---|
| Source | Kết nối tới một hệ thống bên ngoài. Cây dữ liệu phản ánh cấu trúc mà connector công bố. |
| Physical dataset | Bảng hoặc dữ liệu dạng tệp đã có định dạng để Federated Query đọc bằng SQL. |
| View | Truy vấn đã lưu để dùng lại. View có thể đọc physical dataset hoặc view khác. |

Hộp thoại **Add Source** nhận danh sách loại source từ Federated Query. Dùng danh sách trong môi trường của bạn để xác định connector có thể tạo.

| Nhóm | Ví dụ |
|---|---|
| **Lakehouse Catalogs** | Iceberg REST Catalog, AWS Glue Data Catalog, Hive, Nessie, Snowflake Open Catalog, Unity Catalog |
| **Object Storage** | Amazon S3, Azure Storage, Google Cloud Storage, HDFS, NAS hoặc đường dẫn cục bộ |
| **Databases** | PostgreSQL, MySQL, Microsoft SQL Server, Oracle, MongoDB, Snowflake |

### Kết nối dùng cho Ingestion

:::note Điều kiện

Khi bật Ingestion, **Connections** cũng hiển thị số luồng bạn thấy đang dùng từng kết nối nguồn hoặc đích. Bản sao Ingestion liên kết với source Federated Query được tính trên cùng một thẻ.

:::

Trong **Ingestion-only connections**, bạn có thể mở biểu mẫu của các kết nối riêng như Kafka và REST API. Các kết nối này dùng cho luồng nạp. Để truy vấn bằng SQL, hãy mở bảng Iceberg sau khi nạp.

Trước khi sửa kết nối dùng chung, kiểm tra các luồng khác trong hộp thoại xác nhận. Muốn xóa một kết nối chỉ dùng cho Ingestion, hãy xử lý các luồng còn tham chiếu trước. Xóa luồng và [xóa bảng đích](./ingestion.md) là hai lựa chọn riêng.

## Điều kiện cần

- Tài khoản có quyền tạo source trong Federated Query.
- Endpoint và thông tin xác thực của hệ thống nguồn, cùng bucket hoặc đường dẫn gốc nếu connector yêu cầu.
- Kết nối mạng từ Federated Query tới hệ thống nguồn. Để xem trước bảng, tài khoản của bạn cần có quyền truy vấn bảng đó.

## Thêm source

1. Mở **Connections** trong nhóm **Data Integration**.
2. Chọn **New Source**.
3. Trong **Manual Setup**, tìm và chọn loại connector.
4. Nhập tên và cấu hình kết nối theo các trường của connector. Mở **Advanced Options** nếu connector có tuỳ chọn cần điều chỉnh.
5. Chọn **Save**. Federated Query thử kết nối khi tạo source và Console hiển thị lý do nếu yêu cầu thất bại.

Với connector có lựa chọn **Master Credentials**, form tạo mới ưu tiên phương thức này. Nhập tài khoản và mật khẩu truy cập nguồn, hoặc chọn phương thức khác phù hợp với hệ thống.

Để tạo source từ cấu hình có sẵn, mở **Import File** trong **Add Source**. Tệp JSON có thể chứa một object hoặc một mảng object, mỗi object hợp lệ có `name` và `type`. Console gửi yêu cầu tạo lần lượt, nên hãy kiểm tra kết quả từng source khi một mục lỗi.

## Làm mới metadata và Reflection

Trong tab **Metadata**, bạn có thể chỉnh riêng chu kỳ phát hiện tên dataset, chu kỳ đọc định nghĩa và thời hạn cache. Các giá trị dưới đây là mặc định của form tạo source thủ công.

| Trường | Tác dụng | Mặc định |
|---|---|---|
| **Dataset Discovery** → **Fetch every** | Chu kỳ cập nhật danh sách tên dataset. | 1 giờ |
| **Dataset Details** → **Fetch every** | Chu kỳ cập nhật schema và metadata chi tiết. | 1 giờ |
| **Dataset Details** → **Expire after** | Thời hạn của định nghĩa dataset đã lưu. | 3 giờ |
| **Authorization** → **Expire after** | Thời hạn cache quyền truy cập trước khi kiểm tra lại. | 24 giờ |

Thời hạn định nghĩa dataset phải bằng hoặc dài hơn chu kỳ làm mới. **Reflection Refresh** cấu hình thời điểm làm mới và hết hạn của [Reflection](../query/acceleration.md) phụ thuộc vào source.

## Duyệt và xem trước dữ liệu

Mở một source trong **Connections** để duyệt dữ liệu. Nhãn trong bảng dưới đây mô tả cách Console hiển thị từng loại đối tượng.

| Loại source | Nhãn thường gặp |
|---|---|
| Database | **Database**, **Schema**, **Table**, **View** |
| Lakehouse catalog | **Namespace**, **Table**, **View** |
| Object storage | **Folder**, **File** và **Table** cho dữ liệu đã định dạng |

Chọn bảng hoặc view để mở panel chi tiết. **Preview** chạy truy vấn lấy tối đa 20 dòng theo quyền của phiên hiện tại. **Schema** hiển thị các cột. Với bảng, **Overview** có **Count rows** để chạy `COUNT(*)` theo yêu cầu. Thao tác này có thể chậm khi bảng đọc từ tệp lớn.

:::note Điều kiện

**Catalog** chỉ xuất hiện khi Hanas Catalog khả dụng. **Load into Lakehouse** chỉ xuất hiện trên bảng database có loại source tương thích khi bật mô-đun Ingestion.

:::

**Load into Lakehouse** mở wizard và chọn trước source. Khi wizard đọc được danh sách bảng, nó chọn bảng khớp với thông tin từ **Connections**. Kiểm tra bảng đã chọn và mục tiêu nạp. Wizard có thể đọc thử nguồn và kiểm tra lakehouse từ bản nháp. Nếu thiếu thông tin xác thực bị che, hãy bổ sung trong hộp thoại kết nối. Luồng chạy dùng bản sao đã lưu.

## Định dạng tệp thành physical dataset

1. Mở source object storage trong **Connections**.
2. Chọn **Format file** hoặc **Format folder** trên dòng cần định dạng.
3. Chọn loại dữ liệu trong hộp thoại, chẳng hạn văn bản có phân tách, JSON, Parquet hoặc Excel.
4. Kiểm tra bản xem trước và điều chỉnh tuỳ chọn của định dạng.
5. Chọn **Save**.

Để đưa tệp hoặc folder về trạng thái chưa định dạng, dùng **Remove Format** nếu thao tác này xuất hiện. Thao tác gỡ định dạng giữ nguyên dữ liệu gốc.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| **Save** bị tắt | Kiểm tra tên và thông báo cạnh nút. Nếu form connector tải lỗi, quay lại danh sách và chọn lại loại source. |
| **Save** báo lỗi trường | Đọc thông báo cạnh các trường được đánh dấu, sửa giá trị rồi lưu lại. |
| Tạo source báo lỗi kết nối | Kiểm tra host, cổng, thông tin xác thực và mạng từ Federated Query tới nguồn. |
| Bảng mới chưa xuất hiện | Kiểm tra quyền ở hệ thống nguồn và chu kỳ **Dataset Discovery** trong **Metadata**. |
| **Preview** báo lỗi đọc | Kiểm tra quyền truy vấn. Với dataset dạng tệp, kiểm tra định dạng và dấu phân tách. |

## Tiếp theo

- [Tải tệp lên](./file-upload.md)
- [SQL Studio](../query/sql-studio.md)
- [Nạp dữ liệu vào lakehouse](./ingestion.md)
- [Reflection](../query/acceleration.md)
