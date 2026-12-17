---
title: Làm quen Hanas Console
sidebar_label: Làm quen Console
sidebar_position: 4
description: Các khu vực của Hanas Console, điều kiện hiển thị và cách dùng các nút điều hướng chung.
---

Hanas Console là giao diện web của Hanas Data Platform. Trang này giúp bạn tìm đúng khu vực làm việc, mở tour hướng dẫn và theo dõi lỗi từ những lần chạy bạn được phép xem.

## Điều kiện hiển thị menu

:::note Điều kiện

Console hiển thị các khu vực theo mô-đun của bản triển khai, cờ tính năng và quyền của bạn. Nếu bạn mở liên kết đến một mô-đun chưa được triển khai, Console hiển thị thông báo và cung cấp nút để về **Home**.

:::

| Khu vực | Điều kiện hiển thị |
|---|---|
| **Data Governance** | Có mô-đun quản trị và bật **Data Governance** trong **Settings** › **System** › **Preferences**. Cờ mặc định tắt khi chưa được cấu hình. |
| **Connections**, **Ingestion Flows** | Khi xác định được role SSO, cần `hanas-editor`, `hanas-admin` hoặc quyền quản trị Federated Query. **Ingestion Flows** còn cần mô-đun Ingestion. |
| **Table maintenance** | Có mô-đun `maintenance`. Dịch vụ kiểm tra quyền sửa trên từng bảng. |
| **Platform health** | Quản trị viên Federated Query hoặc tài khoản có [role kỹ thuật dữ liệu](../operate/health-checks.md). |
| **Pipelines**, **dbt Studio**, **Compute Engine** | Có mô-đun tương ứng, cờ **Develop** đang bật và tài khoản có quyền truy cập công cụ phát triển. |
| **Ontology** | Có mô-đun Ontology và bật **AI Features**. Trong phiên SSO đã xác định được role, tài khoản cần role Ontology. |
| **Analytics** | Có mô-đun Analytics. Trong phiên SSO đã xác định được role, tài khoản cần role Analytics. |
| **AI Agent** | Có mô-đun Kapas và bật **AI Features**. Quyền trong Ontology có thể giới hạn panel theo màn hình. |
| **Overview**, **Engine**, **Settings** | Tài khoản quản trị. |

Quyền thực hiện một thao tác vẫn do dịch vụ đích kiểm tra. Chẳng hạn, mở được **SQL Studio** chưa đủ để tạo view trong một workspace.

## Các khu vực chính

Bảng liệt kê các nhóm và mục theo thứ tự trên thanh menu bên trái. Rê chuột hoặc đưa focus bàn phím tới một mục để xem các mục con, nếu có. Dùng nút ở mép thanh menu để mở rộng hoặc thu gọn. Console ghi nhớ lựa chọn trong trình duyệt.

| Nhóm | Mục | Bạn làm gì |
|---|---|---|
| **Start** | **Home** | Xem các chỉ số, mở lối tắt và tiếp tục công việc gần đây. |
| **Data Integration** | **Connections** | Xem lakehouse, object storage và database. Chọn **New Source** để thêm kết nối hoặc mở một nguồn để duyệt bảng. |
| **Data Integration** | **Data Governance** | Tìm tài sản trong Hanas Catalog. Mở **Glossary**, **Tags** hoặc **Metadata ingestion** nếu có quyền quản lý nạp metadata. |
| **Data Integration** | **Ingestion Flows** | Chọn nguồn và lakehouse đích từ **Connections**, tạo luồng nạp và theo dõi lần chạy. |
| **Data Integration** | **Table maintenance** | Tìm bảng cần [bảo trì](../query/table-maintenance.md), đặt lịch gộp file và dọn snapshot. |
| **Data Integration** | **Pipelines** | Mở danh sách Pipeline. Các màn hình điều phối phụ thuộc engine triển khai. |
| **Semantics** | **Ontology** | Mở **Explore**, **Dashboard**, **My requests** hoặc **Approval inbox**. **Workbench**, **Governance** và **Settings** xuất hiện theo role. |
| **Dev Tools** | **SQL Studio** | Viết và chạy SQL, lưu view, quản lý workspace và folder từ cây dữ liệu. |
| **Dev Tools** | **dbt Studio** | Mở **Projects**, **Explore**, **Orchestrate** hoặc **Quality** để phát triển model và theo dõi chất lượng. |
| **Dev Tools** | **Compute Engine** | Làm việc với project PySpark, notebook, lần chạy Spark và luồng streaming. |
| **Analytics** | **AI Agent** | Mở Kapas để làm việc với agent và công cụ được cấp quyền. |
| **Analytics** | **Analytics** | Mở Apache Superset để làm việc với dataset BI, chart và dashboard. |
| **Operations** | **Overview** | Xem tổng quan vận hành và **Action Center**. |
| **Operations** | **Platform health** | [Theo dõi dịch vụ](../operate/health-checks.md), lần chạy lỗi và cảnh báo. |
| **Operations** | **Engine** | Mở **Monitor**, **Nodes**, **Engines**, **Queues**, **Routing** hoặc **Reflections**. |
| **System** | **Settings** | Mở trang thẻ cấu hình. |

