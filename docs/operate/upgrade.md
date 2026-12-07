---
title: Nâng cấp và rollback
sidebar_label: Nâng cấp
sidebar_position: 9
description: Quy trình nâng image qua file images.yaml, migration theo từng thành phần và cách quay về phiên bản trước.
---

Image của Hanas Data Platform được ghim tập trung trong `environments/images.yaml`, hoặc ghim riêng trong file bản triển khai bằng khối `images:`. Trang này mô tả quy trình đổi phiên bản, migration cần lưu ý theo thành phần và các phương án rollback.

## Quy trình nâng cấp

1. Ghi lại phiên bản đang chạy (revision, digest), danh sách mô-đun và feature đang bật. Tạo backup phù hợp theo [Sao lưu và khôi phục](backup-recovery.md).
2. Đọc `CHANGELOG.md` của bộ cài và cảnh báo từ pipeline phát hành. Nếu phiên bản mới có migration, thay đổi biến môi trường, cổng hoặc proxy, xử lý trước khi đổi image.
3. Sửa `repository`, `tag` kèm digest và `source.revision` trong `environments/images.yaml`. Image API và graph-worker của Ontology nên cùng một bản phát hành tương thích.
4. Xem diff và apply.

```bash
HANAS_DEPLOYMENT=acme helmfile -e deployment diff
HANAS_DEPLOYMENT=acme helmfile -e deployment apply

# Hoặc chỉ một release, khi các release phụ thuộc đã sẵn sàng
HANAS_DEPLOYMENT=acme helmfile -e deployment -l name=ontology diff
HANAS_DEPLOYMENT=acme helmfile -e deployment -l name=ontology apply
```

5. Chạy smoke test và kiểm tra chức năng ([Kiểm tra sức khỏe và giám sát](health-checks.md)); theo dõi trạng thái Ready, số lần restart và log.

Từ bản đồng bộ tháng 11, Console tự sinh proxy nginx từ danh sách `MODULES` và các biến URL, nên đổi image Console không còn phải chép template nginx hay cập nhật `templateForTag`. Khoá `consoleUiProxies` và `ui.nginx.templateForTag` đã bị bỏ.

Đừng giả định bộ chọn `-l` tự kéo theo mọi prerequisite. Đổi danh sách mô-đun, đổi namespace hoặc đổi tên release là thay đổi dữ liệu và vòng đời, không chỉ là nâng image.

## Migration theo thành phần

Hầu hết thành phần tự chạy migration khi pod khởi động. Bảng dưới tóm tắt cơ chế và điều cần kiểm.

| Thành phần | Cơ chế | Lưu ý khi nâng |
|---|---|---|
| Ontology | Lúc cài, Job migration là resource thường chạy song song với PostgreSQL; khi nâng, Job là hook `pre-upgrade` chạy trước rollout. Ứng dụng chạy ở chế độ verify. | Hook `pre-upgrade` không chạy khi rollback. Database cũ có thể gặp `MigrationIntegrityError` nếu lịch sử migration đã gộp; backup và thống nhất cách xử lý với đội ứng dụng, không tự sửa checksum. |
| Ontology, cờ destructive | `allowDestructiveMigrations` mặc định `false`. | Cờ này không đảm bảo chặn mọi lệnh xoá dữ liệu; đọc ghi chú phát hành. |
| dbt và Compute | InitContainer `db-upgrade` bổ sung schema trước khi ứng dụng chạy, rồi Flyway tự migrate khi pod start. | Chỉ DB ngoài hoặc khi tắt `dbUpgrade` mới phải chạy SQL thủ công. Migration tự động không có nghĩa là hỗ trợ downgrade. |
| Kapas | Entrypoint chạy migration trước khi phục vụ. | Lỗi DDL hoặc pgvector làm ứng dụng không khởi động. Một số migration xoá bảng; downgrade không khôi phục dữ liệu đã mất. Backup PVC và cấu hình agent trước khi nâng. |
| Superset | Job init chạy `superset db upgrade`; Secret gate điều phối thứ tự. | Giữ cấu hình không chờ Ready ở cấp release. PostgreSQL major version của PVC phải khớp binary. |
| Hanas Catalog | API và runner tự migrate, dùng advisory lock. | Cần role database có quyền DDL; giữ lịch sử migration và khoá mã hoá. |
| Ingestion | Flyway tự migrate khi pod khởi động. | User database cần quyền schema; lịch sử Flyway và khoá mã hoá thuộc phạm vi backup. Migration `owner_instead_of_team` xoá bảng grant cũ, nên sao lưu DB trước khi nâng. |
| Iceberg catalog | Chart chạy admin tool lúc khởi tạo; schema do dịch vụ tự quản. | Giữ `polaris.tokenSecret` và `rootClientSecret`; đổi token secret làm token cũ mất hiệu lực. |
| Spark Operator | Helm chỉ cài CRD lần đầu. | Khi nâng chart, cập nhật CRD trước bằng server-side apply. |

