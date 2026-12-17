---
title: Hỏi đáp dữ liệu bằng ngôn ngữ tự nhiên
sidebar_label: Hỏi đáp dữ liệu
sidebar_position: 1
description: Cách hỏi số liệu, KPI và SQL với Kapas trong panel AI, luồng xử lý phía sau, cách đọc kết quả và dán ảnh vào câu hỏi.
---

Trong Hanas Data Platform, bạn có thể hỏi Hanas Analyst về số liệu hoặc nhờ SQL Agent kiểm tra truy vấn. Trang này hướng dẫn bạn chọn workspace và đối chiếu kết quả.

## Khái niệm

- **Panel AI**: khung chat bên mép phải Console, mở bằng thẻ **AI Agent**. Panel tự đổi agent theo màn đang mở và giữ lịch sử trò chuyện.
- **Hanas Analyst**: agent trả lời câu hỏi dữ liệu. Agent tìm bảng và cột phù hợp, gọi truy vấn hoặc metric, rồi trả lời bằng tiếng Việt.
- **Metric**: chỉ số đã được khai báo và phát hành trong Ontology. Khi có metric phù hợp, Kapas dựng SQL từ định nghĩa metric thay vì để mô hình tự viết công thức.
- **SQL Agent**: agent hỗ trợ viết, sửa, giải thích và kiểm tra SQL, tự động dùng khi bạn đang ở **SQL Studio**.

## Điều kiện cần

- Tài khoản đăng nhập Hanas qua Keycloak (SSO).
- Bản triển khai có mô-đun `agent` và cờ **Tính năng AI** đang bật.
- Quyền đọc dữ liệu tại Federated Query. Kapas truy vấn bằng quyền của bạn; xem [An toàn](safety.md).
- Với câu hỏi theo metric: workspace Ontology đã publish và có metric liên quan.

## Chọn workspace cho cuộc trò chuyện

Kiểm tra tên agent ở đầu panel và mục **Ontology** bên dưới. Khi có một workspace đã publish, Hanas Analyst tự chọn workspace đó. Nếu có nhiều workspace, kiểm tra lựa chọn có sẵn hoặc dùng **Choose an ontology** trước khi gửi. Kapas giới hạn mọi lần đọc ontology trong chat theo workspace này, kể cả khi bạn nhắc đến project khác.

SQL Agent và Dashboard Agent cho phép chọn **No ontology**. Khi chat đã có tin nhắn, việc thêm, bỏ hoặc đổi workspace sẽ mở chat mới. Trong IDE, Ontology Assistant dùng workspace đang mở. Khi bạn chuyển workspace, lịch sử chat của IDE cũng đổi theo.

## Các bước

1. Đăng nhập Hanas Console bằng SSO, rồi bấm thẻ **AI Agent** ở mép phải màn hình.
2. Panel mở với agent của màn đang mở. Nếu muốn bắt đầu cuộc trò chuyện mới, chọn **New chat**; lịch sử nằm ở nút **Chat history**.
3. Nhập câu hỏi, nêu rõ chỉ số, nhóm theo gì (grain) và **ngày chốt** nếu là số dư tại một thời điểm.
4. Theo dõi phản hồi streaming. Các bước gọi tool hiện ngay trong khung chat; bấm để xem chi tiết từng bước.
5. Đọc câu trả lời kèm bảng nguồn, bộ lọc, đơn vị và các lưu ý. Mở trích dẫn để đối chiếu truy vấn gốc.
6. Dùng **Stop** nếu muốn dừng lượt đang chạy. Agent dừng ở ranh giới an toàn; một số tool đã gọi có thể vẫn hoàn tất.

Nếu bạn đóng panel trong lúc agent trả lời, Hanas Console gửi thông báo khi lượt chat hoàn tất. Mở thông báo để trở lại panel.

## Luồng xử lý

Với câu hỏi như "Tổng dư nợ theo vùng tại ngày chốt X", agent làm theo trình tự sau. Đây là minh họa luồng, không phải kết quả thật.

1. Làm rõ chỉ số, grain và ngày chốt nếu bạn chưa nêu.
2. Tìm metric trong Ontology.
3. Nếu có metric phù hợp, chạy metric với ngày chốt, nhóm và bộ lọc; SQL được dựng từ định nghĩa metric.
4. Nếu chưa có metric, tìm đường dẫn bảng thật, đọc schema, viết SQL và chạy truy vấn chỉ đọc.
5. Trả số liệu cùng bảng nguồn, snapshot, bộ lọc và lưu ý dữ liệu.

```mermaid
sequenceDiagram
  participant U as Người dùng
  participant A as Kapas agent
  participant O as Ontology
  participant Q as Federated Query
  U->>A: KPI, nhóm theo, ngày chốt
  A->>O: Tìm metric và định nghĩa
  O-->>A: Metric, nguồn, quan hệ
  A->>Q: Chạy SQL bằng quyền của người dùng
  Q-->>A: Kết quả và mã job
  A-->>U: Số liệu, nguồn, trích dẫn
```

Compiler metric từ chối hoặc cảnh báo khi thiếu ngày chốt, metric trùng tên hoặc có nhiều đường join. Khi dữ liệu snapshot gần nhất cũ hơn ngày bạn yêu cầu, kết quả kèm cảnh báo.

