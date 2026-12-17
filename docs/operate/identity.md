---
title: Xác thực và SSO với Keycloak
sidebar_label: Xác thực và SSO
sidebar_position: 6
description: Realm, client, role, mapper, token exchange và cách phân biệt URL public với URL nội bộ trong Keycloak của Hanas Data Platform.
---

Hanas Data Platform dùng Keycloak để cấp danh tính cho Hanas Console và các dịch vụ. Trang này dành cho quản trị viên cấu hình realm, client, quyền ứng dụng và đăng nhập qua gateway.

## Realm và tài khoản quản trị

Cấu hình mẫu dùng realm ứng dụng `data-platform`. Quản trị viên Keycloak dùng realm `master` để quản lý Keycloak. Tài khoản quản trị ứng dụng dùng realm ứng dụng để đăng nhập Console và các mô-đun được cấp quyền.

Khi tự cài Keycloak, Job seed chuẩn bị realm, client, role và tài khoản quản trị ứng dụng. Nếu bạn để trống email của tài khoản này, bộ cài suy ra email từ tên người dùng và miền của host Console. Khai email cụ thể nếu hệ thống nhận dạng của bạn cần một địa chỉ đã xác minh. Job seed có thể nạp bản dịch vi/en vào realm. Khi bật tính năng này, các khoá bản dịch đi kèm được nạp lại mỗi lần Job chạy.

## Client và quyền ứng dụng

| Client hoặc nhóm client | Vai trò |
|---|---|
| Client UI của Console, mặc định `odc` | Client public dùng cho trình duyệt. |
| Client OAuth của Federated Query, mặc định `hd` | Confidential, callback về Console. |
| `bootstrap` | Client phục vụ Job bootstrap. |
| `superset` và client Kapas | Client đăng nhập ứng dụng. ID client Kapas phân biệt hoa thường. |
| `ontology-web` và `ontology` | Client phía trình duyệt và client dùng cho token exchange. |
| `dbt` | Chứa role dbt và Compute. Seed cấu hình token exchange khi có client secret tương ứng. |
| `data-governance` | Chứa role của Hanas Catalog. |
| Client của giao diện quản trị Iceberg catalog | Public PKCE. Seed thêm client khi bật catalog và giao diện quản trị. |

:::note Điều kiện

Cấp role phù hợp cho mô-đun đã bật. Một số ứng dụng dùng client chứa role riêng với client đăng nhập. Đối chiếu các khoá cấu hình trong [Tham chiếu cấu hình](configuration.md).

:::

| Thành phần | Role hoặc điều kiện |
|---|---|
| Ontology | `ontology-viewer`, `ontology-editor`, `ontology-admin`. Có thể dùng realm role hoặc role trên client được ứng dụng cấu hình. |
| dbt | `dbt-viewer`, `dbt-editor`, `dbt-admin`. |
| Compute | `compute-user` hoặc `compute-admin`, cùng quyền dbt cần cho thao tác project. |
| Hanas Catalog | `data-governance-viewer`, `data-governance-editor`, `data-governance-admin`. Quyền xem tài sản vẫn phụ thuộc quyền dữ liệu. |
| Ingestion | `ingest-viewer`, `ingest-admin`. Quyền trên từng luồng còn phụ thuộc ownership và chia sẻ. |
| Table Maintenance | Realm role `maintenance-viewer` xem mọi catalog. `maintenance-admin` quản lý catalog, lịch, optimizer và rollback. Người dùng thông thường sửa lịch theo quyền `ALTER` trên bảng. |
| Platform Health | Federated Query `ADMIN` hoặc `dbt-editor`, `dbt-admin`, `compute-user`, `compute-admin` trên client dbt hoặc realm. Chỉ Federated Query `ADMIN` được tạm tắt cảnh báo. |
| Superset | `superset_admin` ánh xạ sang Admin, `superset_user` sang Gamma trong cấu hình bộ cài. |
| Giao diện quản trị Iceberg catalog | Role `service_admin` cho quản trị. Người đăng nhập cần principal trùng `preferred_username` và có principal role phù hợp trong catalog. |

