# Cabynas Kids

Website thời trang trẻ em Cabynas Kids (HTML/CSS/JS tĩnh).

- Sửa sản phẩm, số hotline, Zalo trong `app.js` (mục CẤU HÌNH SHOP và SẢN PHẨM).
- Chạy bằng GitHub Pages, tên miền cabynas.com.vn.

## Áo Unisex (`unisex/`)

- Trang riêng tại `/unisex/`, dùng chung `style.css`. Giỏ hàng tách khỏi giỏ Cabynas Kids.
- Sửa giá, mẫu, màu ở đầu `unisex/unisex.js`. Ảnh đặt tên `unisex/img/<mã>-<màu>.webp`.
- Link thẳng tới mẫu: `/unisex/#CB027`.
- Khách gửi đơn qua Messenger hoặc Zalo. Shop dán tin vào ô "Chốt đơn nhanh" của app CABYNAS quản lý.

## Trang đặt hàng HDCINO (`hdcino/`), đặt tạm

- `/hdcino/hs5-d02/` và `/hdcino/hs4-d003/`, tách hẳn khỏi web Cabynas Kids. Đơn vào cùng Google Sheet, cột nguồn ghi "HDCINO trang <mã>".
- `/hdcino/` là web chung áo, quần HDCINO (file trong `hdcino/shop/`). Link nhanh: `/hdcino/#quan-au`, `/hdcino/#ao-so-mi`, `/hdcino/#<mã viết thường>`. Đơn ghi nguồn "HDCINO web".
- Thư mục này được xuất tự động từ bản gốc `trang-dat-hang/build.py` của dự án HDCINO, đừng sửa tay. Có tên miền riêng thì đổi `BASE` trong file đó rồi xuất lại.

## Trang đồng phục HDCINO (`dongphuc/`), đặt tạm

- `/dongphuc/`, tách khỏi web Cabynas Kids. Khách chọn mẫu rồi gửi phiếu báo giá, phiếu vào cùng Google Sheet, cột nguồn ghi "Đồng phục HDCINO".
- Sửa hotline, link page, mã Meta Pixel, ngành, mẫu ở đầu `dongphuc/app.js`; hình áo minh họa ở `dongphuc/ao.js`. Sửa file nào thì tăng số `?v=` của file đó trong `index.html`.
- Link cho từng quảng cáo: `/dongphuc/?nganh=` cộng `cong-ty`, `truong-hoc`, `nha-hang`, `spa`, `ca-phe`, `bao-ho`, `y-te`, `doi-nhom`. Thêm `utm_source`, `utm_campaign` thì cột nguồn ghi theo.
- Ảnh đặt tên `dongphuc/img/<mã>.webp`. Link thẳng tới mẫu: `/dongphuc/#sm04`.
