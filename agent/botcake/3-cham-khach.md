# Nhắc khách (Botcake, Kịch bản chăm sóc "Nhac khach 8h-22h")
Quy luật "Khach moi vao cham khach": khách nhắn tin lần đầu trong ngày thì vào kịch bản. Chỉ gửi từ 8 giờ đến 22 giờ. "Tự động bám đuổi" của AI đã tắt vì không có giờ nghỉ đêm.
- Tin 1, sau 1 giờ, luồng "Nhac khach chua mua": khách chưa để lại số điện thoại, đã im lặng trên 30 phút, không có thẻ "Cần người" hay "Ngừng nhắn".
- Tin 2, sau 6 giờ, luồng "Tin nhắn Kịch bản chăm sóc 4": khách chưa để lại số điện thoại, đã im lặng trên 1 giờ, nhắn lần cuối chưa quá 24 giờ, không có hai thẻ trên. Gợi ý ưu đãi từ 2 bộ và mời xem bộ sưu tập.
- Tin ngày hôm sau (thêm 27/12), sau 20 giờ, chỉ gửi 8 giờ đến 12 giờ, luồng "Cham khach hom sau" (trong danh sách hiện tên "Opt-in message-copy"): cùng điều kiện với Tin 2. Có nút "Xem bộ sưu tập" (gửi 3 ảnh bộ sưu tập) và nút "Ngừng nhận tin" (gắn thẻ "Ngừng nhắn"). Khách nhắn sau khoảng 16 giờ thì ngày hôm sau nhận Tin 2 lúc 13 giờ.
- Tin 3, sau 19 giờ, luồng "Cham khach da mua": khách đã để lại số điện thoại, nhắn lần cuối chưa quá 24 giờ, không có hai thẻ trên.
  Từ 27/12 tin này gửi kèm 3 ảnh bộ sưu tập và nút "Ngừng nhận tin".
Giờ tính từ lúc khách vào kịch bản, không phải từ tin cuối của khách.
Facebook chỉ cho nhắn trong 24 giờ kể từ tin cuối của khách. Nhắn sau mốc đó phải dùng tin trả phí. Ngày 27/12 Anh chọn chỉ dùng phần miễn phí: không cấp quyền Tin nhắn Marketing, không nối tài khoản quảng cáo. Khách nhắn lại hoặc bấm nút thì lại có thêm 24 giờ.

# Trường hợp đặc biệt
Không trường hợp nào dừng AI (sửa 25/12): AI vẫn tư vấn tiếp, thẻ và dấu chưa đọc để người vào xem.
1. Khách muốn gặp nhân viên, khiếu nại, báo đã chuyển khoản, huỷ đơn, đổi trả, hỏi đơn đến đâu, hoặc mua sỉ. (Câu do hỗ trợ Botcake gợi ý.) Gắn thẻ "Cần người", chạy luồng "Bao nguoi truc" (nhắn số gọi khi cần gấp, đánh dấu chưa đọc bên Pancake).
2. Khách nói không mua nữa, đã mua chỗ khác, hoặc bảo shop đừng nhắn tin nữa. Gắn thẻ "Ngừng nhắn".
3. Khách nói đã chuyển khoản, đã thanh toán, đã cọc, hoặc gửi ảnh biên lai. Làm như trường hợp 1.
4. Khách vẫn đòi bớt giá sau khi đã được miễn ship và giảm thêm 20.000đ. Làm như trường hợp 1.
5. Khách hỏi điều AI không trả lời được. Chỉ gắn thẻ "Cần người".
Luồng "Bao nguoi truc" chờ 10 giây rồi mới gửi, để câu trả lời của AI tới trước.

# Cấu hình > Hội thoại Pancake
Nhân viên trả lời trên Pancake thì bot và AI dừng 15 phút với khách đó, sau đó khách nhắn tiếp thì AI trả lời.
Bot gửi không được: hội thoại tự thành chưa đọc để người vào trả lời.
Hội thoại AI đã trả lời: đánh dấu đã đọc. Khách cần người: chưa đọc, có thẻ "Cần người". Xử lý xong thì nhân viên gỡ thẻ.

# Khi thử AI
Nhắn thưa, ít tin. Ngày 25/12, sau khoảng 30 tin thử liên tục, Facebook từ chối mọi tin của Botcake (lỗi 10, mã phụ 1893063, xem ở Cấu hình > Nhật ký hệ thống). Chưa xác nhận được nguyên nhân.
