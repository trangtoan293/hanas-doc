---
title: Dashboard trên dữ liệu ontology (Preview)
sidebar_label: Dashboard (Preview)
sidebar_position: 9
description: Dùng Kapas để tạo component, sắp xếp tile và liên kết bộ lọc trên dashboard cá nhân của một project ontology.
---

**Dashboard** trong Hanas Data Platform là trang phân tích cá nhân theo project ontology. Bạn có thể nhờ Kapas tạo bảng, biểu đồ hoặc sơ đồ, rồi đặt các component lên trang và dùng chung tham số lọc.

Tính năng ở trạng thái **Preview**. Console hiển thị một dashboard cá nhân cho mỗi project. Dashboard và component thuộc về người tạo, với phạm vi theo tenant và project.

:::note Điều kiện

Bản triển khai cần bật mô-đun Ontology. Để tạo hoặc sửa component bằng chat, cần mô-đun AI Agent, dịch vụ Kapas có model hoạt động và agent **Ontology Dashboard**. Chọn project đang phục vụ, dùng role `ontology-viewer` trở lên và bảo đảm bạn có quyền đọc dữ liệu tại Federated Query.

:::

## Mở trang và tạo component

1. Mở **Ontology** > **Dashboard** trong Hanas Console.
2. Chọn **Open dashboard** cho project đã publish. Console mở trực tiếp khi chỉ có một project có deployment active.
3. Chọn **Edit**. Chế độ này mở danh sách **Components** và các công cụ chỉnh sửa tile trên trang.
4. Mở panel **AI Agent** dùng chung và yêu cầu **Ontology Dashboard** dựng component. Ví dụ, yêu cầu một bảng số lượng tài khoản mở theo tháng, chọn được chi nhánh.
5. Kiểm tra component đã lưu trong **Components**. Nếu agent chưa đặt component lên trang, chọn **Add to dashboard** hoặc kéo component vào lưới.

Component gồm mã hiển thị, thư viện khai báo và truy vấn chính nếu cần. Mỗi tile là một vị trí của component trên trang. Bạn có thể kéo tiêu đề để đổi thứ tự hoặc chọn kích thước trong **Tile width** và **Tile height**. Layout được lưu tự động. Chọn **Done** để trở về chế độ xem toàn trang.

### Sửa và khôi phục component

1. Trong **Edit**, chọn **Pick an element to comment on** trên tile cần sửa.
2. Chọn phần tử cần góp ý. Nhấn `Esc` nếu muốn hủy thao tác chọn.
3. Hoàn thiện lời nhắn trong panel AI rồi gửi. Agent nhận ngữ cảnh phần tử đã chọn và các lỗi runtime mà trang ghi nhận cho tile.
4. Để dùng lại nội dung cũ, chọn component trong **Components**, mở **Version history** rồi chọn **Restore this version**. Khôi phục tạo một version mới.

**Remove from dashboard** chỉ gỡ tile khỏi layout. **Delete component** xoá component cùng lịch sử version sau khi xác nhận. Kiểm tra lại các tile trên trang sau khi xoá.

## Truy vấn và tham số giữa các tile

| Cơ chế | Hành vi |
|---|---|
| Truy vấn chính | Component có thể khai báo SQL chỉ đọc hoặc một truy vấn Ontology dạng `list` hay `aggregate`. Runtime trả kết quả và tham số qua `dashboard.onData`. |
| `dashboard.query` | Component gọi server theo nhu cầu, ví dụ để tìm, lọc hoặc mở trang kết quả tiếp theo. Hỗ trợ SQL chỉ đọc và truy vấn Ontology dạng `list` hoặc `aggregate`. |
| `dashboard.setParam` | Tile đặt giá trị của một tham số trang. Truy vấn chính của tile khai báo cùng tên nhận giá trị mới. |

Ví dụ, bảng chi nhánh đặt tham số `branch` khi bạn chọn một dòng. Biểu đồ khai báo `branch` sẽ nhận giá trị đó để lọc số tài khoản. Bạn có thể bỏ từng tham số ở đầu trang hoặc chọn **Clear all**.

