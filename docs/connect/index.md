---
title: Kết nối dữ liệu
sidebar_label: Kết nối dữ liệu
sidebar_position: 0
description: Kết nối nguồn để truy vấn trực tiếp, tải tệp lên SQL Studio hoặc nạp dữ liệu vào lakehouse Iceberg.
---

Mục này hướng dẫn data engineer và quản trị viên dữ liệu đưa dữ liệu vào **Hanas Data Platform** từ **Hanas Console**.

| Cách tiếp cận | Dữ liệu nằm ở đâu | Khi nào nên dùng |
|---|---|---|
| Truy vấn trực tiếp | Dữ liệu nằm tại hệ thống nguồn. Federated Query lưu metadata để truy vấn. | Khám phá dữ liệu hoặc đối chiếu kết quả với hệ thống nguồn. |
| Tải tệp lên | Tệp và dataset được lưu trong home space của bạn. | Truy vấn một tệp cục bộ, chẳng hạn tệp tham chiếu dùng một lần. |
| Nạp vào lakehouse | Luồng nạp ghi dữ liệu vào bảng Apache Iceberg. | Phân tích lặp lại, lưu lịch sử thay đổi hoặc chuyển phần lớn truy vấn sang lakehouse. |

```mermaid
flowchart LR
  C["Connections"] -->|"Truy vấn trực tiếp"| Q["Federated Query"]
  C -->|"Nguồn tương thích và catalog đích"| I["Ingestion"]
  A["Kết nối Kafka hoặc REST API"] --> I
  I --> T["Bảng Iceberg"]
  T --> Q
  U["Tệp trong home space"] --> Q
  Q --> S["SQL Studio"]
```

**Connections** tập hợp nguồn Federated Query, lakehouse và các kết nối chỉ dùng cho Ingestion. Xem số luồng đang dùng kết nối trước khi sửa. Nếu chọn REST API, hãy kiểm tra cách API trả danh sách bản ghi và phân trang để nạp đủ dữ liệu.

Với bảng database tương thích, mở **Load into Lakehouse** từ panel chi tiết để chuyển sang wizard với nguồn và bảng đã chọn. Dữ liệu đích cập nhật theo kết quả từng run, kể cả khi nguồn được đọc bằng CDC.

:::note Điều kiện

Bản triển khai cần bật mô-đun Ingestion để hiển thị **Ingestion Flows** và thao tác **Load into Lakehouse** cho bảng tương thích. Tải tệp lên phụ thuộc cấu hình Federated Query của môi trường.

:::

## Các trang trong mục

| Trang | Nội dung |
|---|---|
| [Nguồn dữ liệu truy vấn trực tiếp](./data-sources.md) | Thêm source, cấu hình metadata, định dạng tệp và xem trước bảng. |
| [Tải tệp lên](./file-upload.md) | Lưu tệp cục bộ thành dataset trong home space từ **SQL Studio**. |
| [Nạp dữ liệu vào lakehouse (Ingestion)](./ingestion.md) | Chọn mục tiêu nạp, kiểm tra nguồn và đích, cấu hình bảng và chia sẻ luồng. |
| [Lịch chạy, checkpoint và chạy lại](./ingestion-schedules.md) | Đặt lịch, theo dõi watermark, đọc log và khôi phục run thất bại. |

Để chạy dbt sau khi nạp thành công, đặt hai Step trong cùng một [Pipeline](../transform/pipelines.md) dùng engine Temporal. Kiểm tra lịch riêng của luồng để tránh chạy trùng.

## Tiếp theo

- [SQL Studio](../query/sql-studio.md)
- [Reflection](../query/acceleration.md)
- [Thu thập metadata](../govern/metadata-ingestion.md)
