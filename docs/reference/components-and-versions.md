---
title: Thành phần và phiên bản
sidebar_label: Thành phần và phiên bản
sidebar_position: 3
description: Danh sách thành phần của Hanas Data Platform, image và phiên bản được ghim trong bộ cài, cùng cách ghi nhận phiên bản khi vận hành.
---

Trang này liệt kê các thành phần của Hanas Data Platform và image được khai báo trong bộ cài Helm. Bạn có thể đối chiếu các giá trị này khi nâng cấp hoặc gửi yêu cầu hỗ trợ.

:::note Phạm vi

Các giá trị dưới đây lấy từ cấu hình Helm đã đối chiếu ngày 17/12/2026. Mỗi bản triển khai có thể ghi đè image, tag hoặc digest.

:::

## Thành phần và vai trò

| Thành phần | Vai trò |
|---|---|
| Hanas Console | Giao diện web và reverse proxy tới các API của nền tảng. |
| User API | Quản lý người dùng, group và role, đồng thời đồng bộ với Federated Query. Chart Hanas Console cài User API theo mặc định. |
| Federated Query | Thực thi SQL, quản lý view và Reflection, cung cấp REST API và điểm kết nối cho SQL client. |
| Platform Health | User API truy vấn Prometheus và quản lý tạm tắt cảnh báo qua Alertmanager khi đã cấu hình. |
| Keycloak | Quản lý danh tính, đăng nhập một lần và cấp token OIDC. |
| ZooKeeper | Điều phối các node của Federated Query. |
| Job khởi tạo | Khởi tạo realm Keycloak và cấu hình Federated Query. Các Job riêng cấp PAT cho Superset hoặc cấu hình route APISIX khi cần. |

:::note Điều kiện

Bộ cài dùng danh sách `modules` để chọn mô-đun và các mục tương ứng trong Hanas Console. Cấu hình `existing` cho phép dùng lại các dịch vụ được hỗ trợ. Xem [Tham chiếu cấu hình](../operate/configuration.md).

Helmfile chưa nhận `maintenance` trong `modules`. Triển khai riêng các thành phần bảo trì và bộ giám sát. Image Console và User API ghim bên dưới đã có màn hình [Table Maintenance](../query/table-maintenance.md) và [Platform health](../operate/health-checks.md). Hai màn hình này chỉ hoạt động khi đã triển khai dịch vụ bảo trì và Prometheus.

:::

| Mô-đun | Thành phần |
|---|---|
| `governance` | Hanas Catalog, gồm API và tiến trình thu thập metadata. |
| `ontology` | Ontology API và graph worker. |
| `agent` | Kapas, gồm agent và tool. |
| `analytics` | Apache Superset. Khi cài Superset bằng bộ cài, Job cấp PAT cần Federated Query do cùng bộ cài quản lý. |
| `dbt` | dbt runner cho project, lần chạy và lịch dbt. |
| `pipeline` | dbt runner cho engine Pipeline trong project. |
| `compute` | Compute chạy trong pod dbt runner, Spark Operator ở release riêng và image Apache Spark dùng cho các lần chạy. |
| `ingestion` | Dịch vụ Ingestion nạp dữ liệu vào lakehouse, với OLake và dlt được đóng gói trong cùng image. |
| `maintenance` | API `table-maintenance`, bộ lập lịch, optimizer và PostgreSQL 16 trong cấu hình triển khai riêng. |

Cấu hình Lite đi kèm bộ cài có các mô-đun `governance`, `ontology`, `agent`, `analytics` và `dbt`. Compute, Ingestion và Pipeline độc lập nằm ngoài cấu hình này.

:::caution Giới hạn hiện tại

Pipeline trong project cần bật thêm mô-đun `dbt` hoặc `compute`. Pipeline độc lập cần triển khai orchestration service và Temporal riêng, đồng thời cấu hình Hanas Console để dùng dịch vụ đó.

:::

:::note Điều kiện

MinIO, Iceberg catalog và cấu hình route APISIX có công tắc hạ tầng riêng. Release cấu hình route đăng ký route trên một APISIX đã có.

:::

## Image và tag được ghim

Ví dụ minh họa các tag trong `environments/images.yaml`. Tên repository được chuẩn hóa theo tên sản phẩm. Khi triển khai, lấy đường dẫn image từ bộ cài. Hậu tố `@sha256:…` ghim image theo digest.

