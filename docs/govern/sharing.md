---
title: Chia sẻ và thông báo
sidebar_label: Chia sẻ và thông báo
sidebar_position: 6
description: Cấp quyền trên project, luồng nạp và Pipeline, theo dõi lần chạy lỗi và cấu hình nơi nhận thông báo.
---

Trong Hanas Data Platform, bạn có thể cấp quyền trên từng tài sản và xem các lần chạy lỗi trong Hanas Console. Trang này dành cho chủ sở hữu, người vận hành và quản trị viên cấu hình quyền hoặc theo dõi sự cố.

## Chia sẻ project, luồng nạp và Pipeline

:::note Điều kiện

Hộp thoại chia sẻ xuất hiện trên các mô-đun dbt Studio, Ingestion, Compute và Pipeline đã bật. Chia sẻ Pipeline và cấu hình người nhận của Pipeline cần engine Temporal. Để thay đổi quyền, bạn cần mức **Can manage** trên tài sản. Vai trò mô-đun vẫn giới hạn quyền hiệu lực trong dbt Studio và Pipeline.

:::

Các mức quyền kế thừa từ thấp đến cao theo thứ tự `view`, `run`, `edit`, `manage`. Khi bạn nhận nhiều lượt cấp trên cùng tài sản, hệ thống áp dụng mức cao nhất trong phạm vi vai trò của bạn.

| Mức trong Console | dbt project | Ingestion flow | Pipeline | Compute project |
|---|---|---|---|---|
| **Can view** | Xem tệp, Git, tài liệu và lịch sử run. | Xem cấu hình, run và log của luồng. | Xem định nghĩa, lịch, run và log. | Xem mã, run và kết quả. |
| **Can run** | Chạy lệnh dbt và Python. | Chạy ngay, hủy run và tạm dừng luồng. | Chạy, hủy, chạy lại và backfill. | Chạy tệp, pipeline và notebook theo vai trò Compute. |
| **Can edit** | Sửa tệp, thao tác Git và cấu hình lịch. | Sửa cấu hình và bảng của luồng. | Sửa, thử và publish bản nháp. | Sửa tệp và lịch do mình sở hữu. |
| **Can manage** | Quản lý chia sẻ và chuyển project vào thùng rác. | Quản lý chia sẻ và xóa luồng. | Chia sẻ, nhận hoặc chuyển quyền sở hữu. | Quản lý chia sẻ project. |

1. Mở project trong dbt Studio hoặc Compute, luồng trong **Ingestion**, hoặc Pipeline trong **Pipelines**.
2. Chọn **Share** ở phần đầu trang. Nếu chỉ có quyền xem danh sách chia sẻ, mở **Access**.
3. Chọn **User** và nhập tên đăng nhập hoặc email. Chọn người phù hợp trong danh sách gợi ý. Để cấp theo nhóm, chọn **Group** và nhập tên nhóm Keycloak.
4. Chọn mức quyền rồi chọn **Add**.
5. Chọn **Save** để áp dụng. Để đổi hoặc thu hồi quyền, sửa mức hoặc chọn **Remove** ở dòng tương ứng, sau đó lưu.

Người nhận nên mở mô-đun tương ứng ít nhất một lần trước khi bạn thêm họ vào danh sách. Nhóm được đối chiếu với thông tin nhóm trong phiên đăng nhập Keycloak của người nhận.

Dự án dbt mới mặc định cấp **Can view** cho **Everyone with a dbt role**. Pipeline mới mặc định cấp **Can run** cho **Everyone with a Pipelines role**. Khi chỉ muốn chia sẻ với một nhóm, hãy thay lượt cấp chung bằng nhóm trong **Share**. Chỉ thêm nhóm sẽ giữ nguyên quyền của những người khác.

Khi chia sẻ Pipeline, tùy chọn cấp thêm quyền xem cho tài sản mà các Step sử dụng được chọn sẵn. Tùy chọn này cấp **Can view** trên các project dbt và luồng Ingestion mà bạn có quyền quản lý, đồng thời giữ các lượt cấp hiện có. Luồng Ingestion chỉ nhận lượt cấp theo người hoặc nhóm. Nếu việc cấp quyền cho tài sản phụ thuộc báo lỗi, kiểm tra quyền trên từng tài sản. Quyền Pipeline có thể đã lưu thành công. Khi thu hồi quyền Pipeline, kiểm tra và gỡ các lượt cấp trên tài sản phụ thuộc riêng.

## Đổi chủ Pipeline

Chỉ chủ sở hữu và quản trị viên được thay đổi lịch, thông báo, **Runs as** hoặc xóa Pipeline. Người có **Can manage** và vai trò editor có thể chọn **Take ownership** để tự nhận quyền sở hữu. Để chuyển cho người khác, chủ sở hữu, người có quyền quản lý hoặc quản trị viên thực hiện như sau.

1. Chọn **Change owner…** trong menu Pipeline rồi nhập email hoặc tên đăng nhập của chủ mới.
2. Chọn **Check** để kiểm tra vai trò và quyền trên các tài sản mà Pipeline sử dụng. Xử lý cảnh báo trước khi xác nhận bằng **Change owner**.
3. Kiểm tra **Activity**, **Runs as** và danh sách nhận thông báo. Người tạo ban đầu vẫn được ghi nhận.

