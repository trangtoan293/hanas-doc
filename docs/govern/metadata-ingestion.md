---
title: Thu thập metadata
sidebar_label: Thu thập metadata
sidebar_position: 2
description: Tạo source và recipe, kiểm tra kết nối, theo dõi Run History và nạp lại metadata theo sự kiện trong Hanas Catalog.
---

Quản trị viên Hanas Data Platform dùng metadata ingestion để đưa schema, mô tả và lineage từ hệ thống nguồn vào Hanas Catalog. Tính năng [Ingestion](../connect/ingestion.md) nạp dữ liệu vào lakehouse và có thể cung cấp thông tin về bảng vừa ghi cho catalog.

## Khái niệm

| Thành phần | Mô tả |
|---|---|
| Source | Cấu hình thu thập metadata từ một hệ thống nguồn. |
| Recipe | Cấu hình kết nối và phạm vi thu thập của source. |
| Execution | Lần chạy do người dùng yêu cầu, theo lịch hoặc theo sự kiện. |
| Secret | Giá trị nhạy cảm, chẳng hạn mật khẩu hoặc token, được lưu riêng khỏi recipe. |
| Refresh request | Yêu cầu cập nhật metadata cho bảng hoặc project dbt liên quan đến một lần chạy. |

Executor của Hanas Catalog nhận lần chạy, thực thi connector và lập chỉ mục metadata thu được để phục vụ tìm kiếm và trang chi tiết.

## Điều kiện cần

:::note Điều kiện

Bản triển khai cần bật mô-đun Data Governance. Bạn cần quyền admin Data Governance để quản lý source, xem **Run History** và quản lý **Secrets**. Xem [Phân quyền dữ liệu](access-control.md).

:::

## Connector được hỗ trợ

| Loại source | Metadata được thu thập |
|---|---|
| Hanas | Dataset trong các container được chọn của Federated Query trong bản triển khai. |
| Oracle | Metadata do connector Oracle đọc từ cơ sở dữ liệu đã cấu hình. |
| dbt | Metadata từ artifact của project dbt Studio hoặc từ đường dẫn artifact trong recipe. |
| Superset | Dashboard, chart và dataset theo cấu hình thu thập và quyền của danh tính chạy. |

Các loại source khác phụ thuộc vào connector có trong image và danh sách được bật khi triển khai. Recipe thu thập Federated Query có từ trước vẫn có thể được mở để chỉnh sửa. Với source mới cho Federated Query của nền tảng, chọn loại Hanas.

:::note Điều kiện

Source Superset cần mô-đun Analytics, địa chỉ Superset của bản triển khai và connector được bật. Khi không có địa chỉ, loại này biến mất khỏi danh sách tạo source và các lần chạy dùng loại này bị chặn.

:::

:::caution Giới hạn hiện tại

Danh sách connector metadata chặn Iceberg và dbt Cloud. Metadata của bảng Iceberg mà Federated Query quản lý vẫn có thể được thu thập qua source Hanas.

:::

## Tạo source

1. Mở **Data Governance** rồi chọn **Metadata ingestion**.
2. Trong tab **Metadata sources**, chọn **Create Source** và chọn loại source.
3. Tại **Configure Connection**, điền cấu hình. Với source Hanas, chọn container cần thu thập.
4. Nếu connector hỗ trợ, chọn **Test Connection** và đọc báo cáo.
5. Tại **Sync Schedule**, bật lịch và nhập biểu thức cron cùng múi giờ nếu cần chạy định kỳ.
6. Tại **Finish up**, đặt tên rồi chọn **Save** hoặc **Save & Run**.

Ví dụ recipe cho Oracle dùng service name và tham chiếu đến Secret đã tạo. Nếu kết nối theo SID, dùng khóa `database` thay cho `service_name`.

```yaml
source:
  type: oracle
  config:
    host_port: "<host>:1521"
    service_name: "<service_name>"
    username: "<user>"
    password: "${ORACLE_PASSWORD}"
```

### Kiểm tra kết nối báo gì

Với source Hanas, **Test Connection** kiểm tra đăng nhập qua Apache Arrow Flight rồi thực thi một truy vấn metadata. Kết quả đạt khi truy vấn hoàn tất. Báo cáo phân biệt các trường hợp sau.

| Kết quả | Mục cần kiểm tra |
|---|---|
| Kết nối hoặc đăng nhập thất bại | Kiểm tra địa chỉ, cổng Flight và thông tin xác thực của phiên. |
| Đăng nhập thành công, truy vấn metadata lỗi | Xem lỗi truy vấn và kiểm tra quyền đọc metadata. |
| Đăng nhập thành công, truy vấn hết thời gian chờ | Kiểm tra các job đang chạy hoặc đang chờ trong Federated Query, rồi thử lại. |

Connector khác có thể trả kết quả kiểm tra khác. Với source chọn project dbt Studio, bước kiểm tra xác nhận runner tải được manifest hiện có.

### Source dbt

Khi source chọn một project dbt Studio, catalog tải các artifact hiện có trước. Lần chạy thu thập thử gọi `dbt docs generate`, rồi tải lại manifest, catalog và thông tin source. Kết quả test dùng `run_results.json` tải trước bước generate nếu tệp có sẵn. Nếu generate hoặc tải lại thất bại, catalog ghi cảnh báo và dùng bản dự phòng. Manifest là bắt buộc.

:::note Điều kiện

