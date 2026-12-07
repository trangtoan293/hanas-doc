---
title: Kiểm tra sức khỏe và giám sát
sidebar_label: Kiểm tra sức khỏe
sidebar_position: 11
description: Cách dùng smoke test, đọc sự kiện log, thu thập metrics và theo dõi các tín hiệu vận hành của Hanas Data Platform.
---

Trang này giúp bạn xác nhận Hanas Data Platform hoạt động sau cài đặt hoặc nâng cấp, rồi theo dõi trạng thái hằng ngày.

## Smoke test

Chạy từ thư mục gốc của bộ cài, vì script đọc cấu hình bằng đường dẫn tương đối:

```bash
python3 tests/smoke.py
SKIP_PUBLIC=1 python3 tests/smoke.py
```

Script đọc `environments/local.yaml` và `environments/secrets.yaml`, rồi gọi `helmfile list` ở môi trường mặc định. Với profile `deployment`, dịch vụ có sẵn, hoặc bộ mô-đun khác mặc định, kiểm tra từng lớp thủ công và thực hiện các ca chức năng tương ứng.

Biến môi trường hỗ trợ: `HELMFILE` (đường dẫn lệnh), `CURL_IMAGE` (image pod curl tạm) và `SKIP_PUBLIC=1` (bỏ lớp 3 khi chưa tạo route gateway). Script thoát với mã `0` khi mọi kiểm tra đạt, `1` khi có lỗi.

Script cần quyền tạo, xoá và attach pod tạm trong các namespace, cùng khả năng pull image curl. Script xử lý manifest và Secret trong bộ nhớ; hãy giới hạn quyền truy cập log của lần chạy.

| Lớp | Kiểm tra | Giới hạn |
|---|---|---|
| 0. Release và workload | Release ở trạng thái deployed; Deployment, StatefulSet đủ replica Ready; Job hoàn tất. | Job đã bị dọn được coi là đã xong, không phân biệt được với Job bị xoá sau khi lỗi. |
| 1. URL nội bộ | Gọi từng URL Service trong manifest từ namespace bên gọi. Đạt khi nhận được phản hồi HTTP. | Mã `401`, `403`, `404`, `500` vẫn được coi là có phản hồi. Không kiểm TCP của PostgreSQL và Redis. |
| 2. Xác thực và dữ liệu | Issuer public khớp; client secret khớp Keycloak; Federated Query trả trạng thái `OK`; pod đến Keycloak public qua gateway; Có object trong đường dẫn MinIO đã khai; Secret PAT của Superset có dữ liệu. | Không chứng minh token exchange dùng được; PAT chỉ được kiểm là có dữ liệu, không kiểm hiệu lực hay quyền. |
| 2b. Compute, khi bật | CRD SparkApplication tồn tại; từng quyền của Role `compute-runner` đúng; ServiceAccount không phải cluster-admin; container Compute gọi được API server; container runner không đọc được token. | Cần quyền `kubectl auth can-i --as`, nên chỉ chạy từ máy có quyền đó. |
| 3. Public | Kiểm tra host public, issuer và readiness của Ontology. | Script vẫn kiểm tra Ontology và có thể kiểm tra host catalog khi đã tắt; đối chiếu cấu hình nếu lớp này báo lỗi. |

## Kiểm tra chức năng bổ sung

Các ca sau bù cho phần smoke test không bao phủ. Hãy đưa vào bước nghiệm thu của bạn.

1. Đăng nhập và đăng xuất Hanas Console, Superset và Kapas bằng người dùng thường và quản trị viên; kiểm tra callback, cookie, issuer và phiên đúng người.
2. Chạy truy vấn qua Console, dbt và Superset bằng người dùng bị giới hạn quyền; xác nhận không thừa quyền do proxy hoặc local admin.
3. Gọi Ontology, trò chuyện với Kapas và tool gọi ngược hai chiều; kiểm tra role `ontology-*` và token exchange.
4. Tạo và chạy một project dbt; kiểm tra quyền thư mục storage, workspace, Git SSH và concurrency.
5. Nếu bật `governance`: chạy một nguồn thu thập metadata, xem lineage, kiểm tra quyền xem theo role.
6. Nếu bật `ingestion`: chạy một luồng ghi vào đích thử, kiểm tra trạng thái, log và checkpoint.
7. Nếu bật `compute`: tạo một run Spark thử, kiểm tra driver, executor, quota, admission policy; dừng run và kiểm tra log còn đọc được.
8. Nếu bật Iceberg catalog, đọc bảng mẫu và kiểm tra snapshot. Thử đăng nhập giao diện quản trị nếu cũng bật giao diện đó.
9. Khôi phục một bản backup vào môi trường riêng và lặp lại các ca trên. Thấy file dump chưa đủ để coi backup đạt.

Probe của dbt chủ yếu là TCP, nên trạng thái Ready chưa chứng minh các dependency nghiệp vụ hoạt động.

## Sự kiện log

dbt runner, Compute và Ingestion ghi các sự kiện vận hành có cấu trúc. Tìm theo `event` và các trường ngữ cảnh hiện diện, như `request_id`, `run_id` hoặc `user`.

