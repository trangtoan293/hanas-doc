---
title: dbt Studio — dự án và IDE
sidebar_label: dbt Studio
sidebar_position: 1
description: Tạo và chia sẻ dự án dbt, cấu hình target và nơi ghi bảng, rồi phát triển model trong Hanas Console.
---

dbt Studio trong Hanas Data Platform giúp analytics engineer phát triển model SQL, kiểm thử dữ liệu và quản lý mã dự án trong Hanas Console.

## Khái niệm

Dự án chứa model, khai báo source, test, macro và package. Connection xác định hệ thống kết nối. Mỗi target là một cấu hình trong `profiles.yml` dùng khi chạy. Manifest cung cấp dependency cấp model cho lineage trong IDE.

## Điều kiện cần

:::note Điều kiện

Bản triển khai cần mô-đun dbt và dbt runner. Bạn cần role `dbt-viewer`, `dbt-editor` hoặc `dbt-admin`, cùng quyền trên dự án. Tạo dự án cần `dbt-editor` trở lên. Chạy trên **Compute Engine (Spark)** còn cần mô-đun Compute và role `compute-user` trở lên.

:::

## Tạo và chia sẻ dự án

1. Mở **dbt Studio** → **Projects** và chọn **New project**. Dùng **Restore from backup** nếu bạn có gói backup.
2. Nhập **Project name** và chọn `dbt init`, template Data Vault hoặc **Clone from Git repository**. Với kho riêng tư, dùng PAT cho HTTPS hoặc khóa riêng cho SSH.
3. Chọn mức chia sẻ ban đầu. Biểu mẫu mặc định là **Everyone with a dbt role: edit**. Chọn **Only me** hoặc **Everyone with a dbt role: view** nếu cần thu hẹp quyền.
4. Chọn **Create project**, rồi kiểm tra connection và target trước khi chạy.

`dbt init` loại các model mẫu và test đi kèm. Với dự án trống, **Build All** có thể hoàn tất mà chưa build model nào. Với template Data Vault, kiểm tra business key và quy tắc lưu lịch sử trước khi dùng.

| Mức trên dự án | Quyền |
|---|---|
| **Can view** | Đọc mã, lineage, lịch, lần chạy và log. Dùng công cụ đọc như **Preview**, **Compile** và **Explain query plan**. |
| **Can run** | Thêm quyền chạy lệnh dbt, tạo tài liệu và hủy lần chạy. |
| **Can edit** | Thêm quyền sửa mã, dùng Git để thay đổi dự án, cấu hình biến, quản lý lịch và tải backup. |
| **Can manage** | Thêm quyền đổi chia sẻ và chuyển dự án vào Thùng rác từ danh sách dự án. |

Mỗi mức bao gồm các mức trước. Chủ dự án và `dbt-admin` có quyền quản lý. Dùng **Share** trong IDE để cấp quyền theo người, group Keycloak hoặc cho mọi người có role dbt. Role `dbt-viewer` giới hạn ở mức xem. Khôi phục từ Thùng rác và luồng xóa vĩnh viễn trên Console dành cho `dbt-admin`.

Trang tổng quan lấy số **Models** từ manifest đã có và đếm riêng các dự án thiếu manifest. **Failed runs (24 h)** mở danh sách lần chạy lỗi. Dùng **?** để phát lại tour theo màn hình.

## Làm việc trong IDE

Thanh trên cho biết project, nhánh Git và target. Cây tệp và **Source Control** nằm ở bên trái. Trình soạn thảo cung cấp **Preview**, **Compile**, **Run** và **Args** cho model. Xem kết quả ở **Query**, **Compiled SQL** hoặc **Terminal**. Nếu người khác giữ phiên chỉnh sửa, IDE mở ở chế độ chỉ đọc.

Menu lệnh dbt, **Project settings** và nút tài liệu nằm ở thanh bên phải. Nút tài liệu đổi từ **Generate and view dbt docs** sang **View dbt docs** sau khi tạo. Bạn có thể chia sẻ liên kết trang tài liệu với người có quyền xem dự án. Nút **Delete Project** trong IDE dành cho `dbt-admin` và nằm riêng khỏi menu lệnh.

### Phát triển model

Ví dụ dùng bảng `account` trên source `bronze_retail`. Khai báo source trong YAML của dự án trước khi tham chiếu từ SQL.

