---
title: "Quickstart: từ nguồn dữ liệu đến câu trả lời"
sidebar_label: Quickstart
sidebar_position: 5
description: Hướng dẫn đi từ đăng nhập, thêm nguồn, truy vấn, lưu view và tăng tốc đến xem kết quả trong Analytics hoặc hỏi Kapas.
---

Trong quickstart của Hanas Data Platform, bạn tổng hợp giao dịch theo khách hàng và lưu định nghĩa SQL thành view. Bạn có thể dùng lại view để đối chiếu số liệu trong Hanas Console.

## Điều kiện cần

- Tài khoản Hanas và quyền đăng nhập Console.
- Quyền thêm source, hoặc một source đã được quản trị viên tạo sẵn.
- Một nguồn dữ liệu chứa ba bảng mẫu: `customers`, `accounts` và `transactions`.
- Quyền tạo view trong một workspace hoặc folder của bạn.
- Tuỳ chọn: mô-đun Analytics hoặc Kapas có trong bản triển khai.

Các tên source, workspace và bảng trong ví dụ là giả định; hãy thay bằng tên trong môi trường của bạn.

## Các bước

### 1. Đăng nhập

1. Mở địa chỉ Hanas Console do quản trị viên cung cấp.
2. Đăng nhập bằng tài khoản SSO của tổ chức.
3. Sau khi vào **Home**, kiểm tra menu bạn thấy; xem [Làm quen Hanas Console](console-tour.md) nếu thiếu khu vực cần dùng.

### 2. Thêm nguồn dữ liệu

1. Mở **Connections**, chọn **New Source**.
2. Chọn loại nguồn, ví dụ cơ sở dữ liệu quan hệ chứa dữ liệu ngân hàng bán lẻ.
3. Nhập tên source, endpoint và thông tin xác thực. Với nguồn hỗ trợ **Master Credentials**, dùng tài khoản kết nối có quyền đọc các bảng mẫu.
4. Chọn **Save** để tạo source.
5. Mở source và ghi lại đường dẫn đầy đủ của ba bảng mẫu, gồm schema nếu có.

Khi lưu, Federated Query thử kết nối; nếu không kết nối được, source không được tạo và lý do hiện ngay trên biểu mẫu. Danh sách loại nguồn phụ thuộc bản Federated Query triển khai. Xem [Nguồn dữ liệu truy vấn trực tiếp](../connect/data-sources.md).

### 3. Truy vấn trong SQL Studio

1. Mở **SQL Studio** từ nhóm **Dev Tools** trên thanh menu và tạo tab mới.
2. Dán câu truy vấn bên dưới. Thay từng đường dẫn trong `FROM` và `JOIN` bằng đường dẫn bạn vừa ghi lại.

```sql
SELECT c.customer_id,
       c.full_name,
       COUNT(t.transaction_id) AS txn_count,
       SUM(t.amount)           AS total_amount
FROM   retail_src.customers c
JOIN   retail_src.accounts a     ON a.customer_id = c.customer_id
JOIN   retail_src.transactions t ON t.account_id  = a.account_id
GROUP  BY c.customer_id, c.full_name
```

3. Chọn **Run** (`Ctrl/Cmd + Shift + Enter`) để gửi truy vấn, hoặc **Preview** (`Ctrl/Cmd + Enter`) để xem nhanh vài dòng đầu.
4. Kiểm tra kết quả ở tab **Results** và trạng thái job ở thanh dưới.

Xem [SQL Studio](../query/sql-studio.md).

### 4. Lưu thành view

1. Trong SQL Studio, chọn **Save as View**.
2. Chọn workspace và folder đích, đặt tên, ví dụ `customer_txn_summary`.
3. Lưu và mở lại view từ cây dữ liệu để kiểm tra.

View lưu định nghĩa SQL, không lưu riêng kết quả. Xem [Workspace, folder và view](../query/spaces-and-views.md).

### 5. Tạo Reflection (tuỳ chọn)

Nếu view chạy chậm trên dữ liệu lớn, bạn có thể tạo Reflection cho nó.

1. Mở view và vào phần cấu hình Reflection của dataset.
2. Chọn loại Reflection phù hợp: **Raw** hoặc **Aggregation**.
3. Bật tăng tốc và theo dõi trạng thái refresh.

Planner chỉ dùng Reflection khi tìm được phương án phù hợp, nên hãy so sánh profile job trước và sau. Xem [Tăng tốc truy vấn với Reflection](../query/acceleration.md).

### 6. Xem trong Analytics hoặc hỏi Kapas

- **Analytics**: mở **Analytics**, tạo dataset BI trỏ tới view và dựng chart. Chọn trường tổng giá trị giao dịch khi cấu hình chart. Xem [Analytics với Superset](../bi/superset.md).
- **Kapas**: bấm thẻ **AI Agent** ở mép phải màn hình để mở panel AI, rồi hỏi ví dụ "Khách hàng nào có tổng giá trị giao dịch cao nhất?". Chỉ rõ đường dẫn view trong câu hỏi rồi đối chiếu câu trả lời với kết quả SQL. Xem [Hỏi đáp dữ liệu với Kapas](../kapas/chat-with-data.md).

:::note Điều kiện

Analytics và Kapas chỉ dùng được khi bản triển khai có mô-đun tương ứng và quản trị viên đã cấu hình; Kapas cần thêm model AI hợp lệ. Panel AI chỉ hiện khi cờ **AI Features** đang bật.

:::

## Xử lý sự cố

| Hiện tượng | Hướng kiểm tra |
|---|---|
| **Save** bị vô hiệu hóa | Kiểm tra loại nguồn, tên và thông báo xác thực ngay trong biểu mẫu |
| Không duyệt được table | Kiểm tra quyền của tài khoản kết nối ở nguồn và quyền trên source |
| Truy vấn báo lỗi không tìm thấy bảng | Kiểm tra tên source, schema và context trong SQL Studio |
| Không lưu được view | Kiểm tra quyền ghi vào workspace hoặc folder đích |
| Không thấy thẻ **AI Agent** | Bản triển khai có thể không có mô-đun Kapas, hoặc quản trị viên đã tắt **AI Features** |

Xem thêm [Lịch sử job và profile truy vấn](../query/jobs.md) để đọc chi tiết lỗi.

## Tiếp theo

- [Khái niệm chính](concepts.md).
- [Nạp dữ liệu vào lakehouse](../connect/ingestion.md).
- [Khám phá đối tượng](../ontology/explore.md).
- [Hỏi đáp dữ liệu với Kapas](../kapas/chat-with-data.md).
