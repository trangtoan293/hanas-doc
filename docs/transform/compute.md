---
title: Compute — Spark, notebook và streaming
sidebar_label: Compute
sidebar_position: 4
description: Phát triển trên Apache Spark, chạy notebook, pipeline khai báo và streaming job, rồi theo dõi kết quả và tài nguyên trong Hanas Console.
---

**Compute Engine** trong Hanas Data Platform là dịch vụ riêng chạy Apache Spark trên Kubernetes. Trang này hướng dẫn data engineer phát triển mã trong Hanas Console, chạy thử trên Spark và vận hành công việc theo lịch hoặc liên tục.

## Khái niệm

| Công việc | Môi trường thực thi |
|---|---|
| Chạy cell notebook, **Run selection** hoặc xem trước dữ liệu bảng | Phiên Spark của bạn trong project. |
| Chạy pipeline khai báo hoặc tệp PySpark ở môi trường phát triển | Phiên Spark hoặc driver riêng, theo lựa chọn trong workspace. |
| Chạy test, chạy production, đặt lại checkpoint, chạy theo lịch hoặc qua bước Spark trong Pipeline | Driver riêng cho lần chạy. |
| Streaming job | Driver riêng chạy liên tục, có phiên bản mã và checkpoint riêng. |

Project lưu tệp Python, SQL, notebook, cấu hình và thư viện. Trong pipeline khai báo, quan hệ giữa các dataset quyết định thứ tự thực thi.

```mermaid
flowchart LR
    A["Hanas Console"] --> B["Dịch vụ Compute"]
    B --> C["Spark Operator"]
    C --> D["Spark driver"]
    D --> E["Spark executor"]
    D --> F["Iceberg catalog"]
```

## Điều kiện cần

:::note Điều kiện

Quản trị viên bật mô-đun Compute trong bản triển khai Helm. Mô-đun này cần dbt runner, Spark Operator, image Spark và image Compute. Admission policy của chart cần Kubernetes 1.30 trở lên khi được bật. Để đọc hoặc ghi bảng Iceberg, bản triển khai cần catalog và quyền truy cập kho lưu trữ tương ứng.

