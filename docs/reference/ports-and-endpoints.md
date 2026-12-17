---
title: Cổng và endpoint
sidebar_label: Cổng và endpoint
sidebar_position: 2
description: Bảng Service, cổng và tiền tố API của các thành phần Hanas Data Platform trong cụm Kubernetes và qua gateway.
---

Trang này liệt kê các cổng và endpoint của Hanas Data Platform để bạn cấu hình firewall, gateway, NetworkPolicy hoặc client SQL.

:::note Phạm vi

Tên Service, namespace và cổng dưới đây theo cấu hình cơ sở của bộ cài. Các giá trị có thể thay đổi theo bản triển khai. Dùng `kubectl get svc` trong namespace tương ứng để xác nhận Service đang chạy.

:::

## Service trong cụm

Các Service ứng dụng dùng ClusterIP theo cấu hình cơ sở. Service headless cung cấp DNS cho các pod cần địa chỉ ổn định.

| Thành phần | Namespace | Service | Cổng Service và mục đích |
|---|---|---|---|
| Hanas Console | `dataplatform` | `console-ui` | `80` cho web và reverse proxy, chuyển tới cổng `8080` của container. |
| User API | `dataplatform` | `console-user-api` | `8081` cho API người dùng và phân quyền. |
| Federated Query | `dataplatform` | Service chính | `9047` cho HTTP và REST API, `31010` cho JDBC và ODBC, `32010` cho Arrow Flight. |
| Federated Query | `dataplatform` | Service headless | `9047`, `31010`, `32010`, `45678`, `45679`, `44349`, `50000` cho DNS ổn định và kết nối nội bộ. |
| ZooKeeper | `dataplatform` | Service ZooKeeper của Federated Query | `2181` cho client nội bộ. Service headless của ZooKeeper dùng `2888` và `3888` để đồng bộ và bầu leader. |
| Keycloak | `keycloak-dp` | `keycloak` | `80` cho OIDC và Admin API, chuyển tới cổng `8080` của container. |
| MinIO | `hanas-minio` | `hanas-minio` | `9000` cho S3 API. Giao diện quản trị MinIO mặc định tắt. |
| Iceberg catalog | Xem lệnh bên dưới | Service chính | `8181` cho REST catalog dưới `/api/catalog`, `8182` cho endpoint quản trị. |
| Giao diện quản trị Iceberg catalog | Cùng namespace với Iceberg catalog | Service giao diện | `8080` cho giao diện web và proxy `/api/` tới catalog. |
| Apache Superset | `superset-dp` | `superset` | `8088` cho giao diện và API. |
| Ontology API | `ontology` | `ontology-ontology-platform-api` | `8200` cho REST API. |
| Ontology graph worker | `ontology` | `ontology-ontology-platform-graph-worker` | `8210` cho xử lý đồ thị. |
| Kapas | `kapas` | `kapas-web` | `8088` cho giao diện, API và callback SSO. |
| dbt runner | `dbt-studio` | `dbt-dbt-runner` | `8080` cho API của dbt runner. |
| Compute | `dbt-studio` | `dbt-dbt-runner` | `8081` cho API Compute khi Compute được cài trong cùng pod. |
| Hanas Catalog API | `hanas-catalog` | `hanas-catalog-api` | `8091` cho API catalog. |
| Ingestion | `ingestion` | `ingestion-service` | `8090` cho API và endpoint kiểm tra sức khỏe. |

| Datastore | Service theo cấu hình cơ sở | Cổng |
|---|---|---:|
| PostgreSQL của Keycloak | `keycloak-postgresql` | 5432 |
| PostgreSQL và Redis của Superset | `superset-superset-postgresql`, `superset-superset-redis-master` | 5432, 6379 |
| PostgreSQL và Redis của Ontology | `ontology-ontology-platform-postgres`, `ontology-ontology-platform-redis` | 5432, 6379 |
| PostgreSQL và Redis của Kapas | `kapas-postgres`, `kapas-redis` | 5432, 6379 |
| PostgreSQL và Redis của dbt runner | `dbt-postgresql`, `dbt-redis-master` | 5432, 6379 |
| PostgreSQL của Hanas Catalog và Ingestion | `hanas-catalog-postgres`, `ingestion-service-postgres` | 5432 |
| PostgreSQL của Iceberg catalog | Service PostgreSQL cùng namespace với Iceberg catalog | 5432 |

