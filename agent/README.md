# Agent sale và chăm khách trên Messenger

Agent chạy được theo hai đường, chỉ bật một đường tại một thời điểm để khách không nhận hai câu trả lời: Pancake (đang dùng) hoặc Botcake.

## Đường Pancake (`src/pancake.js`)
Mỗi phút máy chủ xem các hội thoại mới qua API công khai của Pancake, trả lời ngay trong Pancake và lên đơn vào Pancake POS. Không dùng webhook, vì webhook chiếm thêm một chỗ kết nối trong gói Pancake.

`PANCAKE_MODE` quyết định agent làm gì:
- `off`: tắt hẳn (mặc định).
- `tag`: chỉ trả lời hội thoại có thẻ "AI".
- `all`: trả lời mọi tin nhắn riêng.

Quy tắc không chen vào người của shop:
- Shop vừa nhắn tay thì agent im 24 giờ với khách đó. Gắn lại thẻ "AI" sau tin đó là giao lại cho agent.
- Shop trả lời trong lúc AI đang soạn thì câu của AI bị bỏ.
- Khách cần người, AI lỗi, hoặc đơn chưa chắc đã ghi: agent gắn thẻ "Cần người" và ngừng. Gỡ thẻ thì agent làm tiếp.

Đơn POS ở trạng thái Mới, gắn với hội thoại. Pancake đang bật tự tạo đơn khi khách nhắn số điện thoại, nên agent điền tiếp vào đơn trống đó; nếu shop đã lên đơn thì agent không lên thêm. Agent tìm sản phẩm theo mã mẫu và thuộc tính Size (hoặc mã biến thể dạng `ADVT01-S3`); mẫu chưa có trên POS thì không lên đơn mà chuyển người.

Bật: nhập Secret `PANCAKE_TOKEN` (Pancake, Cài đặt trang, Công cụ, Public API access token) và `POS_API_KEY` (POS, Cấu hình, Nâng cao, Kết nối bên thứ ba, Webhook/API), rồi đổi `PANCAKE_MODE`. Kiểm tra thật cần làm một lần với nick của người trong shop: tin agent gửi phải được nhận đúng là của agent, không bị tính là người của shop.

## Đường Botcake

Botcake nhận tin của khách trên page, gọi vào máy chủ này, rồi gửi phần trả về cho khách.

| Đường dẫn | Việc |
|---|---|
| `POST /chat` | Sale: tư vấn mẫu, size, gửi ảnh, chốt đơn. Đơn ghi vào tab Web của Sheet, cột Nguồn là `messenger / agent sale`. |
| `POST /follow` | Chăm khách im lặng: khách chưa mua thì gỡ phân vân, khách đã mua thì gợi ý thêm mẫu. |
| `GET /report` | Đơn, khách nhắn tin và việc cần người xử lý trong 24 giờ qua. |

Mọi lời gọi cần header `x-agent-key` đúng với khoá `AGENT_KEY`.

## Quy tắc đã đặt trong code
- Giá nằm trong `gia.json` theo hai nhóm size (S1 đến S5, S6 đến S10), không lấy giá trên web. Mẫu không có ở đó là chưa bán: agent không báo giá, không lên đơn, chuyển người. Đổi giá thì sửa file này rồi tạo lại và dán bản dựng (mục Cài đặt).
- Ưu đãi và ship tính bằng code trong `src/price.js`: 1 bộ cộng 30k ship; từ 2 bộ miễn ship, giảm 30k mỗi bộ, thêm mỗi bộ giảm thêm 5k. Đơn trên 10 bộ chuyển người. Khách mua thêm trong 24 giờ sau khi đã có đơn thì chuyển người gộp đơn.
- Chuyển khoản: thông tin tài khoản do code gửi nguyên văn từ biến `CHUYEN_KHOAN`, ảnh mã QR từ `QR_URL`. Hai biến này chỉ đặt trong Cloudflare, không ghi vào repo. Agent không xác nhận tiền về; khách báo đã chuyển thì gắn thẻ "Cần người".
- Số điện thoại phải do khách gõ. Cùng khách, cùng giỏ hàng chỉ ghi một đơn trong 24 giờ. Sheet không trả lời rõ thì không gửi lại, chuyển người xem.
- Facebook chỉ cho nhắn trong 24 giờ kể từ tin cuối của khách, nên `/follow` dừng ở giờ thứ 23, tối đa 2 tin mỗi lần khách im, không nhắn từ 21h30 đến 7h30.
- Giới hạn mỗi ngày: 40 lượt một khách, 800 lượt cả page, 3 USD tiền AI (sửa trong `wrangler.toml`).
- Tin nhắn cũ hơn 90 ngày tự xoá.

## Cài đặt
1. Cloudflare (tài khoản trên máy cây 2, dán tay, không nối GitHub):
   - Worker `cabynas-kids-agent`: Edit code, dán toàn bộ `ban-dung/worker.txt`, Deploy. Bản này tạo bằng `npx wrangler deploy --dry-run --minify --outdir <thư mục>`; đổi giá hay code thì tạo và dán lại.
   - Settings: Bindings thêm D1 `cabynas-kids-agent` với tên biến `DB`; Variables dán `ban-dung/bien.txt`; Trigger events thêm cron `0 20 * * *`. Bảng dữ liệu tự tạo.
2. Chủ shop tự nhập hai khoá `ANTHROPIC_API_KEY` và `AGENT_KEY` ở Settings, Variables and Secrets, loại Secret. Không ghi khoá vào repo này vì repo công khai.
3. Botcake:
   - Luồng "Agent sale AI": khối JSON API gọi `POST /chat`, header `x-agent-key`, body đúng thứ tự `{"psid":"...","name":"...","text":"tin cuối của khách"}`. Bước sau là hành động huỷ rồi đăng ký lại kịch bản "Cham khach AI", để giờ tính lại từ tin mới nhất.
   - Luồng "Cham khach AI": khối JSON API gọi `POST /follow`, cùng header, body `{"psid":"..."}`.
   - Kịch bản chăm sóc "Cham khach AI": gửi luồng "Cham khach AI" sau 1 phút (gửi nốt câu trả lời bị chậm), 3 giờ và 20 giờ.
   - Khi đã thử xong, đặt "Agent sale AI" làm Tin nhắn mặc định.
4. Tắt tin chào và câu hỏi thường gặp tự động của Meta để khách không nhận hai câu trả lời.

`npm test` chạy với Claude, Pancake, POS và Sheet giả, không tốn tiền và không ghi đơn thật.

## Dùng AI của Botcake
`make-botcake.mjs` tạo hướng dẫn, tài liệu sản phẩm và kịch bản chăm khách cho Botcake AI từ cùng `gia.json`. `GET hoặc POST /tinh-tien` (không cần khoá, chỉ đọc) nhận `san_pham` dạng `ADVT 01 S3 x2; BDPR 20 2 x1` và trả tổng tiền, tiền giảm, phí ship để AI không tự cộng trừ. Khi Botcake AI chạy thì `PANCAKE_MODE` phải là `off`.
