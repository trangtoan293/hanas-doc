---
title: Cài đặt bằng helmfile
sidebar_label: Cài đặt
sidebar_position: 3
description: "Các bước cài Hanas Data Platform trên Kubernetes bằng helmfile, chọn mô-đun, chuẩn bị secret, apply, tạo route gateway và kiểm tra sau cài."
---

Trang này hướng dẫn quản trị viên cài Hanas Data Platform trên Kubernetes bằng bộ cài helmfile. Chuẩn bị cụm theo [Yêu cầu hệ thống](requirements.md) và chọn cách công bố dịch vụ theo [API gateway và tên miền](gateway.md).

## Điều kiện cần

- Máy vận hành có kubeconfig, quyền tạo các tài nguyên đã chọn, Helm, helmfile, Python 3 và kubectl. Cài plugin helm-diff nếu dùng `diff` hoặc `apply`.
- Cụm có StorageClass cấp PVC động và các node kéo được image của bản triển khai.
- Chuẩn bị tên miền, gateway và TLS theo site. Bộ cài có thể cấu hình APISIX sẵn có hoặc chạy nginx trên một node.
- Chuẩn bị license Federated Query và những khoá dịch vụ ngoài cần cho cấu hình đã chọn. Xem [Tham chiếu cấu hình](configuration.md).

## Các bước cài

### 1. Chọn cấu hình bản triển khai

Chạy lệnh từ thư mục gốc bộ cài. Kiểm tra context và StorageClass trước khi tạo hoặc thay đổi tài nguyên.

```bash
kubectl config current-context
kubectl get nodes
kubectl get storageclass
cp environments/deployments/example.yaml environments/deployments/acme.yaml
```

Dùng chữ thường, chữ số và dấu gạch ngang cho tên bản triển khai, bắt đầu bằng chữ hoặc số. Chỉnh file vừa tạo:

- Chọn danh sách `modules` và các feature hạ tầng. Profile `lite` bật Hanas Catalog, Ontology, Kapas, Analytics và dbt Studio. Bạn có thể dùng cấu hình đó làm mẫu khi cần một gói không có Compute, Ingestion và Pipeline.
- Điền `hosts`, `scheme`, `gatewayIP` và khối `apisix` hoặc `edge` theo cách truy cập đã chọn. Tạo bản ghi DNS hoặc cấu hình hosts trên máy kiểm tra.
- Chọn `storageClass`. Nếu tự cài Federated Query và tắt MinIO, cấu hình object storage sẵn có. Khi dùng chung cụm, kiểm tra cả tên release, namespace, hostname, bucket và đường dẫn trước khi cài.
- Nếu dùng lại dịch vụ, khai URL tương ứng trong `existing` và kiểm tra realm, client và quyền trước khi render.

```yaml
modules: [governance, ontology, agent, analytics, dbt]
features:
  minio: true
  apisixRoutes: false
```

Với file ví dụ này, bạn vẫn cần tự khai đường vào hoặc dùng `edge`. Để dùng profile `lite`, hãy xem lại cấu hình development đi kèm, nhất là host, node gateway, image giao diện quản trị Iceberg catalog và sizing.

### 2. Chuẩn bị secret

Đặt khoá ngoài trong `environments/shared-secrets.yaml` trước khi tạo secret. Script chấp nhận khoá dạng chấm hoặc YAML lồng nhau. Ví dụ với license:

```yaml
federatedQuery:
  licenseKeyB64: "<LICENSE_BASE64>"
```

Có thể để helmfile tự sinh file khi render hoặc tạo trước bằng lệnh sau:

```bash
python3 environments/gen_secrets.py --out environments/deployments/acme-secrets.yaml
```

Mỗi lần render, helmfile gọi script với `--ensure`. Script bổ sung khối cấp một chưa có, điền placeholder `CHANGE-ME` nếu tìm được giá trị dùng chung, và báo khoá còn thiếu trong khối đã có. Giữ các giá trị đã cấp và lưu bản sao các khoá mã hoá theo [Sao lưu và khôi phục](backup-recovery.md).

### 3. Kiểm tra và cài release

```bash
HANAS_DEPLOYMENT=acme helmfile -e deployment list
HANAS_DEPLOYMENT=acme helmfile -e deployment template --skip-deps >/dev/null
HANAS_DEPLOYMENT=acme HANAS_PRINT_CREDENTIALS=false helmfile -e deployment sync --skip-deps
```

Dùng kết quả `list` để kiểm tra danh sách release. Giữ output render trong môi trường vận hành vì manifest có thể chứa Secret. Nếu dùng `apply`, kiểm tra diff trước và bảo đảm máy đã cài helm-diff.

:::note Điều kiện

Compute tự cài cần image Spark và image Compute. Hanas Catalog và Ingestion tự cài cần image và secret riêng. Bộ cài kiểm tra cấu hình của các thành phần này khi render.