:::note Điều kiện

Các Service tùy chọn có mặt khi mô-đun hoặc công tắc hạ tầng tương ứng được bật và bộ cài triển khai dịch vụ tại chỗ. Với dịch vụ dùng lại qua `existing`, tra URL trong cấu hình bản triển khai. Xem [Tham chiếu cấu hình](../operate/configuration.md).

[Table Maintenance](../query/table-maintenance.md) cần triển khai riêng. Cấu hình mẫu công bố cổng `8093` của API `table-maintenance` qua cổng `38093` trên máy chạy dịch vụ. Giữ cổng REST `1630` của bộ lập lịch, Thrift `1261` cho optimizer và PostgreSQL `5432` trong mạng nội bộ.

:::

Thay `<catalog-namespace>` bằng namespace đã cấu hình khi cài Iceberg catalog.

```bash
kubectl -n dataplatform get svc federated-query federated-query-headless federated-query-zookeeper
kubectl -n <catalog-namespace> get svc
```

:::note Điều kiện

Để công bố giao diện quản trị Iceberg catalog qua APISIX, bật Iceberg catalog, giao diện quản trị và tính năng đăng ký route. Gateway chuyển host riêng của giao diện tới cổng `8080`. Cổng `8182` dành cho truy cập trong cụm. Xem [API gateway và tên miền](../operate/gateway.md).

:::

## Cổng của Federated Query

| Cổng | Giao thức | Mục đích |
|---:|---|---|
| 9047 | HTTP | Web và [REST API](../develop/federated-query-api.md). |
| 31010 | JDBC, ODBC | Điểm kết nối cho [SQL client](../develop/sql-clients.md). |
| 32010 | Apache Arrow Flight, Flight SQL | Điểm kết nối riêng cho [SQL client](../develop/sql-clients.md). |
| 45678, 45679 | Giao tiếp giữa các node | Lưu lượng nội bộ của Federated Query. |
| 2181 | ZooKeeper | Điều phối trong cụm. |

Connector của Hanas Catalog dùng Apache Arrow Flight để thu thập metadata từ Federated Query. Cổng mặc định là `32010`.

## Đường dẫn qua Hanas Console

Hanas Console tạo cấu hình proxy khi container khởi động. Bộ cài Helm bật phân giải DNS theo request cho proxy. Gateway có thể xử lý một số đường dẫn trước khi request đến Hanas Console. Xem [API gateway và tên miền](../operate/gateway.md).

| Tiền tố | Dịch vụ | Điều kiện | Tài liệu |
|---|---|---|---|
| `/api/`, `/apiv2/`, `/oauth/` | Federated Query | Lõi | [REST API của Federated Query](../develop/federated-query-api.md) |
| `/user-api/` | User API | Lõi | [Quản lý người dùng, group và role](../operate/user-management.md) |
| `/user-api/api/monitor/` | User API | Prometheus cho số liệu, Alertmanager cho thao tác tạm tắt | [Platform health](../operate/health-checks.md) |
| `/catalog-api/` | Hanas Catalog | `governance` | [Hanas Catalog API](../develop/catalog-api.md) |
| `/ontology-api/`, `/api/chat/` | Ontology API | `ontology` | [Ontology API](../develop/ontology-api.md) |
| `/api/kapas/` | Kapas | `agent`. APISIX có thể xử lý đường dẫn này. | [Kapas API và SSE](../develop/kapas-api.md) |
| `/ingest-api/` | Ingestion | `ingestion` | [Nạp dữ liệu](../connect/ingestion.md) |
| `/maintenance-api/` | `table-maintenance` | `maintenance` và `MAINTENANCE_URL` | [Bảo trì bảng](../query/table-maintenance.md) |
| `/dbt-runner/` | dbt runner | `dbt`, `pipeline` hoặc `compute` | [dbt Studio](../transform/dbt-studio.md) |
| `/compute-api/compute/`, `/compute-api/sse/compute-runs/` | Compute | `compute` | [Compute](../transform/compute.md) |

