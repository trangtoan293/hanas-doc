---
title: Lịch chạy, checkpoint và chạy lại
sidebar_label: Lịch chạy và chạy lại
sidebar_position: 4
description: Đặt lịch cho luồng nạp, đọc watermark theo bảng, theo dõi log và chọn cách khôi phục sau lỗi.
---

Trang này hướng dẫn vận hành luồng nạp trên **Hanas Data Platform** từ **Ingestion Flows** trong **Hanas Console**. Bạn có thể đặt lịch, xem tiến độ theo bảng và chọn cách chạy lại dựa trên lỗi.

## Lịch chạy

Khi tạo luồng hoặc sửa **Run schedule** trong **Configuration**, chọn lịch phù hợp với tốc độ cập nhật của nguồn.

| Lịch | Cách đặt |
|---|---|
| **Manual only** | Mặc định cho luồng mới. Luồng không tự chạy theo lịch. Dùng **Run now**, hoặc giữ chọn **Start the first run now** khi tạo để nạp một lần. |
| **Every 5 minutes**, **Every 15 minutes** | Chạy ở các mốc cố định trong giờ. |
| **Every hour** | Chọn phút chạy trong mỗi giờ. |
| **Daily** | Chọn giờ và phút chạy mỗi ngày. |
| **Custom cron (advanced)** | Nhập biểu thức cron 5 trường hoặc 6 trường. Với 6 trường, trường đầu tiên là giây. |

Lịch dùng múi giờ của dịch vụ Ingestion, mặc định `Asia/Ho_Chi_Minh`. Ví dụ, `15 8 * * *` đặt lịch lúc 08:15 mỗi ngày theo múi giờ đó. Nếu run trước còn chờ, đang chạy hoặc đang huỷ khi đến lượt lịch, dịch vụ bỏ qua lượt đó và tính mốc kế tiếp.

:::note Điều kiện

Cần **Can edit** để đổi lịch và **Can run** để chạy tay, tạm dừng hoặc bật lại lịch. **Schedule with a Pipeline** cần mô-đun Pipelines, engine điều phối hỗ trợ task Ingestion và quyền truy cập **Pipelines**.

:::

**Schedule with a Pipeline** mở **Pipelines**, nơi bạn có thể xếp bước Ingestion trước dbt và bước kiểm tra trên cùng lịch. Liên kết giữ nguyên lịch riêng của luồng. Task Ingestion chạy dưới danh tính chủ Pipeline. Chủ Pipeline cần sở hữu luồng hoặc được cấp **Can run** trực tiếp theo người dùng. Quyền qua nhóm và role quản trị của chủ Pipeline không được truyền vào lần chạy này.

Đối chiếu múi giờ cạnh lịch với **Next run** trên trang luồng. Console hiển thị lần chạy tiếp theo theo giờ của bạn. Trong **Ingestion Flows**, **Also run by** liệt kê Pipeline có cấu hình chạy luồng. Khi chuyển lịch sang Pipeline, chọn **Manual only** để tránh nạp trùng. Không dùng **Pause** cho mục đích này vì luồng tạm dừng cũng chặn Step Ingestion.

Nếu chủ Pipeline khác chủ luồng, Console cảnh báo khi chọn luồng. Hãy kiểm tra lượt cấp trực tiếp và chạy thử trước khi bật lịch. Trong **Runs**, chọn tên Pipeline ở cột nguồn kích hoạt để mở đúng lần chạy điều phối.

## Checkpoint và watermark

- **Checkpoint** lưu trạng thái đọc của engine, chẳng hạn cursor hoặc vị trí trong nhật ký thay đổi. Dịch vụ giữ 10 phiên bản gần nhất cho mỗi luồng. Run tiếp theo dùng checkpoint thành công gần nhất khi chế độ nạp cần đọc tiếp.
- **Complete up to** trong **Tables** hiển thị watermark riêng của từng stream. Giá trị lấy từ thời điểm bắt đầu run thành công gần nhất đã xử lý stream, không lấy từ giá trị cursor lớn nhất hay timestamp trong dữ liệu.
- Run thất bại không ghi checkpoint mới. Các dữ liệu đã commit ở đích vẫn có thể tồn tại. Khi lỗi xảy ra giữa run, kiểm tra bảng đích trước khi chạy lại.
- **Clear destination** thành công đặt lại vị trí đọc và xoá watermark của các bảng bị ảnh hưởng.

