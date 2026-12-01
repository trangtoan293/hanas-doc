---
title: Pipeline điều phối nhiều bước
sidebar_label: Pipeline
sidebar_position: 3
description: Điều phối các Step Ingestion, dbt, SQL và Spark, đặt lịch và theo dõi từng lần chạy trong Hanas Console.
---

Pipeline trong Hanas Data Platform giúp data engineer chạy nhiều bước xử lý theo thứ tự phụ thuộc trong Hanas Console. Ví dụ, bạn có thể nạp giao dịch, xây dựng mô hình dbt, rồi kiểm tra kết quả trên cùng một lịch.

## Khái niệm

Pipeline là đồ thị có hướng không chu trình (DAG). Mỗi Step là một công việc, điểm rẽ nhánh hoặc điểm trả kết quả. Mỗi run ghi lại phiên bản thực thi, danh tính chạy, trạng thái và kết quả từng Step. Logical date là mốc dữ liệu mà run đại diện, hữu ích khi xử lý bù một giai đoạn.

```mermaid
flowchart LR
    A["Start"] --> B["Ingestion"]
    B --> C["dbt build"]
    C --> D["SQL (Hanas)"]
    D --> E["Returned result"]
```

## Điều kiện cần

:::note Điều kiện

Mô-đun Pipeline và quyền truy cập **Dev Tools** quyết định mục **Pipelines** có xuất hiện hay không. Hướng dẫn này dùng engine Temporal, cần bật engine trong Console và triển khai dịch vụ điều phối cùng Temporal, PostgreSQL. Bộ Helm hiện tại cài engine legacy qua dịch vụ dbt. Khi chỉ có engine legacy, **Pipelines** mở canvas gắn với project dbt hoặc Compute.

Bạn cần vai trò editor để tạo Pipeline. Chủ sở hữu hoặc quản trị viên Pipeline sửa định nghĩa, lịch, thông báo và danh tính chạy. Xem [Chia sẻ và thông báo](../govern/sharing.md) để cấp quyền xem, chạy hoặc nhận quyền sở hữu.

:::

## Tạo và chạy Pipeline

1. Trong **Dev Tools** → **Pipelines**, chọn **Create pipeline**.
2. Đặt tên rồi chọn **Create**.
3. Mở **Tasks** → **Task graph** và chọn **Add task**. Khi thêm bước xử lý, Console nối bước đó sau Step đang chọn hoặc sau **Start** nếu bạn chưa chọn Step.
4. Chọn từng Step để nhập cấu hình và kiểm tra **Depends on**. Dùng **Advanced canvas** nếu bạn cần bố trí và nối các Step trực tiếp.
5. Mở **Checks** và xử lý các lỗi cấu hình.
6. Chọn **Save** để lưu bản nháp.
7. Chọn **Publish** để đưa bản nháp vào sử dụng.
8. Chọn **Run now**, rồi mở run trong **Runs** để theo dõi kết quả.

**Run now**, lịch và backfill dùng phiên bản đã publish. Để thử bản nháp đã lưu, chủ sở hữu hoặc quản trị viên có thể chọn **Run the draft** từ menu cạnh **Run now**. Với Step có nút **Test this task**, bạn có thể chạy riêng Step bằng cấu hình đang sửa cùng tham số mẫu từ **Start**. Lần thử thiếu kết quả từ các Step trước và vẫn thực hiện các thao tác ghi dữ liệu.

| Step | Cấu hình chính |
|---|---|
| **Ingestion** | Chọn luồng trong **Ingestion flow**. Step khởi chạy luồng và chờ kết quả. Step sau có thể dùng `rows_written`. |
| **dbt** | Chọn project, command, target và selector phù hợp. Step mới chọn bản đã commit theo mặc định. Xem [Chạy và lập lịch dbt](dbt-runs.md) để biết cách chọn mã chạy. |
| **SQL (Hanas)** / **SQL loop** | Nhập câu lệnh SQL, hoặc nhập truy vấn lấy danh sách và câu lệnh xử lý từng phần tử. |
| **Python** | Chọn project và cấu hình mã hoặc tệp Python. |
| **Spark** | Chọn project Compute và chạy pipeline của project hoặc một tệp `.py`. Có thể truyền tham số và dùng đầu ra như `total_rows` ở Step sau. |
| **Run pipeline** | Chọn Pipeline con cần chạy. |
| **If/else condition** | Đặt tên các nhánh và cấu hình điều kiện dựa trên kết quả các Step trước. |

:::note Điều kiện

Step **dbt** và **Python** cần mô-đun dbt Studio. Step **Ingestion** cần mô-đun Ingestion và luồng thuộc chủ Pipeline. Để thêm **Spark**, bạn cần mô-đun Compute và quyền chạy Compute. Khi thực thi Step, chủ Pipeline cần quyền chạy Compute và mức **Can edit** trên project. Step Spark mặc định dùng đích production. Xem [Compute](compute.md).

:::

## Nhánh, retry và chạy lại

