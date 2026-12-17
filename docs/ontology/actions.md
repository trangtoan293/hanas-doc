---
title: Action và yêu cầu thay đổi
sidebar_label: Action
sidebar_position: 6
description: Gửi và duyệt action request, theo dõi worker xử lý và phân biệt với external action gọi API nghiệp vụ.
---

Trong Hanas Data Platform, action mô tả thay đổi đề xuất trên một record, ví dụ cập nhật hạn mức. Trang này hướng dẫn gửi yêu cầu, phê duyệt và theo dõi kết quả xử lý.

| Nhu cầu | Luồng xử lý |
|---|---|
| Đề xuất sửa một record và chờ duyệt | Gửi action request từ record. Worker bên ngoài (tài khoản máy có role `ontology-action-worker`, do bên tích hợp triển khai) nhận yêu cầu đã duyệt và báo kết quả. |
| Gọi API của hệ thống nghiệp vụ | External action (Preview) cần dịch vụ writeback riêng. Bản Console hiện tại chưa bật thực thi. |

## Khái niệm

Một action gồm object type đích, parameters, thay đổi đề xuất và chính sách phê duyệt. Mỗi request lưu giá trị trước thay đổi, thay đổi đề xuất, parameters, revision của ontology và chính sách duyệt tại thời điểm gửi.

Luồng **maker-checker** yêu cầu người khác quyết định thay đổi do bạn gửi. Quy tắc này áp dụng cho cả phê duyệt và từ chối. Phạm vi của người duyệt có thể gắn với giá trị property của record.

| Vai trò | Việc làm |
|---|---|
| Người gửi | Tạo request từ trang chi tiết record, theo dõi và hủy khi còn chờ. |
| Người duyệt | Xem hộp thư phê duyệt, đối chiếu thay đổi, duyệt hoặc từ chối kèm lý do. |
| Bộ xử lý bên ngoài | Tài khoản máy có role `ontology-action-worker`, nhận request đã duyệt, thực hiện và báo kết quả. |

## Vòng đời request

```mermaid
flowchart LR
  P["pending_approval"] -->|"Duyệt"| A["approved_waiting_external"]
  P -->|"Từ chối hoặc hủy"| X["rejected / cancelled"]
  A -->|"Worker nhận"| R["processing"]
  R -->|"Hoàn tất"| C["completed"]
  R -->|"Lỗi"| F["failed"]
  F -->|"Retry"| A
```

1. Người gửi tạo request; trạng thái là `pending_approval`.
2. Người duyệt duyệt hoặc từ chối. Request được duyệt chuyển sang `approved_waiting_external`.
3. Worker bên ngoài nhận request (`processing`), xử lý ở hệ thống nguồn rồi báo hoàn tất kèm tham chiếu ngoài hoặc báo lỗi.
4. Request lỗi có thể được đưa trở lại hàng đợi ngoài bằng thao tác retry.

Trạng thái `completed` ghi nhận kết quả mà worker báo cáo. Nó không tự chứng minh hệ thống nguồn đã thay đổi.

## Các bước dùng

### Gửi yêu cầu

1. Mở trang chi tiết của một record có action.
2. Chọn action, nhập parameters và gửi request.
3. Theo dõi trong danh sách request của record, hoặc trong **Ontology** > **My requests**.

Mục **My requests** tập hợp các yêu cầu bạn đã gửi trong tenant, kèm trạng thái và mã tham chiếu ngoài khi worker cung cấp. Bạn có thể hủy một yêu cầu còn chờ duyệt; nội dung record không thay đổi.

### Duyệt yêu cầu

1. Mở **Ontology** > **Approval inbox**.
2. Đối chiếu project, người gửi, record và bảng giá trị trước và sau thay đổi đề xuất.
3. Chọn **Approve** hoặc **Reject** kèm lý do để người yêu cầu biết cần sửa gì.

Hộp thư chỉ hiện các yêu cầu khớp role và phạm vi Maker-Checker của bạn; danh sách có thể trống dù hệ thống có yêu cầu đang chờ người khác duyệt.

:::note Điều kiện

Để gửi yêu cầu từ Console, bạn cần quyền xem Ontology và một record có action đã được khai báo. Menu **Approval inbox** hiển thị cho người có quyền xem. Quyền quyết định từng yêu cầu do chính sách action xác định.

:::

Nếu yêu cầu đã đổi phiên bản hoặc đã được xử lý, Console báo **The request has changed**. Làm mới danh sách và xem lại yêu cầu còn chờ trước khi quyết định.

## External action (Preview)

External action mô tả lệnh gọi API nghiệp vụ có kiểm soát, chẳng hạn gửi yêu cầu cập nhật thông tin liên hệ. Component trên [Dashboard](dashboard.md) có thể khai báo tên action. Việc lưu component chỉ kiểm tra khai báo, không gửi dữ liệu sang hệ thống nghiệp vụ.

:::note Điều kiện

Cần triển khai dịch vụ writeback riêng và cấu hình kết nối từ Ontology. Action phải được phát hành, đang bật, đúng workspace và cho phép người gọi thực hiện. Bản Hanas Console hiện tại chưa bật chạy external action từ record hoặc tile. Bạn vẫn có thể gửi action request theo quy trình ở trên.

:::

## Dành cho nhà phát triển

Các endpoint request nằm trong nhóm Action trên trang [Ontology API](../develop/ontology-api.md). Worker bên ngoài dùng role `ontology-action-worker` để liệt kê, nhận, hoàn tất, báo lỗi và retry request.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Gọi endpoint thực thi action cũ nhận lỗi | Dùng endpoint gửi request. |
| Request đứng ở trạng thái đã duyệt | Chưa có worker nhận; kiểm tra bộ xử lý bên ngoài. |
| Không thể duyệt request của chính mình | Maker-checker yêu cầu người duyệt khác. |
| Không thấy yêu cầu trong hộp thư | Yêu cầu nằm ngoài role hoặc phạm vi duyệt của bạn. |
| Quyết định bị từ chối vì yêu cầu đã đổi | Làm mới danh sách rồi quyết định lại trên bản mới nhất. |
| Yêu cầu thất bại khi thực hiện | Liên hệ quản trị project và gửi chi tiết lỗi trước khi gửi lại, để tránh thực hiện trùng. |

## Tiếp theo

- [Quản trị ontology](governance.md) cho role và audit.
- [Khám phá đối tượng](explore.md) để mở record.
- [Ontology API](../develop/ontology-api.md) để tích hợp worker.
