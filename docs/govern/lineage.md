---
title: Lineage
sidebar_label: Lineage
sidebar_position: 4
description: Xem quan hệ upstream và downstream giữa các tài sản dữ liệu, các nguồn tạo lineage và giới hạn hiện tại.
---

Lineage trong Hanas Data Platform cho biết dataset lấy dữ liệu từ đâu và tài sản nào sử dụng kết quả. Bạn có thể dùng đồ thị để lần theo nguồn dữ liệu, kiểm tra luồng biến đổi hoặc đánh giá tác động trước khi đổi schema.

## Khái niệm

| Thành phần | Ý nghĩa |
|---|---|
| Upstream | Tài sản cung cấp dữ liệu cho dataset đang xem. |
| Downstream | Tài sản sử dụng dataset đang xem, chẳng hạn view, model dbt hoặc dashboard. |
| Lineage cấp bảng | Quan hệ giữa các dataset. |
| Lineage cấp cột | Ánh xạ từ cột đầu ra đến cột nguồn khi có đủ thông tin. |
| Node biến đổi | Bước trung gian giữa các dataset, chẳng hạn câu SQL, stored procedure hoặc luồng Ingestion. |

## Xem lineage

:::note Điều kiện

Bản triển khai cần bật mô-đun Data Governance và tài khoản của bạn cần quyền xem dataset. Các node liên quan hiển thị theo metadata đã thu thập và quyền của người xem. Xem [Phân quyền dữ liệu](access-control.md).

:::

1. Tìm dataset trong **Data Governance** của Hanas Console rồi mở trang chi tiết.
2. Mở **Lineage** và chọn **Explorer** để xem đồ thị upstream và downstream.
3. Chọn một node để đọc chi tiết. Mở rộng các nhánh liên quan đến thay đổi bạn đang xem xét.
4. Mở danh sách cột trên node dataset để lần theo quan hệ cấp cột khi đồ thị có dữ liệu tương ứng.
5. Chọn **Impact Analysis** để xem danh sách tài sản liên quan theo bậc và dùng bộ lọc để thu hẹp danh sách.

Ví dụ, trước khi đổi một cột trong bảng giao dịch, mở lineage downstream để tìm các view và báo cáo liên quan. Nếu đồ thị có lineage cấp cột, hãy dùng quan hệ đó để xác định những cột đầu ra phụ thuộc trực tiếp.

### Thêm lineage từ SQL

:::note Điều kiện

Bạn cần mức editor và quyền xem dataset. Console hiển thị **Add lineage from SQL** khi dataset chưa có lineage upstream do thu thập metadata tạo ra.

:::

1. Trong **Lineage**, chọn **Add lineage from SQL**.
2. Dán câu SQL đã tạo quan hệ, ví dụ `CREATE TABLE … AS SELECT`, `INSERT INTO … SELECT` hoặc `MERGE INTO …`.
3. Điền **Context (optional)** nếu tên bảng trong SQL cần đường dẫn mặc định để phân giải.
4. Chọn **Check** để xem các cạnh đề xuất, kết quả cấp cột và lý do của những câu bị bỏ qua.
5. Chọn **Save lineage** để lưu các cạnh hợp lệ.

Bạn cũng có thể dùng câu `SELECT` định nghĩa dataset đang mở. Với script có câu ghi dữ liệu, catalog xử lý các câu ghi liên quan đến dataset đang xem. Các câu truy vấn thăm dò và câu không phân tích được có thể bị bỏ qua.

### Quyền xem SQL và sửa lineage qua API

Hanas Catalog API không trả nội dung SQL của node biến đổi nếu có dataset liên quan đã có trong catalog mà người xem không được xem. Khi chỉnh sửa cạnh qua API, bảng đích phải có trong catalog và nằm trong quyền xem; cả bảng nguồn đã có trong catalog cũng phải xem được. Bảng nguồn chưa được thu thập có thể được tham chiếu theo định danh. Xem [Hanas Catalog API](../develop/catalog-api.md).

## Lineage đến từ đâu

