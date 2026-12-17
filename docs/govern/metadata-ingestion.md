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

Source Superset cần mô-đun Analytics và connector đang bật. Nếu bản triển khai không có địa chỉ Superset, Hanas Catalog tự tắt loại source này dù connector nằm trong danh sách cho phép. Bạn không thể tạo, sửa hoặc chạy source Superset khi đó.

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

Với project dbt Studio, catalog tải artifact hiện có, rồi thử chạy `dbt docs generate` trên target chung và tải lại manifest, catalog và thông tin source. Kết quả test lấy từ `shared_run_results.json` của lần chạy chung gần nhất nếu có. Nếu tạo hoặc tải lại tài liệu thất bại, catalog cảnh báo và dùng bản dự phòng. Manifest là bắt buộc.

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

| Nguồn | Cách metadata đến Hanas Catalog |
|---|---|
| Ingestion | Sau khi nạp thành công vào đích liên kết với Federated Query, Ingestion lưu bảng, schema khi có và quan hệ từ bảng nguồn qua luồng đến bảng đích. Runner của catalog định kỳ lấy thay đổi. |
| Compute | Runner của catalog đọc định kỳ danh sách bảng đầu ra, schema và kết quả kiểm tra trong `expectations.yml` từ các lần chạy dùng catalog liên kết. |
| dbt Studio | Với target `prod` hoặc `production`, runner dbt báo project và các model, seed, snapshot đã ghi thành công vào Federated Query. Test đã chạy cũng kích hoạt cập nhật kể cả khi không đạt. Lần chạy dev không gửi yêu cầu này. |

Bảng đích phải thuộc container của một source Hanas đã cấu hình. Khi Ingestion hoặc Compute gửi đủ tên source và cột, catalog có thể tạo metadata cơ bản cho bảng mới mà không cần PAT của Federated Query. Với Ingestion, chủ luồng có thể được ghi làm owner kỹ thuật của bảng mới.

Lần cập nhật này giữ nguyên schema của bảng đã có. Chạy đầy đủ source Hanas để cập nhật cột, bổ sung metadata hoặc thu thập bảng chưa có thông tin cột. Với project dbt chưa có source, catalog có thể tự tạo source không đặt lịch và gộp các yêu cầu theo project.

:::note Điều kiện

Bật bộ lập lịch và cấu hình tài khoản dịch vụ cho runner của catalog. Để đọc thay đổi từ Ingestion và Compute, tài khoản cần kết nối đến từng dịch vụ và client role tương ứng là `ingest-changes-reader` và `compute-changes-reader`. Runner dbt cần kết nối được đến Hanas Catalog. Tài khoản dịch vụ của catalog cần quyền đọc project dbt.

:::

### Khi cập nhật tự động dừng

Mở **Data Governance** › **Metadata ingestion** › **Automatic updates**. Nếu **Metadata sources** có cảnh báo, chọn **See why**. Đối chiếu lần thành công gần nhất, lần kiểm tra gần nhất và chi tiết lỗi của từng dịch vụ.

| Trạng thái | Cách kiểm tra |
|---|---|
| **Working** | Kiểm tra **Update queue** và phạm vi source nếu chưa thấy bảng. |
| **Off** | Kiểm tra địa chỉ dịch vụ và cấu hình tài khoản dịch vụ của runner. |
| **No report** | Kiểm tra runner đã chạy chưa. Với dbt, kiểm tra lần chạy trên target chung và kết nối từ dbt Studio tới catalog. |
| **Failing** | Đọc lỗi kết nối hoặc xác thực. Kiểm tra realm Keycloak khi token bị từ chối, và client role khi thiếu quyền. |

**Update queue** hiển thị số yêu cầu theo loại và thời điểm của yêu cầu cũ nhất. Khi yêu cầu chờ quá 15 phút, xem gợi ý tại dòng tương ứng. Sau khi xử lý, chọn **Refresh** để kiểm tra lại.

## Run History

Mở **Run History** và chọn lần chạy để xem trạng thái, thời gian, log và báo cáo. Lần chạy do sự kiện có nhãn **After an ingestion/dbt run**. Cập nhật trực tiếp metadata cơ bản của bảng không tạo lần chạy source Hanas riêng.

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
| Chưa thấy kết quả test dbt | Kiểm tra target, trạng thái test và **Automatic updates**. Test bị bỏ qua giữ kết quả thực gần nhất. |

## Tiếp theo

- [Tìm kiếm và khám phá tài sản dữ liệu](catalog.md)
- [Lineage](lineage.md)
- [Phân quyền dữ liệu](access-control.md)
