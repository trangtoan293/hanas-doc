---
title: Quản trị ontology
sidebar_label: Quản trị
sidebar_position: 7
description: Quy trình draft, review, publish, deployment, release gate, audit, role và import/export ontology.
---

Trang này hướng dẫn quản trị thay đổi ontology trong Hanas Data Platform, từ quyền soạn draft đến phát hành và chuyển định nghĩa giữa workspace. Đối tượng đọc là admin ontology và người phê duyệt. Trong Hanas Console, các thao tác này nằm ở menu **Ontology** > **Governance**.

## Role

| Role | Quyền |
|---|---|
| `ontology-viewer` | Đọc catalog, record và truy vấn; quản lý bộ lọc đã lưu và dashboard cá nhân của mình. |
| `ontology-editor` | Như viewer, cộng soạn concept, relationship, mapping, trình bày, metric; mở Project IDE, kiểm tra và gửi draft. |
| `ontology-admin` | Như editor, cộng publish, rollback, deployment, quản lý workspace, template và cấu hình AI. |
| `ontology-action-worker` | Role dùng cho tài khoản máy xử lý action request. Admin cũng có thể gọi các thao tác worker. |

Role đến từ danh tính của người dùng; xem [Quản lý người dùng, group và role](../operate/user-management.md). Tenant được xác định từ token, không từ nội dung request.

:::caution Giới hạn hiện tại

Workspace là phạm vi dự án, nhưng chưa có danh sách thành viên riêng cho từng workspace. Quyền truy cập dựa trên role và tenant. Cờ `hidden` và business group không phải cơ chế phân quyền; hãy dùng grant, row access và masking tại Federated Query, xem [Phân quyền dữ liệu](../govern/access-control.md).

:::

## Draft, review, publish

1. **Draft**: editor soạn bản canonical và manifest, bằng Workbench hoặc Project IDE. Draft không thay đổi runtime đang phục vụ.
2. **Review**: editor xem tác động và gửi draft sang `pending_approval`. Draft bị khóa sửa. Người gửi hoặc admin có thể rút lại; admin có thể từ chối kèm lý do.
3. **Publish**: admin kiểm tra checksum và compile bản xem trước, phê duyệt revision rồi tạo và kích hoạt deployment.

Admin có thể publish trực tiếp một draft hợp lệ, nên submit không bắt buộc với admin.

Cả hai lối phát hành đều dùng preview để biên dịch draft với schema nguồn và so sánh với bản đang phục vụ. Các thao tác tiếp theo phụ thuộc vào màn hình và role.

## Revision và deployment

Revision, revision đã phê duyệt, deployment và runtime đang phục vụ là các đối tượng khác nhau. Một bản đã lưu chưa chắc đang phục vụ.

| Bước deployment | Ý nghĩa |
|---|---|
| Prepare | Chuẩn bị projection từ revision đã phê duyệt. |
| Health check | Kiểm tra trạng thái deployment. |
| Preview activate | Xem tác động của việc đổi runtime. |
| Activate | Kích hoạt với kiểm tra generation để tránh ghi đè do xung đột. |

Cache kết quả được làm mới khi runtime đổi. **Rollback** tạo draft từ một revision cũ rồi đi qua cùng cổng phát hành; cần xác nhận khi thao tác phá hủy tài nguyên phụ thuộc. Lịch sử version vẫn được giữ sau khi rollback.

Archive một workspace ngừng deployment đang phục vụ và đưa project ra khỏi **Explore**. Xóa vĩnh viễn yêu cầu archive trước và workspace không còn giữ con trỏ runtime đang hoạt động. Khi xóa, các revision, deployment, phiên import và action request thuộc workspace cũng bị xóa.

## Governance gate

Trước khi phát hành, hệ thống chạy các kiểm tra sau.

- Phân quyền: editor không thể tự đổi trạng thái phục vụ, quy tắc writeback hoặc action, interface thuộc phạm vi admin. Hệ thống so sánh phần privileged của manifest trước và sau.
- Checksum: nội dung đổi sau preview phải được xem lại.
- Compile và schema nguồn: dataset, cột và kiểu phải còn hợp lệ.
- Mapping: entity cần runtime phải có dataset và primary key.
- Agent: không có job AI đang hoạt động.
- Tác động: xem xét tài nguyên phụ thuộc trước thay đổi phá vỡ.

