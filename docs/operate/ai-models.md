---
title: Cấu hình mô hình AI cho Kapas
sidebar_label: Mô hình AI
sidebar_position: 8
description: Khai báo provider và model cho Kapas, dùng endpoint OpenAI-compatible hoặc mô hình on-prem, các biến môi trường chính và khuyến nghị.
---

Trang này hướng dẫn quản trị viên cấu hình mô hình ngôn ngữ cho Kapas trong Hanas Data Platform.

## Khái niệm

- **Provider**: nơi cung cấp mô hình (endpoint, khóa API).
- **Model**: mô hình cụ thể của provider.
- **Active model**: model Kapas đang dùng để trả lời.

Kapas hỗ trợ nhiều provider tích hợp sẵn (OpenAI và API tương thích, Azure OpenAI, Anthropic, Gemini, DeepSeek, OpenRouter...) và **endpoint OpenAI-compatible tùy chỉnh**. Với mô hình tự vận hành, dùng vLLM, Ollama, LM Studio hoặc bất kỳ máy chủ nào nói giao thức OpenAI-compatible.

Khi trả lời, Kapas chọn model theo thứ tự: model chỉ định trong request, model của agent, rồi model mặc định toàn cục.

## Điều kiện cần

:::note Điều kiện

Bản triển khai cần bật mô-đun `agent`. Để đặt model qua helmfile, dùng Kapas do bộ cài quản lý.

:::

- Quyền quản trị Kapas khi đổi model mặc định toàn cục.
- Endpoint LLM truy cập được từ Pod Kapas. Địa chỉ `127.0.0.1` trong Pod là chính Pod, không phải máy chủ model của bạn.
- Khóa API (nếu provider yêu cầu) được lưu trong Secret, không đặt trong values.

## Đặt model ngay khi cài

Bộ cài cho phép khai model mặc định trong file bản triển khai. Kapas chỉ dùng giá trị này khi chưa có model active, nên lựa chọn sau đó của admin không bị ghi đè.

```yaml
kapas:
  defaultModel:
    provider: openrouter          # id provider có sẵn, hoặc tên tự đặt + baseUrl
    model: "<MODEL_NAME>"
    baseUrl: ""                   # rỗng = endpoint mặc định của provider
```

Khoá API đặt trong file secret, không đặt trong file cấu hình:

```yaml
kapas:
  defaultModelApiKey: "<MODEL_API_KEY>"
```

Với gateway LLM nội bộ kiểu OpenAI, đặt `baseUrl` trỏ tới gateway đó:

```yaml
kapas:
  defaultModel:
    provider: internal
    model: "<MODEL_NAME>"
    baseUrl: "http://llm.internal.example:8000/v1"
```

## Cấu hình qua giao diện

Quản lý provider và model trong **Settings** > **Models** của Kapas.

1. Đăng nhập Kapas bằng tài khoản có quyền quản trị.
2. Mở **Settings** > **Models**.
3. Chọn provider hoặc thêm provider **OpenAI-compatible** tùy chỉnh. Nhập base URL, khóa API nếu có.
4. Dùng chức năng khám phá và kiểm tra để lấy danh sách model và thử kết nối.
5. Chọn model đã cấu hình làm active model.

## Cấu hình ban đầu bằng biến môi trường

Khi chưa có active model, Kapas khởi tạo provider và model mặc định từ biến môi trường. Giá trị đã lưu trong giao diện không bị ghi đè ở lần khởi động sau.

```yaml
# ví dụ: endpoint OpenAI-compatible nằm trong mạng nội bộ
env:
  QWENPAW_DEFAULT_PROVIDER: "<provider-id>"
  QWENPAW_DEFAULT_MODEL: "<model-name>"
  QWENPAW_DEFAULT_BASE_URL: "http://llm.internal.example:8000/v1"
  # khóa API đặt trong Secret, không ghi vào values
  QWENPAW_DEFAULT_API_KEY: "<từ Secret>"
```

Hai biến provider và model là bắt buộc để khởi tạo. Với provider tự đặt, khai thêm base URL. Bộ cài đặt các biến khởi tạo từ `kapas.defaultModel` và khoá trong file secret. Với các tích hợp dữ liệu, đối chiếu endpoint của Federated Query, Ontology, dbt và Superset để Kapas gọi đúng hệ thống. Xem [Tham chiếu cấu hình](configuration.md).

## Mô hình on-prem

1. Chạy máy chủ mô hình trong mạng nội bộ (ví dụ vLLM, Ollama).
2. Bảo đảm Pod Kapas phân giải và kết nối được tới máy chủ đó.
3. Thêm provider OpenAI-compatible với base URL nội bộ.
4. Kiểm tra bằng chức năng thử kết nối rồi đặt làm active model.

:::caution Giới hạn hiện tại

- Dùng mô hình cục bộ không tự bảo đảm không có lưu lượng ra ngoài. Để chạy hoàn toàn trong mạng nội bộ, cũng cần cấu hình nội bộ cho embedding, truy vết và mọi URL tích hợp.
- Hanas không kèm máy chủ mô hình trong gói triển khai; bạn tự cung cấp.
- Sandbox của agent mặc định tắt trong bộ cài. Xem phạm vi thực thi và điều kiện bật ở [An toàn trong Kapas](../kapas/safety.md).

:::

## Khuyến nghị

- Chọn model hỗ trợ tool calling ổn định; agent dữ liệu gọi nhiều tool liên tiếp.
- Với dữ liệu nhạy cảm, ưu tiên mô hình on-prem hoặc provider đã được pháp chế phê duyệt.
- Đặt ngân sách token và giới hạn request phù hợp số người dùng; các giới hạn này là giới hạn mềm theo tiến trình.
- Ghi lại model đang dùng khi báo cáo số liệu, vì cùng một câu hỏi có thể cho kết quả khác giữa các model.
- Kiểm thử các câu hỏi nghiệp vụ quan trọng sau mỗi lần đổi model.

## Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Kiểm tra kết nối thất bại | Pod không tới được base URL | Dùng địa chỉ phân giải được từ Pod, kiểm tra NetworkPolicy. |
| Danh sách model rỗng | Endpoint không hỗ trợ liệt kê model | Nhập tên model thủ công. |
| Agent không gọi tool | Model không hỗ trợ tool calling | Đổi sang model hỗ trợ. |
| Đổi biến môi trường nhưng không có tác dụng | Active model đã được lưu | Đổi trong **Models**; biến chỉ dùng khi chưa có active model. |
| Chat báo chưa có active model | Bước khởi tạo chưa chạy hoặc cấu hình thiếu. | Kiểm tra log Kapas, khai default model hoặc chọn model trong **Models**. |

## Tiếp theo

- [Tham chiếu cấu hình](configuration.md).
- [Xác thực và SSO với Keycloak](identity.md).
- [An toàn trong Kapas](../kapas/safety.md).
