---
title: Ontology
sidebar_label: Tổng quan Ontology
sidebar_position: 0
description: Tìm hiểu lớp Ontology, cách chuyển bảng và view thành đối tượng nghiệp vụ để khám phá, phân tích và tích hợp dữ liệu.
---

Ontology của Hanas Data Platform bổ sung ngữ nghĩa nghiệp vụ lên các bảng và view do Federated Query cung cấp. Thay vì bắt đầu từ tên cột hoặc câu SQL, bạn làm việc với khách hàng, tài khoản, giao dịch và quan hệ giữa chúng.

Mục tài liệu này dành cho người thiết kế mô hình nghiệp vụ, người quản trị và người sử dụng dữ liệu. Nhà phát triển có thể dùng cùng định nghĩa để xây dựng ứng dụng qua Ontology API.

## Ontology nằm ở đâu trong kiến trúc?

Ontology giữ định nghĩa đối tượng, ánh xạ dữ liệu, metric và thông tin phát hành trong kho metadata PostgreSQL. Dữ liệu nghiệp vụ vẫn được đọc qua Federated Query; publish ontology không sao chép toàn bộ record vào kho metadata.

```mermaid
flowchart LR
  U["Người dùng hoặc ứng dụng"] --> C["Hanas Console / Ontology API"]
  K["Keycloak: danh tính và role"] --> C
  C --> O["Ontology: định nghĩa và lập kế hoạch truy vấn"]
  O --> M[("PostgreSQL: metadata và revision")]
  O --> Q["Federated Query: thực thi dưới danh nghĩa người dùng"]
  Q --> D[("Bảng và view dữ liệu nghiệp vụ")]
```

Khi bạn lọc một danh sách khách hàng, Ontology xác định object type, property và capability được khai báo. Planner kiểm tra request rồi sinh truy vấn từ các định nghĩa hợp lệ, thay vì nhận SQL tự do từ Query DSL.

Trong cấu hình dùng token exchange, truy vấn chạy dưới danh nghĩa người gọi qua Keycloak. Quyền trên dữ liệu, row access và masking phụ thuộc chính sách được cấu hình tại Federated Query.

:::note Điều kiện

Bản triển khai cần bật mô-đun Ontology. Để đọc record, workspace phải có deployment đang phục vụ và object type phải được ánh xạ vào dataset hợp lệ. Người dùng cần role Ontology phù hợp, đồng thời có quyền đọc dữ liệu tại Federated Query.

:::

## Từ bảng và view đến đối tượng nghiệp vụ

Một view khách hàng có thể cung cấp mã, tên và chi nhánh quản lý. Bạn ánh xạ view này thành object type khách hàng, chọn mã khách hàng làm khóa và khai báo các property.

Một view tài khoản có thể liên kết tới khách hàng qua mã khách hàng. Link type mô tả quan hệ đó, bao gồm cặp cột join và nhãn đọc theo mỗi chiều.

| Lớp | Nội dung | Ví dụ minh họa |
|---|---|---|
| Nguồn dữ liệu | Bảng hoặc view đã có trong Federated Query | View khách hàng và tài khoản |
| Định nghĩa nghiệp vụ | Ý nghĩa, identity và quan hệ của concept | Khách hàng sở hữu tài khoản |
| Mapping | Dataset, cột, khóa và điều kiện join | Mã khách hàng nối sang tài khoản |
| Runtime | Object type, property, link và metric đã phát hành | Danh sách khách hàng và tài khoản liên quan |
| Ứng dụng | Khám phá record hoặc gọi API theo định nghĩa | Lọc khách hàng theo chi nhánh |

Concept có thể được giữ làm từ vựng nghiệp vụ mà chưa cần dataset. Chỉ những định nghĩa có mapping và đáp ứng điều kiện runtime mới cung cấp record để truy vấn.

## Bạn có thể làm gì?

Người thiết kế dùng **Ontology Workspace** để soạn concept, cấu hình mapping và chuẩn bị phát hành. Draft được kiểm tra trước khi admin publish và kích hoạt deployment. Trong Hanas Console, công việc được tổ chức theo project: mở menu **Ontology** > **Explore**, chọn **Open Build** hoặc **Open IDE** trên thẻ project. Admin có thể dùng **Create project**. Các mục **Workbench** và **Governance** hiển thị theo role.

Người dùng nghiệp vụ dùng **Explore** để tìm object type, lọc record và đi theo các quan hệ đã khai báo. Metric được hiển thị theo vị trí và ngữ cảnh mà người thiết kế cấu hình. **Dashboard** (Preview) cho phép bạn nhờ Kapas tạo component và sắp xếp chúng trên một trang cá nhân theo project.

Nhà phát triển dùng API đọc định nghĩa, truy vấn record, tổng hợp dữ liệu hoặc duyệt link. Các ứng dụng cần giữ đúng workspace và danh tính người dùng trong mỗi request.

## Các trang trong mục này

| Trang | Nội dung |
|---|---|
| [Khái niệm Ontology](concepts.md) | Object type, property, link, interface, metric và vòng đời định nghĩa. |
| [Ontology Workspace](workspace.md) | Soạn draft, kiểm tra mapping và phát hành một workspace. |
| [Ánh xạ ontology vào dữ liệu](mapping.md) | Chọn dataset, khóa, property, quan hệ và chính sách ngày. |
| [Metric](metrics.md) | Định nghĩa chỉ số, cấu hình thực thi và vị trí hiển thị. |
| [Khám phá đối tượng](explore.md) | Tìm kiếm, lọc, xem record và khám phá quan hệ. |
| [Action và yêu cầu thay đổi](actions.md) | Gửi yêu cầu, phê duyệt và hiểu giới hạn cập nhật dữ liệu. |
| [Quản trị ontology](governance.md) | Role, release gate, audit, revision và rollback. |
| [Mẫu ontology ngành ngân hàng](industry-templates.md) | Sử dụng mẫu nghiệp vụ và bổ sung mapping cho dữ liệu của bạn. |
| [Dashboard trên dữ liệu ontology (Preview)](dashboard.md) | Nhờ Kapas dựng component, ghép thành trang và chia sẻ tham số giữa các tile. |

## Phạm vi và giới hạn

:::caution Giới hạn hiện tại

Với [action request](actions.md), worker bên ngoài do bạn triển khai xử lý yêu cầu sau khi người duyệt chấp thuận. Hanas chưa cung cấp connector ghi sẵn vào hệ thống lõi. External action (Preview) dùng dịch vụ writeback riêng để tích hợp API nghiệp vụ. Bản Console hiện tại chưa bật chạy external action từ record hoặc dashboard.

:::

Ontology không tự tạo quyền đọc dataset khi bạn publish một object type. Cờ ẩn property và business group cũng không thay thế cơ chế phân quyền dữ liệu.

Các chức năng chat trong IDE và Dashboard cần mô-đun AI Agent và cấu hình Kapas tương ứng.

## Tiếp theo

- Đọc [Khái niệm Ontology](concepts.md) để thống nhất thuật ngữ trước khi thiết kế.
- Thực hiện luồng authoring tại [Ontology Workspace](workspace.md).
- Tích hợp ứng dụng bằng [Ontology API](../develop/ontology-api.md) và [Query DSL](../develop/ontology-query-dsl.md).
