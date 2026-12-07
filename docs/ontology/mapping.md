---
title: Ánh xạ ontology vào dữ liệu
sidebar_label: Ánh xạ dữ liệu
sidebar_position: 3
description: Ánh xạ object type, property và link type vào dataset, khóa và điều kiện join; dùng automap, Mapping Studio và agent mapping để tăng tốc.
---

Trong Hanas Data Platform, mapping nối mô hình nghiệp vụ với bảng hoặc view trong Federated Query. Trang này dành cho tác giả ontology cần biến một concept thành object type có thể truy vấn, kèm property và quan hệ.

Mapping có hai lối vào cùng một bản nháp: màn **Connect data** của Workbench theo biểu mẫu, và tab **Mapping** của Project IDE theo sơ đồ bảng – concept.

## Khái niệm

| Thành phần | Mô tả |
|---|---|
| Dataset binding | Đường dẫn của bảng hoặc view mà object type đọc record. |
| Primary key | Một hoặc nhiều cột xác định duy nhất một record. |
| Property mapping | Cột nguồn tương ứng với từng property, kèm kiểu và capability. |
| Link mapping | Một hoặc nhiều cặp cột `source_field` và `target_field` dùng để join hai object type. |
| Grain và date policy | Cách dataset biểu diễn thời gian: không có ngày, snapshot theo ngày hoặc khoảng hiệu lực. |

Dataset binding phải là đường dẫn hợp lệ trong Federated Query. Với khóa gồm nhiều cột, ontology lưu khóa composite và mã hóa giá trị khi cần dùng trong API, nên bạn không tự ghép chuỗi khóa trong ứng dụng.

## Điều kiện cần

- Mô-đun Ontology đã bật.
- Role `ontology-editor` hoặc `ontology-admin` trong workspace.
- Dataset đã tồn tại trong Federated Query và bạn có quyền đọc để kiểm tra schema.
- Concept đã được chọn là cần runtime. Concept chỉ làm từ vựng không cần mapping.

:::note Điều kiện

Một entity cần runtime nhưng thiếu dataset hoặc primary key sẽ chặn phát hành. Release validation báo mã lỗi và vị trí để bạn xử lý.

:::

## Các bước trong Workbench

### 1. Chọn nguồn dữ liệu

1. Từ thẻ project trong **Ontology** > **Explore**, chọn **Open Build**, rồi chuyển sang **Connect data**.
2. Chọn concept cần ánh xạ ở danh sách đối tượng bên trái.
3. Chọn dataset từ danh sách catalog, source, schema, table hoặc view.
4. Kiểm tra đường dẫn bảng và điều kiện lọc nguồn nếu có.

Đề xuất nguồn chỉ là gợi ý dựa trên metadata. Hãy xác nhận grain: một dòng là một khách hàng, hay một khách hàng trong một ngày.

### 2. Ánh xạ property và khóa

1. Gán từng property với một cột nguồn và kiểm tra kiểu dữ liệu.
2. Chọn primary key. Nếu một cột chưa đủ duy nhất, chọn khóa composite.
3. Đặt title property để Explore hiển thị tên dễ đọc cho record.
4. Bật `searchable`, `filterable`, `sortable`, `aggregatable` chỉ khi dữ liệu và nhu cầu sử dụng đáp ứng.
5. Đánh dấu cột bỏ qua nếu bạn không muốn đưa vào object type.

Capability quyết định operation nào được phép trong [Query DSL](../develop/ontology-query-dsl.md). Planner từ chối request dùng property chưa bật capability tương ứng.

Kiểm tra `searchable` và `filterable` sau khi dùng công cụ tự động. Automap đặt các capability này ở trạng thái tắt cho cột mới. Chọn cột tìm kiếm dựa trên nhu cầu dùng truy vấn tiền tố.

### 3. Khai báo relationship

1. Chọn quan hệ ngữ nghĩa giữa hai concept, ví dụ khách hàng sở hữu tài khoản.
2. Chọn cặp cột join. Thêm nhiều cặp nếu khóa gồm nhiều cột, chẳng hạn mã khách hàng và mã đơn vị.
3. Chọn cardinality và nhập nhãn thuận, nhãn ngược.
4. Chọn chiều hiển thị trong sơ đồ record nếu mô hình cho phép.

Hệ thống không đoán join tùy ý. Join mơ hồ hoặc không hợp lệ được báo trong mapping preview. Cardinality chỉ là khai báo; nó không sửa dữ liệu trùng khóa ở nguồn.

### 4. Đặt chính sách ngày

Với dataset snapshot, đặt cột thời gian và chọn `daily_snapshot` làm grain. Date policy có ba giá trị: `none`, `snapshot` và `effective_range`.

