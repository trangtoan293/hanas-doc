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

Mô-đun Pipeline và quyền truy cập **Dev Tools** quyết định mục **Pipelines** có xuất hiện hay không. Hướng dẫn này dùng engine Temporal, cần bật engine trong Console và triển khai dịch vụ điều phối cùng Temporal, PostgreSQL. Khi chỉ có engine legacy, **Pipelines** mở canvas gắn với project dbt hoặc Compute. Bộ cài Helm hiện chưa cài dịch vụ điều phối và Temporal, nên bản cài Helm chỉ có engine legacy.

Bạn cần vai trò editor để tạo Pipeline. Editor có **Can edit** được sửa, thử và publish bản nháp. Chỉ chủ sở hữu hoặc quản trị viên được đổi lịch, thông báo, danh tính chạy và xóa Pipeline. Xem [Chia sẻ và thông báo](../govern/sharing.md).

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

**Run now**, lịch và backfill dùng phiên bản đã publish. Để thử bản nháp đã lưu, người có quyền sửa chọn **Run the draft** trong menu cạnh **Run now**. Khi thử riêng một Step, bạn dùng cấu hình đang sửa và đầu vào mẫu từ **Start**. Lần thử không có kết quả từ Step trước và có thể ghi dữ liệu thật.

| Step | Cấu hình chính |
|---|---|
| **Ingestion** | Chọn luồng trong **Ingestion flow**. Step chạy luồng bằng quyền của chủ Pipeline và chờ kết quả. Step sau có thể dùng `rows_written`. |
| **dbt** | Chọn project, command, target và selector phù hợp. Step mới chọn bản đã commit theo mặc định. Xem [Chạy và lập lịch dbt](dbt-runs.md) để biết cách chọn mã chạy. |
| **SQL (Hanas)** / **SQL loop** | Nhập câu lệnh SQL, hoặc nhập truy vấn lấy danh sách và câu lệnh xử lý từng phần tử. |
| **Python** | Chọn project và cấu hình mã hoặc tệp Python. |
| **Spark** | Chọn project Compute và chạy pipeline của project hoặc một tệp `.py`. Có thể truyền tham số và dùng đầu ra như `total_rows` ở Step sau. |
| **Run pipeline** | Chọn Pipeline con cần chạy. |
| **If/else condition** | Đặt tên các nhánh và cấu hình điều kiện dựa trên kết quả các Step trước. |

:::note Điều kiện

Step **dbt** và **Python** cần mô-đun dbt Studio. Step **Ingestion** cần mô-đun Ingestion. Chọn luồng của chủ Pipeline hoặc kiểm tra [quyền chạy trực tiếp](../connect/ingestion-schedules.md) nếu hai chủ sở hữu khác nhau. Nếu **Spark** bị vô hiệu hóa, xem lý do ngay trong menu. Bạn cần mô-đun Compute và role `compute-user` trở lên. Khi thực thi Step, chủ Pipeline cần quyền chạy Compute và mức **Can edit** trên project. Step Spark mặc định dùng đích production. Lịch notebook tạo từ Compute truyền giá trị widget cho tệp `.ipynb`. Xem [Compute](compute.md).

:::

## Đầu vào, nhánh và kết quả

1. Trên **Start**, khai báo tham số số `min_rows` và giá trị mặc định để dùng khi chạy theo lịch.
2. Sau **Ingestion**, thêm **If/else condition**. Chọn `rows_written` của luồng, toán tử `≥` và **Variable to compare with** để so sánh với `min_rows` của **Start**. Bạn cũng có thể so sánh với hằng số hoặc đầu ra của Step khác ở phía trước.
3. Nối nhánh đủ dữ liệu tới dbt. Đặt `ELSE` cuối danh sách cho trường hợp thiếu dữ liệu. Pipeline chọn nhánh khớp đầu tiên.
4. Dùng **Insert variable** trong trường hỗ trợ biến. Ở node kết thúc **Returned result**, dùng **Add output** để đặt tên và chọn giá trị cần trả về từ Step trước.

