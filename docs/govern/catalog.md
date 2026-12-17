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
| **Quality** | Assertion, kết quả test dbt và kiểm tra Compute cùng lịch sử từng lần kiểm tra. |
| **Runs** | Lịch sử job có dataset này là đầu ra, khi catalog có bản ghi lần chạy. |

Panel bên phải tóm tắt owner, tag, term và thông tin liên quan. Khi catalog liên kết được một model dbt với bảng đích, trang có thể hiển thị metadata của hai bản ghi mà bạn có quyền xem.

### Lần cập nhật và bảo trì bảng

Với bảng Iceberg, **Last Updated** ưu tiên thời điểm snapshot mới nhất khi đọc được. Nếu bạn có quyền xem luồng Ingestion liên kết, **Loaded by flow** dẫn tới luồng và hiển thị trạng thái, thời gian của lần chạy gần nhất. Hai mốc có thể khác nhau khi một job khác ghi vào bảng.

:::note Điều kiện

Mục **Table maintenance** ở panel bên phải cần mô-đun Table Maintenance và quyền xem bảng. Dịch vụ tìm bảng theo namespace và tên. Nếu nhiều catalog có bảng trùng tên, hãy kiểm tra tên catalog trước khi mở.

:::

Xem trạng thái, vấn đề cần xử lý, số file dữ liệu, kích thước trung bình và lịch chạy kế tiếp nếu có. Chọn **Open in Table maintenance** để xem chi tiết. Nếu bạn có quyền sửa và lịch chưa bật, chọn **Turn on maintenance** để [thiết lập bảo trì](../query/table-maintenance.md).

### Chỉnh sửa metadata

Editor có thể sửa mô tả dataset trong **Documentation** và sửa mô tả cột trong panel chi tiết của **Columns**. Bạn có thể gắn tag hoặc term cho dataset và từng cột, thêm owner cho dataset và thêm liên kết tài liệu qua `http://` hoặc `https://`.

Để sửa nhiều mô tả, chọn **Import descriptions from CSV** trên thanh công cụ tìm kiếm. Tệp cần các cột `dataset` và `description`. Dùng thêm `column` nếu dòng mô tả một cột, hoặc `platform_instance` để phân biệt các dataset trùng đường dẫn. Kiểm tra bản xem trước rồi chọn **Save descriptions**. Catalog bỏ qua ô mô tả trống, ghi đè mô tả thay đổi và chặn lưu nếu có dòng lỗi.

Admin có thể xóa thực thể khỏi catalog sau khi kiểm tra bản xem trước. Phạm vi có thể gồm các thực thể liên kết và tài sản nằm trong container. Catalog chặn xóa khi phạm vi chứa tài sản ngoài quyền xem của người thực hiện.

### Đọc kết quả trong Quality

1. Mở **Quality** › **Summary** để xem trạng thái các nhóm assertion của dataset.
2. Trong **Assertions**, lọc theo trạng thái, rồi chọn một kiểm tra để xem lịch sử. Đối chiếu với **Runs** khi cần tìm job tạo dữ liệu.
3. Với test dbt, **Warning** màu vàng biểu thị lỗi mức thấp, chẳng hạn test có `severity: warn`. **Failing** biểu thị kiểm tra không đạt. Test bị bỏ qua (`skipped`) giữ kết quả thực gần nhất, nên hãy xem cả thời điểm kiểm tra.

Để so sánh nhiều project, mở **Quality** trong dbt Studio hoặc **Data quality** trong Compute Engine. Bảng kiểm tra ưu tiên các mục lỗi và cho phép tìm theo tên, quy tắc, bảng hoặc cột. Chọn một mục để xem lịch sử và [các đầu vào đang lỗi](lineage.md).

:::note Điều kiện

Trong **Quality** của dbt Studio, người có role dbt editor có thể chạy lại riêng test đã chọn. Trong Compute, **Run this table's checks** chạy các kiểm tra của bảng trên cùng target mà không chạy lại pipeline, cần quyền chạy trên project. Với target production, cần quyền quản lý project hoặc quyền admin.

:::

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