| Date policy | Hành vi |
|---|---|
| `none` | Không lọc theo ngày. |
| `snapshot` | Lọc theo ngày được chọn; có thể dùng ngày mới nhất khi không chọn. |
| `effective_range` | Chọn record có khoảng hiệu lực chứa ngày được chọn, cần khai báo cột bắt đầu và cột kết thúc. |

### 5. Xem trước và kiểm tra

1. Chạy **mapping preview** để xem chẩn đoán compile.
2. Xem trước danh sách record, một record cụ thể và sơ đồ theo draft.
3. Chạy **mapping analysis** để biết mức phủ và các đề xuất còn lại.
4. Mở **Check & publish** để validate toàn bộ draft.

Preview đọc dữ liệu bằng danh tính của bạn. Một người dùng khác có thể thấy kết quả khác nếu có row access hoặc masking khác tại Federated Query.

## Tab Mapping trong Project IDE

Tab **Mapping** chia công việc thành hai bước.

### Bước ① Chọn concept cần map

Bước này mang nhãn **Choose concepts to map** trên thanh bước.

Bước này quyết định concept nào có bảng riêng; lựa chọn được lưu ngay vào bản nháp. Thẻ concept có viền liền xanh và dấu ✓ khi cần map, viền nét đứt khi là từ vựng; vòng tím là gợi ý bật, vòng cam là cần xem lại.

Dùng **Scan for suggestions** để đếm mã trên dữ liệu thật, không dùng model. Rê chuột lên thẻ để đọc lý do, rồi dùng **Enable N suggestions** để nhận các gợi ý chắc chắn trong một lần.

### Bước ② Ánh xạ thuộc tính

Bước này mang nhãn **Map attributes** trên thanh bước.

Bước này vẽ bảng nguồn bên trái và concept bên phải; một đường nối là một mapping. Nút **Map N concepts with no table yet** chạy agent cho các concept chưa có bảng. Chọn một concept để xem kết quả kiểm trên dữ liệu, bảng nguồn, property ↔ cột và khóa. Đường nối màu đỏ nghĩa là agent thấy khóa bị trùng; kiểm tra grain trước khi đổi khóa.

Chọn **Advanced** để mở **Mapping Studio** của bảng đó. Bốn bước gồm **Data source**, **Properties**, **Data relationships** và **User experience**. Chuyển bước khi còn thay đổi chưa lưu thì Studio hỏi trước.

## Automap và agent mapping

- **Map with AI** đề xuất và ghi mapping vào draft. Automap ưu tiên giữ binding đã có và có thể điền thêm property hoặc khóa còn thiếu. Kiểm tra kết quả sau mỗi lượt.
- Agent mapping xử lý các vấn đề mà nó có thao tác tương ứng. Agent đề xuất thay đổi, sau đó server kiểm tra và áp dụng các mục hợp lệ vào draft.

Trong màn chọn phạm vi của automap, chọn catalog và schema cần đọc. Nếu chọn tất cả schema, phạm vi sẽ mở rộng trong catalog đã chọn.

:::note Điều kiện

Automap có thể dùng heuristic khi model không khả dụng. Các luồng agent cần dịch vụ AI và cấu hình tương ứng, xem [Ontology Workspace](workspace.md). Bạn có thể dùng **Scan for suggestions** hoặc ánh xạ thủ công khi chưa bật AI.

:::

## Giới hạn

:::caution Giới hạn hiện tại

- Kiểu `array_string` được hiển thị nhưng không hỗ trợ search, filter, sort hoặc aggregate.
- Cờ `hidden` chỉ điều khiển trình bày. Để chặn cột, dùng masking và grant tại Federated Query.
- Concept, business group hoặc shared property type không tự tạo dataset binding, link hay metric.

:::

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Publish báo thiếu dataset hoặc key | Hoàn tất binding và primary key cho entity cần runtime, hoặc chuyển concept về vocabulary. |
| Số record bị nhân lên sau khi bật link | Kiểm tra cặp cột join có duy nhất ở phía đích không; thêm cột vào khóa join. |
| Preview không có record | Kiểm tra quyền đọc, bộ lọc ngày và đường dẫn dataset. |
| Property không dùng được để lọc | Bật `filterable` rồi validate lại draft. |
| Agent báo khóa bị trùng | Đổi sang khóa composite hoặc chọn cột khác; panel mapping ghi cột nào trùng. |
| Chuyển bước trong Mapping Studio bị hỏi | Bước hiện tại còn thay đổi chưa lưu; lưu hoặc bỏ thay đổi trước khi chuyển. |

## Tiếp theo

- Thêm chỉ số tại [Metric](metrics.md).
- Kiểm tra kết quả bằng [Khám phá đối tượng](explore.md).
- Phát hành theo [Quản trị ontology](governance.md).