Ví dụ cập nhật CRD của Spark Operator, sau khi đã đánh giá tương thích với SparkApplication hiện có:

```bash
kubectl apply --server-side -f charts/spark-operator/crds/
```

:::caution Giới hạn hiện tại

Superset dùng PostgreSQL 14 trong cấu hình hiện tại. Nếu PVC cũ chứa dữ liệu của major version khác, PostgreSQL sẽ không mở được thư mục dữ liệu. Helm rollback không giải quyết trường hợp này; bạn cần chuyển đổi hoặc khôi phục theo major version.

:::

## Đổi gói mô-đun

Thêm hoặc bớt một id trong `modules` làm helmfile cài hoặc gỡ release tương ứng. Trình tự an toàn:

1. Xem `helmfile diff` để biết release nào bị thêm hoặc gỡ.
2. Với release bị gỡ, xác nhận chính sách giữ PVC và đã có backup.
3. Apply, rồi mở Console kiểm tra menu và tiền tố API của mô-đun.

Gỡ mô-đun không xoá dữ liệu trên PVC nếu StorageClass giữ volume, nhưng volume vẫn chiếm dung lượng. Longhorn còn giữ chỗ cho volume `Released`; cài lại nhiều lần có thể làm hết chỗ và volume mới rơi vào trạng thái `faulted`.

## Rollback

Chưa có runbook rollback toàn nền tảng đã được kiểm chứng. Các hướng dưới đây là khung tham khảo để bạn xây quy trình và thử trên môi trường tách biệt.

**Schema vẫn tương thích.** Đưa image trong `images.yaml` về bản đã ghi nhận, xem diff rồi apply. Hoặc dùng lịch sử Helm của một release:

```bash
helm history ontology -n ontology
helm rollback ontology <REVISION_DA_XAC_NHAN> -n ontology --wait
```

Sau khi rollback bằng Helm, cập nhật lại cấu hình nguồn. Nếu không, lần `helmfile apply` kế tiếp sẽ nâng release trở lại.

**Migration đã đổi schema hoặc xoá dữ liệu.** Helm rollback không hoàn tác SQL và không khôi phục object đã mất. Bạn cần khôi phục database, PVC và object storage về một mốc nhất quán, rồi triển khai phiên bản ứng dụng tương thích.

Khi khôi phục, giữ khoá mã hoá, credential nguồn, PAT và realm đúng với bản database. Tạm dừng schedule và worker trước khi restore để tránh ghi kép.

Khả năng downgrade của Keycloak, Superset, dbt, Hanas Catalog, Ingestion, Iceberg catalog và Federated Query theo từng cặp phiên bản không được hỗ trợ chính thức; luôn sao lưu trước khi nâng cấp.

## Kiểm tra sau nâng cấp

| Hạng mục | Cách kiểm |
|---|---|
| Release và workload | `helmfile list`, `kubectl get pods,jobs` theo namespace. |
| Migration | Log pod và Job `db-upgrade`, migration Job của Ontology. |
| Đăng nhập | SSO qua Console, Superset, Kapas; kiểm tra role mới nếu có. |
| Dữ liệu | Truy vấn mẫu trên bảng Iceberg, đọc ghi qua dbt. |
| Compute | Tạo một run thử; kiểm tra quyền ServiceAccount bằng smoke test lớp 2b. |
| Route | Host public qua gateway, đặc biệt sau khi đổi proxy hoặc thêm mô-đun. |

## Tiếp theo

- [Sao lưu và khôi phục](backup-recovery.md).
- [Kiểm tra sức khỏe và giám sát](health-checks.md).
- [Xử lý sự cố](troubleshooting.md).