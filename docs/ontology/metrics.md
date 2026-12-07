---
title: Metric
sidebar_label: Metric
sidebar_position: 4
description: Định nghĩa metric simple, advanced và so sánh kỳ, hiểu additivity, time semantics và nơi metric hiển thị trong Explore.
---

Metric là chỉ số nghiệp vụ có tên, mô tả, đơn vị và cấu hình thực thi, ví dụ tổng dư nợ hay tỷ lệ nợ xấu. Trang này dành cho tác giả ontology cần định nghĩa chỉ số chuẩn và cho người dùng muốn hiểu số liệu hiển thị.

Metric là bước tùy chọn trong [Ontology Workspace](workspace.md). Object type vẫn phát hành được khi chưa có metric.

## Các loại metric

Trong manifest, metric khai báo `kind` là `simple` hoặc `advanced`.

| Loại | Cấu trúc | Ví dụ |
|---|---|---|
| `simple` | Một phép tổng hợp trên cột của bảng nguồn: đếm, tổng, trung bình, nhỏ nhất, lớn nhất, hoặc đếm giá trị khác nhau. | Tổng số dư của các tài khoản tiền gửi. |
| `advanced` | Biểu thức ANSI SQL trên các cột đã cấu hình, hoặc dạng so sánh theo kỳ. | Dư nợ nhóm 3 trở lên chia tổng dư nợ. |

Các loại cũ `ratio` và `derived` vẫn đọc được nhưng được chuyển thành `advanced`, vì trước đây chúng tạo ra hai định nghĩa cho cùng một metric và chỉ một định nghĩa có hiệu lực. Nay biểu thức là nguồn sự thật duy nhất.

Với dạng **so sánh theo kỳ** (`Period comparison`), biểu thức phải có dạng `X / LAG(X) OVER (PARTITION BY … ORDER BY <cột thời gian>) - 1`. Hệ thống chỉ nhận đúng dạng này và cần khai báo time policy.

## Additivity

Additivity cho biết có thể cộng metric theo một chiều phân nhóm hay không. Đây là giá trị **hệ thống suy ra**, không phải trường nhập tay: bản manifest mới bỏ qua giá trị `additivity`, `time_aggregation` và `time_dimension` do người viết khai, vì chúng từng mâu thuẫn với cấu hình thực thi ở phần lớn metric.

| Giá trị | Ý nghĩa |
|---|---|
| `additive` | Cộng được theo các chiều nghiệp vụ, ví dụ tổng số dư theo chi nhánh. |
| `semi_additive` | Cộng được theo chiều nghiệp vụ nhưng không cộng theo thời gian; lấy giá trị cuối kỳ, đầu kỳ hoặc trung bình. |
| `non_additive` | Không cộng được, ví dụ trung bình, đếm duy nhất và tỷ lệ. |

Khi compile, count, sum, min, max thường và aggregate có điều kiện được xếp là additive theo chiều nghiệp vụ. Average, distinct count, phép tính số học, so sánh kỳ và tỷ lệ được xếp là non-additive. Nếu time policy chốt một mốc thời gian (`latest`, `selected_date`, `period_end`), nhóm additive trở thành semi-additive với cách gộp thời gian là `last`.

Đừng cộng các cửa sổ chồng lấn như MTD và YTD, và đừng coi min hoặc max là phép cộng.

## Time semantics

Metric có cấu hình thời gian riêng, ngoài date policy của object type.

| `as_of_policy` | Cách chọn dữ liệu |
|---|---|
| `latest` | Snapshot mới nhất. |
| `selected_date` | Snapshot của ngày người dùng chọn; cần có ngày. |
| `period_end` | Snapshot không sau ngày yêu cầu, hoặc mới nhất nếu không chọn ngày. |
| `wtd`, `mtd`, `qtd`, `ytd`, `itd` | Khoảng từ đầu tuần, tháng, quý, năm hoặc từ đầu đến ngày chọn. |

Khi không có ngày, các policy tích lũy không tự thêm khoảng lọc. Metric cũng có thể cấu hình so sánh `growth_rate` với `previous_snapshot` và `partition_by`.

## Cấu hình thực thi

Execution của metric gồm các lựa chọn sau.

