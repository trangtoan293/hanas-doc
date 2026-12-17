---
title: Bảo trì bảng Iceberg với Table Maintenance
sidebar_label: Bảo trì bảng Iceberg
sidebar_position: 4
description: Tìm bảng có nhiều file nhỏ, đặt lịch gộp file và dọn snapshot, kiểm tra lần chạy và khôi phục bảng Iceberg.
---

Trên Hanas Data Platform, bạn dùng Table Maintenance để tìm bảng Iceberg cần xử lý và đặt lịch bảo trì. Nạp dữ liệu thường xuyên có thể tạo nhiều file nhỏ, khiến truy vấn phải mở nhiều file. Snapshot cũ giữ lại các phiên bản dữ liệu để truy vấn lịch sử. Lần ghi thất bại còn có thể để lại file mồ côi mà không snapshot nào tham chiếu.

:::note Điều kiện

Hanas Console cần mô-đun `maintenance` và [dịch vụ bảo trì](../operate/install.md). Quản trị viên có realm role `maintenance-admin` mở **Table maintenance** › **Settings** › **Catalogs** › **Add catalog**. Chọn lakehouse từ **Connections**, dùng Iceberg catalog qua **REST catalog** hoặc **Hive Metastore**. Kiểm tra địa chỉ từ mạng của dịch vụ và nhập lại thông tin xác thực bị che. Đăng ký catalog mới chưa bật bảo trì cho từng bảng.

:::

## Ai có thể sửa lịch

Dịch vụ dùng phiên Federated Query của bạn để xác định phạm vi dữ liệu. Role `maintenance-viewer` cho phép xem mọi catalog. Để sửa lịch, tắt bảo trì hoặc hủy lần gộp file, bạn cần quyền `ALTER` trên bảng hoặc role `maintenance-admin`.

Danh sách kiểm tra quyền trên namespace. Khi mở và lưu bảng, dịch vụ kiểm tra quyền trên chính bảng đó. Nếu chỉ xem được, hãy liên hệ chủ bảng hoặc quản trị viên. **Changed by** cho biết người sửa gần nhất. Người bật bảo trì đầu tiên không tự động trở thành chủ bảng.

:::caution Giới hạn hiện tại

Khi Federated Query không bật kiểm soát truy cập và không trả danh sách quyền, mọi người dùng đều có thể sửa bảo trì trên các bảng mà Federated Query cho họ thấy.

:::

## Tìm bảng cần xử lý

1. Mở **Data Integration** › **Table maintenance** › **Tables**. Chọn **Needs attention** hoặc một nhóm vấn đề để lọc toàn lakehouse.
2. Chọn catalog và **Namespace** để đọc trực tiếp danh sách bảng, kể cả bảng vừa tạo. Chế độ toàn lakehouse dùng kết quả quét nền, mặc định mỗi 30 phút.
3. Chọn tên bảng hoặc **Open details** để mở panel chi tiết trên danh sách. Kiểm tra lần ghi cuối, lịch chạy, **Files**, **Snapshots** và **Schema**. Nếu bên ghi không lưu kích thước file, số liệu này có thể để trống.

| Dấu hiệu | Cách xử lý |
|---|---|
| **Small files** | So sánh kích thước trung bình với kích thước mục tiêu trước khi gộp. |
| **Delete-file debt** | Kiểm tra số delete file và cân nhắc lần gộp **Deep**. |
| **Snapshot build-up** | Đối chiếu tuổi snapshot cũ nhất với thời gian cần giữ để truy vấn lịch sử. |
| **Failed runs** | Mở lần chạy lỗi để đọc nguyên nhân trước khi đổi lịch. |
| **Unreadable** | Kiểm tra lỗi gốc, file metadata và quyền đọc object storage. Các bảng khác trong namespace vẫn hiển thị. |

Nếu có **Data Governance**, bạn cũng có thể xem trạng thái bảo trì trên trang dataset tương ứng. Chọn **Open in Table maintenance** để mở bảng.

## Đặt lịch gộp file và dọn snapshot

Trong panel, chọn **Turn on maintenance** hoặc **Configure** nếu bảng đã bật bảo trì. Hai phần sau hoạt động độc lập. Bạn cũng có thể chọn nhiều bảng có quyền sửa rồi chọn **Configure in bulk**.

### Gộp file

Bật **Compaction** và đặt **Target file size** trong khoảng 16–2048 MB. Mỗi mức có lịch riêng, cách nhau ít nhất 30 phút giữa hai lần của cùng một lịch.

