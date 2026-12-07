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
| **SQL Studio** | SQL Copilot | Viết, giải thích và kiểm tra SQL theo ngữ cảnh editor. |
| **dbt Studio**, **Compute Engine** | Project Copilot | Làm việc với project dbt hoặc Compute theo ngữ cảnh project. |
| **Analytics** | Dashboard Copilot | Kiểm tra spec và áp dụng vào dashboard nháp trong Apache Superset. |
| **Ontology Workspace** | Ontology Assistant | Chỉnh sửa file workspace, kiểm tra cấu hình và chạy các bước được cấp quyền. |
| **Ontology** › **Dashboard** | Ontology Dashboard | Soạn và sửa component cho [dashboard Ontology](../ontology/dashboard.md). |
| Các màn hình còn lại | Hanas Analyst hoặc agent mặc định được cấu hình | Hỏi số liệu, tìm bảng và chạy truy vấn đọc theo quyền của bạn. |

Khi bật định tuyến, Kapas có thể đề xuất agent trong lượt đầu của chat mới. Router chọn giữa Hanas Analyst, SQL Copilot, Project Copilot và Dashboard Copilot dựa trên câu hỏi và màn hình. Khi không chắc, panel đưa ra danh sách agent để bạn chọn, và cho phép đổi agent ngay ở lượt đầu. Ontology Workspace và dashboard Ontology giữ nguyên agent được gán.

## Agent bị lọc theo mô-đun

:::note Điều kiện

Panel lọc danh sách agent và đề xuất định tuyến theo các ID template đã ánh xạ. Nếu không còn đề xuất khả dụng, panel dùng agent của màn hình hoặc agent mặc định. Mỗi agent cần kết nối đến dịch vụ mà tool của nó gọi.

:::

| Agent được lọc | Mô-đun cần có |
|---|---|
| Project Copilot | dbt Studio hoặc Compute Engine |
| Dashboard Copilot, Analytics Studio Copilot | Analytics |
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

Skill đi kèm agent cung cấp hướng dẫn nghiệp vụ, ví dụ cách chọn loại chart theo mục đích và hình dạng dữ liệu, bố cục 12 cột, cách hỏi đáp trên dữ liệu dự án, cách đọc và sửa file ontology. Quản trị viên xem và bật skill cho từng agent trong Kapas Console. Có skill trong hệ thống không đồng nghĩa mọi agent đều đang dùng nó.



## Tiếp theo

- [Hỏi đáp dữ liệu](chat-with-data.md)
- [Báo cáo, trích dẫn và lịch chạy](reports-and-schedules.md)
- [Nhúng Kapas vào ứng dụng](../develop/kapas-embed.md)
