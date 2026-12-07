---
title: Phân quyền dữ liệu
sidebar_label: Phân quyền dữ liệu
sidebar_position: 5
description: Các miền quyền trong Hanas Data Platform, nơi cấu hình từng loại quyền, grant trên Federated Query, row access policy và column masking.
---

Hanas Data Platform áp dụng quyền ở từng thành phần. Trang này giúp quản trị viên xác định nơi cấp quyền ứng dụng, cấp quyền trên đối tượng và giới hạn dữ liệu theo hàng hoặc cột.

## Các miền quyền

| Miền | Quyết định điều gì | Cơ chế |
|---|---|---|
| Danh tính | Người dùng thuộc group và role nào. | Keycloak và **User Administration** trong Hanas Console. |
| Federated Query | Ai được đọc, ghi hoặc quản lý source, folder, bảng, view hay function. | Object grant theo user hoặc role. |
| Hàng và cột | Người dùng thấy hàng nào hoặc giá trị nào của cột. | Row access policy và column masking. |
| Hanas Catalog | Ai xem, chỉnh sửa hoặc thu thập metadata. | Role Data Governance và quyền xem tài sản. |
| dbt | Ai xem, sửa và chạy project. | Role dbt và quyền trên từng project. |
| Compute | Ai sử dụng Compute và chạy project Spark. | Role Compute và quyền trên từng project. |
| Ingestion | Ai sử dụng connection hoặc chạy và quản lý luồng nạp. | Quyền sở hữu connection và quyền trên từng luồng. |
| Analytics | Ai dùng dashboard và dataset BI. | Role Superset ánh xạ từ Keycloak. |
| Ontology | Ai mở và quản lý tài nguyên ontology. | Role Ontology và các quyền của ứng dụng. |

Đồng bộ thành viên role từ Keycloak sang Federated Query cập nhật membership. Cấu hình object grant, quyền Analytics và quyền lưu trữ ở các thành phần tương ứng.

## Cấu hình ở đâu

| Việc cần làm | Nơi thực hiện |
|---|---|
| Quản lý user, group và role | **Settings**, sau đó **User Administration**. Xem [Quản lý người dùng, group và role](../operate/user-management.md). |
| Cấp quyền trên bảng, view hoặc folder | Giao diện quản lý quyền của đối tượng hoặc SQL `GRANT`. |
| Gắn row access policy hoặc column masking | Dùng `ALTER TABLE` hoặc `ALTER VIEW` trong **SQL Studio**. |
| Cấp role Data Governance | Gán realm role hoặc client role trên client Data Governance trong Keycloak. |
| Cấp quyền dbt hoặc Compute | Gán role Keycloak rồi kiểm tra quyền trên project tương ứng. |
| Ánh xạ role Analytics | Cấu hình ánh xạ từ Keycloak trong bản triển khai Superset. |

:::note Điều kiện

Trong **Settings**, mở **User Administration** rồi chọn **Roles**. Để tạo, sửa hoặc xóa role, token cần quyền `manage-realm` với realm role hoặc `manage-clients` với client role. Role `realm-admin` đáp ứng cả hai. Console vô hiệu hóa các nút tương ứng và hiển thị quyền còn thiếu.

:::

## Hanas Catalog

:::note Điều kiện

Bản triển khai cần bật mô-đun Data Governance. Hanas Catalog xét role từ realm hoặc client Data Governance đã cấu hình và lấy mức cao nhất. Nếu token chưa có role tương ứng, catalog dùng mức viewer. Admin của Federated Query có mức admin Data Governance.

:::

| Chức năng | `data-governance-viewer` | `data-governance-editor` | `data-governance-admin` |
|---|:-:|:-:|:-:|
| Tìm kiếm, xem chi tiết, lineage, tag, glossary và assertion | Có | Có | Có |
| Sửa mô tả, gắn tag, term, owner và liên kết | | Có | Có |
| Thêm lineage và quản lý glossary hoặc định nghĩa tag | | Có | Có |
| Xóa thực thể khỏi catalog | | | Có |
| Xem và quản lý source metadata, lần chạy và Secrets | | | Có |

Quyền Data Governance xác định thao tác bạn được thực hiện. Catalog áp dụng quyền xem của Federated Query cho dataset liên quan, kể cả với admin Data Governance. Node dbt cần role dbt và quyền xem dataset hoặc đường dẫn tương ứng theo ánh xạ của catalog. Dataset Superset đã ánh xạ cần quyền Analytics và quyền xem các bảng Federated Query mà nó đọc. Với dashboard và chart, catalog kiểm tra thêm danh sách tài sản Superset cấp cho người xem.

Đăng nhập lại sau khi thay đổi role nếu token của phiên hiện tại chưa có quyền mới. Để kiểm tra quyền xem SQL của node lineage, xem [Lineage](lineage.md).

## Ingestion

:::note Điều kiện