1. Chọn một hoặc nhiều bảng nguồn. Bảng đầu tiên neo phép tính; cột của các bảng sau phải ghi rõ tên bảng.
2. Chọn cột xác định nhóm tính toán (`source_grain`) và cột xác định mỗi dòng kết quả (`result_grain`) nếu khác nhóm tính toán.
3. Chọn chế độ `direct` hoặc `aggregate_then_join`.
4. Khai báo trường được phép kế thừa filter từ ngữ cảnh. Metric không tự nhận mọi filter của danh sách.
5. Chọn time dimension và `as_of_policy`.
6. Chọn chế độ thực thi: **Bắt buộc** (lỗi công thức chặn publish), **Tuỳ chọn** (bỏ qua nếu công thức lỗi) hoặc **Chỉ khai báo** (chỉ nằm trong danh mục).

Mỗi metric còn khai báo được các dimension được phép cắt theo và các grain thời gian được phép gộp. Dimension trỏ tới cột không có trong bảng nguồn bị bỏ kèm cảnh báo, không làm hỏng metric.

## Các bước tạo metric

1. Mở **Open Build** của project, rồi mở **Metrics**.
2. Chọn **Thêm chỉ số**, nhập tên kỹ thuật, tên hiển thị, mô tả và đơn vị.
3. Chọn loại metric và khai báo công thức: dùng trình tạo công thức cho phép tổng hợp, hoặc chuyển sang **Advanced SQL** để viết biểu thức.
4. Trong **Nguồn & vị trí hiển thị**, chọn bảng nguồn, nhóm tính toán, time policy và nơi hiển thị.
5. Chọn **Kiểm tra**, sau đó xem **Xem trước cách tính** để đọc các bước tính và kết quả kiểm.
6. Lưu chỉ số vào draft và đi tiếp tới trang **Kiểm tra & xuất bản** (nhãn tiếng Anh **Check & publish**) để gửi duyệt hoặc publish.

Trong Project IDE, chỉ số do agent soạn nằm ở file `.agent/metrics.yaml`. Mở file này để xem danh sách yêu cầu, bấm **Dựng** để agent dựng công thức, kiểm và ghi từng chỉ số vào `metrics/`. Nút **Dừng** giữ các chỉ số đã dựng xong và bỏ chỉ số đang dựng.

## Trạng thái và nơi hiển thị

Metric không biên dịch được thành kế hoạch thực thi có trạng thái `catalog_only`: nó xuất hiện trong catalog nhưng không tính ra giá trị. Chỉ metric `executable` mới tính được.

**Placement** quyết định metric xuất hiện ở đâu: danh sách record hoặc trang chi tiết record, kèm bộ lọc được kế thừa và trải nghiệm hiển thị. Người dùng thấy metric trong [Khám phá đối tượng](explore.md).

Phần **Cấu hình dùng chung** của Metrics áp một ngày chốt sổ mặc định và thứ tự metric cho mọi bảng hiển thị. Để trống ngày chốt sổ thì metric dùng dữ liệu của ngày gần nhất.

Ứng dụng tích hợp gọi aggregate metric hoặc metric của một record qua [Ontology API](../develop/ontology-api.md), hoặc dùng metric đã đặt tên trong [Query DSL](../develop/ontology-query-dsl.md).

## Giới hạn

:::caution Giới hạn hiện tại

- Dimension chỉ lấy cột của chính bảng nguồn; chưa mô hình hoá dimension đi qua join hoặc phân cấp.
- Khi chia, mẫu số có thể bằng 0 thì phải tự bọc `NULLIF` trong biểu thức advanced.
- Metric chưa chạy được vẫn hiện trong catalog kèm lý do; nó không tự sửa công thức.

:::

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Metric có trong catalog nhưng không có giá trị | Kiểm tra trạng thái `catalog_only` và chế độ thực thi; sửa lỗi trong phần xem trước cách tính. |
| Tổng theo thời gian sai | Kiểm tra additivity suy ra và `as_of_policy`; không cộng snapshot nhiều ngày. |
| Filter của danh sách không ảnh hưởng metric | Khai báo trường được kế thừa filter trong context. |
| Công thức advanced không biên dịch | Đối chiếu cột với bảng nguồn; chỉ dùng phép tổng hợp, số học và so sánh được hỗ trợ. |
| So sánh theo kỳ bị từ chối | Viết đúng dạng `X / LAG(X) OVER (…) - 1` và khai báo cột thời gian. |
| Dimension bị bỏ | Cột dimension không có trong bảng nguồn; chọn cột khác hoặc sửa nguồn. |

## Tiếp theo

- [Ánh xạ dữ liệu](mapping.md) cho dataset và khóa.
- [Khám phá đối tượng](explore.md) để xem metric trên record.
- [Dashboard trên dữ liệu ontology](dashboard.md) để đưa chỉ số lên trang phân tích.
- [Quản trị ontology](governance.md) để phát hành.