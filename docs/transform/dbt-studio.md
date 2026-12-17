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
3. Nếu project chạy trên Federated Query của nền tảng, trong **Where tables go** chọn nguồn Lakehouse và **Folder** nếu cần đổi vị trí mặc định. Nếu thư mục chưa tồn tại, đọc cảnh báo; với nguồn Lakehouse, nút **Create project** bị khoá cho tới khi bạn chọn thư mục đã có.
4. Mặc định, **Everyone with a dbt role: view** cho phép mọi người có role dbt xem dự án. Chọn **Only me** để giữ riêng hoặc **Everyone with a dbt role: edit** để cùng sửa.
5. Chọn **Create project**, rồi kiểm tra connection và target trước khi chạy.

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

Thanh trên cho biết project, nhánh Git và target. Cây tệp và **Source Control** nằm ở bên trái. Trình soạn thảo cung cấp **Preview**, **Compile**, **Run** và **Args** cho model. Xem kết quả ở **Query**, **Compiled SQL** hoặc **Terminal**. Nhiều người có quyền sửa có thể cùng mở dự án và sửa một model SQL theo thời gian thực. Các tệp như `profiles.yml` và `package-lock.yml` nằm ngoài chế độ cùng sửa. Nếu mất kết nối đồng bộ, hãy đối chiếu bản cục bộ với bản đã lưu trước khi ghi tiếp.

Kết quả **Preview** và truy vấn SQL trực tiếp có thể lấy từ cache. Kiểm tra thời điểm lấy dữ liệu và chạy lại bản xem trước khi cần số liệu mới.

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

Target `dev` dùng connection của dự án. Biểu mẫu ưu tiên Federated Query của nền tảng. Khi có cả hai engine, bạn có thể chọn Spark cho dự án tương thích. Bộ chọn connection nâng cao thường ẩn. `dbt-admin` quản lý connection, gắn connection vào dự án, cấu hình target bổ sung và có thể tạo lại `profiles.yml`. Quyền quản trị Federated Query không tự cấp role quản trị dbt.

:::note Điều kiện

Connection Federated Query của nền tảng dùng danh tính người chạy. Với Keycloak qua HTTP ở chế độ PAT, Hanas Console cấp PAT riêng từ phiên đăng nhập của bạn khi mở dbt Studio. Với cấu hình trao đổi token, runner dùng luồng Keycloak. Lịch chạy dùng danh tính người tạo lịch, theo yêu cầu xác thực của bản triển khai.

Khi bật chế độ cách ly trên runner, mã dự án chạy bằng tài khoản Unix riêng, tách khỏi tiến trình dịch vụ.

:::

Target **Compute Engine (Spark)** chạy các lệnh cần warehouse trong Spark driver. **Compile**, **Preview** và tạo tài liệu đợi phiên Spark sẵn sàng. Lần đầu có thể phải đợi cấp tài nguyên. Để phát triển trên Spark, chọn Compute cho `dev`. Target Compute bổ sung phải có tên `prod` hoặc `production`. Xem [Compute](compute.md) để biết namespace và cách thực thi.

### Nơi ghi bảng

Trong **Project settings** → **General** → **Where tables go**, người có quyền sửa chọn target Federated Query, nguồn Lakehouse và **Folder**, rồi chọn **Save location**. Dòng phía trên trình soạn thảo hiển thị đích theo target.

Với profile do Studio quản lý và connection Federated Query dùng danh tính cá nhân, vị trí phụ thuộc target.

| Target | Bảng, incremental, seed và snapshot | View |
|---|---|---|
| `dev` và các target ngoài production | `$scratch.<folder>__dev_<user>` | Thư mục dự án trong space cá nhân |
| `prod`, `production` | `<source>.<folder>` dùng chung | Thư mục dự án trong space chung |

Schema của model có thể nối thêm vào đường dẫn. Cấu hình `database` của model không đổi nơi ghi bảng. Người chạy production cần quyền ghi vào đích chung.

Studio ưu tiên vị trí trên target, rồi dự án nếu cùng connection, sau đó đến connection. Hãy kiểm tra cảnh báo về `$scratch` dùng chung khi thiếu cấu hình Lakehouse. Nếu tự quản lý `profiles.yml`, hãy kiểm tra trực tiếp đích của từng target trong tệp.

## Làm việc với Git

1. Mở **Source Control**, đọc diff và stage các tệp cùng một thay đổi.
2. Kiểm tra **Staged Changes** rồi chọn **Commit** sau khi nhập thông điệp. Nếu chưa stage tệp nào, thao tác commit bao gồm mọi thay đổi.
3. Đồng bộ nhánh từ remote trước khi chọn **Push** nếu remote có commit mới. Giải quyết conflict, stage bản đã xử lý rồi hoàn tất merge.

Các thao tác ghi của Git cần quyền sửa. Nhánh hiện tại và các thay đổi trong workspace dùng chung cho cả nhóm. Trước khi chuyển nhánh trong **Branches**, thống nhất với người đang sửa. Dùng **Stash changes** để cất thay đổi chưa commit, rồi mở **Stashes** để áp dụng lại. Kiểm tra remote nếu **Pull** hoặc **Push** bị vô hiệu hóa.

PAT và khóa SSH của Git được lưu theo người và dự án. Chỉ `dbt-admin` được khởi tạo repository hoặc thay đổi remote.

## Sao lưu và khôi phục

Trong **Projects**, chọn **Backup** trên thẻ dự án để tải gói chứa mã và cấu hình. Gói loại trừ lịch sử Git, log, `target` và `dbt_packages`. Chọn **Restore from backup** và tải gói lên để tạo dự án mới. Đọc cảnh báo khôi phục, kiểm tra connection, target, biến và lịch trước khi chạy lại.

## Xử lý sự cố

| Hiện tượng | Cách kiểm tra |
|---|---|
| IDE chỉ đọc | Kiểm tra role và mức chia sẻ trên dự án. |
| Compile không tìm thấy source hoặc ref | Kiểm tra tên đã khai báo và package đã cài. |
| Thay đổi nơi ghi bảng không có tác dụng | Kiểm tra target, profile được quản lý và tên đầy đủ của bảng sau lần chạy tiếp theo. |

## Tiếp theo

- [Chạy, kiểm thử và lập lịch dbt](dbt-runs.md).
- [Chuẩn mô hình hóa](modeling-standards.md).
- [Lineage trong Hanas Catalog](../govern/lineage.md).
