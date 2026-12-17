---
title: Tham chiếu cấu hình
sidebar_label: Cấu hình
sidebar_position: 4
description: Mô-đun, feature hạ tầng, tham số vận hành chính và danh sách tên khoá secret của bộ cài Hanas Data Platform.
---

Trang này mô tả các khoá cấu hình của bộ cài Hanas Data Platform. Các giá trị mẫu lấy từ cấu hình bộ cài.

## Nguồn cấu hình

Môi trường `default` nạp lần lượt `environments/images.yaml`, `environments/local.yaml` và `environments/secrets.yaml`. Môi trường `deployment` nạp hai file đầu, sau đó nạp file cấu hình và file secret riêng của bản triển khai. Lớp sau ghi đè lớp trước.

URL nội bộ và public được suy ra từ `hosts`, `scheme`, tên release và namespace; chỉ ghi đè qua `urls.*` khi cần. Cách suy ra này giữ hai lớp URL khớp nhau khi bạn đổi namespace.

## Mô-đun

Helmfile dùng `modules` để chọn release và menu Console. Các ID được hỗ trợ gồm `governance`, `ontology`, `agent`, `analytics`, `ingestion`, `pipeline`, `dbt` và `compute`. Mô-đun `maintenance` chỉ cấu hình riêng trên Console.

| Id | Release được cài | Ghi chú |
|---|---|---|
| `governance` | Hanas Catalog, PostgreSQL | Cần secret `hanasCatalog.*`. |
| `ontology` | Ontology API, graph-worker, PostgreSQL, Redis | Cần embedding 1024 chiều. |
| `agent` | Kapas, PostgreSQL, Redis | Cần PostgreSQL, Redis, JWT và credential. |
| `analytics` | Superset, PostgreSQL, Redis, Job PAT | Superset tự cài cần Federated Query tự cài. |
| `dbt` | dbt runner, PostgreSQL, Redis | Console nhận URL dbt; Hanas Catalog nhận URL dbt nếu bật. |
| `pipeline` | dbt runner | Helm chưa cài orchestration service; dùng engine cũ trong dbt runner. |
| `compute` | dbt runner, container Compute, Spark Operator và namespace cho Spark | Tự bật dbt runner; cần image Spark và image Compute. |
| `ingestion` | Ingestion service, PostgreSQL | Cần image, khoá mã hoá và mật khẩu database. |
| `maintenance` | Không có release | Triển khai `table-maintenance`, bộ lập lịch, optimizer và PostgreSQL riêng. |

Khi có `modules`, helmfile tính lại các công tắc mô-đun tương ứng trong `features`. Ba feature hạ tầng trong bảng bên dưới vẫn dùng giá trị đã khai.

Nếu không có `modules`, helmfile suy ra các mô-đun Hanas Console từ `features`. `modules: []` giữ giao diện phần lõi.

:::caution Giới hạn hiện tại

Bộ cài không triển khai orchestration service và Temporal. Pipeline đi kèm dbt runner hoạt động trong project dbt Studio hoặc Compute. Khi chọn `pipeline`, hãy chọn ít nhất một trong hai mô-đun đó để dùng engine đi kèm.

:::

### Cấu hình ngoài helmfile

:::note Điều kiện

Helmfile từ chối `maintenance` trong `modules`. Sau khi [triển khai dịch vụ riêng](install.md), cấu hình các biến sau. Trên bản cài Helm, chart sinh lại `MODULES` của Console ở mỗi lần sync, nên đặt giá trị qua `valueOverrides.console` trong file môi trường thay vì sửa tay trên container.

:::

