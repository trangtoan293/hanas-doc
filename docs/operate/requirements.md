---
title: Yêu cầu hệ thống và sizing
sidebar_label: Yêu cầu hệ thống
sidebar_position: 2
description: Điều kiện Kubernetes, công cụ, storage và tài nguyên tham chiếu để định cỡ triển khai Hanas Data Platform.
---

Hanas Data Platform cần hạ tầng Kubernetes, storage bền vững và đường truy cập ứng dụng được chuẩn bị trước khi cài đặt. Trang này cung cấp cấu hình tài nguyên tham chiếu và hướng dẫn lập kế hoạch theo tải sử dụng.

## Điều kiện hạ tầng

| Hạng mục | Yêu cầu |
|---|---|
| Kubernetes | Kapas và admission policy của Compute yêu cầu Kubernetes 1.30 trở lên. |
| Helm và Helmfile | Helm từ 3.14, Helmfile từ 1.0; bộ cài ghi nhận kiểm với Helmfile 1.8.2. |
| Công cụ | `kubectl`, kubeconfig, `curl`; Python 3 và PyYAML để chạy smoke test. |
| Diff | Plugin helm-diff cho `helmfile apply`; máy không có plugin dùng `helmfile sync`. |
| Storage | StorageClass cấp PVC động; cấu hình mẫu sử dụng Longhorn. |
| Gateway | APISIX hoạt động, phân giải được Service DNS và nhận IP pod ở Admin API; hoặc dùng release `expose`. |
| DNS và TLS | Tên miền ứng dụng truy cập được từ trình duyệt và từ trong pod cần gọi issuer public. |
| Image | Node pull được image đã ghim, có credential registry nếu môi trường yêu cầu. |
| Quyền triển khai | Tạo namespace, release, PVC, Job và RBAC; Compute còn cần quyền đối với tài nguyên cấp cluster. |
| Registry nội bộ | Chỉ khi cài offline: một registry mà node kéo được, cùng `crane` cho máy đẩy image. |

Bộ cài không tự triển khai Longhorn hoặc APISIX. Bạn cần kiểm tra kiến trúc CPU của image trước khi chọn node; không mặc định image hỗ trợ mọi kiến trúc.

## Tài nguyên trong cấu hình mẫu

Bảng dưới kết hợp chart defaults với values của bộ cài, cho một instance mỗi hàng trừ khi có ghi chú. CPU tính theo core hoặc millicore; RAM và PVC dùng đơn vị Kubernetes.

Dấu `—` trong cột CPU limit nghĩa bộ cài không khai báo limit CPU tường minh. LimitRange hoặc ResourceQuota của cluster vẫn có thể bổ sung giới hạn thực tế.

| Thành phần | CPU request / limit | RAM request / limit | PVC logic |
|---|---|---|---|
| Federated Query master coordinator | `1 / 3` | `3Gi / 6Gi` | `8Gi` |
| Federated Query coordinator | `1 / 3` | `3Gi / 6Gi` | `8Gi` |
| Federated Query executor mặc định | `1 / 3` | `3Gi / 6Gi` | `8Gi` |
| ZooKeeper | `250m / 1` | `512Mi / 768Mi` | `4Gi` |
| Keycloak | `100m / —` | `512Mi / 1Gi` | Không |
| PostgreSQL Keycloak | `50m / —` | `256Mi / 512Mi` | `4Gi` |
| MinIO standalone | `250m / 375m` | `256Mi / 384Mi` | `10Gi` |
| Console UI | `100m / —` | `128Mi / 256Mi` | Không |
| Console User API | `250m / —` | `512Mi / 1Gi` | Không |
| Ontology API, 4 worker | `500m / —` | `512Mi / 2Gi` | Không |
| Ontology graph-worker | `250m / —` | `512Mi / 1Gi` | Không |
| PostgreSQL Ontology | `250m / —` | `512Mi / 2Gi` | `4Gi` |
| Redis Ontology | `50m / —` | `128Mi / 640Mi` | Không |
| Superset web | `250m / —` | `1Gi / 2Gi` | Không |
| Superset worker | `250m / —` | `1Gi / 2Gi` | Không |
| Superset Celery beat | `50m / —` | `256Mi / 512Mi` | Không |
| PostgreSQL Superset | `100m / —` | `256Mi / 512Mi` | `4Gi` |
| Redis Superset | `50m / —` | `64Mi / 256Mi` | Không |
| Kapas web | `500m / 2` | `1Gi / 4Gi` | Data `4Gi`, secrets `1Gi`, backups `4Gi` |
| PostgreSQL Kapas | `250m / 1` | `512Mi / 2Gi` | `4Gi` |
| Redis Kapas | `100m / 500m` | `128Mi / 512Mi` | `2Gi` |
| dbt runner | `250m / 2` | `1Gi / 2Gi` | Storage `4Gi`, workspace `4Gi`, backup `4Gi` |
| Container Compute | `100m / 1` | `768Mi / 2Gi` | Dùng chung PVC của dbt runner |
| PostgreSQL dbt | `100m / —` | `256Mi / 512Mi` | `2Gi` |
| Redis dbt | `50m / —` | `64Mi / 256Mi` | `2Gi` |
| Mỗi Job seed, bootstrap hoặc cấp PAT | `50m / —` | `64Mi / 256Mi` | Không |

