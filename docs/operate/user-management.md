---
title: Quản lý người dùng, group và role
sidebar_label: Quản lý người dùng
sidebar_position: 7
description: Tạo và quản lý người dùng, group, role trong Settings của Hanas Console, đồng bộ qua Keycloak sang Federated Query và các ứng dụng.
---

Trong Hanas Data Platform, quản trị viên dùng **Settings** > **User Administration** của Hanas Console để quản lý người dùng và role. Quản lý group trong Keycloak.

## Khái niệm

```mermaid
flowchart LR
  A["Settings trong Hanas Console"] --> B["User API"]
  B --> C["Keycloak: user, group, role"]
  B --> D["Federated Query: user và role"]
  C --> E["Token: role và claim groups"]
  E --> F["dbt, Ontology, Ingestion, Hanas Catalog, Superset"]
```

- Keycloak là nguồn danh tính. Người dùng, group và role được tạo ở đó.
- Federated Query nhận bản đồng bộ của người dùng và role để áp quyền trên dữ liệu.
- Mỗi ứng dụng khác đọc role và group từ token của người dùng và tự quyết định quyền. Xem bảng role trong [Xác thực và SSO](identity.md).

## Bố cục Settings

**Settings** nhóm các trang theo công việc. Các tab hiện ra phụ thuộc vào cấu hình mô-đun và quyền hiện tại.

| Nhóm | Tab |
|---|---|
| **User Administration** | **Users**, **Roles**, **Permissions** |
| **Integrations** | **BI Applications**, **External Tokens**, **AI Config** |
| **System** | **Preferences**, **Support**, **Compute** (chỉ hiện khi có mô-đun `compute`) |
| **Custom** | **SQL Query Config** |

Nhóm và tab của mô-đun không có trong bản triển khai sẽ không hiện. Ví dụ, bản không có Compute không thấy tab **Compute** trong nhóm **System**.

Nhóm **System** > **Preferences** có các công tắc toàn cục: **AI Features**, **Develop** và **Data Governance**. Công tắc chỉ có tác dụng bên trong các mô-đun mà bản triển khai đã có; admin không bật được mô-đun vắng mặt. Job bootstrap bật sẵn công tắc Data Governance khi gói có `governance`, vì backend mặc định để tắt.

## Điều kiện cần

- Tài khoản có quyền quản trị (role `admin`) và role `realm-management` với quyền quản lý user để thao tác trên Keycloak.
- Hanas Console, User API, Keycloak và Federated Query đang hoạt động.
- Tùy mô-đun, cần `ontology-admin`, `ingest-admin`, `maintenance-admin` hoặc quyền quản trị Hanas Catalog.

Nếu token thiếu role `realm-management`, giao diện hiện cảnh báo và thao tác tạo, sửa, xoá user sẽ bị Keycloak trả `403`.

## Các bước

### Tạo người dùng

1. Mở **Settings** > **User Administration**, chọn tab **Users**.
2. Chọn **New User**, nhập tên đăng nhập, email, họ tên và mật khẩu ban đầu.
3. Chọn role từ các nhóm quyền ứng dụng hiện trong biểu mẫu.
4. Chọn **Create User**. User API tạo người dùng trong Keycloak rồi cấp danh tính Federated Query. Nếu bước sau lỗi, API thử hoàn tác tài khoản vừa tạo trong Keycloak.

Tên đăng nhập phải trùng chính xác claim mà SSO dùng (`preferred_username`), nếu không lần đăng nhập đầu tiên sẽ không khớp với user đã tạo. Tên không được chứa chữ hoa.

### Tạo role và group

1. Trong **Settings** > **User Administration**, mở tab **Roles**.
2. Chọn **New Role**, đặt tên, chọn phạm vi (Keycloak hoặc Federated Query) và mô tả.
3. Gán người dùng vào role bằng nút **Assign**, hoặc mở **Permissions** để cấp quyền trên object dữ liệu.

Group được tạo trực tiếp trong Keycloak. Group xuất hiện trong claim `groups` của token dưới dạng đường dẫn đầy đủ. Ingestion dùng claim này khi bạn chia sẻ luồng nạp cho một group.

Tab **Roles** còn có chức năng đồng bộ thành viên role từ Keycloak sang Federated Query: chọn **Sync all**, xem trước thay đổi, rồi áp dụng. Chỉ tính assignment trực tiếp; người hưởng quyền qua group hoặc composite role không được tính.

