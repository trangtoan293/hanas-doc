---
title: Mẫu ontology ngành ngân hàng
sidebar_label: Mẫu ngành ngân hàng
sidebar_position: 8
description: Dùng mẫu ontology ngân hàng và template library để khởi tạo mô hình nghiệp vụ, sau đó bổ sung mapping cho dữ liệu của bạn.
---

Mẫu ontology ngành giúp bạn bắt đầu từ một mô hình nghiệp vụ có sẵn thay vì tạo từng concept từ đầu. Trang này giới thiệu các mẫu ngân hàng và cách dùng template library trong Hanas Data Platform.

## Các mẫu hiện có

| Mẫu | Phạm vi | Mapping dữ liệu |
|---|---|---|
| `BankingVN` | Ngân hàng bán lẻ và vận hành. | Kèm mapping tham chiếu cho các dataset datamart. |
| `BankingT24` | Tham số và đối tượng của core banking. | Tác giả bổ sung mapping cho dữ liệu triển khai. |

:::note Điều kiện

Bản triển khai cần bật mô-đun Ontology. Màn chọn chỉ liệt kê template còn hoạt động với version đã xác minh. Record xuất hiện sau khi bạn hoàn tất mapping và phát hành deployment.

:::

## Nhóm đối tượng chính

Mẫu `BankingVN` tổ chức các đối tượng theo miền nghiệp vụ.

| Nhóm | Ví dụ đối tượng |
|---|---|
| Khách hàng và đối tác | `Customer`, `IndividualCustomer`, `CorporateCustomer`, `CustomerGroup`, `PartyRelationship` |
| Tổ chức | `Branch`, `Employee`, `Company`, `BusinessDate` |
| Tiền gửi và cho vay | `DepositAccount`, `DepositProduct`, `LoanAccount`, `LoanProduct`, `RepaymentSchedule` |
| Tín dụng và tài sản bảo đảm | `CreditFacility`, `CollateralAsset`, `Guarantee`, `NonPerformingLoan` |
| Thanh toán và thẻ | `Transaction`, `Payment`, `Card`, `CardTransaction`, `StandingOrder` |
| Ngoại hối và thị trường tiền tệ | `FxDeal`, `MoneyMarketDeal`, `FxPosition`, `RepoTransaction` |
| Kế toán và báo cáo | `GlAccount`, `GlBalance`, `ProfitAndLoss`, `FinancialSummary` |
| Rủi ro và tuân thủ | `AssetClassification`, `LoanLossProvision`, `RiskWeightedAsset`, `RegulatoryRatio` |
| Tổng hợp theo ngày | `CustomerDailySummary`, `BranchDailySummary`, `LoanDailySummary` |

Các subtype như khách hàng cá nhân hay nợ xấu có ý nghĩa trong mô hình; hãy compile và kiểm tra mapping để xác nhận runtime cụ thể.

Mẫu `BankingT24` tập trung vào khách hàng, kiến trúc sản phẩm (product line, nhóm, property, condition), tài khoản, cho vay, thấu chi, tài trợ thương mại, tài sản bảo đảm, hạn mức và hạch toán.

:::caution Giới hạn hiện tại

Nội dung liên quan quy định ngân hàng trong mẫu là mô hình tham khảo. Hanas không xác nhận tính cập nhật hay mức tuân thủ pháp lý; hãy đối chiếu với yêu cầu của tổ chức bạn.

:::

## Dùng template library

Template library lưu các template và version để nhiều workspace dùng chung. Admin quản lý thư viện tại **Ontology** > **Settings** > **Shared templates**.

1. Chọn mẫu trong **Available templates** hoặc tải lên file YAML. Hệ thống tự xác minh mẫu đóng gói nếu mẫu vượt qua kiểm tra.
2. Với YAML do bạn tải lên, kiểm tra nội dung bằng validate preview và lưu thành version.
3. Phát hành version hợp lệ để tác giả có thể chọn. Admin có thể ngừng cung cấp version hoặc khôi phục version theo trạng thái của template.
4. Trong workspace, chọn **Use an industry template**, rồi chọn template và version đã xác minh để khởi tạo draft.
5. Hoàn thành [mapping](mapping.md), kiểm tra, rồi phát hành theo [quy trình quản trị](governance.md).

Thư viện ghi nhận workspace nào đang dùng version nào, giúp bạn đánh giá tác động trước khi đổi hoặc xóa version. Template version là tài nguyên khác với deployment đang phục vụ.

## Gợi ý áp dụng

- Chỉ chọn các concept cần runtime; giữ phần còn lại làm vocabulary.
- Bắt đầu từ khách hàng, tài khoản và sản phẩm rồi mở rộng dần.
- Dùng automap để tạo bản mapping đầu tiên, sau đó kiểm tra khóa và join thủ công.
- Kiểm tra lại các cột có thể tìm kiếm và lọc sau khi mapping.
- Giữ nguyên tên API của concept để cập nhật template sau này dễ đối chiếu.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Màn chọn mẫu trống | Chưa có template đã xác minh; admin import template mẫu hoặc tải YAML lên. |
| Không xác minh được version | Đọc danh sách vấn đề của version; chỉ version hợp lệ mới xác minh được. |
| Không xoá được template | Template cần được archive trước. Nếu còn workspace tham chiếu version, giữ template ở trạng thái archive. |
| Mẫu đã đổi sau khi tạo draft | Draft đã tạo giữ nội dung riêng. Đối chiếu version mới trước khi áp dụng thay đổi vào draft. |

## Tiếp theo

- [Ánh xạ dữ liệu](mapping.md) cho dataset của bạn.
- [Ontology Workspace](workspace.md) cho quy trình authoring.
- [Quản trị ontology](governance.md) cho import, export và phát hành.
