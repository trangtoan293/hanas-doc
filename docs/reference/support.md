---
title: Hỗ trợ và bảo trì
sidebar_label: Hỗ trợ và bảo trì
sidebar_position: 4
description: Kênh hỗ trợ, mức độ nghiêm trọng, quy trình xử lý yêu cầu và quy trình bảo trì, vá lỗi cho Hanas Data Platform.
---

Trang này hướng dẫn gửi yêu cầu hỗ trợ, thu thập chẩn đoán và chuẩn bị bảo trì Hanas Data Platform.

:::note Phạm vi cam kết

Hợp đồng dịch vụ quy định thời gian phản hồi, thời gian khôi phục, giờ hỗ trợ và chỉ tiêu uptime.

:::

## Kênh hỗ trợ

Lưu các thông tin được xác nhận khi bàn giao hệ thống trong sổ tay vận hành.

| Hạng mục | Nội dung |
|---|---|
| Kênh mở yêu cầu (hệ thống ticket, email hoặc điện thoại) | Theo hợp đồng dịch vụ |
| Giờ hỗ trợ và ngày nghỉ | Theo hợp đồng dịch vụ |
| Đầu mối của đơn vị bạn | Do đơn vị bạn chỉ định khi bàn giao |
| Đầu mối hỗ trợ của Hanas | Theo hợp đồng dịch vụ |
| Cửa sổ bảo trì | Thoả thuận giữa hai bên |

Ghi mức độ ảnh hưởng, người phụ trách và dấu thời gian trong ticket. Dùng kênh cấp quyền đã được phê duyệt nếu bên hỗ trợ cần truy cập.

## Thông tin cần cung cấp

Đính kèm các thông tin sau trong ticket.

| Thông tin | Nội dung cần có |
|---|---|
| Người liên hệ | Họ tên, đơn vị, email hoặc số điện thoại |
| Môi trường | Tên bản triển khai, cụm, namespace và mô-đun đang bật |
| Thời điểm | Lúc bắt đầu, tần suất và lần gần nhất xảy ra |
| Ảnh hưởng | Dịch vụ, dataset, pipeline hoặc nhóm người dùng bị ảnh hưởng |
| Triệu chứng | Thông báo lỗi, mã job, mã chạy pipeline hoặc dbt |
| Đã thử | Các thao tác đã làm và kết quả |
| Phiên bản | Tag hoặc digest image, xem [Thành phần và phiên bản](components-and-versions.md) |
| Bằng chứng | Gói chẩn đoán, log, ảnh chụp màn hình, đã che secret và dữ liệu nhạy cảm |

Với truy vấn chậm hoặc lỗi, đính kèm mã job và profile. Xem [Lịch sử job](../query/jobs.md) và [Xử lý sự cố](../operate/troubleshooting.md).

Chạy lệnh sau từ thư mục bộ cài. Thay `my-deployment` bằng tên bản triển khai. Với môi trường mặc định, chạy script mà không đặt `HANAS_DEPLOYMENT`.

```bash
HANAS_DEPLOYMENT=my-deployment tools/collect-diagnostics.sh
```

Script tạo tệp `.tar.gz` gồm phiên bản công cụ, trạng thái node, thông tin release và dữ liệu từ các namespace được thu thập. Mở `SUMMARY.md` trong gói để xem workload chưa sẵn sàng, Job lỗi và event cảnh báo.

:::caution Giới hạn hiện tại

Script che các giá trị và mẫu bí mật mà nó nhận diện được. Kiểm tra `SUMMARY.md`, log và tệp chẩn đoán trước khi gửi. Xóa thông tin định danh, URL nội bộ và giá trị nhạy cảm còn sót.

:::

## Mức độ nghiêm trọng

| Mức | Tiêu chí | Ví dụ |
|---|---|---|
| Mức 1, nghiêm trọng | Hệ thống production ngừng hoàn toàn hoặc một phần lớn. ảnh hưởng diện rộng hoặc có sự cố bảo mật. | Mất truy cập nền tảng hoặc nghi ngờ rò rỉ dữ liệu. |
| Mức 2, cao | Một chức năng production lỗi, workaround hạn chế. | Pipeline chính thất bại liên tục. query không phục vụ được một nhóm người dùng lớn. |
| Mức 3, bình thường | Suy giảm một phần nhưng chưa chặn nghiệp vụ quan trọng. | Một dataset chạy chậm. một connector lỗi, có thể chạy bù. |
| Mức 4, yêu cầu | Câu hỏi, yêu cầu cấu hình hoặc thay đổi không khẩn cấp. | Xin hướng dẫn, đề xuất tối ưu. |

Hợp đồng quy định thời gian xử lý theo mức độ. Báo ngay sự cố bảo mật cho đầu mối quản lý.

## Quy trình xử lý yêu cầu

```mermaid
flowchart TD
  A["Gửi yêu cầu"] --> B["Kiểm tra thông tin và phân loại mức"]
  B -->|"Thiếu thông tin"| A
  B --> C["Phân tích từ xa"]
  C -->|"Khắc phục được"| F["Kiểm tra sau xử lý"]
  C -->|"Cần chuyên gia"| D["Chuyển cấp cao hơn"]
  D --> F
  F --> G["Báo cáo kết quả và nguyên nhân"]
  G --> H["Bạn xác nhận và đóng ticket"]
```