### Gán quyền ứng dụng

Gán role theo ứng dụng, ví dụ `ontology-editor` cho người thiết kế ontology, `dbt-editor` cho người chạy dbt, `data-governance-editor` cho người quản trị metadata, `compute-user` cho người chạy Spark. Danh sách role đầy đủ nằm ở [Xác thực và SSO](identity.md).

Khi bật giao diện quản trị Iceberg catalog, cấp role ứng dụng và tạo principal trùng tên đăng nhập trong catalog. Job bootstrap tạo principal cho tài khoản quản trị ban đầu.

### Kiểm tra quyền bảo trì và giám sát

:::note Điều kiện

Khi có mô-đun `maintenance`, tạo hoặc kiểm tra realm role `maintenance-viewer` và `maintenance-admin` trong Keycloak. Kiểm tra cả role kế thừa từ các composite role trước khi cấp quyền.

:::

- Để người dùng sửa lịch một bảng, kiểm tra quyền `ALTER` trên bảng trong Federated Query. Người bật lịch đầu tiên không có quyền sở hữu riêng. `maintenance-viewer` mở rộng phạm vi đọc tới mọi catalog.
- Chỉ cấp `maintenance-admin` cho người cần quản lý mọi bảng, đổi chính sách giữ snapshot, quản lý optimizer hoặc rollback.
- Với **Platform health**, thử bằng tài khoản có `dbt-editor`, `dbt-admin`, `compute-user` hoặc `compute-admin` trên realm hoặc client dbt. Kiểm tra riêng quyền tạm tắt cảnh báo bằng tài khoản Federated Query `ADMIN`.

:::caution Giới hạn hiện tại

Khi Federated Query không kiểm soát truy cập và bỏ qua danh sách quyền, mọi người dùng có thể sửa lịch trên bảng họ thấy. Kiểm tra bằng tài khoản hạn chế trước khi bật [Table Maintenance](../query/table-maintenance.md).

:::

## Kiểm tra quyền

Việc đồng bộ role không tự cấp mọi quyền dữ liệu. Ba loại quyền sau độc lập với nhau:

| Loại quyền | Nơi quản lý |
|---|---|
| Quyền dùng ứng dụng | Role trong Keycloak. |
| Quyền trên object dữ liệu (source, workspace, folder, view, bảng) | Grant trong Federated Query; xem [Phân quyền dữ liệu](../govern/access-control.md). |
| Quyền Superset và storage | Role của Superset và credential storage tương ứng. |

**Permissions** hiển thị quyền trực tiếp và quyền theo role. Khi danh sách quyền trực tiếp chạm giới hạn 100 dòng, chọn **View all** để dùng truy vấn SQL.

Sau khi tạo người dùng, hãy đăng nhập bằng một tài khoản bị giới hạn và xác nhận người đó chỉ thấy và truy vấn được phần dữ liệu được phép. Menu bị ẩn trên giao diện không thay thế kiểm soát ở backend.

## Giới hạn

:::caution Giới hạn hiện tại

Một số thay đổi có thể không có hiệu lực ngay cho token đã cấp. Người dùng cần đăng nhập lại, hoặc tải lại trang, để nhận role hoặc group mới.

:::

:::note Điều kiện

Đổi mật khẩu quản trị ứng dụng trực tiếp trên Keycloak có thể bị Job seed đặt lại về giá trị trong secret khi Job chạy lại. Hãy đổi mật khẩu qua cấu hình secret; xem [Xác thực và SSO](identity.md).

:::

## Xử lý sự cố

- Người dùng đăng nhập được nhưng ứng dụng báo `403`: kiểm tra role tương ứng đã gán chưa, rồi đăng nhập lại.
- Không tạo được user, Keycloak trả `403`: token thiếu role `realm-management` (`manage-users`, `view-users`).
- Người dùng không thấy luồng nạp được chia sẻ cho group: kiểm tra mapper `groups` và việc gán group.
- Người dùng chưa có trong Federated Query: kiểm tra tài khoản Keycloak và trạng thái cấp danh tính trong User API. Nếu tạo người dùng lỗi, kiểm tra cả hai hệ thống trước khi tạo lại.

Xem thêm [Xử lý sự cố](troubleshooting.md).

## Tiếp theo

- [Xác thực và SSO với Keycloak](identity.md).
- [Phân quyền dữ liệu](../govern/access-control.md).
- [Kiểm tra sức khỏe và giám sát](health-checks.md).