Chạy thủ công dùng token của người bấm **Run**, còn chạy theo lịch hoặc sự kiện dùng tài khoản dịch vụ. Danh tính chạy cần quyền đọc project để tải artifact và quyền chạy lệnh dbt trên project để tự tạo tài liệu.

:::

## Chạy, hủy và rollback

| Thao tác | Mô tả |
|---|---|
| **Run** | Đưa một lần chạy thủ công vào hàng đợi. |
| **Cancel** | Hủy lần chạy đang chờ hoặc yêu cầu dừng lần đang thực thi. |
| **Rollback** | Hoàn tác thay đổi metadata của lần thu thập đã kết thúc, nếu lần chạy đủ điều kiện. |
| Xóa dữ liệu source | Xóa metadata do source thu thập, sau khi xem trước phạm vi. |

Lần chạy source Hanas theo lịch cần PAT dịch vụ trên Federated Query. Lần chạy thủ công dùng phiên người thực hiện. Nếu source đang chạy hoặc rollback, hãy đợi lần đó kết thúc trước khi yêu cầu lần chạy mới.

## Nạp lại metadata theo sự kiện

dbt Studio gửi yêu cầu nạp lại sau lần chạy có kết quả phù hợp, kèm project và các bảng của Federated Query đã ghi thành công. Ingestion lưu bảng đích và lineage sau lần nạp thành công vào đích liên kết với Federated Query; Hanas Catalog định kỳ đọc các thay đổi này từ Ingestion.

```mermaid
flowchart LR
  DBT["dbt Studio"] -->|"Gửi yêu cầu nạp lại"| CAT["Hanas Catalog"]
  CAT -->|"Đọc thay đổi định kỳ"| LOAD["Ingestion"]
  CAT -->|"Đọc metadata trong phạm vi đã duyệt"| QE["Federated Query"]
```

Catalog chỉ nạp lại các bảng nằm trong phạm vi container của source Hanas đã cấu hình. Lần nạp lại thường đọc theo thư mục cha của bảng được báo, và dùng toàn bộ phạm vi của source khi số thư mục vượt giới hạn. Catalog gộp yêu cầu, giới hạn tần suất theo source và bỏ qua bảng vừa được nạp; lần chạy theo sự kiện không dọn metadata cũ.

Với project dbt chưa có source metadata tương ứng, catalog có thể tự tạo source dbt khi xử lý yêu cầu đủ điều kiện. Catalog chờ lần nạp lại source Hanas đang xử lý xong trước khi chạy source dbt.

:::note Điều kiện

Bật bộ lập lịch của Hanas Catalog và cấu hình PAT dịch vụ để thu thập source Hanas theo sự kiện. Với dbt, runner cần kết nối được Hanas Catalog và tài khoản dịch vụ của catalog cần quyền đọc project trong dbt Studio. Với Ingestion, catalog cần kết nối được dịch vụ Ingestion và token tài khoản dịch vụ cần client role `ingest-changes-reader`. Kiểm tra cấu hình của bản triển khai trước khi dựa vào cơ chế nạp lại tự động.

:::

## Run History

Mở **Run History** và chọn một lần chạy để xem trạng thái, thời gian, log và báo cáo thu thập. Lần nạp lại theo sự kiện có nhãn **After an ingestion/dbt run**. Một yêu cầu nạp lại đang chờ xử lý có thể chưa có bản ghi lần chạy.

## Secrets

Trong **Secrets**, tạo giá trị trước khi tham chiếu bằng cú pháp `${SECRET_NAME}` trong recipe. Tên secret chỉ dùng chữ cái ASCII, chữ số và dấu gạch dưới. Danh sách secret chỉ hiển thị thông tin mô tả. Giữ lại khóa mã hóa khi khôi phục catalog để runner còn đọc được các secret đã lưu.

## Giới hạn

:::caution Giới hạn hiện tại

- Recipe kiểm tra các giá trị URL và trường host trong cấu hình connector. Địa chỉ link-local, địa chỉ chưa chỉ định như `0.0.0.0` và địa chỉ multicast bị chặn. Runner kiểm tra lại sau khi thay secret trong recipe.
- Trường đường dẫn tệp cục bộ phải trỏ tới thư mục được quản trị viên cho phép. Với artifact từ xa, dùng URL được connector hỗ trợ, ví dụ `https://`, `s3://` hoặc `gs://`.
- Khi tạo source hoặc đổi `platform_instance`, dùng tối đa 64 ký tự gồm chữ cái ASCII, chữ số, dấu gạch dưới và dấu gạch nối.

:::

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Không thấy **Metadata ingestion** | Kiểm tra mô-đun Data Governance và quyền admin trong phiên đăng nhập. |
| **Test Connection** thất bại | Đọc lý do trong kết quả kiểm tra, rồi kiểm tra địa chỉ, phiên và quyền đọc tương ứng. |
| Source Superset không xuất hiện | Kiểm tra mô-đun Analytics, địa chỉ Superset và danh sách connector được bật. |
| Dataset mới chưa xuất hiện | Kiểm tra phạm vi source Hanas, thông tin xác thực dịch vụ và báo cáo lần chạy. Nếu cần, chạy source thủ công. |
| Chưa thấy lần nạp lại trong **Run History** | Kiểm tra kết nối giữa các dịch vụ, quyền đọc thay đổi và trạng thái của bộ lập lịch. |

## Tiếp theo

- [Tìm kiếm và khám phá tài sản dữ liệu](catalog.md)
- [Lineage](lineage.md)
- [Phân quyền dữ liệu](access-control.md)
