---
title: Agent, skill và tool
sidebar_label: Agent, skill và tool
sidebar_position: 2
description: Danh sách system agent của Kapas, agent nào bị lọc khi mô-đun không có trong bản triển khai, công cụ mỗi agent dùng và cách skill hỗ trợ agent.
---

Trong Hanas Data Platform, Kapas tổ chức công việc theo **agent**. Mỗi agent có chỉ dẫn riêng, một tập tool được bật và, nếu cần, các skill đi kèm. Trang này liệt kê các agent hệ thống, cách panel AI chọn agent và nhóm tool chính của chúng.

## Khái niệm

| Khái niệm | Ý nghĩa |
|---|---|
| Agent | Trợ lý chuyên một nhiệm vụ, tạo từ template. |
| Tool | Hành động agent có thể gọi, như đọc schema, chạy truy vấn, tạo chart. |
| Skill | Gói hướng dẫn nghiệp vụ mà agent nạp khi cần (ví dụ cách chọn chart). |
| System agent | Agent do Hanas cung cấp sẵn. Khả năng sử dụng tùy cấu hình và quyền. |

Bạn chỉ thấy và dùng được tool mà template của agent đã bật. Một agent không tự động có mọi quyền của agent khác.

## Agent theo màn hình

| Màn hình | Agent ban đầu | Công việc |
|---|---|---|
| **SQL Studio** | SQL Agent | Viết, giải thích và kiểm tra SQL theo ngữ cảnh editor. |
| **dbt Studio** | Data Modeling Agent | Đọc và sửa file, kiểm tra model trong project dbt. |
| **Home** | Hanas All Mighty | Hướng dẫn thao tác theo bản đồ giao diện. |
| **Pipelines** | Pipeline Agent | Giải thích lần chạy, lịch và sửa bản nháp đang mở. Cần engine Pipeline Temporal. |
| **Analytics** | Dashboard Agent | Kiểm tra spec và áp dụng vào dashboard nháp trong Apache Superset. |
| Ontology Workspace IDE | Ontology Assistant | Chỉnh sửa file workspace, kiểm tra cấu hình và chạy các bước được cấp quyền. |
| **Ontology** › **Dashboard** | Ontology Dashboard | Soạn và sửa component cho [dashboard Ontology](../ontology/dashboard.md). |
| Các màn hình còn lại | Hanas Analyst hoặc agent mặc định được cấu hình | Hỏi số liệu, tìm bảng và chạy truy vấn đọc theo quyền của bạn. |

Panel đợi danh sách agent từ Kapas trước khi gửi tin nhắn đầu tiên đến agent của màn hình. Kiểm tra tên agent ở đầu panel. Trên màn hình chưa có agent riêng, chẳng hạn **Compute Engine**, panel báo khi agent mặc định không nhận ngữ cảnh màn hình.

### Hỏi cách dùng Hanas

Bạn có thể hỏi “Tôi tạo lịch ở đâu?” hoặc dán nguyên thông báo lỗi. Hanas All Mighty tra menu, nhãn nút, quyền và điều kiện hiển thị để chỉ đường theo tên trên giao diện. Agent không thao tác hộ bạn. Hanas Analyst cũng có thể tra bản đồ này khi bạn hỏi cách dùng nền tảng. Câu trả lời hướng dẫn theo menu và không cần địa chỉ nội bộ.

:::note Điều kiện

Quản trị viên có thể chọn **Ask how to use Hanas (Hanas All Mighty)** ở nút dấu hỏi trên panel để mở chat hướng dẫn từ màn hình khác. Chọn **New chat** để trở lại agent của màn hình.

:::

### Làm việc với Pipeline Agent

1. Mở **Pipelines** rồi chọn Pipeline hoặc lần chạy. Agent đọc màn hình lúc bạn gửi câu hỏi và có thể điều hướng đến Pipeline hoặc lần chạy bạn yêu cầu.
2. Hỏi “Bước nào gây lỗi?” để phân biệt lỗi gốc với các bước bị bỏ qua. Agent tra bộ tài liệu của Pipeline để giải thích mã trạng thái, loại lỗi và cảnh báo trước khi chạy lại.
3. Với bước điều kiện (Condition), hỏi vì sao một nhánh được chọn. Đối chiếu giá trị thực đọc từ bước trước với vế so sánh. Trường bị thiếu khác với giá trị bằng 0. Nếu hệ thống bỏ qua việc đánh giá, kiểm tra ghi chú của bước.
4. Hỏi về lịch trong khoảng ngày cụ thể để phân biệt lượt bị bỏ qua, dời lịch và đang chờ. Bạn cũng có thể hỏi Pipeline nào đang lỗi, lịch nào đang tắt hoặc pool nào đã đầy.