Lần chạy đang hoạt động giữ danh tính cũ. Lần sau dùng quyền của chủ mới nếu **Runs as** là **Pipeline owner**. Nếu chủ mới không được dùng service account đã chọn, Pipeline chuyển về **Pipeline owner**.

## Theo dõi lần chạy lỗi

Mở chuông **Notifications** để xem lỗi gần nhất trong 24 giờ của từng công việc được theo dõi. Chọn một mục để mở lần chạy hoặc luồng liên quan. Ngoài Ingestion và Compute, chuông hiển thị lỗi của Pipeline bạn sở hữu (khi dùng engine Pipeline Temporal) và các lần chạy dbt bạn khởi động, đặt lịch hoặc thuộc dự án của bạn. Quản trị viên có thể mở rộng phạm vi dbt. Các lệnh tương tác như `compile` và `parse` không nằm trong danh sách lỗi này.

**Home** dùng cùng dữ liệu và chỉ hiển thị các lỗi chưa khắc phục. Nếu một lỗi biến mất khỏi **Home**, hãy mở chuông để kiểm tra thời điểm phục hồi.

Khi cùng công việc chạy thành công sau lỗi, mục lỗi vẫn xuất hiện trong cửa sổ đó và có thời điểm phục hồi theo dữ liệu Console nhận được. Mở chuông đánh dấu các mục đang hiển thị là đã xem trên trình duyệt này. Bạn có thể dùng màn hình lịch sử run khi cần tra cứu đầy đủ.

## Đặt người nhận cho Pipeline

:::note Điều kiện

Dịch vụ điều phối cần bật gửi thông báo. Email dùng máy chủ SMTP của hệ thống. Quản trị viên Pipeline tạo các đích Teams và webhook dùng chung. Chủ Pipeline hoặc quản trị viên chọn người nhận và sự kiện cho từng Pipeline.

:::

Pipeline mới mặc định đăng ký sự kiện **Failure** cho email hợp lệ của chủ sở hữu. Pipeline đã tồn tại có thể hiện cảnh báo nếu chưa có người nhận lỗi. Khi đổi chủ, địa chỉ cũ trong danh sách được thay bằng địa chỉ mới nếu cả hai email có giá trị và địa chỉ mới chưa được đăng ký. Kiểm tra lại danh sách sau khi đổi chủ.

1. Mở Pipeline, chọn **Tasks** → **Schedule & notifications** nếu bảng bên cạnh đang ẩn.
2. Trong **Notifications**, chọn **Add recipient** hoặc **Edit**.
3. Chọn **Email** để nhập địa chỉ, hoặc **Destination** để chọn đích có sẵn.
4. Chọn sự kiện cần nhận. Dùng **Failure** khi run kết thúc với lỗi và **Retries exhausted** khi Step hết lượt thử, kể cả khi Pipeline tiếp tục theo nhánh xử lý lỗi. Có thể chọn thêm **Long-running**, **Missed schedule**, **Deadline missed** hoặc **Success**. Với **Long-running**, nhập ngưỡng thời lượng tính bằng phút.
5. Chọn **Save**.
6. Xem **Recent deliveries** trong hộp thoại thông báo để đối chiếu trạng thái gửi và lỗi gần nhất.

### Tạo đích Teams hoặc webhook

1. Với vai trò quản trị viên, mở **Pipelines** → **Notification destinations**.
2. Chọn **Add destination**.
3. Đặt tên dễ nhận biết cho đích nhận.
4. Chọn **Microsoft Teams** để gửi Adaptive Card hoặc **Webhook (JSON)** để gửi sự kiện dạng JSON.
5. Nhập **Webhook URL** trỏ tới host công khai mà dịch vụ điều phối có thể truy cập.
6. Chọn **Save**.
7. Chọn **Send test** để xác nhận đích nhận được thông báo.

Dịch vụ điều phối mã hóa URL khi lưu nếu quản trị viên đã cấu hình khóa mã hóa. Nếu thiếu khóa, URL được lưu ở dạng văn bản thuần. Sau khi lưu, giao diện chỉ hiển thị thông tin host. Khi chỉnh sửa, để trống URL để giữ địa chỉ đã lưu. Cơ chế lưu này áp dụng cho đích thông báo của Pipeline.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| **Add** không tìm thấy người nhận | Kiểm tra tên đăng nhập hoặc email và yêu cầu người nhận mở mô-đun tương ứng một lần. |
| Người nhận mở được tài sản nhưng thiếu thao tác | Kiểm tra mức chia sẻ và vai trò mô-đun của người nhận. |
| Không nhận được email hoặc webhook | Kiểm tra sự kiện, người nhận và **Recent deliveries**. Nhờ quản trị viên kiểm tra SMTP hoặc dùng **Send test** cho đích webhook. |

## Tiếp theo

- [Điều phối nhiều bước bằng Pipeline](../transform/pipelines.md)
- [Chạy và lập lịch dbt](../transform/dbt-runs.md)
- [Lịch chạy Ingestion](../connect/ingestion-schedules.md)
- [Compute](../transform/compute.md)