Trong cấu hình mặc định, Job seed gom các client role vào composite realm role `admin`. Rà lại danh sách role và ngoại lệ `keycloakSeed.compositeAdmin.skipClients` trước khi cấp role này. Mapper `groups` đưa đường dẫn group đầy đủ vào token khi được bật, phục vụ các luồng như chia sẻ Ingestion cho group.

:::note Điều kiện

Với dịch vụ bảo trì triển khai riêng, kiểm tra hai realm role trong Keycloak và claim `realm_access.roles` của token. Bộ cài hiện chưa tạo các role bảo trì. Xem [Quản lý người dùng](user-management.md).

:::

## Đăng nhập và token exchange

Trình duyệt đi qua Keycloak để đăng nhập. Với Federated Query tự cài, luồng OAuth đi qua coordinator đã phát state và trở về Console. Các ứng dụng khác xác minh token Keycloak theo issuer, audience và role được cấu hình cho từng dịch vụ.

Khi dùng Federated Query có sẵn, bộ cài chọn chế độ `exchange`. Console dùng Authorization Code với PKCE và nhận mã tại `/login/sso/landing` trên chính tên miền Console. Sau đó Console lấy token Keycloak và đổi lấy token Federated Query tại `/oauth/token`. Kiểm tra redirect URI của client public, issuer và phần tử đầu tiên của `aud` nếu đăng nhập thất bại.

Superset dùng OAuth để đăng nhập và có thể đổi token tới Federated Query theo danh tính người dùng. Job cấp PAT chuẩn bị actor PAT cho cấu hình Superset tự cài. Khi dùng tích hợp Ontology và Kapas, kiểm tra quyền exchange và audience ở mỗi chiều gọi. Trong Console, **Settings** > **Integrations** > **External Tokens** quản lý cấu hình token bên ngoài. PAT cá nhân nằm ở **Access Tokens** trong menu tài khoản.

Với kết nối do nền tảng cấp cho dbt runner, bộ cài chọn token exchange khi issuer public dùng HTTPS. Với issuer HTTP, bộ cài chọn PAT theo từng người dùng. Sau khi đăng nhập, người dùng có thể mở dbt Studio hoặc mô-đun liên quan để Console thiết lập PAT. Kiểm tra lại quyền Federated Query nếu kết nối vẫn lỗi.

## Dùng Keycloak có sẵn

Khai URL gốc Keycloak trong `existing.keycloak` và tên realm trong `realm`. Mặc định bản triển khai dùng các client đã cấu hình trên realm đó. Nếu bật `keycloakSeed.existingRealm.enabled`, Job dùng credential quản trị riêng để cấu hình client và role. Cấp quyền phù hợp cho Job và kiểm tra các client có sẵn trước khi bật.

Với Federated Query có sẵn, khai client public PKCE dành cho luồng đổi token của Console. Audience đầu tiên phải khớp External Token Provider đang dùng. Xem khối cấu hình mẫu ở [Tham chiếu cấu hình](configuration.md).

## Kiểm tra URL và credential

Dùng URL public cho issuer, redirect URI và các bước chạy trong trình duyệt. Backend có thể đọc JWKS qua DNS nội bộ trong khi vẫn xác minh issuer public. Kapas cần truy cập được JWKS qua host public theo cấu hình bộ cài.

Nếu đổi mật khẩu tài khoản ứng dụng do Job seed quản lý, cập nhật `keycloak.appAdminPassword` trong file secret của bản triển khai và chạy lại seed theo quy trình triển khai. Job seed có thể đặt lại mật khẩu theo file này. Quản lý mật khẩu realm `master` và local admin của Federated Query theo vòng đời riêng, rồi xác nhận đăng nhập và các Job phụ thuộc hoạt động.

## Tiếp theo

- [Quản lý người dùng, group và role](user-management.md)
- [API gateway và tên miền](gateway.md)
- [Xử lý sự cố](troubleshooting.md)