Gate này dựa trên role và kiểm tra phát hành. Nó không tự đồng bộ phân loại dữ liệu từ hệ thống quản trị ngoài để cấp quyền runtime.

### Xác nhận khi gỡ tài nguyên đang chạy

Trong **Publish** của Project IDE, admin xem danh sách dataset, field và relationship draft sẽ gỡ khỏi bản đang phục vụ. Nếu việc gỡ là lỗi chặn duy nhất, xác nhận danh sách để tiếp tục. Nếu có lỗi chặn khác, sửa draft rồi mở preview lại. Có thể dùng **Version history** để đối chiếu và xem revision trước.

Trước khi đánh dấu **I have read the list and agree to remove these resources**, kiểm tra các truy vấn record, metric và quan hệ phụ thuộc. Nếu xoá nhầm, đóng hộp thoại và khôi phục tài nguyên trong draft.

## Audit

Audit log ghi tenant, người thực hiện, hành động, tài nguyên và chi tiết. Các thao tác quan trọng như gửi, từ chối, import, publish, kích hoạt và action request đều được ghi. Admin đọc audit log qua giao diện hoặc API.

Audit log lưu thay đổi của ontology, không lưu bản sao dữ liệu nghiệp vụ, vốn vẫn nằm ở Federated Query.

## Import và export

Bạn có thể xuất định nghĩa thành gói ZIP và nhập vào workspace khác. Có ba loại gói.

| Gói | Nội dung |
|---|---|
| Mô hình canonical | Concept và relationship canonical, không có mapping. |
| Mapping | Mapping và manifest, kèm tham chiếu tới ontology đã dùng. |
| Gói đầy đủ | Cả ontology và mapping. |

Export ưu tiên revision đã phê duyệt, rồi revision đang phục vụ, rồi draft. Gói không chứa record, phê duyệt action, trạng thái deployment hay thông tin xác thực; hệ thống quét và chặn các key giống secret, nhưng đây là kiểm tra theo tên key, không phải bảo đảm chống rò rỉ cho mọi chuỗi mô tả.

Trong Workbench, kiểm tra **Current project**, rồi mở **Import & Export**. Khi draft đang chờ duyệt, bạn vẫn có thể export. Muốn nhập thêm nội dung, hãy rút yêu cầu ở **Check & publish** nếu có quyền.

1. Tải gói lên một import session; chưa có gì thay đổi ở runtime.
2. Hệ thống đối chiếu tài nguyên theo identity canonical, không theo nhãn hiển thị.
3. Với mỗi tài nguyên, chọn `CREATE_NEW`, `MATCH_EXISTING` hoặc `SKIP`; có thể áp quyết định hàng loạt.
4. Xử lý blocker, rồi áp import vào draft. Hệ thống ghi tất cả thay đổi trong cùng một giao dịch.
5. Validate, review và publish theo quy trình thông thường.

Bạn cũng có thể import trực tiếp tài liệu YAML hoặc JSON canonical thành draft. Tệp phải là UTF-8, tối đa 5 MiB. Gói ZIP tối đa 20 MiB nén và 50 MiB sau giải nén.

:::caution Giới hạn hiện tại

Import và export dạng Excel chưa được hỗ trợ. Chỉ có YAML, JSON và gói ZIP. Import trong Project IDE ghi đè toàn bộ bản nháp và không có bước đối chiếu từng tài nguyên.

:::

## Template dùng chung

Admin dùng **Ontology** > **Settings** > **Shared templates** để quản lý template và các version. Xem [Mẫu ontology ngành ngân hàng](industry-templates.md) để nhập mẫu, phát hành version và kiểm tra các workspace đang sử dụng.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Không publish được | Đọc issue trong release preview; dừng job agent đang chạy. |
| Checksum không khớp | Tải lại draft và xem lại preview. |
| Import bị chặn | Giải quyết các quyết định còn `UNRESOLVED` hoặc conflict. |
| Rollback bị yêu cầu xác nhận | Xem tài nguyên phụ thuộc bị ảnh hưởng. |
| Workspace không còn trong Explore | Kiểm tra workspace có bị archive không và deployment còn active không. |

## Tiếp theo

- [Ontology Workspace](workspace.md) cho luồng authoring.
- [Mẫu ontology ngành ngân hàng](industry-templates.md).
- [Ontology API](../develop/ontology-api.md) cho deployment và portability.
