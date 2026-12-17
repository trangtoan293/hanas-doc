---
title: Xử lý sự cố
sidebar_label: Xử lý sự cố
sidebar_position: 12
description: Các sự cố đã biết khi cài đặt và vận hành Hanas Data Platform, trình bày theo triệu chứng, nguyên nhân và cách xử lý.
---

Trang này tổng hợp sự cố đã được ghi nhận trong quá trình xây dựng và triển khai bộ cài. Mỗi mục có triệu chứng, nguyên nhân và hướng xử lý. Một số mục đã được sửa trong cấu hình mẫu hiện tại; hãy kiểm tra cấu hình thực tế của bạn trước khi kết luận.

## Cách chẩn đoán chung

Quản trị viên mở **Settings** › **System** › **Support** › **Platform diagnostics**. Kiểm tra trạng thái phụ thuộc, cấu hình còn thiếu và lỗi gần đây của Ingestion, dịch vụ điều phối, dbt runner, Compute và Hanas Catalog theo mô-đun đã bật. Tách lỗi SQL của người dùng khỏi lỗi dịch vụ. Chọn **Copy report** và rà soát dữ liệu nhạy cảm trước khi chia sẻ.

```bash
kubectl -n <NAMESPACE> get pods,jobs
kubectl -n <NAMESPACE> describe pod <POD>
kubectl -n <NAMESPACE> logs <POD> --previous
helm history <RELEASE> -n <NAMESPACE>
```

Xem Events trước khi kết luận image hỏng. Nếu có release lỗi trong lần apply gần nhất, mở gói chẩn đoán mà hook tự tạo và đọc `SUMMARY.md` trước. Không đưa nội dung Secret vào báo cáo lỗi.

## Platform health và Table Maintenance

| Triệu chứng | Cách kiểm tra |
|---|---|
| Không thấy **Platform health** hoặc nhận `403` | Kiểm tra phiên Federated Query và [role giám sát](health-checks.md). Nếu trang báo chưa cấu hình, kiểm tra `PROMETHEUS_URL` của User API và kết nối đến Prometheus. |
| Không có cảnh báo dù có lỗi | Xác nhận đã nạp luật, kiểm tra đích scrape, trạng thái `pending`, phạm vi người xem và các lần tạm tắt. |
| Đĩa sắp đầy | Quản trị viên so sánh volume, image và build cache với dung lượng có thể thu hồi. Kiểm tra riêng PVC và chính sách giữ dữ liệu. |
| Ingestion báo dữ liệu cũ | Mở lịch sử luồng, đối chiếu watermark với hai kỳ chạy gần nhất và kiểm tra lần chạy lỗi hoặc chờ lâu. |
| **Table maintenance** trả `503` | Kiểm tra `MODULES` và `MAINTENANCE_URL` trên Console. Kiểm tra trực tiếp `GET /health` của dịch vụ đã triển khai riêng. |
| Thiếu bảng mới hoặc không sửa được | Chọn namespace để đọc trực tiếp. Mở bảng để xem lỗi metadata và kiểm tra `ALTER` trên bảng trong Federated Query. |

Xem [Table Maintenance](../query/table-maintenance.md) để tra lịch sử và log. Mở **Home** hoặc chuông **Notifications** để tìm lần chạy lỗi trong phạm vi của bạn. Xem [Chia sẻ và thông báo](../govern/sharing.md).

## Cài đặt và render

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Helmfile dừng với mã `A2` | Secret còn `CHANGE-ME` hoặc rỗng. | Điền giá trị thật trong file secret của bản triển khai, hoặc tắt phần đang bật. |
| Helmfile dừng với mã `A13` | URL nội bộ thiếu `.svc` hoặc URL public lại là DNS cluster. | Để trống `urls.*` và để bộ cài suy ra, hoặc sửa đúng lớp URL. |
| Helmfile dừng với mã `A16`/`A17`/`A18` | Bật Hanas Catalog, Ingestion hoặc Compute mà image chưa có tag. | Điền tag trong `environments/images.yaml` hoặc bỏ mô-đun đó. |
| Helmfile dừng với mã `A19` | Bật `apisixRoutes` mà thiếu `apisix.adminUrl`. | Khai `apisix.adminUrl` hoặc tắt feature. |
| `unknown module` trong log Console | Id trong `modules` sai chính tả. | Sửa danh sách; helmfile đã chặn id lạ khi render, nên lỗi này thường đến từ cấu hình đặt tay. |
| `template` báo thiếu `computeSpark`/`hanasCompute` | Bật `compute` mà image chưa khai. | Thêm image Spark và image Compute vào `images.yaml`. |
| Pod `Pending` với `Insufficient cpu` | Cụm không đủ request. | Giảm request qua `federatedQuerySizing`/`valueOverrides`, hoặc thêm node. |
| Helm hết timeout ở release Keycloak | Không xếp lịch được, thường do cụm chật. | Chạy các release khác trước để nhả request, rồi apply lại Keycloak và seed. |