| Thành phần | Biến | Cách đặt |
|---|---|---|
| Console | `MODULES` | Bổ sung `maintenance` vào danh sách ID phân tách bằng dấu phẩy, ví dụ `governance,ingestion,maintenance`. Biến rỗng bật mọi mô-đun. Helmfile chuyển `modules: []` thành `none` để chỉ bật phần lõi. |
| Console | `MAINTENANCE_URL` | URL gốc của API bảo trì, bỏ phần `/maintenance-api` khi trỏ trực tiếp tới dịch vụ. |
| Console | `COMPUTE_SERVICE_URL` | URL gốc của Compute. Qua gateway của Console khác, giữ tiền tố `/compute-api`. |
| Console | `ORCHESTRATOR_ENABLED`, `ORCHESTRATOR_URL` | Đặt `true` và URL dịch vụ khi dùng Pipeline độc lập với Temporal. Vẫn cần `DBT_RUNNER_URL`. |
| User API | `PROMETHEUS_URL` | URL Prometheus cho [Platform health](health-checks.md). Để trống khi chưa triển khai giám sát. |
| Table Maintenance | `INVENTORY_INTERVAL` | Chu kỳ quét toàn bộ, mặc định `PT30M`. Khi chọn namespace, Console lấy danh sách trực tiếp. |
| Optimizer cục bộ | `OPTIMIZER_PARALLELISM`, `OPTIMIZER_MEMORY`, `OPTIMIZER_MEM_LIMIT` | Số tác vụ song song, heap tính bằng MB và giới hạn bộ nhớ container trong cấu hình Compose. |

## Feature hạ tầng

Feature hạ tầng nằm ngoài khái niệm mô-đun và luôn khai trong `features`.

| Khoá | Mẫu | Tác động và điều kiện |
|---|---|---|
| `minio` | `true` | Cài MinIO khi tự cài Federated Query. Nếu tắt MinIO trong cấu hình này, khai object storage ngoài. |
| Iceberg catalog | Tắt | Cài catalog và PostgreSQL riêng. Job bootstrap đăng ký source trong Federated Query tự cài. |
| `apisixRoutes` | `false` | Bật Job tạo upstream và route APISIX. Cần `apisix.adminUrl` và `apisix.adminKey`. |

Ví dụ một phần cấu hình hạ tầng. Iceberg catalog mặc định tắt.

```yaml
features:
  minio: true
  apisixRoutes: false
```

Trước khi tắt một feature, kiểm tra danh sách release sẽ bị gỡ, chính sách giữ PVC và bản sao lưu.

## Dùng hệ thống có sẵn

Khối `existing` cho phép thay một dịch vụ bằng hệ thống đang chạy thay vì cài mới. Dịch vụ khai ở đây không được triển khai; Console và các dịch vụ tự cài trỏ sang URL đó. Mô-đun vẫn phải có trong `modules` để Console hiện menu.

| Khoá | Dạng URL | Ghi chú |
|---|---|---|
| `keycloak` | Gốc Keycloak | Realm phải có sẵn. Seed tuỳ chọn dùng `keycloakSeed.existingRealm.enabled`. |
| Federated Query và client đăng nhập | Gốc Federated Query và ID client | Dùng client public PKCE. Audience đầu tiên của token phải khớp cấu hình External Token Provider. |
| `userApi` | Gốc phục vụ `/user-api/` | Proxy Console giữ tiền tố. |
| `catalog` | Gốc phục vụ `/catalog-api/` | Proxy Console giữ tiền tố. Cần `governance`. |
| `ontology` | Gốc API Ontology | Thay `/ontology-api`. |
| `kapas` | Gốc Kapas có `/api` | Cần mô-đun `agent`. |
| `superset` | Gốc Superset | Dùng cho cả trình duyệt và server. |
| `dbtRunner` | Base URL dbt runner | Với dịch vụ sau Console, dùng URL kết thúc bằng `/dbt-runner`. |
| `compute` | Base URL có endpoint `/compute/` và `/sse/compute-runs/` | Với dịch vụ sau Console, dùng URL kết thúc bằng `/compute-api`. |
| `ingestion` | Base URL Ingestion | Với dịch vụ sau Console, dùng URL kết thúc bằng `/ingest-api`. |

Ví dụ khai Federated Query và client đăng nhập đã tạo trong Keycloak:

