---
title: Kapas AI
sidebar_label: Tổng quan Kapas
sidebar_position: 0
description: "Giới thiệu Kapas, trợ lý AI của Hanas Data Platform: panel AI trong Console, agent theo màn hình, hỏi đáp dữ liệu và các giới hạn cần biết."
---

Kapas là trợ lý AI của Hanas Data Platform. Bạn có thể hỏi về dữ liệu, nhờ giải thích SQL hoặc thực hiện tác vụ qua các tool được cấp.

Trong Hanas Console, chọn **AI Agent** ở mép phải để mở panel. Các màn tra cứu đối tượng có thể dùng nút **AI assistant** với ngữ cảnh project Ontology.

## Kapas nằm ở đâu trong kiến trúc?

```mermaid
flowchart LR
  U["Người dùng"] --> C["Hanas Console: panel AI"]
  K["Keycloak: đăng nhập và token"] --> A["Kapas"]
  C --> A
  A --> L["Mô hình ngôn ngữ (LLM)"]
  A --> O["Ontology"]
  A --> Q["Federated Query"]
  A --> S["Superset"]
  A --> D["dbt Studio"]
```

Kapas là một dịch vụ riêng, chạy trong cùng cụm Kubernetes và dùng PostgreSQL (có extension vector) cùng Redis của chính nó. Mỗi người dùng có không gian làm việc riêng cho agent, phiên chat và lịch chạy.

## Panel AI hoạt động thế nào

Panel chọn agent ban đầu theo màn hình. Ví dụ, **SQL Studio** mở SQL Agent, còn **Analytics** mở Dashboard Agent. Xem bảng màn hình, agent và điều kiện theo mô-đun trong [Agent, skill và tool](agents.md).

Ở **Home**, Hanas All Mighty tra bản đồ giao diện để hướng dẫn bạn tìm menu và giải thích nút bị ẩn. Trên **Pipelines** (khi dùng engine Pipeline Temporal), Pipeline Agent giải thích lần chạy, lịch và có thể sửa bản nháp đang mở. Trong IDE của Ontology Workspace, Ontology Assistant làm việc với project hiện tại.

Trước khi gửi, kiểm tra tên agent và mục **Ontology** trên panel. Với Hanas Analyst, mỗi chat chỉ tra cứu một workspace đã publish. SQL Agent và Dashboard Agent có thể làm việc khi bạn chọn **No ontology**.

## Các trang trong mục này

| Trang | Nội dung |
|---|---|
| [Hỏi đáp dữ liệu bằng ngôn ngữ tự nhiên](chat-with-data.md) | Luồng hỏi đáp, cách đặt câu hỏi tốt, đọc kết quả, dán ảnh. |
| [Agent, skill và tool](agents.md) | Các system agent, agent bị lọc theo mô-đun, công cụ mỗi agent được dùng. |
| [Báo cáo, trích dẫn và lịch chạy](reports-and-schedules.md) | Dashboard, trích dẫn số liệu, Cron job và Inbox. |
| [An toàn và kiểm soát truy cập](safety.md) | Danh tính truy vấn, SQL chỉ đọc, sandbox, giới hạn quản trị. |

Liên quan: [Cấu hình mô hình AI](../operate/ai-models.md), [Kapas API và SSE](../develop/kapas-api.md), [Nhúng Kapas](../develop/kapas-embed.md).

## Điều kiện và giới hạn chung

:::note Điều kiện

Panel cần mô-đun Kapas và cờ **AI Features** đang bật. Để gửi câu hỏi, bạn cần phiên Kapas hợp lệ và mô hình AI đã cấu hình. Agent cần dịch vụ đích đang chạy: Federated Query, Ontology, Superset hoặc dbt Studio tuỳ tool. Thiếu dịch vụ đó, agent dùng tool tương ứng sẽ báo lỗi thay vì trả lời.

:::

:::caution Giới hạn hiện tại

Với số liệu quan trọng, mở trích dẫn nếu có rồi đối chiếu câu trả lời với nguồn hoặc kết quả truy vấn.

:::

## Tiếp theo

- Bắt đầu với [Hỏi đáp dữ liệu](chat-with-data.md).
- Quản trị viên: đọc [An toàn](safety.md) trước khi cấp quyền sử dụng rộng.
- Quản trị viên hạ tầng: [Cấu hình mô hình AI](../operate/ai-models.md).