## Federated Query và Console

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| ZooKeeper bị `OOMKilled`, Federated Query restart theo | Heap cũ lớn hơn giới hạn bộ nhớ của container. | Cấu hình hiện tại đã giảm heap và nâng giới hạn RAM. Kiểm tra values thực tế và áp lực bộ nhớ trên node. |
| Federated Query bị restart trước khi khởi động xong | Liveness probe có độ trễ ban đầu quá ngắn. | Cấu hình hiện tại dùng độ trễ `180s` và timeout release `1800s`. Kiểm tra Events của probe. |
| Lỗi `Failed to load private key` sau restart trên PVC cũ | Đổi quyền đệ quy do fsGroup làm thư mục bảo mật sai quyền sở hữu. | Master coordinator đã đặt `fsGroupChangePolicy: OnRootMismatch`. Với PVC đã hỏng quyền, snapshot rồi sửa quyền cùng đội phụ trách Federated Query. |
| Đăng nhập SSO báo `400 Invalid state` ngẫu nhiên | Request OAuth đi qua coordinator khác node đã phát state. | Console và Job bootstrap phải dùng DNS headless ghim vào master coordinator. Không đổi thành Service round-robin. |
| Console trả `502` sau khi Federated Query restart | nginx giữ IP của pod cũ. | Image Console hiện tại phân giải lại DNS mỗi request, nên lỗi này thường do Service không tồn tại hoặc DNS trong pod. Kiểm tra FQDN và log nginx của Console. |
| Một tiền tố API trả `503` với `module_not_deployed` | Mô-đun không có trong gói của bản triển khai. | Đây là hành vi đúng. Thêm id vào `modules` nếu cần dùng. |
| Tiền tố API trả `503` với `<service>_not_configured` | Mô-đun có nhưng URL backend chưa đặt. | Kiểm tra biến tương ứng của Console (`CATALOG_API_URL`, `DBT_RUNNER_URL`, `COMPUTE_SERVICE_URL`, `INGEST_URL`, `KAPAS_URL`). |
| Các đường API Hanas Catalog hoặc Ingestion trả `502` | Mô-đun bật nhưng pod backend chưa Ready. | Kiểm tra pod và log của dịch vụ; Console vẫn chạy bình thường. |
| Truy vấn treo hàng loạt dù cụm còn tài nguyên | Pool lập kế hoạch của coordinator nhỏ hơn nhu cầu; mặc định bằng số CPU trừ 1. | Đặt `federatedQuerySizing.commandPoolSize` cao hơn số CPU, rồi apply lại. |