1. Bên hỗ trợ kiểm tra đủ thông tin, xác định dịch vụ và mức độ nghiêm trọng, rồi xác nhận ticket.
2. Kiểm tra trạng thái dịch vụ, cảnh báo, thay đổi gần đây và phạm vi ảnh hưởng.
3. Chuyển cấp cao hơn khi cần chuyên gia, lỗi lặp lại, nghi ngờ mất dữ liệu hoặc bảo mật, hoặc cần thay đổi hạ tầng.
4. Mọi thay đổi trên production có bản ghi thay đổi, phương án quay lui, người phê duyệt và bước kiểm tra sau thay đổi.
5. Biện pháp tạm thời (workaround) phải nêu rõ rủi ro, thời hạn dùng và hành động khắc phục gốc.
6. Ghi nguyên nhân, phạm vi, thời gian gián đoạn và biện pháp phòng ngừa. Xác nhận kết quả trước khi đóng ticket.

## Quy trình bảo trì

Ghi lại thay đổi, người thực hiện, người phê duyệt và kết quả kiểm tra cho mỗi đợt bảo trì.

| Chu kỳ tham chiếu | Nội dung chính |
|---|---|
| Hàng ngày | Trạng thái dịch vụ, job và pipeline lỗi, dung lượng lưu trữ, cảnh báo, bản sao lưu gần nhất. |
| Hàng tuần | Hàng đợi và retry, tình trạng bảng Iceberg (tệp nhỏ, snapshot), log nạp dữ liệu. |
| Hàng tháng | Kiểm tra tổng thể, xu hướng dung lượng và hiệu năng, rà soát quyền, hạn của chứng chỉ và secret, thử khôi phục mẫu. |
| Hàng quý | Diễn tập khôi phục theo phạm vi, rà soát capacity và RBAC. |
| Theo yêu cầu | Tối ưu, nâng cấp phiên bản, mở rộng nguồn, xử lý cảnh báo. |

Điều chỉnh lịch tham chiếu theo hợp đồng, tốc độ tăng dữ liệu và lịch vận hành.

:::note Điều kiện

Nếu bộ cài triển khai PostgreSQL cho dbt runner, CronJob mặc định tạo bản dump hằng đêm trên PVC riêng. Xem [Sao lưu và khôi phục](../operate/backup-recovery.md) để kiểm tra bản dump và lưu bản sao ngoài cụm.

:::

### Các bước bảo trì

1. Xác định phạm vi, rủi ro, cửa sổ bảo trì và tiêu chí thành công.
2. Kiểm tra bản sao lưu, điểm khôi phục, quyền truy cập, cấu hình và phương án quay lui.
3. Thông báo lịch và phạm vi ảnh hưởng cho các bên liên quan.
4. Thực hiện theo checklist và ghi thời điểm cùng kết quả. Giữ giá trị secret trong kho đã được phê duyệt.
5. Kiểm tra trạng thái dịch vụ, đăng nhập, truy vấn, lịch chạy và quyền. Xem [Kiểm tra sức khỏe và giám sát](../operate/health-checks.md).
6. Cập nhật bản ghi thay đổi, báo cáo và các việc còn lại.

:::caution Giới hạn hiện tại

Không xoá object, snapshot hoặc bảng production khi chưa có bản sao lưu, phê duyệt và kế hoạch phục hồi. Các tác vụ như expire snapshot, xoá file mồ côi và compaction phải chạy theo chính sách đã chốt.

:::

## Quy trình vá lỗi và cập nhật phiên bản

Khi vá lỗi hoặc nâng image, ghi tên bản triển khai và tag hoặc digest cần áp dụng. Dùng helmfile để xem thay đổi và áp dụng cấu hình đã duyệt.

1. Đọc ghi chú thay đổi và, nếu có, cảnh báo về migration hoặc biến môi trường mới từ đội phát triển.
2. Sao lưu datastore, PVC, object storage và khoá mã hoá liên quan. Xem [Sao lưu và khôi phục](../operate/backup-recovery.md).
3. Thử trên môi trường tách biệt với dữ liệu đại diện, kiểm tra cả luồng đăng nhập, truy vấn và chạy lịch.
4. Cập nhật tag hoặc digest image, xem `helmfile diff` và để người phụ trách phê duyệt.
5. Áp dụng trong cửa sổ bảo trì, theo dõi migration và trạng thái release.
6. Kiểm tra sau nâng cấp. Nếu có sự cố, chọn phương án quay lui theo [Nâng cấp và rollback](../operate/upgrade.md).

Một số phiên bản có migration một chiều, nên quay lui image có thể cần kèm khôi phục dữ liệu. Hãy ghi lại danh sách tag hoặc digest trước và sau cập nhật, theo [Thành phần và phiên bản](components-and-versions.md).

## Báo cáo bảo trì

Ghi kỳ báo cáo, phạm vi, chỉ số vận hành, kết quả sao lưu, sự cố và việc cần làm theo mức ưu tiên. Lưu báo cáo cùng xác nhận của hai bên trong hệ thống ticket hoặc kho tài liệu đã được phê duyệt.

## Tiếp theo

- [Xử lý sự cố](../operate/troubleshooting.md).
- [Nâng cấp và rollback](../operate/upgrade.md).
- [Thành phần và phiên bản](components-and-versions.md).