## Home và Overview

**Home** có **My SQL queries (last 24 h)**, **Connected Sources** và **Datasets Cataloged** khi bật Data Governance. **My SQL queries (last 24 h)** đếm job của bạn trong 24 giờ gần nhất. **Your Recent Activity** có ba tab **All**, **Jobs** và **Projects**. Dùng **My Jobs** để mở lịch sử truy vấn đã lọc theo tài khoản của bạn.

Khi có lỗi chưa phục hồi trong 24 giờ, **Home** hiển thị tối đa 5 mục. Chọn một mục để điều tra hoặc mở chuông **Notifications** để xem thêm. Xem [Chia sẻ và thông báo](../govern/sharing.md).

Các lối tắt gồm **New Connection**, **SQL Studio** và **My Jobs**. **New Object Type**, **Analytics** và **New Project** xuất hiện theo mô-đun và điều kiện hiển thị tương ứng.

Quản trị viên mở **Overview** trong nhóm **Operations** để xem trạng thái nền tảng, số job thành công, phân bố node, nguồn kết nối và **Action Center**. Mục **Recent Jobs** dẫn đến chi tiết từng job. Các danh sách job trên **Home** và **Overview** lọc các truy vấn giám sát do Console tự gửi.

## Settings

Mở **Settings** để chọn một trong bốn thẻ. Mỗi thẻ hiển thị liên kết đến các trang cấu hình của nhóm.

| Thẻ | Trang cấu hình |
|---|---|
| **User Administration** | **Users**, **Roles**, **Permissions** |
| **Integrations** | **BI Applications**, **External Tokens**, **AI Config** |
| **System** | **Preferences**, **Support** và **Compute** khi có mô-đun Compute Engine |
| **Custom** | **SQL Query Config** |

## Các nút dùng chung

- **Notifications** ở cạnh avatar hiển thị lỗi gần nhất của từng job trong 24 giờ, trong phạm vi dữ liệu đã tải và quyền của bạn. Nguồn gồm Ingestion, dbt, Compute và Pipeline dùng dịch vụ điều phối riêng. Sau lần chạy thành công, mục lỗi có thể vẫn hiện với trạng thái đã phục hồi. Quản trị viên cũng thấy các cảnh báo sức khỏe hệ thống.
- **AI Agent** nằm ở mép phải và mở panel Kapas. Trong màn tra cứu đối tượng có hỗ trợ ngữ cảnh Ontology, nút có thể mang nhãn **AI Assistant**.
- Nút trợ giúp cạnh tiêu đề mở tour ở các màn có hướng dẫn, chẳng hạn Ingestion, Pipelines, dbt Studio, Compute Engine và Ontology Workspace. Bạn chủ động mở tour từ nút này.
- Menu tài khoản có **Language**, **Access Tokens** và **Sign out**. Đổi ngôn ngữ cập nhật nhãn và định dạng số, ngày giờ ở các màn dùng locale của Console. Dùng **Access Tokens** để quản lý PAT cho công cụ tích hợp.

## Tiếp theo

- [Quickstart](quickstart.md)
- [Lịch sử job và profile truy vấn](../query/jobs.md)
- [Phân quyền dữ liệu](../govern/access-control.md)
- [Dashboard của Ontology](../ontology/dashboard.md)