Trong **Run if**, chọn cách đánh giá các phụ thuộc. **All dependencies succeeded** là mặc định cho Step xử lý mới. Dùng **None failed, at least one succeeded** khi hợp nhất các nhánh điều kiện, **All done (any outcome)** cho bước dọn dẹp, hoặc **At least one failed** để xử lý lỗi. Step nối trực tiếp vào nhánh điều kiện không được chọn sẽ bị bỏ qua. **If/else condition** chọn nhánh khớp đầu tiên. Đặt `ELSE` cuối danh sách để xử lý trường hợp không có điều kiện nào khớp.

Trong **Retries & timeout**, bật **Retry on failure** cho lỗi có thể phục hồi. **Max attempts (incl. the first)** tính cả lần thử đầu. Bạn có thể đặt khoảng chờ, hệ số backoff và timeout mỗi lần thử. Engine kết thúc Step khi vượt timeout hoặc gặp lỗi vĩnh viễn. Nhánh **on failure** chỉ được xét khi Step đã kết thúc với lỗi sau các lần thử áp dụng.

Trong **Runs**, mở run để xem trạng thái, đầu ra và log theo từng lần thử. **Re-run** tạo run mới và tái sử dụng kết quả thành công khi cấu hình Step cùng các phụ thuộc đủ điều kiện giữ lại. **Rerun from here** buộc Step đã chọn và các Step phía sau chạy lại. Hãy kiểm tra thao tác ghi có thể chạy lặp an toàn trước khi thử lại hoặc backfill.

## Lịch và thông báo

1. Mở **Tasks** và bật **Schedule & notifications** nếu bảng bên cạnh đang ẩn.
2. Trong **Schedule & triggers**, chọn **Add schedule** hoặc **Edit**.
3. Chọn tần suất hoặc nhập biểu thức cron. Đặt khoảng ngày và cách xử lý khi run trước còn chạy nếu cần.
4. Chọn **Save**.
5. Kiểm tra múi giờ và thời điểm chạy tiếp theo trong phần tóm tắt. Trình sửa lịch của Console lưu lịch theo múi giờ mặc định của engine.
6. Trong **Notifications**, chọn **Add recipient** hoặc **Edit** để đặt người nhận và sự kiện. Xem [Chia sẻ và thông báo](../govern/sharing.md) để cấu hình email, Teams hoặc webhook.

**Backfill** cho phép xem trước các mốc theo lịch trong một khoảng thời gian rồi xác nhận chạy bù. Pipeline cần có lịch cron và bản đã publish. Nếu **Start** có đầu vào bắt buộc, hãy đặt giá trị mặc định để lịch chạy được.

**Schedule with a Pipeline** trong phần lịch của Ingestion, dbt Studio và Compute mở danh sách **Pipelines**. Bạn tạo và cấu hình Pipeline tại đó. Thao tác mở liên kết giữ nguyên cài đặt lịch riêng. Khi chuyển hẳn việc nạp sang Pipeline, đặt lịch của luồng về **Manual only** để tránh hai lượt chạy trùng nhau.

## Danh tính chạy và service account

**Details** → **Runs as** mặc định là **Pipeline owner**. Chạy tay và chạy theo lịch dùng danh tính này, kể cả khi người bấm chạy là người được chia sẻ quyền. Khi danh tính thay đổi, run đang chạy giữ danh tính đã ghi lúc khởi chạy.

:::note Điều kiện

Quản trị viên đăng ký và kiểm tra Keycloak client trong **Pipelines** → **Service accounts**, rồi chỉ định editor được dùng tài khoản đó. Dịch vụ điều phối cần khóa mã hoá để lưu client secret. Chủ Pipeline hoặc quản trị viên chọn tài khoản được phép dùng trong **Runs as**. Cấp cho tài khoản quyền trên project dbt và dữ liệu mà các Step cần.

:::

:::caution Giới hạn hiện tại

Step Ingestion và Spark cần **Runs as** là **Pipeline owner**. Với hai loại Step này, engine từ chối cấu hình chạy bằng service account.

:::

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Mục **Pipelines** mở canvas cũ | Kiểm tra bản triển khai đã bật engine Temporal và cấu hình dịch vụ điều phối cho Console. |
| Luồng nạp đang tạm dừng hoặc có run hoạt động | Mở luồng để bật lại hoặc kiểm tra lịch riêng và run hiện tại. |
| Không chọn được **Spark** hoặc Step Spark bị từ chối | Kiểm tra vai trò Compute, quyền trên project và danh tính trong **Runs as**. |
| Run theo lịch dùng cấu hình cũ | Kiểm tra bản đã publish trong **Versions**. |
| Step bị bỏ qua | Kiểm tra kết quả nhánh và quy tắc **Run if** của Step. |

## Tiếp theo

- [Chia sẻ và thông báo](../govern/sharing.md)
- [Lịch chạy Ingestion](../connect/ingestion-schedules.md)
- [Chạy và lập lịch dbt](dbt-runs.md)
- [Compute](compute.md)
