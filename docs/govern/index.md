---
title: Catalog & Quản trị dữ liệu
sidebar_label: Catalog & Quản trị dữ liệu
sidebar_position: 0
description: Vai trò của Hanas Catalog, cách phân biệt với catalog thực thi của Federated Query và các trang hướng dẫn quản trị dữ liệu.
---

Hanas Catalog giúp bạn tìm kiếm, mô tả và theo dõi tài sản dữ liệu trong Hanas Data Platform. Mục này dành cho data steward, analytics engineer và quản trị viên cần xác định nguồn gốc, người sở hữu và phạm vi truy cập dữ liệu.

Trong thanh bên Hanas Console, chọn **Data Governance** để mở trang tìm kiếm metadata. Mục này có lối vào riêng bên cạnh **Connections**, với các mục con **Glossary**, **Tags** và **Metadata ingestion**. Mục **Metadata ingestion** hiển thị cho người có quyền admin Data Governance.

:::note Điều kiện

Bản triển khai cần bật mô-đun Data Governance. Danh sách tài sản bạn xem được phụ thuộc vào quyền truy cập và metadata đã thu thập.

:::

## Hai loại catalog trong nền tảng

| | Catalog thực thi của Federated Query | Hanas Catalog |
|---|---|---|
| Mục đích | Tìm source, workspace, folder, bảng và view để truy vấn. | Khám phá, mô tả, gắn nhãn và theo dõi lineage của tài sản. |
| Thông tin quản lý | Các đối tượng mà Federated Query dùng để đọc và ghi dữ liệu. | Metadata từ connector và thông tin do editor bổ sung. |
| Thao tác | Chạy SQL, tạo view, cấu hình Reflection và cấp quyền đối tượng. | Tìm kiếm, sửa mô tả, gắn tag và term, xem lineage. |
| Phạm vi | Các đối tượng do Federated Query quản lý. | Có thể gồm cả model dbt, tài sản Superset và bảng ở hệ thống nguồn. |

Catalog áp dụng quyền xem của Federated Query khi hiển thị tài sản liên quan. Tài sản dbt và Superset còn có điều kiện theo từng dịch vụ. Xem [Phân quyền dữ liệu](access-control.md).

```mermaid
flowchart LR
  SRC["Nguồn metadata"] --> ING["Thu thập metadata"]
  DBT["Lần chạy dbt"] -->|"Gửi yêu cầu nạp lại"| ING
  LOAD["Lần chạy Ingestion"] -->|"Catalog đọc thay đổi"| ING
  COMP["Lần chạy Compute"] -->|"Bảng và kết quả kiểm tra"| ING
  ING --> CAT["Hanas Catalog"]
  CAT --> V["Tìm kiếm, chi tiết dataset và lineage"]
```

## Kiểm tra một bảng trước khi sử dụng

1. Mở trang [chi tiết dataset](catalog.md) và đối chiếu thời điểm cập nhật với lần nạp gần nhất. Khi dịch vụ [Table Maintenance](../query/table-maintenance.md) nhận diện được bảng và bạn có quyền xem, panel bên phải hiển thị trạng thái bảo trì.
2. Xem **Quality** để đọc kết quả test dbt và kiểm tra Compute. Nếu một kiểm tra lỗi, lần theo [lineage](lineage.md) để xác định bảng đầu vào cần xem xét.
3. Khi bảng hoặc kết quả mới chưa xuất hiện, nhờ admin kiểm tra **Metadata ingestion** › **Automatic updates**. Trang này cho biết lần cập nhật thành công gần nhất và nguyên nhân gián đoạn.

## Các trang trong mục

| Trang | Nội dung |
|---|---|
| [Tìm kiếm và khám phá tài sản dữ liệu](catalog.md) | Tìm kiếm, lọc và đọc trang chi tiết dataset. |
| [Thu thập metadata](metadata-ingestion.md) | Tạo source, kiểm tra kết nối, theo dõi lần chạy và nạp lại metadata theo sự kiện. |
| [Glossary, tag và ownership](glossary-and-tags.md) | Định nghĩa thuật ngữ, gắn nhãn và chỉ định owner. |
| [Lineage](lineage.md) | Xem quan hệ upstream, downstream và bổ sung lineage từ SQL. |
| [Phân quyền dữ liệu](access-control.md) | Xác định quyền trên ứng dụng, quyền đối tượng và chính sách hàng, cột. |
| [Chia sẻ và thông báo](sharing.md) | Tìm hiểu quyền chia sẻ và thông báo khi lần chạy thất bại. |

## Quyền trong Hanas Catalog

Hanas Catalog có ba mức quyền. Viewer đọc metadata, editor chỉnh sửa metadata và admin quản lý thêm các nguồn thu thập. Người dùng đã đăng nhập có mức viewer mặc định khi token chưa có role Data Governance.

## Tiếp theo

- [Tìm kiếm và khám phá tài sản dữ liệu](catalog.md)
- [Thu thập metadata](metadata-ingestion.md)
- [Quy ước đặt tên](../transform/naming-conventions.md)
