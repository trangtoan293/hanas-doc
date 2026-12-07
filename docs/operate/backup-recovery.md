---
title: Sao lưu và khôi phục
sidebar_label: Sao lưu và khôi phục
sidebar_position: 10
description: Phạm vi dữ liệu và khoá cần sao lưu, thứ tự khôi phục theo phụ thuộc và khung runbook cần được kiểm chứng tại môi trường khách hàng.
---

Trang này liệt kê những gì cần sao lưu để khôi phục Hanas Data Platform, và thứ tự khôi phục theo phụ thuộc giữa các thành phần. Bạn dùng nó để xây runbook của đơn vị mình.

:::caution Giới hạn hiện tại

Bộ cài cung cấp backup database cho từng thành phần như mô tả bên dưới. Hãy thử khôi phục trong môi trường tách biệt trước khi áp dụng vào production.

:::

## Cơ chế có sẵn trong bộ cài

| Cơ chế | Phạm vi | Trạng thái mặc định |
|---|---|---|
| CronJob `pg_dumpall` của PostgreSQL đi kèm dbt runner | Database và role PostgreSQL của instance dùng chung cho dbt và Compute | Lịch `30 2 * * *`, ngưỡng dọn 14 ngày, PVC `4Gi`. |
| CronJob `pg_dump` của Kapas | Database Kapas | Tắt trong cấu hình mẫu. |
| Snapshot của StorageClass | PVC của mọi thành phần | Tuỳ hạ tầng; Longhorn replica không phải backup độc lập. |

CronJob dbt chạy hằng đêm theo múi giờ của bộ điều khiển CronJob khi không khai múi giờ riêng. Script ghi file tạm rồi đổi tên sau khi dump thành công. Nó chỉ dọn file quá ngưỡng sau lần chạy thành công. Sao chép bản dump sang nơi lưu độc lập nếu cần phục hồi khi mất cluster.

## Cần sao lưu những gì

| Hạng mục | Phạm vi | Điều kiện khôi phục |
|---|---|---|
| Khoá mã hoá của Hanas Catalog | Lưu riêng trong hệ quản lý secret, ghi kèm mốc database | Mất hoặc đổi khoá thì credential nguồn đã mã hoá trong database không giải mã được. |
| PostgreSQL của Hanas Catalog | Metadata, nguồn, credential mã hoá, lineage, lịch chạy, lịch sử migration | Khôi phục cùng phiên bản ứng dụng tương thích và đúng khoá. |
| Ingestion | Khoá mã hoá, PostgreSQL và PVC trạng thái | Giữ khoá cũ; checkpoint phải nhất quán với dữ liệu đích để tránh nạp lặp hoặc bỏ sót. |
| dbt và Compute | Khoá mã hoá, PostgreSQL và PVC (storage, workspace, Git SSH) | Không chỉ restore database rồi tạo workspace rỗng nếu run phụ thuộc file. |
| Keycloak | PostgreSQL: realm, client, role, user, group, bản dịch | Secret của client phải khớp. Job seed chỉ tái tạo một phần cấu hình, không thay cho backup realm và user. |
| Superset | PostgreSQL và các secret key | Đúng major version PostgreSQL và schema ứng dụng; PAT được cấp lại bằng Job. |
| Ontology | PostgreSQL (pgvector) | Cần extension và số chiều embedding đúng; đổi model embedding phải tạo lại vector. |
| Kapas | PostgreSQL và PVC (data, secrets, backups) | Giữ cấu hình agent và credential; kiểm tra tác động migration template trước khi khởi động. |
| Iceberg catalog | PostgreSQL, thông tin xác thực principal và khoá ký token | Database giữ con trỏ tới file metadata. Khôi phục cùng mốc với object storage. |
| Federated Query | PVC metadata, bảo mật, keystore và trạng thái ZooKeeper cần thiết | Object storage không phải toàn bộ backup của Federated Query. |
| Object storage (MinIO hoặc S3) | Object ở bucket và path đang dùng, cùng IAM và policy | Không đổi endpoint hay bucket rồi mong metadata tự tìm lại dữ liệu. |
| Cấu hình phát hành | File bản triển khai, `images.yaml` (digest, revision), route APISIX, TLS, secret | Tái lập đúng môi trường. Không lưu secret dạng plaintext trong Git. |

Ghi lại mốc và phiên bản của database, object storage, PVC và secret để có thể chọn đúng các bản sao khi khôi phục.