Bản triển khai cần bật mô-đun Ingestion. Connection thuộc phạm vi của người tạo và admin Ingestion. Luồng nạp mặc định riêng tư, với mức **manage** cho người tạo và `ingest-admin`.

:::

| Mức | Thao tác bổ sung trên luồng |
|---|---|
| **view** | Xem luồng, lịch sử chạy, log, audit và watermark. |
| **run** | Chạy, hủy lần chạy, tạm dừng hoặc tiếp tục luồng. |
| **edit** | Sửa cấu hình, bảng, lịch hoặc webhook và thực hiện thao tác đặt lại dữ liệu được hỗ trợ. |
| **manage** | Chia sẻ hoặc xóa luồng. |

Chia sẻ cho người dùng cần tài khoản đã được ghi nhận trong Ingestion. Chia sẻ cho group cần claim `groups` trong token. Quyền trên luồng cho phép dùng luồng đã cấu hình. Secret vẫn được quản lý qua connection.

:::caution Giới hạn hiện tại

Khi Pipeline thực hiện tác vụ Ingestion theo danh tính chủ Pipeline, chủ Pipeline cần sở hữu luồng hoặc có grant trực tiếp từ mức **run**. Grant qua group của chủ Pipeline không được tính trong lần chạy này.

:::

## Object grant trên Federated Query

Bạn có thể cấp quyền trên source, folder, bảng, view hoặc function theo loại đối tượng. Ví dụ dưới đây cấp quyền đọc bảng khách hàng cho role `data_reader`.

```sql
GRANT SELECT ON TABLE "lakehouse"."gold_retail"."customer" TO ROLE data_reader;
```

Các quyền như `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `ALTER`, `DROP`, `EXECUTE` và `MANAGE_GRANTS` phụ thuộc loại đối tượng. Xem [Tham chiếu SQL](../query/sql-reference.md).

## Row access policy và column masking

Row access policy dùng một function trả về điều kiện lọc hàng. Column masking dùng function trả kết quả cùng kiểu với cột được bảo vệ. Tạo function trước khi gắn policy và kiểm tra kết quả bằng tài khoản có quyền tương ứng.

Ví dụ dùng tên bảng, schema và role minh họa. Thay `<approved_user>` bằng định danh được phép xem số điện thoại.

```sql
CREATE FUNCTION security.mask_phone (v VARCHAR)
RETURNS VARCHAR
RETURN SELECT CASE
  WHEN query_user() = '<approved_user>' THEN v
  ELSE '***'
END;

ALTER TABLE "lakehouse"."gold_retail"."customer"
  MODIFY COLUMN phone_number
  SET MASKING POLICY security.mask_phone (phone_number);

GRANT SELECT ON TABLE "lakehouse"."gold_retail"."customer" TO ROLE data_reader;
GRANT EXECUTE ON FUNCTION security.mask_phone TO ROLE data_reader;
```

Sau khi tạo function lọc tương ứng, gắn policy lọc hàng bằng `ADD ROW ACCESS POLICY`. Để gỡ masking của ví dụ trên, dùng `UNSET MASKING POLICY`.

```sql
ALTER TABLE "lakehouse"."gold_retail"."account"
  ADD ROW ACCESS POLICY security.branch_filter (branch_code);

ALTER TABLE "lakehouse"."gold_retail"."customer"
  MODIFY COLUMN phone_number UNSET MASKING POLICY security.mask_phone;
```

Nếu gắn policy trên view, kiểm tra cả các quyền đọc trực tiếp trên bảng gốc. Biểu thức policy xác định điều kiện lọc hoặc hiển thị giá trị gốc.

:::caution Giới hạn hiện tại

Federated Query áp policy cho truy vấn chạy qua Federated Query, bao gồm truy vấn từ **SQL Studio** và SQL client. Khi Spark hoặc ứng dụng khác đọc trực tiếp từ lakehouse, bản triển khai phải kiểm soát quyền ở hệ thống lưu trữ hoặc catalog mà ứng dụng sử dụng.

:::

## dbt, Analytics và Ontology

:::note Điều kiện

Các quy tắc dưới đây áp dụng khi bản triển khai bật mô-đun tương ứng.

:::

- **dbt.** Hệ thống áp cả role dbt và quyền project. Các mức project gồm **view**, **run**, **edit** và **manage**. Quyền chủ project vẫn chịu giới hạn của role hiện tại. `dbt-admin` có mức **manage** và quyền quản trị Federated Query không tự cấp role dbt.
- **Analytics.** Khi Superset kết nối Federated Query bằng danh tính người xem, Federated Query áp object grant và policy của người đó.
- **Ontology.** Quyền vào workspace phụ thuộc vào role Ontology. Xem [Quản trị ontology](../ontology/governance.md).

## Tiếp theo

- [Quản lý người dùng, group và role](../operate/user-management.md)
- [Xác thực và SSO với Keycloak](../operate/identity.md)
- [Tăng tốc truy vấn với Reflection](../query/acceleration.md)
- [Thu thập metadata](metadata-ingestion.md)