:::

Theo dõi pod, Job và PVC trong các namespace của bản triển khai. Nếu Superset đang chờ Secret hoàn tất migration, kiểm tra Job init trước khi chẩn đoán lỗi credential. Khi một release lỗi trong lúc sync, hook chẩn đoán có thể in đường dẫn tới gói log.

### 4. Mở Console và kiểm tra

Sau khi sync thành công release Console, hook in URL Console và thông tin đăng nhập theo cấu hình. Các dòng của Superset, Kapas và giao diện quản trị Iceberg catalog chỉ xuất hiện khi hook có URL tương ứng. Kiểm tra Job tạo route APISIX hoặc trạng thái nginx gateway sau khi toàn bộ lệnh hoàn tất.

Đặt `HANAS_PRINT_CREDENTIALS=false` để log chỉ ghi tên khoá mật khẩu. Nếu bỏ trống biến này, hook ẩn mật khẩu khi có `CI` và hiển thị ở phiên tương tác thông thường. Lấy credential từ file secret của bản triển khai hoặc từ quản trị viên realm có sẵn.

1. Mở URL Console từ máy người dùng và đăng nhập.
2. Xác nhận menu khớp gói mô-đun và quyền tài khoản.
3. Chạy các kiểm tra trong [Kiểm tra sức khỏe và giám sát](health-checks.md). Với bản triển khai riêng, đối chiếu đường dẫn đầu vào trước khi dùng smoke test của bộ cài.

## Triển khai riêng Table Maintenance và Platform Health

:::note Điều kiện

Helmfile chưa có release bảo trì hoặc giám sát. Thêm `maintenance` vào `modules` sẽ làm bước render thất bại. Image Console và User API ghim trong bộ cài đã có các màn hình tương ứng. Image và cấu hình triển khai Table Maintenance do đội Hanas cung cấp, hiện ở dạng Docker Compose. Bộ giám sát của Platform Health hiện chỉ hỗ trợ máy chạy Docker.

:::

1. Với Table Maintenance, chuẩn bị PostgreSQL có volume bền vững, khởi động bộ lập lịch và đăng ký nhóm optimizer. Kiểm tra heartbeat của optimizer.
2. Khởi động `table-maintenance` với kết nối PostgreSQL, issuer và JWKS của Keycloak, địa chỉ bộ lập lịch và Federated Query. Kiểm tra `GET /health` trên cổng `8093`.
3. Trong [cấu hình riêng của Console](configuration.md), thêm `maintenance` vào danh sách `MODULES` đang dùng và đặt `MAINTENANCE_URL`. Giữ đường dẫn `/maintenance-api/` khi gateway chuyển yêu cầu tới Console.
4. Dùng tài khoản có role `maintenance-admin` để [đăng ký catalog](../query/table-maintenance.md). Kiểm tra danh sách bảng, quyền sửa và lịch dự kiến trên một bảng thử nghiệm.
5. Với Platform Health, cấu hình Prometheus, các exporter và luật cảnh báo. Đặt `PROMETHEUS_URL` cho User API rồi kiểm tra **Operations** › **Platform health**. Kết nối Alertmanager nếu cần tạm tắt cảnh báo.

## Cài đặt offline

Trên máy có Internet, để `imageRegistry` trống, chọn đúng mô-đun và đóng gói bộ cài:

```bash
HANAS_DEPLOYMENT=acme tools/offline/bundle.sh /media/usb/hanas-acme
```

Trên máy nội bộ, mở thư mục bộ cài trong gói, đưa công cụ đi kèm vào `PATH` và nạp image:

```bash
cd /media/usb/hanas-acme/hanas-helm
export PATH="$(cd ../bin && pwd):$PATH"
tools/offline/load.sh registry.example.com/hanas
```

Gói có Helm, helmfile, kubectl và crane cho Linux amd64. Máy nội bộ vẫn cần Python 3, kubeconfig và quyền truy cập registry. Đặt `imageRegistry: registry.example.com/hanas` trong file triển khai, cung cấp secret riêng rồi chạy lệnh sync ở trên.

Node phải có quyền kéo image. Khi đổi tag, digest hoặc tập mô-đun, đóng gói và nạp lại tập image tương ứng. Nếu bật AI hoặc code người dùng cần package, cung cấp endpoint mô hình và mirror nội bộ phù hợp.

Console đóng gói trình soạn thảo Monaco cùng ứng dụng nên trình duyệt không cần tải Monaco từ CDN. Nếu triển khai bảo trì hoặc giám sát riêng, chuẩn bị thêm image của các dịch vụ đó cho môi trường offline.

## Tiếp theo

- [Tham chiếu cấu hình](configuration.md)
- [API gateway và tên miền](gateway.md)
- [Xác thực và SSO với Keycloak](identity.md)
- [Xử lý sự cố](troubleshooting.md)
