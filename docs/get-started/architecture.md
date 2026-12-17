---
title: Kiến trúc nền tảng
sidebar_label: Kiến trúc nền tảng
sidebar_position: 2
description: Các lớp của Hanas Data Platform, thành phần thật của từng mô-đun, luồng dữ liệu end-to-end và luồng danh tính khi truy vấn chạy dưới danh nghĩa người dùng.
---

import Diagram from '@site/src/components/Diagram';

Hanas Data Platform kết hợp truy vấn SQL, lưu trữ lakehouse và các mô-đun xử lý, quản trị, ngữ nghĩa và phân tích. Trang này mô tả trách nhiệm của từng thành phần và danh tính mà các dịch vụ dùng khi đọc dữ liệu.

## Các lớp của nền tảng

| Lớp | Thành phần | Trách nhiệm |
|---|---|---|
| Giao diện và danh tính | Hanas Console, User API, Keycloak | Điều hướng, xác thực SSO và quản lý người dùng, group, role. |
| Truy vấn | Federated Query | Truy vấn nguồn kết nối và bảng lakehouse, quản lý view, job và Reflection. |
| Lưu trữ | Apache Iceberg, Iceberg catalog, object storage | Quản lý bảng, metadata bảng, snapshot và data file. |
| Nạp và biến đổi | Ingestion, dbt runner, Pipeline, hanas-compute và Spark Operator | Nạp dữ liệu, chạy model, điều phối bước xử lý và chạy Spark. |
| Bảo trì lakehouse | Table Maintenance, bộ lập lịch, optimizer, PostgreSQL | Lưu lịch trong thuộc tính bảng Iceberg, ghi lại file và lưu nhật ký thay đổi. |
| Quản trị và ngữ nghĩa | Hanas Catalog, Ontology API | Thu thập metadata, quản lý lineage và ánh xạ mô hình nghiệp vụ vào dữ liệu. |
| Phân tích và AI | Apache Superset, Kapas | Xây dựng dashboard BI và hỏi đáp với các công cụ đã được cấp. |
| Giám sát | User API, Prometheus, Alertmanager | Cung cấp số liệu tài nguyên, cảnh báo và lịch sử tạm tắt trên [Platform health](../operate/health-checks.md). |

<Diagram name="00-toan-canh" alt="Kiến trúc tổng thể Hanas Data Platform" />

## Phần lõi

Hanas Console, User API, Keycloak và Federated Query tạo thành phần lõi. Helm có thể dùng dịch vụ sẵn có khi cấu hình triển khai tham chiếu đến dịch vụ đó. **Home**, **Connections** và **SQL Studio** phục vụ công việc hằng ngày. **Overview**, **Engine** và **Settings** là các khu vực quản trị.

Federated Query chạy truy vấn tương tác trên các nguồn được hỗ trợ, kể cả bảng Iceberg. Bạn có thể lưu định nghĩa SQL dưới dạng view, theo dõi job và thiết lập Reflection. Các công cụ bên ngoài kết nối qua giao diện được mô tả tại [Tích hợp](../develop/index.md).

Trong lakehouse, object storage giữ data file, metadata bảng và snapshot của Apache Iceberg. Iceberg catalog cho phép Federated Query và các engine xử lý định vị bảng và metadata của bảng. Bộ cài có tùy chọn triển khai Iceberg REST catalog. Hanas Catalog phục vụ tìm kiếm và quản trị metadata nghiệp vụ.

## Mô-đun tuỳ chọn

:::note Điều kiện

Danh sách mô-đun của Helm quyết định thành phần nào được triển khai hoặc kết nối với dịch vụ sẵn có. Console dùng lựa chọn này để giới hạn menu, lối tắt và các trang tương ứng. Cờ tính năng và quyền người dùng tiếp tục áp dụng trong mô-đun đã chọn.

[Table Maintenance](../query/table-maintenance.md) và bộ giám sát cần triển khai riêng. Helmfile chưa nhận `maintenance` trong `modules`.

:::