```yaml
existing:
  federatedQuery: https://query.example.com
  federatedQueryLoginClient: console-query-login
```

Nếu dùng Federated Query có sẵn, hãy tắt Iceberg catalog do bộ cài quản lý và dùng Superset có sẵn hoặc bỏ `analytics`. Job bootstrap catalog và Job cấp PAT cho Superset dựa vào Federated Query tự cài.

Nếu bật `compute` với dbt runner có sẵn, phải khai thêm `existing.compute`. Bạn có thể chỉ triển khai workload UI của Console bằng cách dùng lại dịch vụ lõi và các dịch vụ của mô-đun đã chọn. Cấu hình gateway và xác thực cho các dịch vụ có sẵn theo [Xác thực và SSO](identity.md).

## Tham số vận hành chính

| Nhóm | Mẫu | Ý nghĩa |
|---|---|---|
| `scheme`, `hosts.*`, `gatewayIP` | `http`, host theo môi trường | Quyết định issuer public, redirect, URL trình duyệt và hostAliases. |
| `edge.node`, `edge.port` | Chưa khai trong cấu hình mặc định | Bật nginx gateway khi có khối `edge`; mặc định cổng 80 nếu không khai cổng. |
| `apisix.adminUrl`, `apisix.idPrefix` | Theo site, tiền tố mặc định rỗng | Admin API và tiền tố ID dùng khi Job tạo route. |
| `realm` | `data-platform` | Một realm Keycloak dùng chung cho cả nền tảng. |
| `clients.*` | Xem [Xác thực và SSO](identity.md) | Client ID cho từng ứng dụng. Client của Kapas phân biệt hoa thường. |
| `rbacClients.*` | Theo `clients.*` | Chọn client chứa role cho Federated Query, Superset và Kapas. |
| `urls.*` | Rỗng | Dùng URL suy ra. Không đặt DNS nội bộ của Service vào URL dành cho trình duyệt. |
| `storageClass` | `longhorn` | Phải tồn tại trước khi cài. |
| `externalS3.*` | Endpoint MinIO trong cấu hình mặc định | Khai kết nối object storage. Bucket của Iceberg catalog được cấu hình riêng. |
| `minio.size` | `10Gi` | Dung lượng nhỏ để kiểm bộ cài; tăng khi dùng dữ liệu thật. |
| `imageRegistry` | Rỗng | Registry nội bộ cho cài offline. Phải là host thật, không kèm scheme. |
| `mirrors.pipIndexUrl`, `mirrors.dbtPackageHubUrl` | Rỗng | Mirror package cho code người dùng trong dbt và Kapas. |
| `keycloakSeed.enabled` | `true` | Tắt khi cài mới sẽ làm mất bước seed realm mà Federated Query cần. |
| `keycloakSeed.existingRealm.enabled` | `false` | Chạy seed ở chế độ chỉ tạo client và role trên realm có sẵn. |
| `keycloakSeed.groupsClaim` | `true` | Thêm mapper claim `groups` (đường dẫn đầy đủ); dùng khi chia sẻ luồng nạp cho group. |
| `keycloakSeed.translations.enabled` | `true` | Nạp bản dịch vi/en vào Realm Localization; khoá có trong file ghi đè phần chỉnh tay mỗi lần Job chạy lại. |
| `keycloakSeed.compositeAdmin.skipClients` | rỗng | Mặc định gom mọi client role vào realm role `admin`; đây không phải thiết lập least privilege. |
| `dbtRunner.maxConcurrentRuns` | `10` | Giới hạn số run dbt đồng thời. |
| `dbtRunner.backup` | `enabled: true`, `30 2 * * *`, giữ 14 ngày | CronJob `pg_dumpall` database dbt và Compute, lưu trên PVC `4Gi`. |
| `dbtRunner.logLevel` | `DEBUG` | Mức log của dbt runner. |
| `compute.admissionPolicies` | `true` | Cần Kubernetes 1.30; đặt `false` trên cụm cũ hơn. |
| `compute.env` | Rỗng | Biến môi trường bổ sung cho container Compute. Chart cấp ServiceAccount trong cụm. |
| `hanasCatalog.maxConcurrentRuns` | `4` | Số run đồng thời của runner Hanas Catalog. |
| `hanasCatalog.workerEnabledTypes` | Bốn loại nguồn trong cấu hình mẫu | Chọn các loại nguồn runner xử lý. |
| `hanasCatalog.dbtStudioClientId` | rỗng | Cần khi Hanas Catalog chạy nguồn dbt theo lịch. |
| `ingestion.workerThreads` | `2` | Số worker trong pod Ingestion. |
| `ingestion.dltBucketUrl` | `s3://warehouse/lake` | Storage root mặc định của engine dlt. |
| `ontology.allowDestructiveMigrations` | `false` | Chỉ áp dụng cho migration được ứng dụng đánh dấu; không bảo đảm chặn mọi lệnh xoá. |
| `ontology.embeddings.baseUrl`, `.model` | OpenRouter, bge-m3 | Endpoint embedding 1024 chiều; giá trị admin lưu trên UI thắng giá trị này. |
| Ontology `api.workers` | `4` | Ảnh hưởng số kết nối database và bộ nhớ. |
| Iceberg catalog | Xem ví dụ YAML bên dưới | Giao diện quản trị mặc định tắt. Khi bật, cung cấp hostname, image và cấu hình SSO. |
| `kapas.defaultModel` | rỗng | Provider, model và base URL đặt sẵn khi cài. Chỉ áp dụng khi chưa có model active. |
| `kapas.externalServices.*` | Theo môi trường | Thay các endpoint dịch vụ tri thức, skill, TTS và STT bằng endpoint của site. |
| Kapas web | 1 replica, PVC RWO | Có shared state; không tăng replica tuỳ ý. |
| Kapas mode, cookie secure, xác nhận TLS | `development`, `false`, `false` | Phải đổi đồng bộ khi chuyển sang HTTPS production. |

