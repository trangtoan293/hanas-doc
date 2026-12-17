---
title: An toàn và kiểm soát truy cập trong Kapas
sidebar_label: An toàn
sidebar_position: 4
description: Kapas truy vấn dữ liệu dưới danh tính nào, SQL chỉ đọc được kiểm soát ra sao, vai trò của sandbox, mức phê duyệt tool và các giới hạn quản trị cần biết.
---

Trang này mô tả trung thực cách Kapas bảo vệ dữ liệu và những chỗ bạn không nên giả định. Quản trị viên nên đọc trước khi cấp Kapas cho nhiều người dùng.

## Nguyên tắc

Kapas không tự cấp quyền dữ liệu. Quyền bảng, dòng và cột do Federated Query, Ontology, Superset và dbt Studio quyết định. Kapas cố gắng gọi các dịch vụ này bằng danh tính của bạn; một số nhánh có ngoại lệ, nêu bên dưới.

Việc Kapas có mặt trong Console do hai lớp quyết định: mô-đun `agent` trong bản triển khai và cờ **Tính năng AI**. Quản trị viên tắt cờ thì panel AI và thẻ **AI Agent** biến mất với mọi người dùng ở lần tải lại kế tiếp; quyền truy cập agent của từng người do quản trị viên cấp trong Kapas.

## Danh tính truy vấn

| Tích hợp | Chạy dưới danh tính | Ghi chú |
|---|---|---|
| Federated Query (panel AI) | Người dùng cuối | Kapas dùng token Federated Query của bạn, hoặc đổi token Keycloak của bạn sang token Federated Query (RFC 8693). Thiếu hoặc hết hạn token thì báo lỗi, không có tài khoản dịch vụ dự phòng. |
| Ontology (object, metric, Concept, Mapping) | Người dùng cuối | JWT của bạn được chuyển tiếp; Ontology kiểm tra quyền workspace. |
| Superset | Người dùng cuối | Token của bạn hoặc token đổi cho Superset; Superset phải chấp nhận token này. |
| Knowledge Platform | Người dùng cuối | Đổi token sang audience riêng; phạm vi tìm kiếm do dịch vụ đích giới hạn. |
| Catalog metadata | Có thể là tài khoản dùng chung | Nếu không đổi được token, Kapas đăng nhập bằng một tài khoản dịch vụ. Nhánh này không ghi nhận được từng người. |
| dbt Studio | Người dùng cuối, có ngoại lệ | Khi thiếu token hoặc không phân giải được kết nối, một nhánh dự phòng cũ dùng token của tài khoản dịch vụ. |
| Ứng dụng nhúng (embed) và API đồng bộ | Phụ thuộc ứng dụng host | Xem bên dưới. |

:::caution Giới hạn hiện tại

Với tích hợp nhúng, Kapas không tự động chuyển token Federated Query như Console. Ứng dụng host phải gửi đúng token của người dùng cuối trong request. Nếu host gửi sai hoặc dùng chung một token, truy vấn chạy với quyền đó. Xem [Nhúng Kapas](../develop/kapas-embed.md).

API key của Kapas đại diện cho tài khoản dịch vụ, không đóng vai người dùng cụ thể. Đừng dùng một key chung cho chat của nhiều người dùng.

Job chạy theo lịch không có phiên người dùng; xem [Báo cáo và lịch chạy](reports-and-schedules.md).

:::

Mỗi người dùng có không gian làm việc, lịch sử chat và memory riêng. Kapas phân tách theo từng người dùng, không phải theo tổ chức; các đồng nghiệp không tự động chia sẻ agent hay hội thoại.

## SQL chỉ đọc

Các tool truy vấn của Hanas Analyst và SQL Agent chỉ chấp nhận câu lệnh `SELECT` hoặc `WITH`:

1. Từ khóa thay đổi dữ liệu hoặc quyền (như `INSERT`, `UPDATE`, `DELETE`, `DROP`, `CREATE`, `ALTER`, `TRUNCATE`, `MERGE`, `GRANT`, `REVOKE`) bị chặn.
2. Câu lệnh thiếu `LIMIT` được thêm `LIMIT 100`.
3. `EXPLAIN` chạy trước, rồi mới thực thi; có thời gian chờ cho cả hai bước.

Đây là kiểm tra theo mẫu chuỗi, không phải bộ phân tích SQL đầy đủ, và `LIMIT 100` không phải trần cứng. Lớp bảo vệ thật sự vẫn là quyền của tài khoản bạn tại Federated Query: nếu bạn chỉ có quyền đọc thì không thể ghi dù lệnh vượt qua kiểm tra. Dùng workload management để giới hạn tài nguyên, xem [Engine, queue và điều phối tải](../query/workload-management.md).

Tool ghi vào hệ thống khác (tạo dashboard, sửa metadata, ghi file dbt) tồn tại ở các agent tương ứng và không bị ràng buộc bởi quy tắc chỉ đọc này.

## Sandbox

Có hai lớp khác nhau:

