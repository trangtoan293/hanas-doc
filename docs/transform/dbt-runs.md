---
title: Chạy, kiểm thử và lập lịch dbt
sidebar_label: Chạy và lập lịch dbt
sidebar_position: 2
description: Chọn lệnh, target và mã chạy dbt, đọc kết quả từng node và cấu hình lịch trong Hanas Console.
---

Hanas Data Platform lưu trạng thái, log và artifacts của các lần chạy dbt. Trang này hướng dẫn bạn kiểm tra một lần chạy trong Hanas Console và xác nhận lịch dùng đúng mã.

## Khái niệm

Target chọn cấu hình thực thi trong `profiles.yml`. Selector giới hạn phạm vi tài nguyên dbt, ví dụ theo tên model hoặc tag.

| Lệnh | Mục đích |
|---|---|
| `dbt compile` | Xem SQL sau khi biên dịch. |
| `dbt run` | Build model đã chọn. |
| `dbt build` | Build tài nguyên và chạy test theo thứ tự dependency. |
| `dbt test` | Chạy test đã khai báo. |
| `dbt seed`, `dbt snapshot` | Nạp dữ liệu seed hoặc cập nhật snapshot của dbt. |
| `dbt source freshness` | Kiểm tra độ mới theo cấu hình source. |
| `dbt deps`, `dbt docs generate` | Cài package hoặc tạo artifacts cho tài liệu. |

## Điều kiện cần

:::note Điều kiện

Với role `dbt-editor` trở lên, bạn cần mức **Can run** để chạy hoặc hủy dbt, và **Can edit** để tạo, sửa hoặc xóa lịch. Mức **Can view** cho phép đọc lịch sử và kết quả. Chuẩn bị connection, target và quyền dữ liệu trước khi chạy. Target **Compute Engine (Spark)** cần thêm quyền Compute.

Lịch cron chạy dưới danh tính người tạo. Với connection Federated Query của nền tảng, cần quyền dữ liệu và credential chạy nền còn hiệu lực. Kiểm tra cảnh báo xác thực trên thẻ lịch.

:::

## Chạy và kiểm thử thủ công

1. Mở dự án trong **dbt Studio** và lưu thay đổi.
2. Chọn target dùng để kiểm tra.
3. Chọn lệnh dbt trong IDE. Dùng **Run** cho model đang mở hoặc **Build All** cho toàn dự án.
4. Dùng selector khi chạy qua **Terminal** nếu cần giới hạn phạm vi.
5. Mở **Orchestrate** → **Runs** để kiểm tra trạng thái và kết quả từng node.

Ví dụ các lệnh cho model `fct_transaction` đã có trong dự án. Dấu cộng trước tên model đưa các dependency upstream vào phạm vi build.

```bash
dbt compile --target dev --select fct_transaction
dbt build --target dev --select +fct_transaction
dbt test --target dev --select fct_transaction
```

Khai báo test theo grain của model. Ví dụ dưới đây giả định mỗi dòng tương ứng một giao dịch. Bạn có thể bổ sung kiểm tra quan hệ và tổng tiền theo kỳ khi cần đối soát.

```yaml
version: 2
models:
  - name: fct_transaction
    description: Mỗi dòng là một giao dịch đã chuẩn hóa.
    columns:
      - name: transaction_id
        tests:
          - not_null
          - unique
      - name: account_id
        tests:
          - not_null
```

## Chọn mã cho lịch hoặc bước dbt

| **Code to run** | Mã được lấy khi bắt đầu chạy |
|---|---|
| **Committed version (HEAD)** | Commit HEAD của nhánh hiện tại trong workspace. Các chỉnh sửa chưa commit nằm ngoài lần chạy này. |
| **Working copy** | Nội dung đã lưu trong workspace, kể cả chỉnh sửa chưa commit. |

Lịch và bước dbt mới mặc định chọn HEAD. Biểu mẫu chuyển sang **Working copy** nếu dự án chưa có commit. Runner lấy HEAD cục bộ tại thời điểm chạy, kể cả khi target đặt tên `prod`. Để dùng commit trên remote, đưa commit đó vào nhánh hiện tại của workspace bằng Git trước giờ chạy. Trường **Code to run** chỉ có hai lựa chọn trên. Kiểm tra commit thực thi trong log. Runner dùng thư mục tạm cho HEAD và có thể lấy `dbt_packages` hoặc `profiles.yml` từ workspace nếu commit thiếu chúng.

:::caution Giới hạn hiện tại

Với DuckDB, chọn **Working copy** vì tệp dữ liệu nằm trong workspace. **Compute Engine (Spark)** hỗ trợ HEAD và chạy bản đã commit trên driver riêng.

:::

## Theo dõi và hủy lần chạy

Trong **Orchestrate** → **Runs**, lọc theo dự án, trạng thái, command hoặc khoảng thời gian. Danh sách tự làm mới khi có run đang chạy. Mở một run để xem trạng thái theo ngôn ngữ giao diện và các thẻ trong panel bên.

| Tab | Nội dung |
|---|---|
| **Overview** | Thông tin lần chạy, tiến độ và lỗi nếu có. |
| **Node results** | Trạng thái từng node. Mở rộng một dòng để xem chi tiết như relation và SQL đã biên dịch, nếu có. |
| **Logs** | Log của lần chạy, có cập nhật trực tiếp khi run hoạt động. |
| **run_results.json** | Artifact kết quả, nếu lần chạy tạo được. |

Khi **Runs** nhận thấy một lần chạy trong danh sách vừa thành công, bị hủy hoặc lỗi, chuông sẽ thông báo, trừ khi bạn đang xem chi tiết lần chạy đó. Thông báo chỉ xuất hiện khi trang **Runs** đang mở.

