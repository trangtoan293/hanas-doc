---
title: Bắt đầu với Hanas Data Platform
sidebar_label: Bắt đầu
sidebar_position: 0
description: Lộ trình tìm hiểu Hanas Data Platform và thực hiện truy vấn đầu tiên từ Hanas Console.
---

Hanas Data Platform phục vụ nhiều vai trò cùng làm việc trên dữ liệu doanh nghiệp. Mục này giúp bạn hiểu cấu trúc nền tảng, chọn công cụ và hoàn thành luồng sử dụng đầu tiên.

Hanas Console hiển thị khu vực làm việc theo mô-đun đã cài, cờ tính năng và quyền của bạn. Nếu đã có tài khoản và nguồn mẫu, bạn có thể bắt đầu với quickstart. Nếu chuẩn bị triển khai hoặc tích hợp, hãy đọc kiến trúc và khái niệm trước.

## Các trang trong mục này

| Trang | Nội dung | Phù hợp với |
|---|---|---|
| [Hanas Data Platform là gì](introduction.md) | Vai trò, thành phần, mô-đun và mô hình triển khai nền tảng | Mọi người đọc |
| [Kiến trúc nền tảng](architecture.md) | Các lớp, luồng dữ liệu và danh tính thực thi truy vấn | Kiến trúc sư, engineer, quản trị viên |
| [Khái niệm chính](concepts.md) | Phân biệt các khái niệm thường gặp xuyên sản phẩm | Mọi người đọc |
| [Làm quen Hanas Console](console-tour.md) | Menu, khu vực làm việc và điều kiện hiển thị | Người dùng Console |
| [Quickstart](quickstart.md) | Đăng nhập, thêm nguồn, chạy SQL và lưu view | Analyst, data engineer |

## Lộ trình thực hành

```mermaid
flowchart LR
    A["Đăng nhập"] --> B["Kết nối nguồn"]
    B --> C["Truy vấn SQL"]
    C --> D["Lưu view"]
    D -. "Tùy chọn" .-> E["Reflection"]
    D -. "Tùy chọn" .-> F["Analytics hoặc Kapas"]
```

Quickstart dùng dữ liệu mẫu do đội triển khai chuẩn bị. Reflection thuộc Federated Query và cần quyền tương ứng. Analytics và Kapas cần thêm mô-đun tương ứng.

Sau khi nạp dữ liệu, mở [Table Maintenance](../query/table-maintenance.md) để kiểm tra file nhỏ và lịch dọn snapshot nếu có mô-đun này. Khi lần chạy gặp lỗi, dùng [Platform health](../operate/health-checks.md) để đối chiếu thời điểm lỗi với tải dịch vụ nếu bạn có quyền giám sát.

## Chuẩn bị trước khi thao tác

Bạn cần địa chỉ Hanas Console, tài khoản và phạm vi dữ liệu được cấp quyền sử dụng. Để thêm source hoặc lưu view, bạn cần thêm quyền tại Federated Query và vị trí lưu đích.

:::tip

Nếu chỉ cần phân tích dữ liệu đã được chuẩn bị, bạn có thể dùng source và view có sẵn. Hãy xác nhận đường dẫn dataset, mô tả cột và người chịu trách nhiệm dữ liệu trước khi sử dụng.

:::

## Tiếp theo

- [Tìm hiểu nền tảng](introduction.md).
- [Thực hiện quickstart](quickstart.md).
- [Tra cứu thuật ngữ](../reference/glossary.md).