Các role Federated Query dùng preset `xlarge` của chart với request `1 CPU/3072Mi`, limit `3 CPU/6144Mi`. Preset còn đặt ephemeral-storage request `50Mi`, limit `2Gi`; không được bỏ qua dung lượng tạm khi tính tài nguyên node.

Ontology migration Job không khai báo requests và limits tường minh trong template. InitContainer và Job khác có thể tạo nhu cầu tài nguyên ngoài các container thường trực ở bảng trên.

### Thành phần tuỳ chọn

:::note Điều kiện

Các hàng sau chỉ phát sinh khi bật mô-đun hoặc feature tương ứng. Spark driver và executor được tạo theo run, nên không có một sizing cố định cho mọi tác vụ Compute.

:::

| Thành phần | CPU request / limit | RAM request / limit | Storage |
|---|---|---|---|
| Hanas Catalog API | `100m / —` | `256Mi / 1Gi` | Không PVC riêng |
| Hanas Catalog runner | `250m / —` | `512Mi / 4Gi` | `emptyDir` tối đa `10Gi` |
| PostgreSQL Hanas Catalog | `100m / —` | `256Mi / 1Gi` | PVC `4Gi` |
| Ingestion service | `500m / —` | `2Gi / 8Gi` | PVC `20Gi`, vùng dumps tạm `4Gi` |
| PostgreSQL Ingestion | `100m / —` | `256Mi / 1Gi` | PVC `4Gi` |
| Iceberg catalog API | `100m / —` | `512Mi / 1Gi` | Không PVC riêng |
| PostgreSQL Iceberg catalog | `50m / —` | `128Mi / 512Mi` | PVC `2Gi` |
| Giao diện quản trị Iceberg catalog | `10m / —` | `32Mi / 128Mi` | Không |
| Spark Operator controller | `100m / 1` | `512Mi / 1Gi` | Không PVC riêng |
| Spark driver và executor | Theo run | Theo run | Theo cấu hình run |

Compute khởi tạo quota requests `16 CPU`, `64Gi RAM`, tối đa `40` pod. LimitRange đặt trần mỗi container `4 CPU/18Gi`, defaultRequest `100m/256Mi`; quota không đồng nghĩa tài nguyên đã được dự trữ.

Khi nâng release, chart đọc lại spec của ResourceQuota và LimitRange đã tồn tại. Để đổi hạn mức, dùng **Settings** > **System** > **Compute** hoặc cập nhật hai tài nguyên trong namespace Compute.

## Tài nguyên cho bảo trì và giám sát

:::note Điều kiện

Mô-đun `maintenance` dùng [dịch vụ triển khai riêng](install.md). Các giá trị dưới đây lấy từ cấu hình Compose mẫu. Bản triển khai hiện có ở dạng Docker Compose, chưa có cấu hình Kubernetes.

:::