| Nhóm sự kiện | Ví dụ | Ý nghĩa |
|---|---|---|
| Vòng đời run dbt | `dbt.run.started`, `dbt.run.finished`, `dbt.run.failed` | Tìm thời điểm bắt đầu và kết quả của một run. |
| Vòng đời Pipeline | `pipeline.run.queued`, `pipeline.run.finished` | Nối `request_id` với `run_id` của flow. |
| Vòng đời Compute | `compute.run.queued`, `compute.run.dispatched`, `compute.run.started` | `wait_ms` xuất hiện khi dispatch và khi driver bắt đầu. |
| Hàng đợi Compute | `compute.run.queue_timeout`, `compute.run.executors_short` | Run chờ quá hạn hoặc thiếu executor. |
| Vòng đời Ingestion | `ingest.run.started`, `ingest.run.succeeded`, `ingest.run.failed`, `ingest.run.lost` | `ingest.run.lost` do reaper phát hiện mất heartbeat. |
| Xác thực | `auth.session.expired`, `auth.permission.denied` | 401 và 403 ở tầng dịch vụ. |
| Gọi upstream | `upstream.call.failed` | `status=-1` là lỗi mạng hoặc timeout. |
| Sandbox | `runner.sandbox` | Cho biết code project có được chạy bằng UID riêng không. |

Ví dụ truy vấn theo run trên hệ thống log tập trung:

```logql
{service="dbt-runner"} | json | run_id="<RUN_ID>"
{service="hanas-compute"} | json | event=~"compute.run.(failed|gave_up)"
{service="ingestion-service"} | json | event=~"ingest.run.(failed|lost|crashed)"
```

## Metrics

Thu thập `/actuator/prometheus` của dbt runner, Compute và Ingestion từ mạng nội bộ. Cấu hình scrape trong hệ thống giám sát và xác nhận từng endpoint trả metrics. Cổng quản trị Iceberg catalog còn phục vụ các probe sức khỏe riêng.

Một số metrics hữu ích:

| Metric | Nguồn | Dùng để |
|---|---|---|
| `compute_runs_active` | Compute | Số run và session đang chạy so với giới hạn đồng thời. |
| `compute_runs_finished_total{status,trigger}` | Compute | Tỷ lệ run lỗi theo trigger, tách run có người theo dõi và run tự động. |
| `compute_stream_jobs_running` | Compute | Số streaming job đang chạy. |
| `ingest_consecutive_failures` | Ingestion | Số lần lỗi liên tiếp của một luồng nạp. |
| `ingest_watermark_lag_seconds{lane}` | Ingestion | Độ trễ watermark so với nguồn. |
| `ingest_runs_active{status}` | Ingestion | Số run đang chờ hoặc đang chạy. |

Bộ quy tắc cảnh báo mẫu cho Compute và Ingestion nằm trong tài liệu kỹ thuật của sản phẩm. Chúng là điểm khởi đầu, cần điều chỉnh ngưỡng theo tải và mục tiêu vận hành của bạn.

:::note Điều kiện

Metrics của Federated Query và Spark Operator đang tắt trong values. Bật `metrics.enabled` của chart Federated Query và `prometheus.metrics.enable` của Spark Operator nếu bạn muốn thu thập.

:::

## Giám sát hằng ngày

| Tín hiệu | Lệnh hoặc nguồn |
|---|---|
| Pod Ready, restart, `OOMKilled` | `kubectl get pods -A`, `kubectl describe pod` |
| Dung lượng PVC | Số liệu của StorageClass hoặc `kubectl get pvc -A` |
| Kết nối và lock PostgreSQL | Công cụ giám sát database |
| Run lỗi và thời gian chạy | Màn hình lịch sử trong Hanas Console, hoặc log theo `event` |
| Lỗi object storage | Log Federated Query, MinIO và Iceberg catalog |
| Hạn của PAT | Theo dõi hạn của PAT cấp cho Superset và các dịch vụ |
| Lỗi xác thực, exchange | Log Keycloak và ứng dụng |
| Bản dump gần nhất | PVC backup của dbt runner, CronJob trong namespace dbt |

Khi xuất log để báo lỗi, không đưa nội dung Secret vào báo cáo.

## Thu thập chẩn đoán

Khi cần gửi cho người hỗ trợ, dùng script có sẵn thay vì tự gom log:

```bash
HANAS_DEPLOYMENT=acme tools/collect-diagnostics.sh
```

Script tạo gói `.tar.gz` chứa thông tin công cụ, trạng thái cụm, sự kiện và log trong phạm vi thu thập. Xem `SUMMARY.md` trước. Script che các giá trị nhận diện được từ file secret và một số mẫu credential. Rà soát gói để loại bỏ token hoặc dữ liệu nhạy cảm còn lại trước khi gửi.

Release nào lỗi trong `helmfile sync` cũng tự chạy script này một lần. Đặt `DIAGNOSTICS_ON_FAILURE=false` để tắt.

:::caution Giới hạn hiện tại

Bộ cài chưa có hệ thống monitoring, dashboard và alerting tập trung. Bạn cần triển khai công cụ giám sát riêng và tự định nghĩa ngưỡng cảnh báo.

:::

## Tiếp theo

- [Xử lý sự cố](troubleshooting.md).
- [Sao lưu và khôi phục](backup-recovery.md).
- [Cài đặt bằng helmfile](install.md).