Các khoá con của khối Iceberg catalog dùng cho Job bootstrap Federated Query. Tên khối và vị trí đặt xem trong file môi trường mẫu `environments/deployments/example.yaml` của bộ cài.

```yaml
  catalog: lakehouse
  bucket: lakehouse
  federatedQuerySource: Lakehouse
  dbtNamespace: dbt
  console: false
```

Khi bật giao diện quản trị, khai `hosts` và image giao diện theo [API gateway và tên miền](gateway.md).

```yaml
federatedQueryBootstrap:
  localAdmin:
    username: query-local-admin  # dùng tên khác tài khoản SSO admin
  patMaxDays: 36525          # trần tuổi thọ PAT; không phải tuổi thọ của mọi token
federatedQueryPat:
  secretName: superset-federated-query-pat   # Secret do Job ghi, Superset đọc
```

Job cấp PAT cung cấp Secret mà Superset tự cài dùng trong kết nối với Federated Query.

## Sizing theo môi trường

Khối sizing chồng lên values của chart Federated Query khi được khai. Profile lite có override riêng cho môi trường development.

```yaml
federatedQuerySizing:
  coordinatorReplicas: 0          # 0 = chỉ master coordinator
  executorReplicas: 2
  masterCoordinator:
    requests: { cpu: "2", memory: 8Gi }
    limits: { cpu: "4", memory: 16Gi }
  executor:
    requests: { cpu: "2", memory: 8Gi }
    limits: { cpu: "4", memory: 16Gi }
  commandPoolSize: 4              # số query lập kế hoạch song song
```

Đo thời gian chờ lập kế hoạch và tải đồng thời trước khi đổi kích thước pool. Giá trị trong ví dụ chỉ minh hoạ cú pháp.

`valueOverrides` cho phép chồng values bất kỳ của một release, áp dụng sau cùng:

```yaml
valueOverrides:
  superset: { supersetWorker: { replicaCount: 2 } }
  kapas:    { web: { resources: { requests: { cpu: 500m } } } }
```