## Chạy lại và nạp lại

| Thao tác | Tác dụng |
|---|---|
| **Run now** | Đưa một run vào hàng chờ. Nút bị tắt khi đang tạm dừng hoặc còn run hoạt động. |
| **Pause** | Dừng lịch và huỷ run đang chờ. Run đã bắt đầu không nhận yêu cầu huỷ từ thao tác này. |
| **Turn schedule back on** | Bật lại lịch của luồng đã tạm dừng hoặc ở trạng thái lỗi, đồng thời đặt bộ đếm lỗi liên tiếp về 0. |
| **Cancel** | Huỷ run đang chờ hoặc gửi yêu cầu dừng đến run đang chạy. Dữ liệu đã commit được giữ. Nếu log cho thấy engine đang lỗi, run có thể giữ trạng thái thất bại và nguyên nhân. |
| **Reload all** | Nạp lại với trạng thái đọc ban đầu. OLake dọn bảng đích trước khi đọc lại theo chế độ đã cấu hình. |
| **Clear destination** | Với OLake, xoá dữ liệu bảng đã chọn và đặt lại vị trí đọc. Thao tác này không nạp dòng mới. Run nạp sau xử lý các bảng đó từ trạng thái ban đầu. |
| **Add tables** | Bổ sung bảng để lần chạy sau xử lý theo cấu hình mới. Các bảng còn lại tiếp tục từ checkpoint khi chế độ nạp hỗ trợ. |

:::caution Giới hạn hiện tại

**Reload all** bị tắt trong Console đối với Debezium và T24. Với Kafka, **Clear destination** áp dụng cho toàn bộ bảng của luồng vì các topic dùng chung consumer group. Khi nạp lại, Kafka chỉ còn các bản tin trong thời hạn lưu giữ.

:::

Với OLake, một số chỉnh sửa, như đổi cursor, khoá hoặc phân vùng, đánh dấu bảng cần dọn và nạp lại. Kiểm tra danh sách bảng bị ảnh hưởng trước khi lưu.

Để dọn một số bảng OLake, mở **Tables**, đánh dấu bảng rồi chọn **Clear destination**. Để dọn tất cả bảng đang bật, chọn **More actions** → **Clear destination**. Kiểm tra danh sách trong hộp thoại trước khi xác nhận. Chờ thao tác hoàn tất, kiểm tra watermark rồi mới dùng **Run now**. Luồng cần ở trạng thái không tạm dừng và không có lần chạy hoạt động.

## Theo dõi hàng chờ, log và audit

Dịch vụ phân run vào hai lane với số worker riêng. **Table copy** dùng lane batch. **Change log (CDC)** dùng lane stream sau khi các bảng đã có watermark. Lần đầu, run có bảng mới hoặc bảng cần nạp lại, **Reload all** và **Clear destination** đi qua lane batch. CDC và Kafka đọc theo từng run. Khi tạm dừng, theo dõi WAL, binlog hoặc retention của topic để phát hiện nguy cơ mất phần thay đổi chưa đọc.

Trong **Runs**, xem nguồn kích hoạt, trạng thái, thời lượng và số dòng đã ghi. Với run của luồng đọc nhật ký, nhãn **Changes only** và **Full load** phản ánh lane của run. Mở **View log** để xem số dòng theo bảng và thống kê khi engine cung cấp. Bạn có thể tìm trong log, lọc **Errors** hoặc **Warnings**, và chọn **Go to first error**. Tab **Activity** ghi thao tác trên luồng cùng người thực hiện nếu có thông tin.

Thời gian trong trình xem log theo múi giờ trình duyệt. Log gốc dùng UTC. Khi đối chiếu **Activity** với log, so sánh thời gian, người thực hiện và thao tác như đổi lịch hoặc yêu cầu nạp lại.

