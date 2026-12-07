---
title: Glossary, tag và ownership
sidebar_label: Glossary, tag và ownership
sidebar_position: 3
description: Xây dựng glossary, quản lý tag và chỉ định người sở hữu cho tài sản dữ liệu trong Hanas Catalog.
---

Data steward và người sở hữu dữ liệu có thể dùng Hanas Catalog trong Hanas Data Platform để định nghĩa thuật ngữ, phân loại tài sản và xác định đầu mối chịu trách nhiệm. Các thông tin này giúp người dùng đánh giá dataset khi tìm kiếm hoặc đọc trang chi tiết.

## Khái niệm

| Thành phần | Mục đích |
|---|---|
| Term | Thuật ngữ có định nghĩa nghiệp vụ, ví dụ “Khách hàng cá nhân”. |
| Nhóm thuật ngữ | Thư mục tổ chức term theo miền nghiệp vụ hoặc cấp phân loại. |
| Related terms | Quan hệ giải thích ý nghĩa hoặc cấu trúc giữa các term. |
| Tag | Nhãn có thể dùng để lọc tài sản theo miền, tầng dữ liệu hoặc mức nhạy cảm. |
| Owner | Người hoặc group chịu trách nhiệm về tài sản. |

## Điều kiện cần

:::note Điều kiện

Bản triển khai cần bật mô-đun Data Governance. Viewer có thể đọc metadata. Bạn cần mức editor để quản lý glossary, tag và ownership trên các tài sản nằm trong quyền xem. Xem [Phân quyền dữ liệu](access-control.md).

:::

## Xây dựng glossary

1. Mở **Data Governance** trong Hanas Console và chọn **Glossary**.
2. Chọn **Create Term Group** để tạo nhóm cho một miền nghiệp vụ, chẳng hạn “Khách hàng”.
3. Chọn **Create Glossary Term** để tạo term và nhập tên, định nghĩa, cùng nhóm chứa term.
4. Mở **Related Terms** để bổ sung quan hệ với các term liên quan.
5. Mở **Related Assets** để xem dataset đang gắn term hoặc cập nhật danh sách tài sản.

Dùng **Contains** khi một khái niệm bao gồm khái niệm khác và **Inherits** khi một khái niệm là một dạng cụ thể của khái niệm khác. Phía nhận hiển thị quan hệ tương ứng dưới tên **Contained by** hoặc **Inherited by**.

Bạn có thể đổi tên, chuyển term sang nhóm khác hoặc xóa term. Nhóm cần rỗng trước khi xóa. Trong cùng nhóm cha, tên term phải khác tên các term còn lại, và tên nhóm con phải khác tên các nhóm con còn lại, kể cả khi chỉ khác hoa thường. Hộp thoại tạo mục giới hạn tên ở 100 ký tự.

## Quản lý tag

1. Mở **Data Governance** và chọn **Tags**.
2. Chọn **Create Tag** để nhập tên, mô tả và chọn màu. Bạn có thể thêm owner cho định nghĩa tag.
3. Chọn **Edit** ở dòng của tag để cập nhật tên, mô tả hoặc màu.
4. Mở cột **Applied to** để xem số lượng tài sản gắn tag và đi tới kết quả đã lọc.

Hộp thoại giới hạn tên tag ở 100 ký tự. Với tag mới, chọn tên không chứa dấu phẩy hoặc dấu ngoặc đơn để tên có thể dùng làm định danh.

:::caution Giới hạn hiện tại

Xóa định nghĩa tag gỡ tag khỏi các tài sản và cột đã gắn, kể cả tài sản ngoài quyền xem của bạn. Số lượng ở **Applied to** phản ánh phạm vi bạn có quyền xem.

:::

## Gắn lên tài sản

Dùng panel tóm tắt trên trang chi tiết để gắn tag, term hoặc owner ở cấp dataset. Để gắn tag hoặc term ở cấp cột, mở **Columns** và chọn cột cần cập nhật. Sau khi gắn, dùng **Tag**, **Glossary Term** hoặc **Owner** khi tìm kiếm các dataset liên quan.

Các loại owner có sẵn gồm **Technical Owner**, **Business Owner**, **Data Steward** và **None**. Chọn loại phù hợp với trách nhiệm của người hoặc group mà bạn chỉ định.

Khi bảng đích và model dbt được liên kết, Console ưu tiên ghi tag và term cấp dataset vào bản ghi bảng ngoài dbt nếu xác định được bản ghi đó. Cách ghi này giúp giữ nhãn do người dùng bổ sung qua các lần thu thập source dbt.

## Ví dụ tổ chức

| Loại | Ví dụ trong ngân hàng bán lẻ |
|---|---|
| Nhóm term | “Khách hàng”, “Tài khoản”, “Giao dịch”. |
| Term | “Khách hàng cá nhân”, “Số dư khả dụng”. |
| Tag | `pii` cho cột chứa thông tin cá nhân, `gold` cho dataset ở tầng phục vụ phân tích. |
| Owner | Group phụ trách dữ liệu khách hàng. |

## Giới hạn

Tag và term mô tả tài sản. Để quy định ai được xem dữ liệu, cấu hình quyền đối tượng hoặc policy ở Federated Query. Xem [Phân quyền dữ liệu](access-control.md).

## Tiếp theo

- [Tìm kiếm và khám phá tài sản dữ liệu](catalog.md)
- [Lineage](lineage.md)
- [Phân quyền dữ liệu](access-control.md)