## Mẹo đặt câu hỏi

| Nên | Tránh |
|---|---|
| "Tổng dư nợ theo chi nhánh tại ngày 30/06" | "Dư nợ bao nhiêu?" |
| Nêu đơn vị, bộ lọc, kỳ cần xem | Để agent tự đoán giá trị mã (ví dụ mã trạng thái) |
| Hỏi tiếp trong cùng phiên để thu hẹp | Dán nhiều câu hỏi độc lập vào một tin nhắn |

Hanas Analyst được hướng dẫn phân biệt số liệu theo kỳ với số dư tại một thời điểm, và không tự dịch giá trị mã. Phần này là chỉ dẫn cho mô hình, không phải ràng buộc cứng; hãy kiểm tra các chỉ số nghiệp vụ nhạy cảm.

## Dán ảnh vào câu hỏi

Bạn có thể dán ảnh trực tiếp vào ô nhập của panel AI, ví dụ ảnh chụp bảng số liệu cần đối chiếu hoặc ảnh màn hình báo lỗi.

1. Sao chép ảnh vào clipboard, rồi dán vào ô chat.
2. Kiểm tra ảnh xem trước. Mỗi tin nhắn nhận tối đa bốn ảnh. Bỏ ảnh thừa hoặc ảnh chứa dữ liệu nhạy cảm trước khi gửi.
3. Gửi kèm câu hỏi như bình thường.

Ảnh được thu nhỏ trước khi gửi để phù hợp giới hạn của mô hình. Nếu tải ảnh thất bại, panel báo lỗi và giữ câu hỏi để bạn thử lại; ảnh của lượt lỗi được gửi lại khi bạn chọn thử lại. Mô hình phải hỗ trợ đầu vào hình ảnh thì tính năng này mới dùng được.

## Hỏi đáp trong SQL Studio

Khi bạn mở panel AI ở **SQL Studio**, agent là SQL Agent. Agent nhận nội dung editor, vùng chọn, context và lỗi job gần nhất do ứng dụng gửi sang. Agent kiểm tra SQL bằng `EXPLAIN`, đề nghị chèn hoặc mở SQL; thao tác trên editor do giao diện thực hiện sau khi bạn xác nhận. Kapas ở màn khác không biết editor đang chứa gì.

Nếu agent đề nghị chạy một câu lệnh ghi dữ liệu, SQL Studio dừng lại chờ bạn xác nhận trước khi chạy.

## Mất kết nối giữa lượt chạy

Nếu đường truyền bị ngắt khi agent đang trả lời, panel hiện thông báo mất kết nối và **chờ** lượt chạy kết thúc phía máy chủ thay vì kết thúc lượt ngay.

- Panel kiểm tra trạng thái cuộc trò chuyện định kỳ trong tối đa khoảng 10 phút.
- Khi lượt chạy xong, panel tải lại toàn bộ nội dung và hiện kết quả.
- Nếu quá thời gian chờ, panel gợi ý mở lại cuộc trò chuyện từ **Chat history** để xem agent đã làm gì.

## Biểu đồ trong hội thoại

Agent có thể trả bảng hoặc biểu đồ ngay trong chat. Đây là hiển thị tạm thời, khác với dashboard lưu trong Superset. Để lưu lại, xem [Báo cáo và lịch chạy](reports-and-schedules.md).

## Giới hạn

:::caution Giới hạn hiện tại

- Không có số đo độ chính xác NL sang SQL được công bố; luôn kiểm tra kết quả quan trọng.
- Truy vấn mặc định thêm `LIMIT 100` khi câu lệnh thiếu LIMIT, và chỉ đọc một số dòng đầu của kết quả. Đây là giới hạn mặc định, không phải trần cứng.
- Tìm kiếm trong Ontology là so khớp chuỗi con, cần đúng dấu tiếng Việt, không phải tìm theo ngữ nghĩa.
- Tổng hợp qua Ontology chỉ trả tối đa 100 nhóm; đừng suy ra "nhóm thấp nhất toàn bộ dữ liệu" từ tập này.

:::

## Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Không thấy thẻ **AI Agent** | Bản triển khai thiếu mô-đun `agent`, hoặc cờ **Tính năng AI** đang tắt | Liên hệ quản trị viên kiểm tra mô-đun và cờ |
| Báo thiếu hoặc hết hạn token Federated Query | Phiên đăng nhập hết hạn | Đăng nhập lại. Kapas không có tài khoản dự phòng cho Federated Query. |
| Agent không tìm thấy bảng | Bạn chưa có quyền hoặc tên không khớp | Cung cấp tên bảng đầy đủ hoặc nhờ quản trị cấp quyền. |
| Agent hỏi lại ngày chốt | Câu hỏi về số dư thiếu thời điểm | Trả lời ngày chốt cụ thể. |
| Panel báo mất kết nối | Mạng hoặc máy chủ gián đoạn | Chờ panel tự tải kết quả, hoặc mở lại cuộc trò chuyện từ **Chat history**. |

## Tiếp theo

- [Báo cáo, trích dẫn và lịch chạy](reports-and-schedules.md)
- [Agent, skill và tool](agents.md)
- [SQL Studio](../query/sql-studio.md)
