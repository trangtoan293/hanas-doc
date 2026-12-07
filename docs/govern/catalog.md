---
title: Tìm kiếm và khám phá tài sản dữ liệu
sidebar_label: Catalog
sidebar_position: 1
description: Tìm kiếm, lọc tài sản dữ liệu và đọc trang chi tiết dataset trong Hanas Catalog.
---

Trang này hướng dẫn bạn tìm dataset trong Hanas Catalog của Hanas Data Platform và đọc schema, mô tả, ownership, lineage và kết quả kiểm tra chất lượng. Data steward và người phân tích có thể dùng trang chi tiết để xác định dataset phù hợp trước khi truy vấn.

## Điều kiện cần

:::note Điều kiện

Bản triển khai cần bật mô-đun Data Governance. Người dùng đăng nhập có thể tìm kiếm ở mức viewer. Kết quả phụ thuộc vào metadata đã thu thập và quyền xem tài sản. Bạn cần mức editor để chỉnh sửa metadata. Xem [Phân quyền dữ liệu](access-control.md).

:::

## Tìm kiếm và lọc

1. Mở **Data Governance** trong thanh bên Hanas Console để vào trang tìm kiếm metadata.
2. Nhập tên tài sản, một phần đường dẫn hoặc từ khóa mô tả vào ô tìm kiếm.
3. Thu hẹp kết quả bằng bộ lọc như **Type**, **Platform**, **Glossary Term**, **Tag**, **Owner** hoặc **Environment**.
4. Mở **More** nếu hàng lọc còn mục bổ sung. Dùng **Add filter** để tìm bộ lọc như **Column Name** hoặc **Description**.
5. Dùng **Sort by** để sắp xếp theo độ liên quan hoặc theo tên.
6. Chọn một kết quả để mở trang chi tiết.

Tìm kiếm hỗ trợ khớp tiền tố theo từng từ, kết hợp các từ bằng AND trong chỉ mục văn bản. Hệ thống cũng có thể khớp cả cụm trong tên hoặc đường dẫn đầy đủ. Nếu biết tài sản nằm ở đâu, bạn có thể dùng thanh duyệt bên trái để mở platform, instance hoặc container tương ứng.

Các bộ lọc dạng danh sách thay đổi theo kết quả và metadata được lập chỉ mục. Bộ lọc đã áp dụng vẫn có thể xuất hiện khi kết quả hiện tại không còn giá trị tương ứng. Hãy kiểm tra các bộ lọc đang bật nếu một từ khóa quen thuộc trả về quá ít kết quả.

:::caution Giới hạn hiện tại

Kết quả chỉ gồm tài sản đã có trong Hanas Catalog mà bạn được xem. Bảng mới xuất hiện sau khi catalog thu thập được metadata qua một lần chạy đầy đủ hoặc một lần nạp lại theo sự kiện. Xem [Thu thập metadata](metadata-ingestion.md).

:::

## Trang chi tiết dataset

Các tab và nội dung hiển thị phụ thuộc vào loại tài sản và metadata mà catalog thu thập được.

| Khu vực | Nội dung |
|---|---|
| **Columns** | Tên cột, kiểu dữ liệu, mô tả, tag và term. Chọn cột để mở panel chi tiết. |
| **View Definition** | Định nghĩa view hoặc logic SQL của model dbt, khi có metadata tương ứng. |
| **Documentation** | Mô tả và các liên kết tài liệu liên quan. |
| **Lineage** | Quan hệ upstream và downstream. Xem [Lineage](lineage.md). |
| **Properties** | Các thuộc tính của dataset do nguồn cung cấp. |
| **Quality** | Assertion từ nguồn và lịch sử kết quả của từng assertion, khi có dữ liệu. |
| **Runs** | Lịch sử job có dataset này là đầu ra, khi catalog có bản ghi lần chạy. |

Panel bên phải tóm tắt owner, tag, term và thông tin liên quan. Khi catalog liên kết được một model dbt với bảng đích, trang có thể hiển thị metadata của hai bản ghi mà bạn có quyền xem.

### Chỉnh sửa metadata

Editor có thể sửa mô tả dataset trong **Documentation** và sửa mô tả cột trong panel chi tiết của **Columns**. Bạn có thể gắn tag hoặc term cho dataset và từng cột, thêm owner cho dataset và thêm liên kết tài liệu qua `http://` hoặc `https://`.

Để sửa nhiều mô tả, chọn **Import descriptions from CSV** trên thanh công cụ tìm kiếm. Tệp cần các cột `dataset` và `description`. Dùng thêm `column` nếu dòng mô tả một cột, hoặc `platform_instance` để phân biệt các dataset trùng đường dẫn. Kiểm tra bản xem trước rồi chọn **Save descriptions**. Catalog bỏ qua ô mô tả trống, ghi đè mô tả thay đổi và chặn lưu nếu có dòng lỗi.

Admin có thể xóa thực thể khỏi catalog sau khi kiểm tra bản xem trước. Phạm vi có thể gồm các thực thể liên kết và tài sản nằm trong container. Catalog chặn xóa khi phạm vi chứa tài sản ngoài quyền xem của người thực hiện.

### Assertion

Hanas Catalog hiển thị assertion và lịch sử kiểm tra đã thu thập, ví dụ kết quả test của dbt. Dùng **Quality** để xem kết quả assertion và **Runs** để kiểm tra lần chạy tạo dataset khi có thông tin tương ứng.

## Xử lý sự cố

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Không thấy dataset | Dataset chưa được thu thập hoặc nằm ngoài phạm vi truy cập. | Kiểm tra quyền xem và nhờ admin kiểm tra source metadata liên quan. |
| Không thấy nút chỉnh sửa | Tài khoản đang ở mức viewer. | Kiểm tra role Data Governance trong phiên đăng nhập. |
| Thiếu bộ lọc | Kết quả hiện tại chưa có giá trị cho bộ lọc dạng danh sách. | Kiểm tra bộ lọc đang bật và mở **More** hoặc **Add filter**. |
| **Quality** hoặc **Lineage** trống | Catalog chưa có metadata tương ứng. | Kiểm tra báo cáo thu thập của source. |
| Xóa bị chặn | Có tài sản ngoài quyền xem trong phạm vi xóa. | Kiểm tra phạm vi trong hộp thoại trước khi chọn tài sản khác. |

## Tiếp theo

- [Thu thập metadata](metadata-ingestion.md)
- [Glossary, tag và ownership](glossary-and-tags.md)
- [Lineage](lineage.md)
