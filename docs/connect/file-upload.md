---
title: Tải tệp lên
sidebar_label: Tải tệp lên
sidebar_position: 2
description: Tải tệp cục bộ lên home space từ SQL Studio, chọn định dạng, xem trước dữ liệu và lưu thành physical dataset.
---

Bạn có thể tải một tệp cục bộ lên **Hanas Data Platform** để truy vấn bằng SQL. Quy trình này phù hợp với tệp tham chiếu hoặc tệp dùng trong một lần phân tích, như danh sách mã loại giao dịch.

## Điều kiện cần

:::note Điều kiện

Quản trị viên phải bật tính năng tải tệp của Federated Query. Bạn cần quyền ghi vào home space hoặc folder đích trong home space.

:::

Chuẩn bị một tệp có định dạng mà Federated Query đọc được. Với tệp văn bản, xác định trước dấu phân tách cột và kiểm tra xem dòng đầu chứa tên cột hay dữ liệu.

## Tải lên và xem trước

1. Mở **SQL Studio** trong **Hanas Console**.
2. Trong cây **DATA**, tìm home space có tên bắt đầu bằng `@`.
3. Mở menu thao tác của home space hoặc folder đích.
4. Chọn **Upload file**.
5. Kéo tệp vào vùng tải lên hoặc chọn **browse** để mở trình chọn tệp.
6. Kiểm tra trường **Name**. Console đề xuất tên tệp đã bỏ phần mở rộng. Dùng tên khác nếu folder đích đã có dataset cùng tên.
7. Chọn **Next** để đưa tệp vào vùng lưu trữ tạm.
8. Chọn **Format** phù hợp. Nếu bạn đổi tuỳ chọn, đợi bản xem trước tải lại rồi kiểm tra tên và số cột.
9. Chọn **Save** để tạo physical dataset trong folder đã chọn.

Sau khi lưu, tìm dataset trong cây **DATA**. Mở truy vấn cho dataset để kiểm tra dữ liệu đã lưu. Nếu cần dùng lại một tập cột hoặc điều kiện lọc, lưu truy vấn dưới dạng view trong [workspace](../query/spaces-and-views.md).

## Chọn định dạng

| Định dạng | Tuỳ chọn cần kiểm tra |
|---|---|
| **Text (delimited)** | **Column Delimiter**, **Quote**, **Escape**, **Line Delimiter** và **Comment**. Dùng **Extract Column Names** nếu dòng đầu chứa tên cột. Có thể bỏ dòng đầu hoặc cắt khoảng trắng trong tên cột. |
| **JSON** | Hộp thoại không có tuỳ chọn bổ sung. |
| **Parquet** | Hộp thoại có **Ignore Other File Formats**. Với tệp đơn, hãy kiểm tra đã chọn đúng định dạng Parquet. |
| **Excel**, **XLS** | Chọn **Sheet Name** khi cần đọc một sheet cụ thể. Kiểm tra **Extract Column Names** và **Expand Merged Cells**. |

Ví dụ, với tệp TSV có hàng tiêu đề, chọn **Text (delimited)**, đặt **Column Delimiter** là **Tab** và bật **Extract Column Names**. So sánh tên và số cột trong bản xem trước với tệp gốc. Nếu giá trị có dấu phân tách nằm trong dấu trích dẫn, kiểm tra các cột phía sau có còn thẳng hàng hay không.

:::caution Giới hạn hiện tại

**Upload file** từ cây **DATA** dành cho từng tệp trong home space. Với thư mục dữ liệu dạng Iceberg hoặc Delta Lake, hãy kết nối hệ thống lưu trữ qua [Connections](./data-sources.md). Với tệp lớn, khả năng tải lên phụ thuộc giới hạn request và vùng lưu trữ tạm của môi trường.

:::

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Không thấy **Upload file** | Mở menu của home space hoặc một folder bên trong. Menu của dataset hiện có cung cấp thao tác khác. |
| Tải lên bị từ chối | Kiểm tra tên, phần mở rộng của tệp và xác nhận quản trị viên đã bật tính năng tải tệp. |
| Mỗi dòng chỉ hiện một cột | Đổi **Column Delimiter** sang dấu phân tách thực tế của tệp. |
| Tên cột xuất hiện trong dòng dữ liệu | Bật **Extract Column Names** nếu dòng đó là hàng tiêu đề, rồi xem lại kết quả. |
| Lưu báo trùng tên | Quay lại bước chọn tệp và đặt **Name** khác. |
| Tệp lớn không tải được | Đưa tệp vào object storage và truy cập qua **Connections**. |

## Tiếp theo

- [SQL Studio](../query/sql-studio.md)
- [Workspace, folder và view](../query/spaces-and-views.md)
- [Nguồn dữ liệu truy vấn trực tiếp](./data-sources.md)
