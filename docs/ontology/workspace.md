---
title: 'Ontology Workspace: thiết kế và publish'
sidebar_label: Ontology Workspace
sidebar_position: 2
description: Soạn concept, kiểm tra mapping và phát hành ontology bằng Workbench hoặc Project IDE.
---

Ontology Workspace trong Hanas Data Platform là nơi tác giả thiết kế mô hình nghiệp vụ và admin phát hành mô hình vào runtime. **Workbench** cung cấp biểu mẫu, còn **Project IDE** cung cấp cây file YAML và trình soạn thảo cho cùng một workspace.

:::note Điều kiện

Bản triển khai cần bật mô-đun Ontology. Role `ontology-editor` hoặc `ontology-admin` cho phép soạn draft và mở IDE. Tạo project, publish, rollback và kích hoạt deployment cần `ontology-admin`. Để xem trước record, bạn cần quyền đọc dataset tại Federated Query.

:::

## Soạn draft trong Workbench

1. Mở **Ontology** > **Explore** trong Hanas Console.
2. Tìm project trong **Explore projects**. Nếu Console mở thẳng một project đã phát hành, chọn **All projects**.
3. Chọn **Open Build** trên thẻ project. Admin có thể chọn **Create project** để bắt đầu project mới.
4. Khởi tạo draft trống, dùng template ngành, import tài liệu YAML hoặc JSON, hoặc xem đề xuất của trợ lý nếu đã cấu hình AI.
5. Trong **Objects & business relationships**, khai báo concept, identity và relationship. Đánh dấu concept cần cung cấp record.
6. Trong **Connect data**, chọn dataset, ánh xạ cột, đặt primary key và cấu hình join. Xem thêm [Ánh xạ dữ liệu](mapping.md).
7. Trong **Metrics**, khai báo chỉ số nếu mô hình cần số liệu tổng hợp.

Metadata dùng để trợ lý đề xuất concept chưa trở thành dataset binding. Hãy kiểm tra property, khóa và quan hệ trước khi đưa đề xuất vào draft. Dùng preview record để kiểm tra grain, join và ngày snapshot qua danh tính của bạn.

Khi có quyền sửa và nhiều workspace, dùng **Current project** để chuyển về tổng quan của workspace khác. Nếu thấy **Viewing published version**, project đang phục vụ nhưng chưa có draft. Chọn **Create new change** để tạo draft từ phiên bản đó.

Để nhập gói cấu hình, chọn **Import a configuration file**. Trang **Import & Export** cho phép bạn [đối chiếu tài nguyên](governance.md) trước khi áp dụng vào draft.

## Làm việc trong Project IDE

Chọn **Open IDE** trên thẻ project. Trong Workbench, nút **Open IDE** cũng xuất hiện ở trang tổng quan workspace khi bạn có quyền sửa và draft chưa chờ phê duyệt.

| Khu vực | Thao tác |
|---|---|
| Explorer | Mở `init.yaml` và các file trong `concepts/`, `relationships/`, `mappings/`, `metrics/`, `value_types/` hoặc `.agent/`. |
| **Concept** | Theo dõi thanh bước và kiểm tra sơ đồ concept. |
| **Mapping** | Chọn concept cần ánh xạ, rồi cấu hình bảng, cột và khóa. |
| Editor | Sửa YAML hoặc dùng giao diện biểu mẫu nếu file hỗ trợ. |
| **Problems** | Mở issue có vị trí trong file, rồi xem lỗi hoặc cảnh báo tại dòng tương ứng. |

Menu **Actions** có **Validate**, **Compile**, **Graph**, **Download zip**, **Import** và **Publish**. Nút lưu trên header lưu các file đã sửa. Dùng `Ctrl/Cmd+S` để lưu tab đang mở.

:::caution Giới hạn hiện tại

**Import** trong IDE thay toàn bộ file của draft và `init.yaml` bằng nội dung ZIP sau khi bạn xác nhận. Dùng luồng import theo giai đoạn trong Workbench nếu cần đối chiếu từng tài nguyên.

:::

### Theo dõi pipeline dựng concept

1. Chọn bảng trong `init.yaml`, rồi lưu file.
2. Mở **Concept** và chọn **Ask the agent to help**.
3. Theo dõi **Read tables**, rồi dùng **Review profile** để mở `.agent/profile.yaml` và xác nhận cấu trúc.
4. Khi thanh bước hiển thị **Start agent**, nhập hướng dẫn dựng concept.
5. Kiểm tra kết quả ở **Find table relationships**, **Build concepts** và **Mapping**. Chọn checkpoint trong **Build concepts** để xem thay đổi và làm nổi bật concept liên quan.