Trong **Task graph**, mỗi dòng **Depends on** chỉ định Step trước và kết quả cần có, chẳng hạn **succeeded**, **failed** hoặc một nhánh. Thông thường mọi dòng phải thỏa mãn. Khi các nhánh hội tụ, trình sửa tự áp dụng quy tắc cho phép bỏ qua nhánh không được chọn nếu có nhánh thành công và không có lỗi.

### Thao tác trên canvas

Trong **Advanced canvas**, nhấp chuột phải vào node hoặc mũi tên để mở menu thao tác. Kéo Step vào Group để di chuyển cùng nhau. Mũi tên vào Group nối đến mọi Step không có đầu vào nội bộ. Mũi tên ra xuất phát từ mọi Step không có đầu ra nội bộ. Chẳng hạn, hai Step độc lập trong Group cùng nhận phụ thuộc đầu vào. Step sau Group chờ kết quả của cả hai.

Khi chạy trên canvas, xem trạng thái cập nhật trên node và mở bảng lần chạy để theo dõi tiến độ. Trong **Runs**, chọn lần chạy và Step, rồi mở **Output** để xem giá trị đã trả về.

## Retry và chạy lại một phần

Trong **Retries & timeout**, bật **Retry on failure** cho lỗi tạm thời. **Max attempts (incl. the first)** tính cả lần đầu. Đặt khoảng chờ và timeout mỗi lần thử. Mũi tên **on failure** dẫn tới bước xử lý lỗi khi Step đã thất bại và không còn lượt thử áp dụng.

**Re-run** tạo lần chạy mới. Kiểm tra và sửa tham số trước khi xác nhận. Pipeline có thể dùng lại kết quả thành công nếu cấu hình, phụ thuộc và kết quả upstream đủ điều kiện.

:::caution Giới hạn hiện tại

Đổi tham số vẫn có thể giữ kết quả cũ. Nếu đổi ngày dữ liệu, dùng **Rerun from here** tại Step đầu tiên cần tính lại để chạy lại cả các Step phụ thuộc. Kiểm tra nguy cơ ghi trùng trước khi chạy.

:::

## Lịch và thông báo

1. Mở **Tasks** và bật **Schedule & notifications** nếu bảng bên cạnh đang ẩn.
2. Trong **Schedule**, chọn **Add schedule** hoặc **Edit**.
3. Chọn tần suất hoặc nhập biểu thức cron. Đặt khoảng ngày và cách xử lý khi run trước còn chạy nếu cần.
4. Chọn **Save**.
5. Kiểm tra múi giờ và thời điểm chạy tiếp theo trong phần tóm tắt. Trình sửa lịch của Console lưu lịch theo múi giờ mặc định của engine.
6. Trong **Notifications**, chọn **Add recipient** hoặc **Edit** để đặt người nhận và sự kiện. Xem [Chia sẻ và thông báo](../govern/sharing.md) để cấu hình email, Teams hoặc webhook.

**Backfill** cho phép xem trước các mốc theo lịch trong một khoảng thời gian rồi xác nhận chạy bù. Pipeline cần có lịch cron và bản đã publish. Nếu **Start** có đầu vào bắt buộc, hãy đặt giá trị mặc định để lịch chạy được.

**Schedule with a Pipeline** trong Ingestion và dbt Studio mở **Pipelines** và giữ nguyên lịch riêng. Khi chuyển sang Pipeline, đặt luồng về **Manual only** và tạm dừng lịch dbt tương ứng để tránh chạy trùng. [Compute](compute.md) tạo Pipeline một Step Spark khi bạn lưu lịch mới.

:::note Điều kiện

Nếu bật Kapas và có quyền tương ứng, dùng [Pipeline Agent](../kapas/agents.md) để giải thích lần chạy, xem lịch hoặc sửa bản nháp. Kiểm tra thay đổi trước khi publish.

:::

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
| Step bị bỏ qua | Kiểm tra kết quả nhánh và quy tắc **Depends on** của Step. |

## Tiếp theo

- [Chia sẻ và thông báo](../govern/sharing.md)
- [Lịch chạy Ingestion](../connect/ingestion-schedules.md)
- [Chạy và lập lịch dbt](dbt-runs.md)
- [Compute](compute.md)