SQL chạy theo danh tính người xem. Grant, row access và masking do Federated Query áp dụng. Agent có thể tra từ điển ontology để xác định bảng, cột và quan hệ, rồi dùng chúng khi viết SQL. Nếu câu SQL cần điều kiện nghiệp vụ, hãy kiểm tra điều kiện đã được đưa vào truy vấn.

SQL nhận một câu bắt đầu bằng `SELECT`, `WITH` hoặc `VALUES`. Dùng tham số dạng `{{branch}}` ngoài dấu nháy. Ví dụ, điều kiện sau áp dụng bộ lọc khi tham số có giá trị.

```sql
WHERE ({{branch}} IS NULL OR branch_code = {{branch}})
```

### Khi kết quả bị cắt

Với `dashboard.query` trong tile, SQL mặc định trả tối đa 200 dòng và có thể yêu cầu tối đa 500 dòng. Truy vấn `list` giới hạn 200 dòng mỗi lượt, còn `aggregate` giới hạn 500 nhóm.

Khi `truncated` là `true`, component cần ghi chú rằng kết quả có thể chưa đầy đủ. Với `list`, cờ này cho biết còn trang tiếp theo qua `next_cursor`. Với `aggregate`, cờ bật khi số nhóm đạt giới hạn. Hãy yêu cầu agent hiển thị ghi chú và tính tổng hoặc tỷ lệ bằng truy vấn riêng trên toàn bộ dữ liệu.

Mỗi tile gọi tối đa 10 truy vấn trong 10 giây và mỗi lời gọi chờ tối đa 30 giây; vượt các giới hạn này tile nhận lỗi thay vì treo.

## External action trên tile (Preview)

Một component có thể khai báo các action được phép gọi bằng `dashboard.action`. Console kiểm tra tên action theo danh sách đã khai báo. Chức năng này tách biệt với `dashboard.query`, vốn chỉ đọc dữ liệu theo quyền người xem.

:::note Điều kiện

Ontology cần dịch vụ writeback để kiểm tra quyền khi lưu component có khai báo action. Bản Console hiện tại chưa bật chạy external action trên tile. Nếu chỉ cần xem dữ liệu, hãy bỏ khai báo action. Xem [Action và yêu cầu thay đổi](actions.md).

:::

## Cách ly và thư viện

Mã component chạy trong iframe sandbox với origin tách biệt. Chính sách nội dung chặn kết nối mạng thông thường từ tile. Console chuyển kết quả qua API runtime của tile sau khi xác nhận tài liệu trong iframe. Nếu iframe tự điều hướng, Console vô hiệu hóa tile khi phát hiện.

Mỗi component khai báo tối đa 8 thư viện trong 15 thư viện được đóng gói.

| Mục đích | Thư viện |
|---|---|
| Biểu đồ | `d3`, `echarts`, `chartjs`, `vega`, `plotly`, `plot`, `apexcharts` |
| Sơ đồ và bảng | `cytoscape`, `mermaid`, `tabulator` |
| Giao diện và xử lý dữ liệu | `react`, `tailwind`, `lucide`, `dayjs`, `lodash` |

:::caution Giới hạn hiện tại

Dashboard cá nhân chưa có luồng chia sẻ hoặc phê duyệt component. Truy vấn tile chỉ đọc. Tham số trang phục vụ tương tác trong phiên xem hiện tại.

:::

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Project chưa mở được | Kiểm tra deployment active và quyền Ontology. |
| Chat không tạo được component | Kiểm tra dịch vụ Kapas, model đang hoạt động và agent **Ontology Dashboard**. |
| Tile hiện lỗi dữ liệu hoặc lỗi hiển thị | Gửi tên tile qua panel AI. Trang gửi kèm lỗi đã ghi nhận để agent đối chiếu. |
| Chọn một tile không lọc được tile khác | Kiểm tra tên tham số được phát và tên tile nhận đã khai báo. |
| Số liệu chỉ phản ánh các dòng đầu | Yêu cầu hiển thị ghi chú khi kết quả bị cắt và tính số liệu bằng truy vấn tổng hợp. |

## Tiếp theo

- [Khám phá đối tượng](explore.md) để kiểm tra record và quan hệ.
- [Metric](metrics.md) để đối chiếu định nghĩa chỉ số nghiệp vụ.
- [Kapas AI](../kapas/index.md) để hiểu cách dùng agent.