| Thành phần | Cấu hình tham chiếu |
|---|---|
| API `table-maintenance` | Giới hạn bộ nhớ `1g` |
| Bộ lập lịch bảo trì | JVM heap tối đa 2048 MB |
| Optimizer cục bộ | Heap 4096 MB, giới hạn container `6g`, 2 tác vụ song song |
| PostgreSQL 16 | Volume bền vững cho trạng thái bộ lập lịch và lịch sử thay đổi |

Tính thêm dung lượng tạm cho file mới vì snapshot cũ có thể vẫn tham chiếu file trước khi gộp. Theo dõi số lần chạy chờ, CPU và bộ nhớ trong **Settings** › **Optimizers** của Table Maintenance. Khi bật [Platform health](health-checks.md), dự trù riêng tài nguyên cho Prometheus, Alertmanager và các exporter.

## Cách dùng số liệu để sizing

Cộng request theo số replica thực tế của từng release đã chọn. Tính thêm tài nguyên đỉnh của Job, init container, rollout, workload Spark và thành phần hạ tầng của cụm.

Mỗi pod vẫn cần một node đủ tài nguyên khả dụng để đáp ứng request riêng. Dung lượng PVC logic cũng khác dung lượng vật lý khi storage có replication hoặc snapshot.

Chạy `kubectl describe nodes` để so request đã cấp với capacity thực tế trước khi apply. Cụm chật CPU làm pod mới ở trạng thái `Pending` và Helm hết timeout, dù cấu hình đúng.

:::caution Giới hạn hiện tại

Các giá trị trên phục vụ kiểm tra bộ cài, không phải cấu hình production tối thiểu hoặc cam kết năng lực. Chưa có benchmark capacity, ma trận HA hay số node tối thiểu đã được xác nhận cho mọi môi trường.

:::

## Khuyến nghị theo quy mô

Bảng sau là khuyến nghị lập kế hoạch, cần điều chỉnh bằng workload và phép đo thực tế. Không quy đổi số người dùng thành CPU/RAM khi chưa có thông tin về truy vấn và concurrency.

| Quy mô sử dụng | Khuyến nghị |
|---|---|
| Kiểm tra chức năng | Bắt đầu từ values mẫu, chừa tài nguyên cho Job và chạy tuần tự các ca nghiệm thu. |
| Nhóm sử dụng chung | Đo truy vấn, dbt concurrency và tăng trưởng metadata; điều chỉnh requests, limits và PVC theo từng thành phần. |
| Nhiều workload đồng thời | Lập ngân sách riêng cho query executor, Ingestion và Spark; kiểm tra queue, quota và ảnh hưởng lên datastore. |
| Môi trường cần phục hồi dịch vụ | Thiết kế storage, topology, backup ngoài cluster và diễn tập restore theo mục tiêu đã thống nhất. |

MinIO mẫu chỉ có `10Gi` và chạy standalone. Khi dùng dữ liệu thực, tính thêm thời gian lưu trữ, tăng trưởng object, dữ liệu tạm và chính sách backup.

Kapas và dbt đang dùng PVC RWO; tăng replica cần đánh giá shared state và cách truy cập volume. Với PostgreSQL ngoài cluster, xác nhận extension, quyền migration, TLS và khả năng khôi phục trước khi chuyển đổi.

## Giới hạn theo phiên bản Kubernetes

| Thành phần | Yêu cầu | Hệ quả khi thiếu |
|---|---|---|
| Kapas | Kubernetes 1.30 trở lên | Metadata chart khai báo giới hạn phiên bản. |
| Compute với admission policy | Kubernetes 1.30 trở lên | Chart yêu cầu API ValidatingAdmissionPolicy. Xem cấu hình `compute.admissionPolicies`. |
| Spark Operator | CRD `sparkapplications.sparkoperator.k8s.io` | Compute không tạo được run. |
| Giao diện quản trị Iceberg catalog | Image giao diện và truy cập SSO | Cấu hình khi bật giao diện cùng dịch vụ catalog. |

## Tiếp theo

- [Cài đặt bằng helmfile](install.md).
- [Tham chiếu cấu hình](configuration.md).
- [Sao lưu và khôi phục](backup-recovery.md).