## Đăng nhập và SSO

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Đăng nhập treo hoặc trình duyệt cố truy cập địa chỉ nội bộ của Service | Nhầm URL public và URL nội bộ, sai cổng hoặc redirect. | Đối chiếu `hosts`, `urls.*`, issuer của realm và forwarded headers. Xem [Xác thực và SSO](identity.md). |
| Pod không phân giải được Keycloak public | DNS, hostAliases hoặc `gatewayIP` sai. | Kiểm tra `gatewayIP`, hostname khai trong hostAliases không kèm cổng, và kết nối từ pod đến gateway. DNS của máy người dùng là việc riêng. |
| Kapas báo `sign-in link expired`, log có `cookie_present=False` | Cookie secure được đặt trên kết nối HTTP. | Môi trường HTTP phải giữ mode `development`, cookie secure `false`. Với production cần TLS và đổi đồng bộ cả bộ thiết lập. |
| SSO của Kapas không đăng nhập | Sai chữ hoa thường của client ID. | Giữ client ID đúng như đã seed (phân biệt hoa thường) và secret tương ứng. |
| Ontology tool hoặc chat trả `401` | Thiếu audience, thiếu tenant fallback hoặc client chưa được phép token exchange. | Kiểm tra audience, ánh xạ tenant, và quyền exchange của client `ontology` sang các audience cần dùng. |
| Người dùng Ontology bị `403` dù có role `admin` | Ứng dụng dựa vào role `ontology-*`. | Gán realm role `ontology-*` hoặc client role cùng tên trên client `ontology-web`. |
| Superset hiện form đăng nhập trong iframe | Console và Keycloak khác site, cookie bị chặn. | Đưa Keycloak về cùng site, hoặc bật `edge.proxyKeycloak` khi dùng Keycloak ngoài. |
| Superset đổi token sang Federated Query bị `401` | Actor PAT lấy từ người dùng SSO, hoặc PAT không hợp lệ. | Dùng PAT của local admin do Job bootstrap tạo; kiểm tra Secret đích. Không in PAT ra terminal. |
| dbt báo chưa có quyền truy cập Federated Query | Realm chạy HTTP nên dbt dùng PAT của từng người, và người đó chưa mở dbt/Pipeline/Compute lần nào. | Mở một trong ba trang trên Console sau khi đăng nhập để Console gửi PAT; hoặc chuyển realm sang HTTPS để dùng token exchange. |
| Lỗi sau khi chuyển `scheme` sang `https` | Các kiểm tra production đòi HTTPS và exchange, trong khi URL nội bộ vẫn HTTP. | Rà toàn bộ URL nội bộ, chế độ xác thực và thiết lập production, không chỉ đổi `scheme`. |

## Kapas

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Không khởi động, đường dẫn runtime không ghi được | Quyền sở hữu PVC với UID 10001. | Bật `volumePermissions` trong values; kiểm tra mount và owner. |
| Lỗi DNS database hoặc Redis, hoặc lỗi nội suy Alembic | Mật khẩu có ký tự phá connection URL. | Dùng mật khẩu chỉ gồm `A-Za-z0-9._~-`, đồng bộ phía server và ứng dụng. |
| `502` khi bật NetworkPolicy | Policy mặc định chọn namespace ingress khác với gateway thực tế. | Khai đúng namespace và nhãn của gateway. Không tắt toàn bộ policy để thay cho thiết kế truy cập. |
| Mọi câu hỏi báo "No active model configured" | Chưa có model active. | Khai `kapas.defaultModel` hoặc chọn model trong **Models**. Xem [Cấu hình mô hình AI](ai-models.md). |
| Agent gọi sang hệ thống của nhà cung cấp | URL tích hợp còn để mặc định trong code. | Đặt `FEDERATED_QUERY_URL`, `ONTOLOGY_API_URL`, `DBT_RUNNER_URL`, `SUPERSET_URL` theo Service trong cluster. |

## Superset

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| `SQLAlchemyError`, không kết nối được database | Mật khẩu PostgreSQL phía server khác phía ứng dụng. | Cả hai lấy từ `superset.password`; kiểm tra Secret cũ và database đã khởi tạo. |
| Init bị deadlock, pod chờ Secret | Migration và web cùng giữ lock, hoặc chờ Ready làm hook không chạy. | Giữ cấu hình không chờ Ready; kiểm tra Secret `superset-migrated` và log init. Trạng thái `CreateContainerConfigError` khi chờ gate ban đầu chưa chắc là sai mật khẩu. |
| Gate không xuất hiện đúng tên | Đổi tên release hoặc ghi đè fullname. | Tên release phải chứa `superset`, không dùng `nameOverride` và `fullnameOverride`. |
| PostgreSQL crash-loop trên PVC cũ | Binary PostgreSQL 14 gặp dữ liệu của major version khác. | Dừng nâng cấp; chuyển đổi hoặc khôi phục dữ liệu theo major version. Helm rollback không hạ cấp dữ liệu. |
| Alerts và reports không chạy theo lịch | Thiếu Celery beat. | Cấu hình hiện bật beat; kiểm tra beat Ready và log scheduler. |