Với Iceberg catalog, phải sao lưu đồng thời database của Iceberg catalog và object storage. Database giữ con trỏ tới file metadata; object storage giữ dữ liệu và metadata của bảng. Khôi phục lệch mốc có thể tạo bảng trỏ tới file không tồn tại.

## Thứ tự khôi phục theo phụ thuộc

```mermaid
flowchart LR
  S["Secret và khoá mã hoá"] --> M["Object storage"]
  S --> K["Keycloak và PostgreSQL"]
  M --> L["Iceberg catalog nếu bật"]
  M --> Q["Federated Query, PVC và ZooKeeper"]
  K --> Q
  L --> B["Kiểm tra source Iceberg"]
  Q --> B
  B --> A["Superset, Ontology, dbt"]
  A --> H["Hanas Catalog, Ingestion"]
  A --> P["Kapas"]
  H --> V["Kiểm tra và bật lịch chạy"]
  P --> V
```

1. Khôi phục kho secret và khoá mã hoá, theo đúng phiên bản đi cùng database.
2. Khôi phục object storage với đúng bucket, path và quyền.
3. Khôi phục Keycloak (database, realm), rồi xác nhận client secret khớp.
4. Nếu bật Iceberg catalog, khôi phục PostgreSQL của catalog và xác nhận file metadata trên object storage có sẵn.
5. Khôi phục PVC và trạng thái điều phối của Federated Query, rồi kiểm tra source Iceberg nếu dùng.
6. Khôi phục các ứng dụng có database riêng (Superset, Ontology, dbt) cùng PVC của chúng.
7. Khôi phục Hanas Catalog, Ingestion, Kapas nếu bật.
8. Kiểm tra route, quyền và các luồng chính, rồi mới bật schedule và worker.

Thứ tự trên suy ra từ quan hệ phụ thuộc đã mô tả trong [Kiến trúc triển khai](deployment-architecture.md); chưa được diễn tập thực tế.

## Khung runbook đề xuất

1. Chọn phạm vi sao lưu nhất quán. Tạm dừng writer, schedule và Ingestion khi cần, và xác định mốc database, object và PVC tương ứng.
2. PostgreSQL: dùng sao lưu logic hoặc giải pháp vật lý và PITR mà bạn đã chọn, giữ cả role và extension. Chọn công cụ tương thích major version của server.
3. Object storage: dùng replication, versioning hoặc backup ngoài cluster đã được kiểm chứng.
4. PVC: dùng giải pháp storage đã chọn. Replica của Longhorn không phải backup độc lập.
5. Lưu khoá mã hoá và credential theo phiên bản trong kho bí mật có backup riêng.
6. Restore vào môi trường tách biệt, với ứng dụng tương thích. Chưa cho worker và schedule chạy cho đến khi database, khoá, object storage, route và quyền nhất quán.
7. Chạy smoke test và các ca nghiệp vụ, gồm giải mã credential và đọc ghi dữ liệu. Xác nhận không có lần chạy theo lịch bị lặp; ghi lại RPO và RTO đo được.

Với production, bạn cần thêm người chịu trách nhiệm, vị trí lưu, retention, lịch diễn tập và mục tiêu RPO, RTO đã được phê duyệt.

## Khôi phục database dbt từ bản dump

Bản dump là script SQL cho cả instance PostgreSQL. Các tuỳ chọn `--clean --if-exists` có thể xoá đối tượng và role đã tồn tại ở đích.

1. Lấy một file `.pgdump` hoàn chỉnh từ PVC backup hoặc kho lưu bên ngoài. Đối chiếu với snapshot workspace, storage và secret tương ứng.
2. Chuẩn bị PostgreSQL đích tách biệt, có major version tương thích và các extension cần thiết. Giữ các ứng dụng ghi dữ liệu ở trạng thái dừng.
3. Nạp file bằng `psql` với tài khoản đủ quyền tạo database và role. Đọc log restore và xử lý mọi lỗi, kể cả xung đột với role quản trị đã có.
4. Khởi động phiên bản dbt runner và Compute tương thích với schema vừa phục hồi. Kiểm tra log migration trước khi cho phép ghi.
5. Kiểm tra project, credential, lịch sử run và quyền truy cập workspace. Bật lại lịch chạy sau khi xác nhận trạng thái nhất quán.

## Tiếp theo

- [Nâng cấp và rollback](upgrade.md).
- [Kiểm tra sức khỏe và giám sát](health-checks.md).
- [Kiến trúc triển khai](deployment-architecture.md).
