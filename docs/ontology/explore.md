---
title: Khám phá đối tượng
sidebar_label: Khám phá đối tượng
sidebar_position: 5
description: Tìm object type, lọc và tìm kiếm record, vẽ biểu đồ nhanh, xem chi tiết, quan hệ, business group và sơ đồ của record.
---

Trong Hanas Data Platform, **Explore** cho phép người dùng nghiệp vụ đọc dữ liệu đã phát hành theo ontology mà không cần viết SQL. Trang này hướng dẫn tìm đối tượng, lọc danh sách, xem chi tiết và đi theo quan hệ giữa các record.

## Điều kiện cần

- Mô-đun Ontology đã bật.
- Role `ontology-viewer` trở lên và quyền đọc dữ liệu tại Federated Query.
- Workspace có deployment đang phục vụ; các object type đã được ánh xạ.
- Khi nhiều workspace đã phát hành, chọn đúng workspace trước khi duyệt.

Explore chạy truy vấn bằng danh tính của bạn. Row access và masking của Federated Query vẫn áp dụng.

## Catalog

Mở **Ontology** > **Explore**. Trang **Explore projects** liệt kê các project; mỗi thẻ cho biết trạng thái **Published** (kèm phiên bản) hoặc **Not published**. Chọn **Explore** trên thẻ project đã phát hành để xem catalog các đối tượng.

Khi chỉ có một project đang phục vụ, Console có thể mở thẳng catalog. Chọn **All projects** để xem danh sách. Tác giả dùng **Open Build** hoặc **Open IDE**. Chỉ admin thấy **Create project**.

Trong một project, chuyển giữa **Catalog** và **Relationship graph**:

- **Catalog**: tìm theo tên, mô tả, field hoặc metric; lọc theo **All**, **Objects** hoặc **By date**; xem thẻ từng object type kèm panel giải thích field, quan hệ và metric.
- **Relationship graph**: sơ đồ mức type cho biết object type nào liên kết với nhau. Đây không phải sơ đồ record.

Tìm kiếm trong catalog chỉ lọc metadata, không tìm toàn văn trên record. Ô tìm bản ghi nằm trong trang danh sách của từng object type.

## Danh sách record

1. Chọn một object type trong catalog rồi chọn **View data**.
2. Nhập từ khóa để tìm trên các property `searchable`.
3. Thêm filter đơn giản hoặc chuyển sang chế độ lọc theo nhóm điều kiện AND, OR, NOT.
4. Chọn cột sắp xếp và số bản ghi mỗi trang.
5. Dùng nút trang đầu, trước, sau và cuối để duyệt.

Danh sách dùng keyset cursor để chuyển trang. Khi chọn một relationship, bảng hiển thị thêm cột từ record liên kết và cho phép lọc hoặc sắp xếp theo dữ liệu của phía đó.

Tìm kiếm theo tiền tố trên các property đã bật tìm kiếm. Xóa từ khóa để quay lại chế độ dùng bộ lọc và sắp xếp trước đó.

:::note Điều kiện

Object type bật `require_filter` không mở danh sách khi chưa có điều kiện hợp lệ, nhằm tránh quét toàn bộ dataset.

:::

### Facet và bộ lọc đã lưu

Panel facet liệt kê các giá trị của property dimension cùng số lượng. Chọn một giá trị để thêm nó làm filter.

Dùng **Saved filters** để lưu truy vấn và trạng thái hiển thị ở chế độ riêng tư hoặc chia sẻ trong tenant. Khi mở lại, truy vấn chạy từ trang đầu theo quyền của người mở.

Nếu định nghĩa ontology đổi khiến truy vấn không còn hợp lệ, bộ lọc được đánh dấu cần kiểm tra lại kèm lý do, thay vì giữ dữ liệu cũ.

## Biểu đồ nhanh

Hộp thoại **Quick charts** cung cấp các mẫu sau, được chọn tùy theo kiểu và capability của property.

| Biểu đồ | Dùng cho |
|---|---|
| Pie, bar | Phân bố theo một nhóm. |
| Trend (area) | Xu hướng theo ngày, tuần, tháng, quý hoặc năm. |
| Histogram | Phân bố số theo khoảng. |
| Stacked | Phân bố theo hai nhóm. |
| Scatter | Quan hệ giữa hai giá trị đo. |

Biểu đồ dạng aggregate dùng filter hiện tại và có thể dùng dataset liên kết đã chọn. Scatter dùng các dòng đang hiển thị trên trang; histogram dùng truy vấn aggregate để lấy biên và đếm theo khoảng. Chọn một cột của biểu đồ có thể thêm filter tương ứng khi property cho phép lọc.