**Stop now** dừng lượt đang chạy ở mọi pha. **Pause** dừng tại checkpoint trong pha dựng concept. Chọn **Continue** để tiếp tục hoặc **Retry** sau khi một bước thất bại. Nếu danh sách bảng đã đổi, dùng **New run** hoặc lựa chọn chạy lại theo `init.yaml` mới. Lượt mới giữ các concept đã có trong draft.

### Sắp xếp sơ đồ và đọc lỗi

Trong tab **Concept**, dùng **Arrange by** để chuyển giữa **Table kind** và **Business group**. Chế độ nhóm cần ít nhất một business group. Concept thuộc nhiều nhóm xuất hiện ở nhóm đầu tiên theo thứ tự hiển thị, kèm số nhóm còn lại. Concept chưa có nhóm nằm ở **Other**. Chọn concept để xem property và khóa. Khi xóa concept, đọc danh sách tài nguyên liên quan trước khi xác nhận.

**Validate** kiểm tra draft, còn **Compile** đối chiếu với schema nguồn. Issue có vị trí được gạch chân trong editor và đếm theo file ở Explorer. Editor cũng phát hiện lỗi cú pháp YAML khi bạn ngừng gõ. Chọn issue trong **Problems** để đến file và dòng liên quan. Với thay đổi toàn cục như gỡ tài nguyên đang phục vụ, dùng **Version history** để đối chiếu draft với bản đang chạy.

## Phát hành ontology

1. Lưu draft và xử lý lỗi. Trong Workbench, mở **Check & publish**, chọn **Check draft** và xem **Changes on publish**. Trong IDE, chọn **Actions** > **Publish**.
2. Kiểm tra các thay đổi so với bản đang phục vụ. Trong IDE, nếu lỗi chặn duy nhất là gỡ dataset, field hoặc relationship đang dùng, admin có thể xác nhận danh sách tài nguyên rồi publish.
3. Nếu bạn là editor, chọn **Submit for approval** trong Workbench hoặc **Send for approval** trong IDE. Draft chờ duyệt ở chế độ chỉ đọc. Người gửi hoặc admin có thể rút yêu cầu.
4. Nếu bạn là admin, publish draft hợp lệ rồi kiểm tra deployment đã active. Nếu checksum đã đổi, tải lại preview và đọc lại các thay đổi.

## Ontology Assistant và hướng dẫn

:::note Điều kiện

Ontology Assistant cần mô-đun AI Agent, dịch vụ Kapas có model hoạt động và tích hợp với Ontology. Pipeline dựng concept cần cấu hình LLM riêng. Bạn vẫn có thể soạn draft thủ công.

:::

**Ontology Assistant** nằm trong panel AI bên phải IDE. Khi chuyển workspace, IDE mở chat riêng cho workspace mới. Lịch sử chỉ liệt kê chat của workspace đang mở. Bạn có thể yêu cầu agent đọc hoặc sửa file draft, kiểm tra mô hình và chạy SQL chỉ đọc để kiểm tra khóa hoặc join. Kiểm tra các file agent đã sửa trước khi phát hành.

Dán tối đa bốn ảnh vào một tin nhắn. Console thu nhỏ ảnh lớn trước khi gửi. Dừng phản hồi chat không dừng job trên máy chủ. Dùng **Stop now** trên thanh pipeline hoặc **Stop** trong màn dựng metric để dừng job tương ứng.

Nút **?** mở **User guide**. Chọn **Whole tour** hoặc một phần như **Concept**, **Mapping** và **Ontology Assistant**. Tour chỉ chạy khi được mở và dùng các thao tác xem. Mục **File schema** mở tài liệu schema YAML.

## Cấu hình AI

Admin mở **Ontology** > **Settings** > **AI configuration**. Trong nhóm LLM của pipeline, mở **Provider**. Chọn **DeepSeek** để dùng endpoint của nhà cung cấp hoặc **OpenAI-compatible** để nhập **Base URL**. Nhập **Model** và **API key**, chọn **Save configuration** rồi **Test connection**.

Các thiết lập lưu ở trang này ghi đè giá trị triển khai và được áp dụng qua cơ chế làm mới cấu hình của dịch vụ. Dùng **Restore env** để bỏ ghi đè của trường tương ứng.

## Tiếp theo

- [Ánh xạ dữ liệu](mapping.md) cho dataset, khóa và join.
- [Metric](metrics.md) cho công thức và vị trí hiển thị.
- [Dashboard trên dữ liệu ontology](dashboard.md) để dựng trang phân tích trên dữ liệu đã phát hành.
- [Quản trị ontology](governance.md) cho phê duyệt, deployment và rollback.