**Download full log** tải log còn lưu. Mặc định, lịch sử run được dọn sau 14 ngày, hoặc sau 1 ngày đối với run thành công không ghi dòng. Run gần nhất và run được checkpoint tham chiếu có thể được giữ lâu hơn. Log đầy đủ có kỳ dọn riêng 30 ngày và có thể bị xoá sớm cùng lịch sử run. Nếu chỉ còn log đuôi, bản tải xuống chứa tối đa 200 dòng cuối.

## Phân biệt lỗi, chờ và thử lại

Trong **Ingestion Flows**, lọc **Needs attention** để tìm luồng lỗi liên tiếp hoặc lỗi trong 24 giờ gần nhất chưa có lần thành công sau đó. Xem **Status** và số lần lỗi trên trang chi tiết, kể cả khi lịch vẫn bật.

- Nếu run đang thử lại, kiểm tra số lần thử, lỗi trước đó và mốc thử tiếp theo. Chờ đến mốc đó trước khi can thiệp.
- Nếu thiếu worker, kiểm tra lane được nêu trong thông báo. Run vẫn xếp hàng cho tới khi có worker phục vụ lane đó.
- Khi run đã lỗi và hết lượt thử, kiểm tra nguyên nhân trước khi chạy lại.

:::note Điều kiện

Với **Can edit**, mở **Configuration** và nhập URL HTTP(S) không chứa tên đăng nhập hoặc mật khẩu vào **Failure webhook (optional)**. Dịch vụ phải truy cập được URL này. Dịch vụ gửi JSON khi lỗi đã hết lượt thử hoặc khi run chờ quá 5 phút vì lane không có worker. Cảnh báo thiếu worker chỉ gửi một lần cho mỗi run. Để tắt webhook riêng, xóa URL rồi lưu. Webhook chung của dịch vụ vẫn hoạt động nếu đã cấu hình.

:::

## Xử lý sự cố

Mở **View log** của run thất bại. Nếu có **Root cause**, đối chiếu phần tóm tắt với các dòng log ngay trước lỗi. Sau khi sửa nguyên nhân, dùng **Run now** để thử một lần. Dùng **Turn schedule back on** nếu lịch đã dừng vì lỗi.

| Dấu hiệu | Cách xử lý |
|---|---|
| Run hiện thời điểm thử lại | Với lỗi đủ điều kiện, dịch vụ mặc định thử tối đa 3 lần tính cả lần đầu. Khoảng chờ bắt đầu từ 1 phút và tăng gấp đôi. Lỗi cấu hình được nhận diện là không thể khắc phục bằng retry, thao tác clear thất bại và yêu cầu huỷ không được thử lại. |
| Luồng báo lỗi liên tiếp | Sau 5 lần thất bại liên tiếp được worker xử lý, dịch vụ dừng lịch. Kiểm tra lỗi trước khi thử lại hoặc bật lịch. |
| Không có worker cho lane | Nhờ quản trị viên kiểm tra `WORKER_THREADS` hoặc `WORKER_STREAM_THREADS` tương ứng. Nếu run chờ quá 5 phút vì lane thiếu worker, dịch vụ gửi cảnh báo khi đã cấu hình webhook. |
| Worker ngừng phản hồi | Kiểm tra pod và log dịch vụ. Run mất heartbeat được đánh dấu lỗi sau khi hết lease và bộ quét phát hiện. Lần chạy tiếp theo có thể dùng checkpoint đã lưu. |
| Lỗi quyền, kết nối hoặc CDC | Kiểm tra mạng, thông tin kết nối và điều kiện phía nguồn. Chủ kết nối có thể cập nhật cấu hình trong **Configuration**. |
| Kafka báo `consumer_group_id mismatch` | Kiểm tra retention trước khi dùng **Reload all**, vì thao tác nạp lại sẽ dọn bảng đích. |

## Tiếp theo

- [Nạp dữ liệu vào lakehouse (Ingestion)](./ingestion.md)
- [Pipeline](../transform/pipelines.md)
- [Xử lý sự cố](../operate/troubleshooting.md)
