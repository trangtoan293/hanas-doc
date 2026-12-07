---
title: API gateway và tên miền
sidebar_label: API gateway
sidebar_position: 5
description: Cách đưa Hanas Data Platform ra ngoài cluster bằng route APISIX tự động hoặc nginx expose, kèm tên miền, forwarded headers và kiểm tra.
---

Hanas Data Platform có thể dùng APISIX đã triển khai hoặc nginx do bộ cài chạy trên một node. Bạn cấu hình tên miền, đường vào và callback trước khi kiểm tra đăng nhập từ máy người dùng.

## Chuẩn bị tên miền

| Ứng dụng | Tên miền ví dụ | Khi nào cần |
|---|---|---|
| Hanas Console | `console.example.com` | Dùng làm điểm vào và callback của Console. |
| Keycloak | `auth.example.com` | Dùng khi tự cài Keycloak hoặc phục vụ Keycloak có sẵn qua nginx. |
| Superset | `bi.example.com` | Dùng khi tự cài Superset. Với dịch vụ có sẵn, dùng URL của dịch vụ. |
| Kapas | `agent.example.com` | Dùng khi tự cài Kapas. Với dịch vụ có sẵn, dùng URL của dịch vụ. |
| Giao diện quản trị Iceberg catalog | `iceberg.example.com` | Dùng khi bật cả catalog và giao diện quản trị. |

Khai tên miền trong `hosts`. Khi dùng cổng ngoài khác cổng mặc định của HTTP hoặc HTTPS, giữ cổng đó trong URL public và redirect URI. Route APISIX so khớp hostname không kèm cổng.

Ưu tiên đặt Console, Keycloak và Superset cùng site và cùng scheme. Silent SSO của Console và Superset nhúng có thể gặp lỗi nếu trình duyệt chặn cookie Keycloak trong iframe khác site. Cấu hình DNS cho máy người dùng và kiểm tra tên miền public của Keycloak từ các pod cần gọi nó.

## Dùng APISIX có sẵn

:::note Điều kiện

APISIX phải truy cập được các Service trong cụm. Cho phép Job gọi Admin API từ mạng của pod và cấp Admin key trong file secret riêng.

:::

1. Bật Job quản lý route trong file bản triển khai.

   ```yaml
   features:
     apisixRoutes: true
   apisix:
     adminUrl: "http://<APISIX_ADMIN_HOST>:9180/apisix/admin"
     idPrefix: "acme-"
   ```

2. Khai Admin key trong file secret của bản triển khai.

   ```yaml
   apisix:
     adminKey: "<APISIX_ADMIN_KEY>"
   ```

3. Chạy sync theo [Cài đặt bằng helmfile](install.md). Kiểm tra trạng thái Job tạo route trước khi mở Console.

Job gửi yêu cầu PUT cho upstream rồi cho route. Giữ `idPrefix` riêng nếu nhiều bản triển khai dùng chung APISIX. Một lần chạy có thể ghi đè tài nguyên cùng ID, vì vậy kiểm tra các route đã có trước khi chọn tiền tố.

| Route | Đích |
|---|---|
| Host Console | Service UI của Console trên cổng 80. |
| Host Keycloak | Service Keycloak trên cổng 80 khi Keycloak tự cài. |
| Host Superset | Service Superset trên cổng 8088 khi Superset tự cài. |
| Host Kapas | Service Kapas trên cổng 8088 khi Kapas tự cài. |
| API Kapas trên host Console | Cùng upstream Kapas với rewrite từ `/api/kapas/*` sang `/api/*` và priority 10. |
| Host giao diện quản trị Iceberg catalog | Service giao diện quản trị trên cổng 8080 khi bật cả hai cấu hình sau. |

```yaml
features:
  polaris: true
polaris:
  console: true
hosts:
  polaris: iceberg.example.com
```

Cấu hình này còn cần image giao diện quản trị và cấu hình SSO. Xem [Tham chiếu cấu hình](configuration.md) và [Xác thực và SSO](identity.md).

## Dùng nginx trên một node

Khai IP của node và cổng đang trống. Ví dụ:

```yaml
gatewayIP: "192.0.2.10"
edge:
  node: worker-01
  port: 80
```

Release gateway chạy nginx bằng `hostNetwork`, lắng nghe đúng IP và cổng đã khai, rồi định tuyến theo header `Host`. nginx sử dụng bộ phân giải DNS tại thời điểm xử lý request, với thời gian cache DNS được cấu hình. Pod gateway dùng chiến lược `Recreate`, nên thay pod có thể làm gián đoạn truy cập.

Khi dùng Keycloak bên ngoài, `edge.proxyKeycloak: true` cho phép nginx đưa realm ra host Keycloak của bản triển khai. Xác nhận Keycloak chấp nhận hostname và forwarded headers của proxy, rồi kiểm tra issuer trả về từ URL mà trình duyệt sử dụng.

## Kiểm tra TLS và route

Route theo host của APISIX đặt `X-Forwarded-Proto` từ `scheme`. Gateway nginx chuyển tiếp scheme của request nó nhận và cấu hình mẫu lắng nghe HTTP. Khi công bố HTTPS, cấu hình điểm kết thúc TLS và header chuyển tiếp theo topology thực tế. Kiểm tra redirect URI, chính sách cookie và giới hạn kết nối dài của gateway.

```bash
curl -sS -D - -o /dev/null \
  --resolve "console.example.com:443:<GATEWAY_IP>" \
  https://console.example.com/
```

Đối chiếu mã HTTP, header `Location` nếu có và nội dung trang để xác nhận đúng ứng dụng. Sau đó đăng nhập từ trình duyệt và thử các ứng dụng nhúng đang bật.

## Xử lý sự cố

- Job APISIX trả `401` hoặc `403`: kiểm tra Admin key và cấu hình `deployment.admin.allow_admin`.
- Console trả `502`: kiểm tra upstream, DNS Service, endpoint Ready và kết nối từ gateway.
- Đăng nhập quay lại sai host hoặc scheme: đối chiếu forwarded headers, issuer và redirect URI của client.
- Superset hiện form đăng nhập trong iframe: kiểm tra site của Console, Superset, Keycloak và chính sách cookie của trình duyệt.

## Tiếp theo

- [Xác thực và SSO với Keycloak](identity.md)
- [Kiểm tra sức khỏe và giám sát](health-checks.md)
- [Cổng và endpoint](../reference/ports-and-endpoints.md)