```yaml
images:
  consoleUi:
    repository: katalysthub/federated-query-ui
    tag: "20261216-b2abd8e1@sha256:647b7fb0f9d512f4d4144198226d0492b469b6040520664a30562b8b2296de45"
  consoleUserApi:
    repository: katalysthub/federated-query-user-api
    tag: "20261216-b2abd8e1@sha256:a8f2624e79e33f20b7b694dd06e331ead70f27d9fbe629f0ca7274d28ba97d3a"
  federatedQuery:
    repository: nghnhhquang/federated-query
    tag: "26.1.6"
  zookeeper:
    repository: katalyst147/bitnami_zookeeper
    tag: "3.9.5-UBI9-r1"
  federatedQueryInitBase:
    repository: katalyst147/base
    tag: "UBI9.3-r1"
  keycloak:
    repository: katalysthub/keycloak-dataplatform
    tag: "26.3.3-2.2@sha256:a8a8525d558fc672b6e323cde50991585fb9f6134f89ff4b04c7d1deb3224241"
  dpHooks:
    repository: katalyst147/dp-hooks
    tag: "1.3"
  ontologyApi:
    repository: katalysthub/ontology-api
    tag: "20261216-8b591e42@sha256:5926084b7503b6ffe069b76e64f9578b5623ad9240b051abf671dadcbbd579fa"
  ontologyGraphWorker:
    repository: katalysthub/ontology-graph-worker
    tag: "20261126-d9fe93ac@sha256:104aea6fbeba73268399607333661c9e2a538139f59b11878a07703de48487d6"
  superset:
    repository: tranphat2911/superset-kt
    tag: "6.1.0-authlib"
  kapas:
    repository: <kapas-image-repository>
    tag: "20261216-8c47ea58@sha256:a588732b6e4e98700869c3d4be3b16b4d3589fe203a15eca4ea8a4666efb86cb"
  dbtRunner:
    repository: katalysthub/dbt-studio-runner
    tag: "20261216-b2abd8e1@sha256:7f37683cb4eac352eceb1569ed3d1ca0d8342fde635d1c8ae23ef07993c8de3b"
  hanasCompute:
    repository: katalysthub/hanas-compute
    tag: "20261216-b2abd8e1@sha256:b397c0cbff488e405d01748f9d0a9aa730b5d9d4104d9a9e805f142d098ff989"
  computeSpark:
    repository: katalysthub/spark-compute
    tag: "20261216-b2abd8e1@sha256:dec4f4e099c95aae9dd3b90b8e6824152ab24cfa6de18bbca0b5a54eea59bbcf"
  hanasCatalog:
    repository: katalysthub/hanas-catalog
    tag: "20261216-b2abd8e1@sha256:bc3a2f9c7ba02ef187224685d151c7dc60e39833e5aef2550080fce8d9e822b7"
  ingestionService:
    repository: katalysthub/ingestion-service
    tag: "20261216-b2abd8e1@sha256:b48a19d22b8e18bfc4623835ab6d627aef16f0c296932971f63c00ec91f30908"
```

Image tùy chỉnh có thể khai báo `source.revision` để ghi nhận commit dùng khi build. Dùng trường này để đối chiếu mã nguồn của image đã chọn.

:::note Điều kiện

Giao diện quản trị Iceberg catalog cần image riêng. Bật catalog và giao diện quản trị, khai host công khai, repository và tag cho image này. Để công bố qua APISIX, bật `features.apisixRoutes` và cấu hình [API gateway và tên miền](../operate/gateway.md).

:::

## Phiên bản thành phần đi kèm

| Thành phần | Phiên bản trong bộ cài |
|---|---|
| Federated Query | 26.1.6 |
| Keycloak | 26.3.3, image theme `26.3.3-2.2` |
| Apache Superset | 6.1.0 |
| Apache Spark trong image Spark của Compute | 4.1.3 |
| Spark Operator | 2.5.2 |
| Iceberg catalog và công cụ bootstrap | 1.6.0 |
| ZooKeeper | 3.9.5 |
| OLake trong image Ingestion | v1.2.2 |
| PostgreSQL cho Keycloak và dbt runner | 17.6.0 |
| PostgreSQL cho Superset | 14.17.0 |
| PostgreSQL cho Kapas và Ontology | 16, image có pgvector |
| PostgreSQL cho Hanas Catalog, Ingestion và Iceberg catalog | 16 |
| Redis cho Kapas và Ontology | `7-alpine` |
| Redis cho Superset và dbt runner | 7.0.10 |

Yêu cầu phiên bản của Kubernetes, Helm và helmfile được trình bày trong [Yêu cầu hệ thống](../operate/requirements.md).

## Ghi nhận phiên bản khi vận hành

1. Lưu danh sách mô-đun, công tắc hạ tầng và các giá trị ghi đè image của bản triển khai.
2. Lưu kết quả `helmfile diff` đã được phê duyệt và phiên bản chart của từng release.
3. Ghi lại image và ID image của các pod trước và sau khi nâng cấp. Với Compute, kiểm tra cả image của pod Spark nếu lần chạy liên quan.

Chạy các lệnh sau từ thư mục bộ cài. Thay `my-deployment` và `dataplatform` bằng tên bản triển khai và namespace cần kiểm tra.

```bash
HANAS_DEPLOYMENT=my-deployment helmfile -e deployment list
helm list -A
kubectl -n dataplatform get pods -o 'custom-columns=NAME:.metadata.name,IMAGES:.spec.containers[*].image,RUNNING_IMAGE_IDS:.status.containerStatuses[*].imageID'
```

Sau khi release Hanas Console đồng bộ thành công, hook của bộ cài in URL truy cập và thông tin đăng nhập. Đặt `HANAS_PRINT_CREDENTIALS=false` để ẩn mật khẩu trong đầu ra. Xem cách tạo file cấu hình, chuẩn bị secret và cài offline trong [Cài đặt bằng helmfile](../operate/install.md).

## Tiếp theo

- [Nâng cấp và rollback](../operate/upgrade.md).
- [Cổng và endpoint](ports-and-endpoints.md).
- [Hỗ trợ và bảo trì](support.md).
