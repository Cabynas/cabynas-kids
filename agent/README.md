# Agent sale và chăm khách trên Messenger

Botcake nhận tin của khách trên page, gọi vào máy chủ này, rồi gửi phần trả về cho khách.

| Đường dẫn | Việc |
|---|---|
| `POST /chat` | Sale: tư vấn mẫu, size, gửi ảnh, chốt đơn. Đơn ghi vào tab Web của Sheet, cột Nguồn là `messenger / agent sale`. |
| `POST /follow` | Chăm khách im lặng: khách chưa mua thì gỡ phân vân, khách đã mua thì gợi ý thêm mẫu. |
| `GET /report` | Đơn, khách nhắn tin và việc cần người xử lý trong 24 giờ qua. |

Mọi lời gọi cần header `x-agent-key` đúng với khoá `AGENT_KEY`.

## Quy tắc đã đặt trong code
- Giá từng mẫu, phí ship, combo nằm trong `gia.json`, không lấy giá trên web. `null` hoặc `""` là chưa duyệt: AI không nêu số, hẹn shop báo; đơn vẫn ghi vào Sheet, để trống giá và ghi chú "CHƯA BÁO GIÁ". Điền số (ví dụ `"ADVT 01": 479000`) rồi chạy `npm run deploy`.
- Số điện thoại phải do khách gõ. Cùng khách, cùng giỏ hàng chỉ ghi một đơn trong 24 giờ. Sheet không trả lời rõ thì không gửi lại, chuyển người xem.
- Facebook chỉ cho nhắn trong 24 giờ kể từ tin cuối của khách, nên `/follow` dừng ở giờ thứ 23, tối đa 2 tin mỗi lần khách im, không nhắn từ 21h30 đến 7h30.
- Giới hạn mỗi ngày: 40 lượt một khách, 800 lượt cả page (sửa trong `wrangler.toml`).
- Tin nhắn cũ hơn 90 ngày tự xoá.

## Cài đặt
1. `npm install`, `npx wrangler d1 create cabynas-kids-agent`, chép id vào `wrangler.toml`.
2. `npx wrangler d1 execute cabynas-kids-agent --remote --file schema.sql`
3. Chủ shop tự nhập hai khoá `ANTHROPIC_API_KEY` và `AGENT_KEY` trong Cloudflare. Không ghi khoá vào repo này vì repo công khai.
4. `npm run deploy`
5. Botcake, luồng trả lời mặc định: khối JSON API gọi `POST /chat`, header `x-agent-key`, body `{"psid": ..., "name": ..., "text": tin cuối của khách}`. Sau đó chờ 1 phút gọi `/follow` (gửi nốt câu trả lời bị chậm), rồi chờ 3 giờ và 20 giờ gọi `/follow` tiếp, body `{"psid": ...}`.
6. Tắt tin chào và câu hỏi thường gặp tự động của Meta để khách không nhận hai câu trả lời.

`npm test` chạy với Claude giả và Sheet giả, không tốn tiền và không ghi đơn thật.