## Ontology, dbt và Compute

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Ontology nâng cấp báo `MigrationIntegrityError` | Lịch sử migration cũ không khớp với schema đã gộp. | Backup, rồi thống nhất cách xử lý ledger và dữ liệu với đội ứng dụng. Không tự sửa checksum. |
| Ontology bị restart khi database lỗi | Cùng một endpoint readiness được dùng cho cả liveness và readiness. | Nhận diện hành vi này khi chẩn đoán; khôi phục database trước. |
| dbt mới không khởi động, thiếu bảng hoặc cột | Database cũ chưa có migration mới. | InitContainer `db-upgrade` xử lý khi dùng PostgreSQL đi kèm. Với database ngoài, chạy nâng schema đầy đủ. |
| dbt Git SSH lỗi ghi file | Thư mục known_hosts không ghi được. | Đặt `GIT_SSH_DIR=/data/storage/git-ssh`, `fsGroup` 10001, kiểm tra PVC. |
| Run Spark ở trạng thái chờ mãi | Hết quota `compute` hoặc không còn node. | Xem sự kiện `compute.run.waiting` và `wait_ms`; tăng quota hoặc dừng session nhàn rỗi. |
| Run Spark lỗi `cannot patch resource pods` | ClusterRole của driver thiếu verb `patch`. | Dùng bản chart có verb này; kiểm tra ClusterRole `hanas-compute-driver`. |
| Compute báo tài nguyên đã tồn tại không thuộc Helm | Namespace hoặc quota được tạo tay trước đó. | Xác minh quyền sở hữu và adopt có kiểm soát. Không xoá namespace đang có dữ liệu. |
| Đổi quota Compute trong values nhưng không có tác dụng | Helm đọc lại ResourceQuota và LimitRange đang có trên cluster. | Sửa trong **Settings** > **System** > **Compute**, hoặc cập nhật object `compute` bằng kubectl. |
| Spark Step của Pipeline lỗi khi bật Compute | Client `dbt` của seed là public và chỉ chứa role, không có service account. | Đây là giới hạn đã biết; step Spark cần client confidential có role `pipeline-engine`. |
| Run kind `ml` không chạy | Bộ cài không đặt `COMPUTE_ML_IMAGE`, và Role không có quyền trên Job/PVC. | Không dùng run ML trong bản này; sweep ML bị bỏ qua và chỉ ghi log debug. |

## Iceberg catalog

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Federated Query báo chưa hỗ trợ Iceberg catalog | Tùy chọn hỗ trợ catalog chưa bật. | Kiểm tra Job bootstrap đã chạy lại sau khi bật Iceberg catalog. |
| Tạo bảng Iceberg báo thiếu thư mục | Namespace chưa tồn tại. | Chọn namespace đã có trong lakehouse hoặc tạo trước trong giao diện quản trị catalog. |
| Giao diện quản trị báo người dùng không tồn tại trong catalog | Người dùng chưa có principal trùng tên đăng nhập. | Tạo principal trong giao diện quản trị và cấp principal role, hoặc dùng tài khoản admin đã được Job tạo sẵn. |
| Giao diện quản trị catalog không mở được | Chưa bật giao diện hoặc thiếu image. | Kiểm tra host, image, cấu hình bật giao diện và route gateway của Iceberg catalog. |

## MinIO, backup và các thành phần khác

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| MinIO Console `ImagePullBackOff` | Image Console cũ của MinIO không còn trong registry. | Cấu hình tắt MinIO Console; API object trên cổng 9000 vẫn hoạt động. |
| CronJob backup của dbt không tạo file | PVC backup đầy hoặc pod không xếp lịch. | Kiểm tra `kubectl get jobs` trong namespace dbt và dung lượng PVC backup. |
| Bản dump nằm trên PVC nhưng mất khi hỏng cluster | Bản dump chưa được chép ra ngoài. | Cấu hình Longhorn backup target hoặc Velero; xem [Sao lưu và khôi phục](backup-recovery.md). |
| Volume cũ giữ chỗ sau khi gỡ mô-đun | StorageClass `Retain` và Longhorn giữ volume `Released`. | Xoá PVC, PV và volume Longhorn cùng tên sau khi đã xác nhận không cần dữ liệu. |

## Khi cần hỗ trợ

Thu thập phiên bản image, kết quả `helmfile diff`, Events, log liên quan (đã loại Secret) và gói chẩn đoán, rồi liên hệ kênh hỗ trợ của bạn. Xem [Kiểm tra sức khỏe và giám sát](health-checks.md) để biết các tín hiệu nên có sẵn.

## Tiếp theo

- [Kiểm tra sức khỏe và giám sát](health-checks.md).
- [Xác thực và SSO với Keycloak](identity.md).
- [Nâng cấp và rollback](upgrade.md).
