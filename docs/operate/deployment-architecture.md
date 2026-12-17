---
title: Kiến trúc triển khai
sidebar_label: Kiến trúc triển khai
sidebar_position: 1
description: Mô-đun, bản triển khai, các Helm release, datastore và đường giao tiếp của Hanas Data Platform trên Kubernetes.
---

Hanas Data Platform đóng gói nhiều dịch vụ thành các Helm release trên Kubernetes, dùng chung Keycloak làm nguồn danh tính. Mỗi bản triển khai chọn một tập mô-đun; lựa chọn đó quyết định cả release được cài lẫn menu hiện trên Hanas Console.

## Mô-đun và bản triển khai

Helmfile đọc `modules` để bật các release được hỗ trợ và tạo biến `MODULES` cho Hanas Console.

| Mô-đun | Dịch vụ | Menu trong Console |
|---|---|---|
| `governance` | Hanas Catalog (API, runner, PostgreSQL) | **Data Governance** |
| `ontology` | Ontology API, graph-worker, PostgreSQL pgvector, Redis | **Ontology** |
| `agent` | Kapas, PostgreSQL pgvector, Redis | **AI Agent** |
| `analytics` | Apache Superset, PostgreSQL, Redis, Job cấp PAT | **Analytics** |
| `dbt` | dbt runner, PostgreSQL, Redis | **dbt Studio** |
| `pipeline` | dbt runner trong bộ cài hoặc dịch vụ điều phối và Temporal triển khai riêng | **Pipelines** |
| `compute` | Container Compute trong pod dbt runner, Spark Operator, namespace `hanas-compute` | **Compute Engine** |
| `ingestion` | Ingestion service và PostgreSQL | **Ingestion Flows** |
| `maintenance` | `table-maintenance`, bộ lập lịch, optimizer và PostgreSQL triển khai riêng | **Table maintenance** |

Phần lõi gồm Federated Query, Keycloak, Hanas Console và User API. Bạn có thể dùng lại các dịch vụ lõi có sẵn. Chỉ định `modules: []` để giữ phần lõi trong Console.

Profile `lite` chọn `governance`, `ontology`, `agent`, `analytics` và `dbt`. Gói này không bật Compute, Ingestion hoặc Pipeline. Profile dùng cùng bộ chart và có override cho namespace, host, sizing và image của giao diện quản trị Iceberg catalog.

Mô-đun không có trong gói thì dịch vụ của nó không cần triển khai. Hanas Console ẩn menu, không tải trang và nginx của Console trả `503` cho tiền tố API của mô-đun đó, nên không phát sinh request tới service vắng mặt.

:::note Điều kiện

`compute` tự bật dbt runner và triển khai Spark Operator nếu dùng máy chủ Compute của bộ cài. Pipeline đi kèm dbt runner cần một project dbt Studio hoặc Compute.

Helmfile chưa có release cho `maintenance` và không nhận tên này trong `modules`. Dùng [cấu hình Console riêng](configuration.md) sau khi triển khai các dịch vụ bảo trì. Bộ giám sát cho **Platform health** cũng nằm ngoài helmfile.

:::

## Thành phần và đường giao tiếp

```mermaid
flowchart TB
  U["Trình duyệt"] --> G["APISIX hoặc gateway expose"]
  G --> C["Hanas Console và nginx"]
  G --> K["Keycloak"]
  G --> B["Apache Superset"]
  G --> A["Kapas"]
  G --> P["Giao diện catalog"]
  C --> Q["Federated Query"]
  C --> UA["User API"]
  UA --> K
  UA --> Q
  C --> O["Ontology API và graph-worker"]
  C --> D["dbt runner và Compute"]
  C --> H["Hanas Catalog"]
  C --> I["Ingestion"]
  O <--> A
  B --> Q
  D --> Q
  D --> SP["API Kubernetes và workload Spark"]
  Q --> Z["ZooKeeper"]
  Q --> S["MinIO hoặc S3"]
  Q --> L["Iceberg catalog"]
  K --> PK["PostgreSQL Keycloak"]
  O --> PO["PostgreSQL pgvector và Redis"]
  A --> PA["PostgreSQL pgvector và Redis"]
  B --> PB["PostgreSQL và Redis"]
  D --> PD["PostgreSQL, Redis và PVC"]
  H --> PH["PostgreSQL Hanas Catalog"]
  I --> PI["PostgreSQL và PVC trạng thái"]
  L --> PL["PostgreSQL catalog"]
```