Chọn **Cancel run** khi run đang chạy. Bạn có thể nhập lý do trước khi xác nhận. Chi tiết run đã hủy hiển thị người hủy và lý do nếu đã ghi nhận. Lỗi hoặc hủy giữa chừng có thể để lại dữ liệu đã ghi. Kiểm tra node thành công trước khi chạy lại. Bước dbt trong Pipeline có thể tạo thêm run nếu yêu cầu được gửi lại trước khi Pipeline lưu được mã run, nên hãy kiểm tra lịch sử trước khi thử lại.

## Tạo lịch dbt

1. Mở **dbt Studio** → **Orchestrate** → **Schedules**, rồi chọn **New schedule**.
2. Nhập **Schedule name** và chọn **Project**, **Command**, **Target environment** và **Model selector** theo phạm vi cần chạy.
3. Chọn **Code to run**. Kiểm tra target có hỗ trợ chế độ đã chọn.
4. Chọn **Time zone** và nhập **Cron expression**. Với múi giờ mặc định `Asia/Ho_Chi_Minh`, `0 9 * * *` chạy lúc 09:00 hằng ngày. Kiểm tra các mốc tiếp theo, nhất là với lịch cũ dùng UTC.
5. Điền **Webhook URL** nếu muốn nhận POST khi run theo lịch không thành công.
6. Bật **Active**, chọn **Create schedule** và kiểm tra lần chạy tự động đầu tiên.

Nếu để trống target, lịch và Step dbt trong Pipeline ưu tiên `prod`, rồi `production`. Nếu không có target chung, hãy kiểm tra target mặc định của profile.

Lịch bắt đầu ở mốc cron tiếp theo sau khi runner nhận lịch. **Run now** dùng lệnh, selector, target và **Code to run** đã lưu, nhưng chạy dưới danh tính người bấm. Thẻ lịch ghi nhận lần chạy này và giữ nguyên mốc cron tiếp theo. Kiểm tra lần chạy tự động để xác nhận quyền của người tạo lịch.

:::caution Giới hạn hiện tại

**Pause** và **Resume** trên thẻ lịch có thể đặt lại chế độ mã. Với lịch dùng HEAD, đổi **Active** trong **Edit schedule** và kiểm tra **Code to run** trước khi lưu.

:::

:::note Điều kiện

Khi bản triển khai có Pipeline engine, dùng [**Schedule with a Pipeline**](pipelines.md) để ghép dbt với ingestion, SQL hoặc Compute trong cùng lịch.

:::

## Khi nào dbt bỏ qua model

`dbt run` và `dbt build` so sánh từng node với lần build thành công gần nhất của node đó. Với view và seed, runner kiểm tra định nghĩa, kể cả cấu hình và macro liên quan. Với bảng, incremental và snapshot trên Federated Query, runner còn đối chiếu snapshot Iceberg của đầu vào và đích. Nếu không đọc được snapshot, đầu vào thay đổi hoặc một dependency được build lại, runner thực thi node.

`dbt build` vẫn chạy test của model không đổi trước khi build model phụ thuộc. **Run** trên một model trong IDE luôn yêu cầu build lại. Trong **Terminal**, dùng `--rebuild-unchanged` để bỏ qua tối ưu này hoặc `--full-refresh` khi cần làm mới toàn bộ.

## Xem chất lượng dữ liệu

Mẫu Data Vault có các test `dbt_expectations` cho số dòng, định dạng và tập giá trị hợp lệ. Điều chỉnh ngưỡng theo bảng, rồi chạy `dbt test` hoặc `dbt build`.

1. Mở **dbt Studio** → **Quality** để xem kết quả mới nhất của từng test theo dự án và target. Bật **Include dev runs** nếu dự án có nhiều target và bạn cần xem cả `dev`.
2. Mở test lỗi để so sánh lịch sử từng lần chạy. Đối chiếu cột, số vi phạm và thông báo với SQL của test.
3. Sửa dữ liệu hoặc quy tắc rồi chạy lại riêng test trên cùng target nếu bạn có role dbt editor. Dùng chuông thông báo để mở lần chạy lỗi và kiểm tra lần chạy sau đã khắc phục lỗi hay chưa.

:::note Điều kiện

Khi tích hợp Hanas Catalog, chỉ lần chạy trên `prod` hoặc `production` gửi yêu cầu cập nhật metadata. Runner báo các bảng đã build thành công trên Federated Query. Test đã thực thi, kể cả test lỗi, cũng kích hoạt cập nhật assertion của dự án. Quá trình đồng bộ chạy nền.

:::

:::caution Giới hạn hiện tại

Trường `publish_schema` của lịch chưa thực hiện publish bảng Iceberg. Đặt đích ghi trong cấu hình model và target.

:::

## Xử lý sự cố

| Hiện tượng | Cách kiểm tra |
|---|---|
| Lịch dùng mã cũ | Đối chiếu commit trong log với HEAD của nhánh đang mở trong workspace. |
| Lịch không chạy hoặc lỗi xác thực | Kiểm tra **Active**, cron và múi giờ, lần chạy tiếp theo và credential của người tạo. |
| Run chờ hoặc bị từ chối do tải | Kiểm tra lần chạy đang hoạt động và giới hạn đồng thời của runner hoặc Compute. |

## Tiếp theo

- [dbt Studio](dbt-studio.md).
- [Điều phối nhiều bước bằng Pipeline](pipelines.md).
- [Thu thập metadata](../govern/metadata-ingestion.md).