| Nguồn | Quan hệ có thể cung cấp |
|---|---|
| Metadata ingestion | Quan hệ giữa dataset, job và dashboard khi connector có metadata tương ứng. |
| dbt | Quan hệ giữa source, model và bảng đã build từ artifact của project dùng target chung. |
| Compute | Catalog nhận bảng đầu ra và kết quả kiểm tra. Muốn lần theo đầu vào, cần có cạnh lineage đã thu thập hoặc khai báo. |
| SQL của view và job | Quan hệ cấp bảng và cấp cột khi catalog phân giải được SQL và schema. |
| Ingestion | Bảng nguồn, luồng nạp và bảng đích, khi đích liên kết với một source của Federated Query. |
| Khai báo thủ công | Các cạnh do editor bổ sung từ SQL hoặc qua API. |

### Ngoài Federated Query

Trên trang **Lineage** của dataset trong Federated Query, mở **Lineage across systems (Data Governance)** ở góc trên bên trái đồ thị. Panel liệt kê các tài sản upstream và downstream ngoài Federated Query, chẳng hạn model dbt, luồng Ingestion và bảng nguồn. Bảng nguồn chỉ có thông tin lineage vẫn có thể xuất hiện dù chưa có trang metadata đầy đủ.

:::note Điều kiện

Panel cần mô-đun Data Governance và một dataset tương ứng trong Hanas Catalog. Lineage từ Ingestion yêu cầu đích liên kết với Federated Query và bảng đích thuộc container mà quản trị viên đã cấu hình cho source Hanas.

:::

Các mục có liên kết sẽ dẫn bạn tới trang của tài sản hoặc của luồng. Chọn **Open full lineage in Data Governance** để xem đồ thị catalog trong cùng Hanas Console.

### Tìm kiểm tra đang lỗi ở bảng đầu vào

1. Mở **Quality** trong dbt Studio hoặc **Data quality** trong Compute Engine và chọn kiểm tra của bảng cần điều tra.
2. Đọc **Failing inputs** để xem các bảng upstream có kiểm tra đang lỗi, xếp từ gần nhất. Catalog xét tối đa ba bước lineage và không tính node dbt thành một bước riêng. Bảng chỉ có cảnh báo không thuộc danh sách này.
3. Chọn tên bảng để mở **Quality** trong Data Governance. Đối chiếu thời điểm và quy tắc lỗi với lần chạy của bảng đích trước khi kết luận về nguyên nhân.

:::note Điều kiện

Bạn chỉ thấy các bảng mình được xem. Nếu thiếu mô-đun Data Governance, kiểm tra không có đường dẫn bảng Federated Query hoặc catalog không phản hồi, mục này bị ẩn. Danh sách trống chỉ phản ánh phạm vi lineage đã biết.

:::

## Giới hạn hiện tại

:::caution Giới hạn hiện tại

- Đồ thị phản ánh các quan hệ đã thu thập hoặc khai báo. Bảng nguồn chưa thu thập có thể chỉ xuất hiện dưới dạng tham chiếu.
- Lineage project trong dbt Studio hiển thị quan hệ cấp bảng từ manifest. Lineage cấp cột trong Hanas Catalog phụ thuộc vào metadata và schema mà catalog có.
- Trình phân tích có thể bỏ qua cú pháp SQL riêng của Federated Query. Xem trạng thái từng câu trong **Check** trước khi lưu.
- **Save lineage** bổ sung quan hệ. Dùng API để gỡ cạnh khai báo cũ khi cần thay đổi quan hệ cấp bảng. Cạnh do connector thu thập được quản lý qua nguồn metadata.

:::

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Tab **Lineage** trống | Kiểm tra metadata của source liên quan và quyền xem dataset. |
| Thiếu lineage cấp cột | Kiểm tra catalog đã thu thập schema của các bảng liên quan hay chưa, rồi xem kết quả **Check** nếu dùng SQL. |
| Không thấy nút **Add lineage from SQL** | Kiểm tra mức editor và lineage upstream đã thu thập của dataset. |
| Panel lineage mở rộng không có kết quả | Kiểm tra dataset đã có trong catalog và bảng đã nằm trong phạm vi một source Hanas, vì lineage của luồng nạp chỉ được ghi cho phạm vi đó. |

## Tiếp theo

- [Thu thập metadata](metadata-ingestion.md)
- [Chạy, kiểm thử và lập lịch dbt](../transform/dbt-runs.md)
- [Hanas Catalog API](../develop/catalog-api.md)