Sơ đồ minh hoạ các đường giao tiếp chính của cấu hình có mô-đun và feature tuỳ chọn.

Helmfile khai báo các release luôn cài cùng những release bật theo mô-đun hoặc feature hạ tầng. Số release không tương đương số pod, vì một release có thể chứa nhiều workload và datastore.

| Nhóm | Workload chính | Namespace mẫu |
|---|---|---|
| Danh tính | Keycloak, PostgreSQL và Job seed | `keycloak-dp` |
| Truy vấn | Master coordinator, coordinator, executor, ZooKeeper và bootstrap | `dataplatform` |
| Giao diện | Console UI và User API | `dataplatform` |
| Object storage | MinIO standalone | `hanas-minio` |
| Iceberg catalog | API catalog, PostgreSQL và giao diện quản trị | Theo cấu hình namespace của catalog |
| BI | Superset web, worker, Celery beat, PostgreSQL, Redis và Job cấp PAT | `superset-dp` |
| Ontology | API, graph-worker, migration Job, PostgreSQL pgvector và Redis | `ontology` |
| AI | Kapas, PostgreSQL pgvector và Redis | `kapas` |
| Biến đổi | dbt runner, Compute, PostgreSQL, Redis và PVC | `dbt-studio` |
| Compute | Spark Operator và workload Spark theo run | `hanas-compute` |
| Quản trị metadata | Hanas Catalog API, runner và PostgreSQL | `hanas-catalog` |
| Nạp dữ liệu | Ingestion service và PostgreSQL | `ingestion` |
| Gateway | nginx expose cho môi trường không có gateway | `dataplatform` |

## Dịch vụ bảo trì và giám sát

Console chuyển `/maintenance-api/` tới `table-maintenance`. Dịch vụ dùng phiên Federated Query để kiểm tra quyền và ghi lịch vào thuộc tính bảng qua Iceberg REST hoặc Hive Metastore. Optimizer ghi lại file trong object storage rồi commit vào catalog. Khi sao lưu, lưu cả cấu hình bộ lập lịch và nhật ký thay đổi trong PostgreSQL.

Với [Platform health](health-checks.md), User API truy vấn Prometheus và quản lý các lần tạm tắt qua Alertmanager. Console lấy kết quả lần chạy trực tiếp từ API của từng mô-đun theo quyền người xem.

## Compute trong pod dbt runner

Compute chạy trong container riêng bên cạnh dbt runner. Hai container dùng chung PVC workspace và storage, dùng chung Service và lắng nghe trên hai cổng khác nhau.

```mermaid
flowchart LR
  UI["Hanas Console"] -->|"/dbt-runner/"| S["Service dbt runner :8080 và :8081"]
  UI -->|"/compute-api/"| S
  S --> R["Container dbt-runner :8080"]
  S --> CC["Container hanas-compute :8081"]
  CC -->|"in-cluster token"| K8S["API server"]
  K8S --> SP["SparkApplication"]
  SP --> EX["Driver và executor"]
  EX --> Q["Federated Query và Iceberg catalog"]
```

Container Compute dùng ServiceAccount `compute-runner` do chart tạo, lấy token in-cluster và không cần kubeconfig. Pod đặt `automountServiceAccountToken: false`; token chỉ mount vào container Compute, nên code dbt của người dùng chạy trong container runner không đọc được token. Đây là ranh giới bảo mật chính giữa hai container.

## Mạng public và mạng nội bộ

Các Service ứng dụng mặc định dùng ClusterIP. PostgreSQL, Redis và graph-worker phục vụ giao tiếp nội bộ; không cần route public cho người dùng thông thường.

Trình duyệt dùng tên miền public cho đăng nhập, callback, iframe và giao diện ứng dụng. Các backend thường dùng Service DNS để gọi API, lấy JWKS hoặc kết nối datastore.

Có hai cách đưa dịch vụ ra ngoài:

- **Gateway có sẵn:** bật `features.apisixRoutes`, Job của release `apisix-routes` PUT upstream và route cho từng host public vào Admin API của APISIX.
- **Không có gateway:** khai `edge.node` và `gatewayIP`, release `<console>-expose` chạy nginx bằng `hostNetwork` trên một node và chia route theo tên host.

Cả hai cách đều dùng FQDN `*.svc.cluster.local` làm upstream, vì resolver của gateway không dùng search domain của pod.