```yaml
version: 2
sources:
  - name: bronze_retail
    database: Lakehouse
    schema: bronze_retail
    tables:
      - name: account
```

```sql
-- models/staging/stg_retail_account.sql
select account_id, customer_id, account_status
from {{ source('bronze_retail', 'account') }}
```

1. Tạo model và lưu tệp trước khi kiểm tra.
2. Chọn **Compile** để kiểm tra SQL sau khi dbt xử lý tham chiếu và cấu hình.
3. Chọn **Preview** để xem dữ liệu đọc thử. Dùng **Explain query plan** trong menu cạnh **Preview** để xem kế hoạch truy vấn.
4. Chọn **Run** để build model trên target đang chọn. Theo dõi kết quả trong **Terminal**.
5. Thêm mô tả và test trong YAML trước khi đưa model vào lịch chạy.

## Connection, target và nơi ghi bảng

Target `dev` dùng connection của dự án. `dbt-admin` quản lý connection, gắn connection vào dự án, cấu hình target bổ sung và có thể tạo lại `profiles.yml`. Quyền quản trị Federated Query không tự cấp role quản trị dbt.

:::note Điều kiện

Connection Federated Query của nền tảng dùng danh tính người chạy. Ở chế độ PAT, Hanas Console cấp PAT riêng từ phiên đăng nhập của bạn khi mở dbt Studio. Với cấu hình trao đổi token, runner dùng luồng Keycloak. Lịch chạy dùng danh tính người tạo lịch, theo yêu cầu xác thực của bản triển khai.

:::

Target **Compute Engine (Spark)** chạy các lệnh cần warehouse trong Spark driver. **Compile**, **Preview** và tạo tài liệu đợi phiên Spark sẵn sàng. Lần đầu có thể phải đợi cấp tài nguyên. Xem [Compute](compute.md) để biết namespace và cách thực thi.

### Nơi ghi bảng

Trong **Project settings** → **General** → **Where tables go**, người có quyền sửa chọn target Federated Query, nguồn Lakehouse và **Folder**, rồi chọn **Save location**. Dòng phía trên trình soạn thảo hiển thị đích theo target.

Table, incremental, seed và snapshot dùng đích lưu trữ dạng `<source>.<folder>`. Schema của model, nếu có, được nối thêm theo quy tắc adapter. View dùng space của connection. Cấu hình `database` của model không đổi đích lưu trữ bảng.

Vị trí kế thừa theo thứ tự từ target, dự án nếu dùng cùng connection, rồi connection. Mặc định cuối là `$scratch` dùng chung, nơi các model cùng tên có thể ghi đè. Dự án mới dùng connection nền tảng có Lakehouse được cấu hình sẽ nhận một folder riêng. Với `profiles.yml` do dự án tự quản lý, đích thực tế do profile quyết định. Profile do Studio quản lý có dấu `# managed-by: dbt-studio`.

## Làm việc với Git

1. Mở **Source Control**, đọc diff và stage các tệp cùng một thay đổi.
2. Nhập thông điệp rồi chọn **Commit**.
3. Đồng bộ nhánh từ remote trước khi chọn **Push** nếu remote có commit mới. Giải quyết conflict, stage bản đã xử lý rồi hoàn tất merge.

PAT hoặc khóa SSH của Git được lưu theo người dùng và dự án. Chỉ `dbt-admin` được khởi tạo repository hoặc đổi remote đã cấu hình. Các thao tác Git ghi thay đổi cần quyền sửa dự án và phiên chỉnh sửa.

## Xử lý sự cố

| Hiện tượng | Cách kiểm tra |
|---|---|
| IDE chỉ đọc | Kiểm tra role, mức chia sẻ và thông báo về phiên chỉnh sửa. |
| Compile không tìm thấy source hoặc ref | Kiểm tra tên đã khai báo và package đã cài. |
| Thay đổi nơi ghi bảng không có tác dụng | Kiểm tra target, profile được quản lý và tên đầy đủ của bảng sau lần chạy tiếp theo. |

## Tiếp theo

- [Chạy, kiểm thử và lập lịch dbt](dbt-runs.md).
- [Chuẩn mô hình hóa](modeling-standards.md).
- [Lineage trong Hanas Catalog](../govern/lineage.md).