Để chạy Spark, bạn cần `dbt-editor` và `compute-user` hoặc các role cao hơn tương ứng, cùng mức **Can run** trên project. `compute-admin` quản lý cài đặt và kích thước tài nguyên của project. Để khởi động streaming job, cần checkpoint root bền vững dạng `s3a://` do quản trị viên cấu hình tại **Compute settings** → **Spark** → **Stream checkpoints (s3a://)** hoặc trong cấu hình triển khai.

:::

## Tạo project và chạy Spark

1. Mở **Compute Engine** → **Projects**, rồi chọn **New project**.
2. Chọn **Pipeline template** để bắt đầu từ mẫu hoặc **Git repository** để clone mã. Với kho riêng tư, nhập thông tin xác thực HTTPS hoặc SSH.
3. Điền **Project name**, rồi chọn **Create project**.
4. Mở `README.md` nếu dùng mẫu. Đặt mã pipeline trong `transformations/`, mã khám phá trong `explorations/` và test trong `tests/`.
5. Chạy **Run pipeline** hoặc mở tệp PySpark độc lập và chọn **Run file**. Dùng khung catalog để kiểm tra bảng và namespace trước khi ghi dữ liệu.

Trang đầu có **Projects** và **Runs**. Người có role chạy Compute còn thấy **Streaming jobs** và **Spark sessions**. **Cluster and limits** hiển thị thông tin cụm và giới hạn tài nguyên. Dùng nút **?** để mở lại tour của màn hình, hoặc **User guide** trên trang đầu để xem hướng dẫn theo tác vụ.

| Lựa chọn chạy | Kết quả |
|---|---|
| **Run pipeline** | Cập nhật pipeline vào namespace phát triển. |
| **Run with full table refresh** | Yêu cầu tính lại dataset từ đầu theo cấu hình làm mới toàn bộ. |
| **Run with different settings** | Thay tham số hoặc chọn làm mới toàn bộ hay chạy production cho lần chạy này. |
| **Refresh selected datasets** | Giới hạn lần cập nhật vào các dataset đã chọn. |
| **Dry run** | Kiểm tra mã và quan hệ phụ thuộc mà không đọc hoặc ghi dữ liệu. |
| **Run tests** | Chạy pytest trong `tests/`, với namespace riêng cho bảng do test ghi. |
| **Run in production** | Ghi vào namespace production. Compute yêu cầu quyền quản lý project và xác nhận. |

Khi cấu hình luồng ghi theo namespace mặc định, project dùng hậu tố `__dev` cho môi trường phát triển. Mã chỉ định đầy đủ catalog và namespace sẽ truy cập bảng theo tên đó. Mỗi project chỉ chạy một lần cập nhật pipeline tại một thời điểm.

### Phiên Spark và hàng đợi

Trong ô chọn Spark, **A new driver for each run** mở driver riêng. **My Spark session** tái sử dụng phiên của bạn cho lần chạy phát triển phù hợp. Đây là luồng khởi động sớm của **Fast start**: workspace có thể chuẩn bị driver khi bạn chọn phiên hoặc chuẩn bị chạy. Trình duyệt lưu lựa chọn theo project. Thời gian tự dừng khi rảnh do quản trị viên cấu hình.

Khi thiếu chỗ trong quota cụm, lần chạy cần driver mới có thể chờ ở trạng thái **Waiting for room**. Hàng đợi ưu tiên lịch và Pipeline, sau đó đến lần chạy tương tác và cuối cùng là bảo trì bảng. Dùng **Stop** để hủy lần đang chờ mà bạn đã khởi động. Lần chạy vượt tổng quota bị từ chối ngay. Nếu hết hạn chờ, lần chạy kết thúc với lý do trong chi tiết run.

### Kết quả, log và Spark UI

Mở **Runs** và chọn một lần chạy để xem trang chi tiết, gồm người chạy, lỗi, bảng đã ghi, chất lượng dữ liệu và thông tin thực thi. Trong workspace, **Issues** trỏ tới vị trí lỗi khi có thông tin dòng. **Output** lọc log theo mức và nguồn, cho phép chọn **Driver** hoặc **Executor** và tải log khi quản trị viên cho phép.

**Run again** dùng mã hiện tại của project cùng loại lần chạy, tệp, tham số và target đã ghi nhận. Với pipeline lỗi đủ điều kiện, **Refresh failed tables** giới hạn lần chạy lại vào các bảng lỗi. **Spark UI** mở giao diện driver đang chạy, kể cả driver của phiên Spark nếu lần chạy dùng phiên. Sau khi driver dừng, lịch sử Spark phụ thuộc vào cấu hình Spark History Server.

## Notebook

1. Mở hoặc tạo tệp `.ipynb` trong **Files**.
2. Chọn **Connect** để mở phiên Spark. Notebook có sẵn đối tượng `spark`.
3. Dùng **Shift+Enter** để chạy cell và chuyển tiếp, hoặc **Ctrl+Enter** để chạy tại chỗ. **Run all** dừng ở cell lỗi đầu tiên.
4. Mở **Variables** để xem biến của kernel. Dùng `display(df)` để xem DataFrame dưới dạng bảng hoặc biểu đồ.
5. Chọn **Clear state** để đặt lại kernel của notebook. Dùng **Stop** khi muốn đóng cả phiên Spark và giải phóng tài nguyên.

Các notebook trong cùng phiên có kernel Python riêng và dùng chung tài nguyên Spark. **Run the notebook as a job…** chạy bản notebook đã lưu trên driver riêng, với giá trị widget bạn chọn.

Avatar trên tab cho biết ai đang mở cùng tệp. Tệp văn bản hỗ trợ cùng sửa theo ký tự. Notebook báo xung đột khi có bản lưu mới trên máy chủ để bạn chọn **Load theirs**, **Keep mine** hoặc **Save as copy**. **Version history** giữ tối đa 100 phiên bản mỗi tệp và gộp các lần lưu liên tiếp trong năm phút từ cùng người và cùng tab. Với notebook lớn, lịch sử có thể bỏ output hoặc bỏ qua bản lưu vượt giới hạn.

## Pipeline khai báo và chất lượng dữ liệu

Khai báo dataset bằng `@dp.materialized_view`, `@dp.table` hoặc tệp SQL trong thư mục transformation. Với Python, tên hàm là tên dataset và tham chiếu `spark.table("dataset")` giúp pipeline xác định dependency.

Mở chi tiết dataset và chọn **Add check** nếu bạn có quyền sửa. Compute lưu điều kiện vào `expectations.yml`. Bạn cũng có thể chỉnh tệp trực tiếp, ví dụ kiểm tra cột `account_id` của dataset `daily_balance`.

```yaml
daily_balance:
  account_id_present:
    expect: account_id IS NOT NULL
    on_fail: fail
```

| `on_fail` | Xử lý khi vi phạm |
|---|---|
| `warn` | Ghi cảnh báo và giữ kết quả ghi. |
| `fail` | Báo lỗi và cố hoàn nguyên những bảng Iceberg do lần chạy cập nhật, hoặc xóa bảng mới do lần chạy tạo. |
| `drop` | Với điều kiện được hỗ trợ trên dataset Python, loại dòng vi phạm trước khi ghi và đưa chúng vào bảng `<dataset>__dropped`. Với `unique`, chế độ này chỉ cảnh báo. |

:::caution Giới hạn hiện tại

Hoàn nguyên sau khi ghi diễn ra theo từng bảng. Bảng streaming giữ dữ liệu vì checkpoint đã tiến. View, bảng ngoài Iceberg hoặc bảng không hoàn nguyên được có thể giữ kết quả đã ghi. Kiểm tra **Data quality** để biết bảng nào đã hoàn nguyên, bảng nào giữ dữ liệu và thao tác nào lỗi.

:::

Khi làm mới một phần pipeline, một check phát hiện vi phạm trên bảng không được ghi trong lần chạy này chỉ tạo cảnh báo nếu Compute xác định được bảng không đổi. Lỗi khi thực thi chính check có chế độ `fail`, chẳng hạn tên cột sai, vẫn làm lần chạy thất bại.

## Streaming job

Dùng streaming job cho Structured Streaming chạy liên tục. Dùng streaming table trong pipeline nếu muốn xử lý theo từng đợt rồi dừng. Stream mở trong notebook phục vụ thử nghiệm và dừng cùng phiên Spark.

1. Mở **Streaming jobs** và chọn **New streaming job**.
2. Nhập tên và kiểm tra **Writes to**. Job mới mặc định dùng **Development tables**, với hậu tố `__dev` cho namespace đích.
3. Chọn mã riêng của job từ mẫu Python hoặc SQL, hoặc trỏ đến tệp trong project. Mẫu CDC chỉ có cho Python.
4. Kiểm tra catalog và namespace, rồi đặt chính sách khởi động lại và ngưỡng cảnh báo nếu cần.
5. Chọn **Create**, mở job và chọn **Start**. Hộp xác nhận xuất hiện khi lần khởi động chuyển sang ghi production.
6. Mở **Overview** để theo dõi tiến độ từng query, ví dụ tốc độ xử lý, thời gian batch và offset tồn đọng nếu nguồn báo số liệu.

Trong **Code & versions**, **Save version** lưu một bản mã độc lập với bản nháp. Chọn **Restart** để tiếp tục với mã mới, hoặc **Run this version** để chạy lại một bản đã lưu với checkpoint hiện tại. Cấu hình webhook trong **Settings** để nhận cảnh báo tiến độ, độ trễ hoặc thời gian batch theo ngưỡng.

Job lỗi có thể tự khởi động lại từ checkpoint theo chính sách đã đặt. State không tương thích có thể làm job dừng ngay. Khi job đã dừng, **Reset checkpoint** tạo checkpoint mới. Vị trí bắt đầu đọc lại phụ thuộc vào nguồn và cấu hình, nên bảng đích có thể nhận dữ liệu trùng. Dừng job trước khi xóa. Bảng đích được giữ lại và hộp thoại xóa cho phép chọn xóa cả dữ liệu checkpoint. Khi đầy số suất streaming, yêu cầu khởi động bị từ chối.

## dbt, lịch chạy và quản trị

:::note Điều kiện

Để chạy dbt trên Spark, quản trị viên dbt gắn connection **Compute Engine (Spark)** vào project hoặc target. Để điều phối Spark cùng các bước khác trong một lịch, bản triển khai cần mô-đun Pipeline.

:::

Lệnh như `dbt build` chạy trong Spark driver riêng. **Compile**, **Preview**, truy vấn, **Explain query plan** và tạo tài liệu chờ phiên Spark của người gọi sẵn sàng. Target `prod` hoặc `production` dùng namespace chính. Các target khác dùng namespace có hậu tố `__dev`. Xem [dbt Studio](dbt-studio.md) để cấu hình connection và target.

**Schedule** tạo một Pipeline với bước Spark chạy pipeline khai báo hoặc một tệp vào production. Kiểm tra múi giờ và lần chạy tiếp theo trong hộp thoại. Bước Spark chạy dưới danh tính người sở hữu Pipeline. Trong hộp thoại Compute, chủ lịch hoặc `dbt-admin` có thể sửa, tạm dừng hoặc xóa lịch. Mở Pipeline để sửa lịch có nhiều bước Spark cùng project.

**Usage** cho quản trị Compute xem toàn cụm và cho người có quyền quản lý xem các project của họ. Báo cáo tính core-giờ và GiB-giờ từ kích thước yêu cầu và thời gian chạy, có thể xuất CSV. Khi đã cấu hình đơn giá, báo cáo thêm chi phí ước tính.

| Tab trong **Compute settings** | Cài đặt |
|---|---|
| **Limits** | Quota, số lần chạy đồng thời, thời gian chờ hoặc rảnh, số streaming job và ngưỡng cảnh báo. |
| **Network & packages** | Truy cập mạng, kho mirror, tải log và xuất project. |
| **Spark** | Image, timeout, checkpoint root và thuộc tính Spark. |
| **Catalogs** | Kết nối lakehouse, lưu theo từng catalog. |
| **Logs & maintenance** | Thời hạn giữ log, lịch sử bảng và khung bảo trì. |
| **Cost & usage** | Đơn giá dùng để ước tính chi phí. |

:::caution Giới hạn hiện tại

Ngay cả `compute-admin` cũng bị chặn khi sửa các khóa Spark được bảo vệ, gồm cấu hình Kubernetes, kích thước driver và executor, classpath, catalog, S3 và khóa liên quan credential. Cài đặt bổ sung chỉ nhận khóa `spark.*` hợp lệ và từ chối giá trị chứa `${...}` hoặc `$(...)`. Ở cấp project, **Environment** chỉ cho sửa nhóm khóa tinh chỉnh được phép.

:::

## Chia sẻ và xóa project

Dùng **Share** để cấp một trong bốn mức **Can view**, **Can run**, **Can edit** và **Can manage**. Role của người nhận vẫn giới hạn thao tác. Chủ project và quản trị Compute có quyền quản lý.

Để xóa project, người có **Can manage** và role dbt cho phép sửa chọn **Delete project…** từ menu thẻ project. Compute dừng lần chạy và phiên đang hoạt động trước khi xóa. Các bảng lakehouse vẫn được giữ. Nếu streaming job đang dùng mã của project, hãy dừng job trước.

## Xử lý sự cố

| Hiện tượng | Cách kiểm tra |
|---|---|
| Không thấy Compute hoặc không chạy được | Kiểm tra mô-đun, role dbt, role Compute và quyền trên project. |
| Lần chạy chờ lâu | Xem hàng đợi, quota và thông báo về node Kubernetes trong chi tiết lần chạy. |
| Streaming job không khởi động | Kiểm tra checkpoint root và số suất streaming còn trống. |
| Không thấy log hoặc **Spark UI** | Kiểm tra role Compute. Giao diện Spark trực tiếp cần driver đang chạy. |
| Lỗi sau khi cài thư viện | Xem log cài gói trong **Output** và kiểm tra kho mirror trong **Network & packages**. |

:::caution Giới hạn hiện tại

Spark truy cập lakehouse theo danh tính của catalog đã cấu hình. Row access và masking của Federated Query không được áp dụng khi Spark đọc tệp trực tiếp. Bước Spark trong Pipeline hiện cần danh tính người dùng.

:::

## Tiếp theo

- [Điều phối nhiều bước bằng Pipeline](pipelines.md).
- [Chạy, kiểm thử và lập lịch dbt](dbt-runs.md).
- [Phân quyền dữ liệu](../govern/access-control.md).
- [Bảng Iceberg](../query/iceberg-tables.md).