| Lớp | Mục đích | Mặc định trong Helm của Hanas |
|---|---|---|
| Sandbox cấp hệ điều hành cho tool | Giới hạn tool chạy lệnh và file | Chính sách production yêu cầu bật |
| Không gian thực thi từ xa theo người dùng | Chạy mã của agent trong Pod riêng, có giới hạn tài nguyên và mạng | **Tắt** |

Khi không gian thực thi từ xa tắt, bạn không nên mô tả triển khai là đã cách ly mọi người dùng ở mức container. Bật nó cần runtime, lưu trữ và chính sách mạng phù hợp, và chính sách mạng mặc định có thể chặn truy cập các endpoint nội bộ.

Hầu hết agent dữ liệu của Hanas tắt shell, Python, file và trình duyệt trong template. Hanas Analyst khai báo không đầy đủ nên có thể dùng một số tool mặc định như chạy Python; quản trị viên nên rà soát tool bật cho từng agent trong Kapas Console.

Khi bạn chọn một ontology, Kapas dùng workspace của chat cho các tool đọc ontology. Quyền đọc bảng vẫn do Federated Query kiểm tra. Với Pipeline Agent, yêu cầu sửa có thể lưu ngay bản nháp đang mở. Hãy kiểm tra bản nháp trước khi publish.

## Phê duyệt và kiểm soát tool

Mở **Tool Execution Security** dưới ô nhập trong panel AI để chọn mức phê duyệt cho chat hiện tại. Nếu bạn chưa chọn, panel hiển thị mức mặc định của agent.

| Mức | Hành vi |
|---|---|
| **Strict Mode** | Mọi lời gọi tool đều cần phê duyệt. |
| **Smart Mode** | Tool rủi ro thấp tự chạy; tool rủi ro trung bình trở lên cần phê duyệt. |
| **Auto Mode** | Chỉ tool được đánh dấu cần phê duyệt mới hỏi; mặc định của phần lớn agent. |
| **Off Mode** | Không hỏi; lớp kiểm tra phê duyệt bị bỏ qua. |

Một số điểm cần biết:

- Chỉ dẫn "luôn hỏi trước khi tạo" trong prompt chỉ định hướng cho mô hình, không phải cổng bắt buộc.
- **Off Mode** cho mọi lời gọi tool chạy thẳng, không qua chính sách duyệt của Kapas; sandbox vẫn áp dụng. Dịch vụ đích kiểm tra quyền theo danh tính mà tool dùng (xem bảng danh tính ở trên).
- Ứng dụng nhúng nhận sự kiện yêu cầu phê duyệt qua SSE và phải hiển thị cho người dùng, xem [Kapas API](../develop/kapas-api.md).

Nếu cần cổng xác nhận chắc chắn cho thao tác ghi, hãy đặt mức phê duyệt ở cấp triển khai hoặc agent và kiểm thử trước khi dùng thật.

## Guardrails nội dung

Kapas có module guardrails (che PII, kiểm tra đầu vào và đầu ra) và màn hình cấu hình. Mô-đun này tắt theo mặc định và chưa được hỗ trợ chính thức trên luồng chat chính. Đừng xem đây là lớp chặn dữ liệu nhạy cảm.

## Giới hạn quản trị

:::caution Giới hạn hiện tại

- Kapas không chứa chính sách row access hay masking. Cấu hình chúng tại Federated Query, xem [Phân quyền dữ liệu](../govern/access-control.md).
- Bộ nhớ đệm metadata catalog và schema (300 giây) được dùng chung trong một tiến trình và chưa phân theo người dùng. Trong môi trường nhiều người dùng, metadata đã cache có thể được trả cho người dùng khác. Đánh giá rủi ro này trước khi dùng với metadata nhạy cảm.
- Bản triển khai mặc định chạy một replica; giới hạn request và ngân sách token chỉ áp theo tiến trình và là giới hạn mềm.
- Quyền truy cập agent là danh sách chia sẻ do quản trị viên cấp; nếu cơ sở dữ liệu lỗi khi nạp danh sách, hệ thống có thể cho phép truy cập thay vì từ chối.
- Vai trò quản trị lấy từ role Keycloak khi tạo người dùng lần đầu; thay đổi role về sau có thể không đồng bộ ngay. Kiểm tra lại sau khi đổi role, xem [Quản lý người dùng](../operate/user-management.md).
- Có thể bật Langfuse để truy vết; mặc định để trống thì không chạy.

:::

## Khuyến nghị cho quản trị viên

1. Dùng SSO Keycloak cho mọi người dùng Kapas; không dùng tài khoản dùng chung.
2. Giữ quyền dữ liệu chặt tại Federated Query; xem như Kapas có đúng quyền của người dùng đang hỏi.
3. Rà soát tool bật cho từng agent; tắt tool không cần.
4. Đặt mức phê duyệt mặc định phù hợp; hạn chế để người dùng chọn **Off Mode** với agent có tool ghi.
5. Với tích hợp nhúng, kiểm tra host gửi đúng token người dùng cuối.
6. Theo dõi mức dùng token và lịch sử job tại Federated Query để audit.

## Tiếp theo

- [Xác thực và SSO với Keycloak](../operate/identity.md)
- [Cấu hình mô hình AI](../operate/ai-models.md)
- [Phân quyền dữ liệu](../govern/access-control.md)