Hanas Console tự sinh toàn bộ proxy nginx từ danh sách `MODULES` và các biến URL lúc container khởi động. Mỗi request phân giải lại DNS, nên Service chưa tồn tại chỉ làm tiền tố đó trả `502`, không làm nginx dừng. Vì vậy bạn không cần route riêng cho Ontology, dbt, Hanas Catalog, Ingestion hay Compute khi dùng Console hiện tại.

Riêng Superset và Kapas cần truy cập được tên miền public Keycloak từ bên trong pod. Bộ cài thêm hostAliases theo `gatewayIP` cho đường này, nhưng không thay thế DNS trên máy người dùng.

Với Federated Query tự cài, Console và Job bootstrap dùng DNS headless để giữ luồng OAuth trên coordinator đã phát state. Với dịch vụ có sẵn, Console đăng nhập qua [token exchange](identity.md). Khi đích là gateway HTTPS, proxy dùng tên máy đích cho Host và SNI để gateway chọn đúng route và chứng chỉ.

## Thứ tự triển khai

```mermaid
flowchart LR
  K["Keycloak"] --> S["Seed realm và client"]
  S --> Q["Federated Query"]
  M["MinIO hoặc S3 sẵn sàng"] --> Q
  M --> P["Iceberg catalog khi bật"]
  P --> B["Bootstrap danh tính, PAT và source"]
  Q --> B
  B --> PAT["Job cấp PAT"]
  PAT --> BI["Superset nếu bật"]
  B --> O["Ontology"]
  BI --> O
  B --> D["dbt runner nếu bật"]
  D --> H["Hanas Catalog nếu bật"]
  B --> H
  O --> C["Hanas Console"]
  D --> C
  H --> C
  O --> A["Kapas nếu bật"]
  B --> I["Ingestion nếu bật"]
  D --> SP["Spark Operator nếu bật Compute"]
```

Helmfile dùng quan hệ `needs` để sắp xếp apply, kết hợp cấu hình chờ của từng release. Helmfile khai báo Console chờ Ontology, Hanas Catalog và dbt runner để Service tương ứng có trước khi Console khởi động. Superset dùng cơ chế migration và gate riêng với chế độ không chờ Ready ở cấp release.

:::caution Giới hạn hiện tại

Hoàn tất apply không chứng minh Superset web, worker và Celery beat đã Ready. Bạn phải kiểm tra workload và thực hiện kiểm thử chức năng sau triển khai.

:::

## Dữ liệu bền vững và ranh giới phục hồi

Mỗi ứng dụng có PostgreSQL riêng, vì vậy không có một database duy nhất chứa toàn bộ trạng thái nền tảng. Ontology và Kapas dùng pgvector; khi phục hồi cần duy trì extension phù hợp.

Federated Query dùng object storage cùng metadata trên PVC. dbt lưu storage, workspace và dữ liệu Git SSH trên PVC. Ingestion giữ trạng thái trong workdir bền vững. PostgreSQL của Iceberg catalog giữ con trỏ tới metadata bảng trên object storage.

PostgreSQL đi kèm dbt runner có CronJob sao lưu trên PVC riêng. Xem lịch, retention và phạm vi tại [Sao lưu và khôi phục](backup-recovery.md).

## Thành phần ngoài phạm vi bộ cài

StorageClass, APISIX, DNS, TLS và hệ thống backup cần được triển khai riêng. Một số tích hợp Kapas còn phụ thuộc dịch vụ tri thức, skill, TTS/STT; Ontology cần embedding provider 1024 chiều theo cấu hình.

:::note Điều kiện

Compute cần dbt runner, Spark Operator, image Spark, image Compute và quyền tạo tài nguyên Kubernetes tương ứng. Các dịch vụ AI ngoài cụm phải được cấu hình bằng endpoint của môi trường triển khai.

:::

Không suy ra khả năng HA bằng cách tăng replica của từng ứng dụng. Với PVC RWO, shared state và database một instance, thay đổi topology cần được thiết kế và kiểm thử riêng.

## Tiếp theo

- [Định cỡ CPU, RAM và PVC](requirements.md).
- [Cài đặt theo thứ tự phụ thuộc](install.md).
- [Thiết lập gateway và tên miền](gateway.md).
- [Xác định dữ liệu cần sao lưu](backup-recovery.md).