| Mức | Công việc | Lịch gợi ý khi bật |
|---|---|---|
| **Quick** | Gộp file nhỏ mới ghi. | Mỗi giờ |
| **Deep** | Gộp file và áp dụng delete file. | Hằng ngày lúc 02:00 |
| **Full rewrite** | Ghi lại toàn bộ theo kích thước mục tiêu. | **Never** |

Chỉ giao việc gộp file cho một dịch vụ trên mỗi bảng. Nếu engine nạp đã đánh dấu bảng do nó tự gộp, bạn vẫn có thể đặt lịch dọn snapshot.

### Dọn snapshot và file mồ côi

1. Bật **Snapshot cleanup**. Lịch gợi ý trong **Cleanup schedule** chạy mỗi đêm lúc 03:00. Hai lần dọn phải cách nhau ít nhất 60 phút.
2. Chọn kế thừa chính sách catalog hoặc **Specific to this table**. Ví dụ, giữ 7 ngày và ít nhất 30 snapshot sẽ bảo vệ 30 snapshot mới nhất ngay cả khi chúng đã quá 7 ngày. Số lượng tối thiểu được phép đặt là 10.
3. Chỉ chọn **Also remove orphan files** nếu muốn xóa file không còn snapshot nào tham chiếu và đã quá 2 ngày. Tùy chọn này mặc định tắt. Lưu lịch với **Snapshot cleanup** tắt cũng tắt dọn file mồ côi.
4. Nếu cần lịch khác, nhập cron 5 trường. Lịch chạy theo múi giờ của dịch vụ bảo trì, mặc định Asia/Ho_Chi_Minh. Kiểm tra các mốc **Next runs** trước khi xác nhận **Turn on maintenance** hoặc **Save changes**.

Trong **Settings** › **Retention policy**, quản trị viên xem số bảng kế thừa trước khi lưu thay đổi. Bảng đặt giá trị riêng tiếp tục dùng chính sách của bảng. Muốn kế thừa, catalog phải có chính sách.

:::caution Giới hạn hiện tại

Bạn mất khả năng time travel và rollback về snapshot đã hết hạn. Trước khi rút ngắn thời gian giữ, hãy kiểm tra nhu cầu đối soát và khôi phục. Dịch vụ bảo trì hiện hỗ trợ Iceberg format v1 và v2.

:::

## Kiểm tra lần chạy và tài nguyên

Tab **Runs** toàn lakehouse hiển thị lần gần nhất theo từng loại của mỗi bảng. Lọc theo tên bảng, **Failed**, **Running**, **Compaction** hoặc **Snapshot cleanup**. Chọn **Show skipped runs** khi xem tất cả trạng thái. Bảng chưa có snapshot mới sau lần gộp trước có thể được bỏ qua.

Mở **Runs** trong panel bảng để xem lịch sử đầy đủ. Chọn một lần chạy để so sánh số file trước và sau, kiểm tra task lỗi rồi mở **Logs**. Chọn log của driver hoặc task và dùng **Download log** khi có log. Lần bị bỏ qua không tạo log. Bạn có thể dùng **Cancel run** cho lần gộp đang chạy nếu có quyền sửa.

Dùng **Activity** để tra ai đã thay đổi gì và khi nào. **Change history** trong panel giới hạn lịch sử ở bảng đang mở.

Nếu nhiều lần chạy phải chờ, mở **Settings** › **Optimizers** với role quản trị hoặc xem toàn bộ. Kiểm tra nhóm phục vụ catalog, CPU, bộ nhớ và heartbeat. Quản trị viên có thể thêm optimizer cho nhóm do dịch vụ khởi chạy. Với optimizer chạy bên ngoài, điều chỉnh tài nguyên tại nơi triển khai.

## Khôi phục về snapshot cũ

Chỉ `maintenance-admin` được rollback. Phối hợp với các bên ghi dữ liệu vì mọi commit sau snapshot đích sẽ biến mất khỏi phiên bản hiện tại.

1. Trong **Snapshots**, chọn một snapshot trước đó thuộc lịch sử của nhánh `main`.
2. Mở menu thao tác, chọn **Roll back to this snapshot** và kiểm tra lại thời điểm.
3. Chọn **Roll back**. Nếu snapshot hiện tại đã thay đổi, tải lại bảng và xem xét các lần ghi mới trước khi thử lại.

Kiểm tra lại dữ liệu và **Activity**. Thao tác này không hỗ trợ tiến trở lại các commit vừa bỏ qua. Các snapshot đó có thể bị dọn sau này.

## Tiếp theo

- [Bảng Iceberg và time travel](iceberg-tables.md)
- [Phân quyền dữ liệu](../govern/access-control.md)
- [Kiểm tra sức khỏe nền tảng](../operate/health-checks.md)