## Tên khoá secret

Khối dưới liệt kê tên khoá trong file secret của bản triển khai. Không lưu giá trị vào Git hay tài liệu.

```yaml
# Client credentials
clientSecrets: [federatedQuery, superset, bootstrap, ontology, kapas, dbt]
# Keycloak
keycloak: [masterAdminPassword, appAdminPassword, existingAdminPassword, db.password, db.postgresPassword]
# Federated Query và S3
federatedQuery: [authPassword, s3AccessKeyID, s3AccessKeySecret, licenseKeyB64]
# Ontology
ontology: [postgresPassword, embeddingApiKey, graphWorkerSharedSecret, federatedQueryPat]
# Superset
superset: [secretKey, guestTokenJwtSecret, postgresPassword, password]
# Kapas
kapas: [postgresPassword, redisPassword, jwtSecret, defaultModelApiKey, authPassword, hanasPassword, kpServiceToken, braveApiKey, vnstockApiKey]
# dbt
dbtRunner: [appEncryptionKey, postgresPassword, postgresAdminPassword, redisPassword]
# Hanas Catalog
hanasCatalog: [databasePassword, appEncryptionKey, federatedQueryServicePat, dbtStudioClientSecret]
# Iceberg catalog
# databasePassword, rootClientSecret, tokenSecret
# Ingestion
ingestion: [databasePassword, appEncryptionKey]
# APISIX
apisix: [adminKey]
```

Các nhóm trên bao gồm thông tin client, Keycloak, Federated Query và S3, Ontology, Superset, Kapas, dbt, Hanas Catalog, Iceberg catalog, Ingestion và gateway. Kiểm tra thêm token kết nối Hanas Catalog trong cấu hình secret của Ingestion.

Một số khoá chỉ cần khi bật tính năng liên quan, ví dụ PAT của Hanas Catalog cho nguồn chạy theo lịch hay `kapas.defaultModelApiKey` khi khai model mặc định. Ngược lại, helmfile kiểm `clientSecrets` cho mọi client đã khai, nên đừng xoá cả nhóm khi chưa kiểm tra.

Các ràng buộc cần nhớ:

- Mật khẩu PostgreSQL và Redis của Kapas và dbt chỉ được dùng ký tự `A-Za-z0-9._~-`, vì chúng nằm trong connection URL.
- Secret của Superset không được chứa chuỗi mở template kép (hai dấu ngoặc nhọn liên tiếp), vì chart đưa giá trị qua `tpl`.
- Giữ credential database của Superset đồng bộ với cấu hình ứng dụng và trạng thái database đã khởi tạo.
- Giữ credential của principal quản trị Iceberg catalog và khoá ký token nội bộ cùng cấu hình phục hồi.
- Các khoá mã hoá phải giữ nguyên theo database đã tạo.

## Kiểm tra cấu hình khi render

Helmfile dừng trước khi apply nếu gặp cấu hình sai. Một số mã lỗi thường gặp:

| Mã | Nguyên nhân |
|---|---|
| A2 | Secret còn placeholder `CHANGE-ME` hoặc rỗng. |
| A12 | Realm role của composite admin không có trong danh sách role được tạo. |
| A13 | URL dùng bởi một số tích hợp tự cài vi phạm quy tắc DNS nội bộ hoặc URL trình duyệt. |
| A14 | Tên release Superset không chứa `superset`, hoặc đặt `nameOverride`. |
| A15 | Mật khẩu đi vào connection URL có ký tự ngoài bộ cho phép. |
| A16, A17, A18 | Bật Hanas Catalog, Ingestion hoặc Compute mà thiếu tag image. |
| A19 | Bật `apisixRoutes` mà thiếu `apisix.adminUrl`. |

## Tiếp theo

- [Cài đặt bằng helmfile](install.md).
- [API gateway và tên miền](gateway.md).
- [Xác thực và SSO với Keycloak](identity.md).
