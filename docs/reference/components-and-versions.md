---
title: Thành phần và phiên bản
sidebar_label: Thành phần và phiên bản
sidebar_position: 3
description: Danh sách thành phần của Hanas Data Platform, image và phiên bản được ghim trong bộ cài, cùng cách ghi nhận phiên bản khi vận hành.
---

Trang này liệt kê các thành phần của Hanas Data Platform và image được khai báo trong bộ cài Helm. Bạn có thể đối chiếu các giá trị này khi nâng cấp hoặc gửi yêu cầu hỗ trợ.

:::note Phạm vi

Các giá trị dưới đây lấy từ bộ cài cập nhật ngày 30/11/2026. Cấu hình từng bản triển khai có thể ghi đè image, tag hoặc digest.

:::

## Thành phần và vai trò

| Thành phần | Vai trò |
|---|---|
| Hanas Console | Giao diện web và reverse proxy tới các API của nền tảng. |
| User API | Quản lý người dùng, group và role, đồng thời đồng bộ với Federated Query. Chart Hanas Console cài User API theo mặc định. |
| Federated Query | Thực thi SQL, quản lý view và Reflection, cung cấp REST API và điểm kết nối cho SQL client. |
| Keycloak | Quản lý danh tính, đăng nhập một lần và cấp token OIDC. |
| ZooKeeper | Điều phối các node của Federated Query. |
| Job khởi tạo | Khởi tạo realm Keycloak và cấu hình Federated Query. Các Job riêng cấp PAT cho Superset hoặc cấu hình route APISIX khi cần. |

:::note Điều kiện

Bộ cài dùng danh sách `modules` để chọn mô-đun và các mục tương ứng trong Hanas Console. Cấu hình `existing` cho phép dùng lại các dịch vụ được hỗ trợ. Xem [Tham chiếu cấu hình](../operate/configuration.md).

:::

| Mô-đun | Thành phần bộ cài triển khai |
|---|---|
| `governance` | Hanas Catalog, gồm API và tiến trình thu thập metadata. |
| `ontology` | Ontology API và graph worker. |
| `agent` | Kapas, gồm agent và tool. |
| `analytics` | Apache Superset. Khi cài Superset bằng bộ cài, Job cấp PAT cần Federated Query do cùng bộ cài quản lý. |
| `dbt` | dbt runner cho project, lần chạy và lịch dbt. |
| `pipeline` | dbt runner cho engine Pipeline trong project. |
| `compute` | Compute chạy trong pod dbt runner, Spark Operator ở release riêng và image Apache Spark dùng cho các lần chạy. |
| `ingestion` | Dịch vụ Ingestion nạp dữ liệu vào lakehouse, với OLake và dlt được đóng gói trong cùng image. |

Cấu hình Lite đi kèm bộ cài có các mô-đun `governance`, `ontology`, `agent`, `analytics` và `dbt`. Compute, Ingestion và Pipeline độc lập nằm ngoài cấu hình này.

:::caution Giới hạn hiện tại

Pipeline trong project cần bật thêm mô-đun `dbt` hoặc `compute`. Pipeline độc lập cần triển khai orchestration service và Temporal riêng, đồng thời cấu hình Hanas Console để dùng dịch vụ đó.

:::

:::note Điều kiện

MinIO, Iceberg catalog và cấu hình route APISIX có công tắc hạ tầng riêng. Release cấu hình route đăng ký route trên một APISIX đã có.

:::

## Image và tag được ghim

Khối sau trích các trường `repository` và `tag` từ `environments/images.yaml`. Hậu tố `@sha256:…` ghim image theo digest ngay cả khi tag trong registry thay đổi.

```yaml
images:
  consoleUi:
    repository: katalysthub/federated-query-ui
    tag: "20261130-bb31ab8e@sha256:6e0959a7c00462fc70f1a6975fea97d0894b68f6e6149c59e076f44a1b5927ce"
  consoleUserApi:
    repository: katalysthub/federated-query-user-api
    tag: "20261130-bb31ab8e@sha256:3d0de350ffa54719f4655aa8eb146e2ab9ba725c372e557a8cfe41ed69885a5b"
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
    tag: "20261126-d9fe93ac@sha256:50ba0902600c9695658b560e8001fb1acc07715183f4bbb40e87526a9c595930"
  ontologyGraphWorker:
    repository: katalysthub/ontology-graph-worker
    tag: "20261126-d9fe93ac@sha256:104aea6fbeba73268399607333661c9e2a538139f59b11878a07703de48487d6"
  superset:
    repository: tranphat2911/superset-kt
    tag: "6.1.0-authlib"
  kapas:
    repository: katalysthub/qwenpaw-kapas
    tag: "20261127-40d3e018@sha256:e5e87185154e5f758020cdc83c7714d150f8e343b2e720dc1b2a0d8bdf25c678"
  dbtRunner:
    repository: katalysthub/dbt-studio-runner
    tag: "20261130-bb31ab8e@sha256:ade822f5a750fe22ba9ed19057e1f7e2e693b02b248cba62e82c871608117899"
  hanasCompute:
    repository: katalysthub/hanas-compute
    tag: "20261130-bb31ab8e@sha256:21edddccf77e683a1d42b8e9699e28befad7cd649f64db5862639ad4f780642c"
  computeSpark:
    repository: katalysthub/spark-compute
    tag: "20261113-017c348c@sha256:44b1e207cdc66d050fb622b1b7219cda11831e08470c7a9254210af146e27bae"
  hanasCatalog:
    repository: katalysthub/hanas-catalog
    tag: "20261130-bb31ab8e@sha256:282efd51285c1c77546421b17af2ac7bbb274e11877ba5616465ed7d568850c4"
  ingestionService:
    repository: katalysthub/ingestion-service
    tag: "20261130-bb31ab8e@sha256:7774a8d999550b72f7a1a80fd8877df368be0526861b6098cc478bef4dd86bb3"
  polaris:
    repository: apache/polaris
    tag: "1.6.0"
  polarisAdminTool:
    repository: apache/polaris-admin-tool
    tag: "1.6.0"
```

Image tùy chỉnh có thể khai báo `source.revision` để ghi nhận commit dùng khi build. Dùng trường này để đối chiếu mã nguồn của image đã chọn.

:::note Điều kiện

Giao diện quản trị Iceberg catalog cần khai báo image riêng. Ví dụ dưới đây minh họa các khóa cần đặt khi công bố giao diện qua APISIX đã có. Thay các placeholder và cung cấp cấu hình APISIX theo [API gateway và tên miền](../operate/gateway.md).

```yaml
features:
  polaris: true
  apisixRoutes: true
polaris:
  console: true
hosts:
  polaris: <catalog-admin-host>
images:
  polarisConsole:
    repository: <image-repository>
    tag: <tag-or-tag-with-digest>
```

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