## Chi tiết record

Mở một dòng để xem trang chi tiết: tiêu đề và identity, tóm tắt property, subtype badge, và các metric được [đặt](metrics.md) cho trang chi tiết. Bạn có thể gửi yêu cầu thay đổi khi object type có action theo quy trình phê duyệt; xem [Action](actions.md).

Với dữ liệu snapshot, chọn ngày để xem record và metric theo ngày đó. Hệ thống gợi ý ngày mới nhất có dữ liệu.

## Quan hệ và linked records

Phần **360 Relationships** liệt kê các link type của record, kèm nhãn thuận và nhãn ngược. Self-link có hai hướng riêng. Mở từng quan hệ để xem danh sách bên dưới.

1. Mở một quan hệ để xem các record liên kết.
2. Lọc, tìm kiếm hoặc sắp xếp danh sách khi cấu hình quan hệ hỗ trợ.
3. Mở phần theo dõi quan hệ tiếp theo và chọn link thứ hai để truy vấn các record cách hai bước.

Nếu danh sách trống, kiểm tra link đã khai báo, cặp cột join và ngày snapshot của record.

## Business group trên sơ đồ record

Sau khi mở sơ đồ record, tìm **Business groups** trong panel **360 Relationships**. Danh sách hiển thị các group chứa concept ứng với object type đang được chọn.

1. Chọn một group. Sơ đồ mở cùng lúc tất cả cụm thành viên có đường nối từ record đang xem. Dữ liệu từng cụm hiện dần khi truy vấn hoàn tất.
2. Chọn một cụm để xem record tìm được theo các link đã ánh xạ giữa các thành viên.
3. Chọn **All links** để quay về chế độ duyệt theo link type.

Ví dụ, từ khách hàng, một group có thể hiện sản phẩm tiền gửi qua tài khoản tiền gửi. Hệ thống dùng đường nối đã cấu hình nếu phù hợp. Nếu có nhiều đường ngắn nhất mà chưa có lựa chọn, sơ đồ dùng một đường và hiển thị ghi chú. Kiểm tra ghi chú khi thành viên chưa nối được hoặc đã bị bỏ khỏi mô hình.

## Sơ đồ record

Chọn **Open relationship diagram** trên trang chi tiết để xem sơ đồ lấy record làm tâm, các cổng quan hệ và record lân cận.

- Ở chế độ **All links**, sơ đồ dùng chính sách hiển thị và chiều duyệt của từng link.
- Nhấp để mở rộng dần; hệ thống tránh lặp cùng một record.
- Chọn hướng thuận hoặc ngược, kiểm tra một record, chuyển tâm sơ đồ và quay lại record trước.
- Chọn ngày hoặc snapshot khi dữ liệu có ngữ cảnh ngày.

Sơ đồ lấy tối đa 8 record lân cận cho mỗi lần mở rộng và 20 record cho mỗi trang danh sách liên quan. Với business group, mỗi cụm vẽ tối đa 8 record. Khi đi qua nhiều link, sơ đồ chỉ duyệt một phần các record trung gian.

## Giới hạn

:::caution Giới hạn hiện tại

Business group có thể duyệt link bị ẩn trong chế độ **All links**. Các cụm biểu diễn kết quả của lượt duyệt có giới hạn. Số record được vẽ có thể thấp hơn số record liên quan trong dữ liệu.

:::

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Không thấy object type | Kiểm tra đúng workspace và deployment đang phục vụ. |
| Danh sách yêu cầu filter | Object type bật `require_filter`; thêm một điều kiện. |
| Danh sách trống | Kiểm tra quyền đọc dữ liệu, filter và ngày snapshot. |
| Bộ lọc đã lưu báo cần kiểm tra | Mở lại và sửa truy vấn theo định nghĩa mới. |
| Thành viên group không hiện record | Xem ghi chú dưới danh sách: chưa nối được, không có dữ liệu ngày, hoặc không còn trong workspace. |
| Sơ đồ không khởi tạo được | Trình duyệt không tạo được WebGL; tải lại vùng sơ đồ. |

## Tiếp theo

- [Metric](metrics.md) để hiểu số liệu trên record.
- [Action và yêu cầu thay đổi](actions.md).
- [Dashboard trên dữ liệu ontology](dashboard.md) để dựng trang phân tích riêng.
- [Ontology Query DSL](../develop/ontology-query-dsl.md) để tái tạo cùng truy vấn bằng API.