Console bỏ tiền tố `/maintenance-api/` trước khi chuyển tiếp. Ví dụ, `GET /maintenance-api/maintenance/me` đến `GET /maintenance/me` trên dịch vụ. API giám sát có các đường dẫn `status`, `range`, `alerts` và `silences` dưới `/user-api/api/monitor/`. Khi proxy tới backend HTTPS sau gateway, kiểm tra Host và SNI của đích.

Khi mô-đun bị tắt, proxy của Hanas Console trả HTTP `503` với mã `module_not_deployed` cho tiền tố tương ứng. Với mô-đun đã bật, lỗi `503` kèm mã kết thúc bằng `_not_configured` cho biết Hanas Console thiếu URL backend. Riêng Kapas có thể được định tuyến tại gateway nếu Hanas Console chưa có URL Kapas.

:::caution Giới hạn hiện tại

Tiền tố `/orchestrator/api/` dành cho orchestration service. Bộ cài Helm hiện dùng dbt runner cho Pipeline trong project. Đường dẫn orchestration trả `503` với mã `orchestrator_not_configured` khi bật `pipeline` mà chưa cấu hình backend riêng.

:::

## Endpoint kiểm tra sức khỏe

Gọi các đường dẫn sau trực tiếp trên Service hoặc pod trong cụm. Với Keycloak, endpoint kiểm tra là tài liệu khám phá OIDC của realm đang dùng.

| Dịch vụ | Đường dẫn trực tiếp | Cổng |
|---|---|---:|
| Federated Query | `GET /apiv2/server_status` | 9047 |
| Keycloak | `GET /realms/<realm>/.well-known/openid-configuration` | 80 |
| Ontology API | `GET /readyz` | 8200 |
| Ontology graph worker | `GET /healthz` | 8210 |
| Kapas | `GET /api/healthz` | 8088 |
| dbt runner và Compute | `GET /actuator/health/liveness`, `GET /actuator/health/readiness` | 8080, 8081 |
| Ingestion | `GET /health` | 8090 |
| Table Maintenance | `GET /health`, `GET /actuator/health` | 8093 |
| Hanas Catalog API | `GET /catalog-api/health` | 8091 |
| Iceberg catalog | `GET /q/health/ready`, `GET /q/health/live` | 8182 |

Chart dùng TCP probe cho dbt runner và Compute. Các endpoint Actuator của hai dịch vụ này và Ingestion cung cấp thêm tín hiệu kiểm tra sức khỏe và metrics trong cụm. Hanas Console chặn đường dẫn Actuator của dbt runner và Ingestion. Xem [Kiểm tra sức khỏe và giám sát](../operate/health-checks.md).

## Lưu ý mạng

- Dùng cổng web của gateway cho Hanas Console. Công bố cổng JDBC, ODBC hoặc Arrow Flight khi client cần kết nối từ ngoài cụm.
- Giữ datastore, cổng quản trị Iceberg catalog và cổng liên lạc giữa các node Federated Query trong mạng nội bộ.
- Nếu NetworkPolicy giới hạn egress của pod dbt runner, cho phép container Compute kết nối tới Kubernetes API server. Xem [Kiến trúc triển khai](../operate/deployment-architecture.md).

## Tiếp theo

- [Thành phần và phiên bản](components-and-versions.md).
- [API gateway và tên miền](../operate/gateway.md).
- [Kiểm tra sức khỏe và giám sát](../operate/health-checks.md).