Trước khi nhờ agent sửa, lưu hoặc huỷ thay đổi đang dở trong editor, rồi đưa yêu cầu cụ thể, ví dụ “Thêm bước sau bước kiểm tra”. Agent đọc bản nháp đang mở, có thể sửa cấu hình, thêm hoặc xoá bước và mũi tên theo quyền của bạn. Sau khi lưu, agent yêu cầu tải lại bản nháp. Bạn tự kiểm tra, publish và chạy [Pipeline](../transform/pipelines.md).

## Agent bị lọc theo mô-đun

:::note Điều kiện

Panel lọc agent theo ID template và mô-đun đã triển khai. Mỗi tool cần kết nối tới dịch vụ tương ứng.

:::

| Agent được lọc | Mô-đun cần có |
|---|---|
| Data Modeling Agent | dbt Studio |
| Dashboard Agent | Analytics |
| Ontology Assistant, Concept Copilot, Concept Mapping Copilot | Ontology |

Các agent tổ chức tự tạo phụ thuộc cấu hình riêng. Với Catalog Steward, hãy kiểm tra dịch vụ metadata mà agent được cấu hình để gọi.

## Nhóm tool chính

### Federated Query

| Tool | Chức năng |
|---|---|
| Duyệt catalog, tìm đường dẫn bảng | Liệt kê source, space, folder; tìm đường dẫn đầy đủ thay vì đoán tên. |
| Đọc schema | Lấy tên và kiểu cột. |
| Kiểm tra SQL | Dùng `EXPLAIN` để kiểm tra, không trả dữ liệu. |
| Truy vấn an toàn (đơn lẻ hoặc theo lô) | Chạy `SELECT`/`WITH` chỉ đọc. Xem [An toàn](safety.md). |
| Đọc thông tin Reflection, user, role | Chỉ đọc metadata; vẫn tuân theo quyền của bạn. |

### Ontology và metric

| Tool | Chức năng |
|---|---|
| Danh mục object type | Xem danh sách, rồi chi tiết property, link, metric. |
| Truy vấn, tìm kiếm, tổng hợp | Lọc, sắp xếp, tìm theo chuỗi con, group và tính count/sum/avg/min/max. |
| Lấy object, đi theo link | Đọc một object theo khóa chính, đi theo quan hệ đã khai báo. |
| Tìm và chạy metric | Dựng SQL từ định nghĩa metric (đơn giản, tỷ lệ, dẫn xuất) rồi chạy truy vấn chỉ đọc. |
| Tool Concept và Mapping | Đọc ngữ cảnh run, ghi đề xuất, kiểm tra và xử lý blocker. |
| Tool editor Ontology | Đọc, ghi, sửa, xoá, đổi tên file trong workspace; chạy Validate, Compile và từng bước pipeline. |

### BI, catalog và dbt

| Nhóm | Chức năng |
|---|---|
| Superset | Tìm object có sẵn, đọc ngữ cảnh dataset, tạo hoặc sửa dataset, chart, dashboard, layout; dùng template dashboard. |
| Spec dashboard | Mở, đọc, sửa, ghi, hoàn tác spec; kiểm tra rồi áp thành dashboard nháp, kèm ảnh chụp để agent tự đánh giá khi có. |
| Catalog | Tìm asset, xem lineage, kiểm tra độ đầy đủ metadata và độ mới; sửa mô tả, tag, owner, tạo glossary term. |
| dbt | Đọc và ghi file project, xem model và lineage, chạy lệnh dbt, truy vấn warehouse chỉ đọc, dựng và render board. |
| Compute | Liệt kê project, chạy cell notebook, đọc kết quả và lỗi của lần chạy. |

Tool ghi (tạo chart, sửa metadata, ghi file dbt) thay đổi hệ thống thật. Hãy kiểm tra đề xuất của agent trước khi xác nhận; xem [An toàn](safety.md) về giới hạn của cơ chế phê duyệt.

## Mức phê duyệt tool

Dùng nút ở chân ô nhập để xem mức phê duyệt của cuộc trò chuyện. Khi chat chưa chọn mức riêng, panel hiển thị mức mặc định của agent. Xem [An toàn và kiểm soát truy cập](safety.md) trước khi dùng agent có tool ghi.

## Skill

Các template dùng chung cho nhiều ngành. Khi hỏi, nêu rõ thuật ngữ nghiệp vụ, đơn vị và kỳ báo cáo của bạn.

Skill đi kèm agent cung cấp hướng dẫn nghiệp vụ, ví dụ cách chọn loại chart theo mục đích và hình dạng dữ liệu, bố cục 12 cột, cách hỏi đáp trên dữ liệu dự án, cách đọc và sửa file ontology. Quản trị viên xem và bật skill cho từng agent trong Kapas Console. Có skill trong hệ thống không đồng nghĩa mọi agent đều đang dùng nó.



## Tiếp theo

- [Hỏi đáp dữ liệu](chat-with-data.md)
- [Báo cáo, trích dẫn và lịch chạy](reports-and-schedules.md)
- [Nhúng Kapas vào ứng dụng](../develop/kapas-embed.md)
