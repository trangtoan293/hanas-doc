---
title: Tổng quan vận hành
sidebar_label: Vận hành
sidebar_position: 0
description: Triển khai, cấu hình và duy trì Hanas Data Platform trên Kubernetes bằng helmfile, theo bản triển khai và mô-đun đã chọn.
---

Hanas Data Platform được triển khai trên Kubernetes bằng một helmfile duy nhất, với cấu hình tập trung cho image, môi trường và từng bản triển khai. Mục này dành cho quản trị viên nền tảng, đội hạ tầng và người phụ trách vận hành dịch vụ.

Phần này hướng dẫn cài đặt, cấu hình gateway, quản lý danh tính, nâng cấp và phục hồi dữ liệu.

:::note Phạm vi

Tài liệu đối chiếu với bộ cài và Hanas Console ngày 17/12/2026. Image ghim trong bộ cài đã có màn hình Table Maintenance và Platform health; các dịch vụ phía sau hai màn hình này triển khai riêng.

:::

## Chọn tài liệu theo công việc

| Trang | Nội dung |
|---|---|
| [Kiến trúc triển khai](deployment-architecture.md) | Mô-đun, bản triển khai, thành phần, ranh giới mạng và thứ tự phụ thuộc giữa các release. |
| [Yêu cầu hệ thống và sizing](requirements.md) | Điều kiện hạ tầng, CPU, RAM, PVC và cách lập kế hoạch tài nguyên. |
| [Cài đặt bằng helmfile](install.md) | Chọn gói, chuẩn bị secret, apply, tạo route và kiểm tra sau cài đặt. |
| [Tham chiếu cấu hình](configuration.md) | Mô-đun, feature hạ tầng, URL, storage, sizing và danh sách khoá secret. |
| [API gateway và tên miền](gateway.md) | Route APISIX tự động, gateway nginx thay thế, DNS và forwarded headers. |
| [Xác thực và SSO](identity.md) | Realm, client, role, token exchange và hai lớp URL public/nội bộ. |
| [Quản lý người dùng, group và role](user-management.md) | Tạo tài khoản, gán quyền ứng dụng và kiểm tra quyền dữ liệu. |
| [Cấu hình mô hình AI](ai-models.md) | Provider, model mặc định và endpoint cho Kapas. |
| [Nâng cấp và rollback](upgrade.md) | Đổi image, xử lý migration và quay về phiên bản trước. |
| [Sao lưu và khôi phục](backup-recovery.md) | Phạm vi backup, khoá mã hoá và trình tự phục hồi theo phụ thuộc. |
| [Kiểm tra sức khỏe và giám sát](health-checks.md) | Smoke test, Platform health, cảnh báo Prometheus và chẩn đoán dịch vụ. |
| [Xử lý sự cố](troubleshooting.md) | Triệu chứng đã biết, nguyên nhân và hướng xử lý tương ứng. |

:::note Điều kiện

[Table Maintenance](../query/table-maintenance.md) cần dịch vụ bảo trì, bộ lập lịch, optimizer và PostgreSQL triển khai riêng. Helmfile chưa nhận `maintenance` trong `modules`. Để theo dõi tài nguyên trên **Platform health**, kết nối User API với Prometheus. Xem [Cài đặt](install.md).

:::

## Ba lớp cấu hình

Bộ cài tách cấu hình thành ba lớp, nạp theo thứ tự và lớp sau ghi đè lớp trước.

| Lớp | File | Nội dung |
|---|---|---|
| Image | `environments/images.yaml` | Repository, tag và digest của mọi image tự build. |
| Môi trường | `environments/local.yaml` | Host, namespace, realm, `features`, storage, sizing mặc định. |
| Bản triển khai | `environments/deployments/<tên>.yaml` | `modules`, `existing`, host và kích cỡ riêng của một khách hàng. |

Mỗi bản triển khai dùng chung một codebase và một bộ image. Khác biệt chỉ nằm ở file cấu hình và file secret đi kèm, nên bản lite cũng là một bản triển khai như mọi bản khác.

## Chu trình vận hành

```mermaid
flowchart LR
  A["Chọn gói và hạ tầng"] --> B["Chuẩn bị secret và cấu hình"]
  B --> C["Apply và tạo route"]
  C --> D["Kiểm tra chức năng"]
  D --> E["Giám sát và sao lưu"]
  E --> F["Nâng cấp có kiểm soát"]
  F --> D
  E --> G["Diễn tập khôi phục"]
  G --> D
```

Ở lần cài đầu, bạn nên đọc kiến trúc và yêu cầu hệ thống trước khi điền cấu hình. Sau khi các release được triển khai, hoàn tất đường truy cập và kiểm tra đăng nhập bằng tài khoản thông thường.

Ở giai đoạn vận hành, giữ bản ghi cấu hình phát hành, image digest, danh sách mô-đun và kết quả kiểm tra. Khi thay đổi schema hoặc storage, bản ghi này giúp xác định bộ dữ liệu và phiên bản cần phục hồi cùng nhau.

## Ranh giới trách nhiệm

Bộ cài tạo workload ứng dụng, datastore nội bộ và Job khởi tạo theo cấu hình đã chọn. Kubernetes, StorageClass, gateway, DNS và chứng chỉ TLS phải được chuẩn bị trong hạ tầng triển khai.

| Phạm vi | Trách nhiệm cần xác định |
|---|---|
| Hạ tầng | Node, networking, DNS, storage, gateway và khả năng pull image. |
| Nền tảng | Cấu hình helmfile, image, migration, secret và trạng thái ứng dụng. |
| Danh tính | Realm Keycloak, tài khoản quản trị, group, role và vòng đời credential. |
| Dữ liệu | Quyền nguồn, object storage, checkpoint, lịch chạy và tính nhất quán khi restore. |
| Dịch vụ ngoài cụm | Endpoint, credential, mạng và khả năng phục vụ các tích hợp AI hoặc nguồn dữ liệu. |

Hãy chỉ định người chịu trách nhiệm cho từng phạm vi trước khi nghiệm thu môi trường. Một ứng dụng Ready chưa chứng minh các luồng đăng nhập, truy vấn và chạy lịch đã hoạt động đúng.

## Những giới hạn cần biết

:::caution Giới hạn hiện tại

Cấu hình mẫu chạy một replica cho hầu hết thành phần và dùng MinIO standalone. Hãy kiểm thử phương án HA, sao lưu và khôi phục trong môi trường triển khai.

:::

Đổi danh sách mô-đun hoặc tắt feature có thể gỡ release ở lần apply sau. Hãy xem diff và đánh giá dữ liệu liên quan trước khi đổi.

Backup cần bao gồm datastore, PVC, object storage, database của Iceberg catalog và khoá mã hoá tương ứng. Một file dump hoặc snapshot riêng lẻ chưa đủ chứng minh nền tảng có thể phục hồi sau sự cố.

Smoke test giúp phát hiện lỗi triển khai và kết nối thường gặp, nhưng cần bổ sung kiểm tra chức năng. Đặc biệt, hãy xác nhận quyền bằng tài khoản bị giới hạn và thử khôi phục tại môi trường tách biệt.

## Tiếp theo

- [Tìm hiểu kiến trúc triển khai](deployment-architecture.md).
- [Chuẩn bị tài nguyên và storage](requirements.md).
- [Thực hiện cài đặt bằng helmfile](install.md).