| Mô-đun | Thành phần và luồng thực thi |
|---|---|
| **Ingestion** | Ingestion service quản lý luồng, lịch, log và checkpoint. Console lấy cấu hình nguồn và lakehouse đích từ các kết nối người dùng được phép truy cập. Engine phụ thuộc loại nguồn và chế độ đồng bộ. Ví dụ, OLake hỗ trợ các nguồn database và Kafka tương thích, còn dlt xử lý nguồn REST API. OLake chạy dưới dạng tiến trình của worker hoặc Kubernetes Job, tùy cấu hình. |
| **Table maintenance** | Dịch vụ kiểm tra quyền qua Federated Query và ghi lịch vào Iceberg catalog hoặc Hive Metastore. Optimizer đọc và ghi file trên object storage. |
| **dbt Studio** | dbt runner quản lý project, Git và các lần chạy dbt. Model thực thi trên engine đích của kết nối, chẳng hạn Federated Query hoặc Spark khi project được cấu hình dùng Compute Engine. |
| **Pipeline** | Điều phối các bước và lịch theo dependency. Helm trong cấu hình hiện tại dùng engine tích hợp với dbt runner. Mã nguồn cũng hỗ trợ dịch vụ điều phối riêng dùng Temporal khi dịch vụ đó được triển khai và Console được cấu hình để dùng. |
| **Compute Engine** | hanas-compute tiếp nhận yêu cầu chạy và tạo tài nguyên SparkApplication. Spark Operator tạo Spark driver và executor trên Kubernetes. Compute dùng hạ tầng project của dbt runner. |
| **Data Governance** | Hanas Catalog dùng API và ingest runner để quản lý tìm kiếm, glossary, tag, ownership và lineage từ metadata đã thu thập. |
| **Ontology** | Ontology API phục vụ object type, link type và metric gắn với dataset. Định nghĩa và trạng thái lưu trong PostgreSQL. Graph worker là thành phần tùy chọn cho các tác vụ đồ thị. |
| **Kapas** | Agent gọi dịch vụ theo công cụ và quyền được cấp. Bộ cài sử dụng PostgreSQL có extension vector và Redis cho Kapas. |
| **Analytics** | Apache Superset phục vụ dataset BI, chart và dashboard trong Console. |

## Luồng dữ liệu end-to-end

1. Kết nối nguồn trong **Connections** để truy vấn trực tiếp hoặc dùng Ingestion nạp dữ liệu vào bảng Iceberg.
2. Chạy dbt model hoặc Spark để chuẩn hóa dữ liệu. Dùng Pipeline khi cần điều phối các bước theo dependency.
3. Lưu SQL thành view để tái sử dụng. Khi dùng Ontology, ánh xạ dataset vào object type hoặc metric.
4. Đọc dữ liệu qua **SQL Studio**, ứng dụng BI hoặc agent có quyền phù hợp. Tra cứu metadata và lineage đã thu thập trong Hanas Catalog.

## Luồng danh tính

Khi bạn chạy SQL trong Console, Federated Query kiểm tra quyền trên source, table và view theo phiên của bạn. Kapas có thể dùng token Federated Query nhận từ Console. Khi thiếu token này và tích hợp đã được cấu hình, Kapas có thể đổi token Keycloak của bạn lấy token cho Federated Query.

Khi dùng Federated Query có sẵn, Console có thể đăng nhập qua Keycloak bằng PKCE rồi đổi token lấy phiên Federated Query. Proxy của Console chuyển tiếp yêu cầu đến backend HTTPS sau gateway. Compute dùng tiền tố riêng `/compute-api/`.

:::note Điều kiện

Token exchange cần cấu hình client, quyền exchange trong Keycloak và External Token Provider tương ứng trong Federated Query. Xem [Xác thực và SSO với Keycloak](../operate/identity.md).

:::

:::caution Giới hạn hiện tại

Spark và Ingestion có thể đọc hoặc ghi trực tiếp qua catalog và object storage bằng credential đã cấu hình. Hãy kiểm tra quyền tại những điểm truy cập đó. Khi nhúng Kapas, ứng dụng chủ phải cung cấp credential theo hợp đồng tích hợp. Xem [Nhúng Kapas vào ứng dụng](../develop/kapas-embed.md).

:::

## Tiếp theo

- [Khái niệm chính](concepts.md)
- [Kiến trúc triển khai](../operate/deployment-architecture.md)
- [Xác thực và SSO với Keycloak](../operate/identity.md)
- [Làm quen Hanas Console](console-tour.md)
