# Hồi I — bản thử 0.1

## Phạm vi nghiệm thu

Đạt chỉ áp dụng cho thao tác đã nêu. Chưa nghiệm thu trọn vẹn sáu mốc.

| Mốc | Đạt | Chưa đạt hoặc còn thiếu | Chưa thử |
|---|---|---|---|
| 1 | Dựng cổng, điều khiển W, hiển thị giếng và ghi dấu bằng Q. Sửa khoảng cách gợi ý thành 6 m đồng nhất. Hai thứ tự lấy dấu và soi lặp không tăng số dấu. | Chuyển máy quay mở màn, tương tác vật lý và chi tiết sân giếng còn đơn giản. | Xoay máy sát mọi bức tường, mất/bắt chuột. |
| 2 | Đòn kiếm hạ Mộc Ảnh, nhận sát thương. | Vùng đánh theo góc và khoảng cách, chưa quét lưỡi theo xương. Chưa có đủ hoạt họa gục, đứng dậy, choáng, ba nhát riêng. | Hết thể lực, né đúng khung, chém hai địch, mọi vật cản, chết và hồi sinh ở từng pha. |
| 3 | Hai lộ trình qua ngõ, bỏ giấy bếp, gõ đáp, cắt dây, khôi phục sau cứu người. | Bờ dốc và gầm cầu đang biểu diễn bằng sân phẳng. Địch chỉ tránh vật cản đơn giản. | Chạy hết tuyến bằng tay, quái mắc kẹt, lối tắt, bí mật và tắt tiếng. |
| 4 | Kiểm tra ngưỡng 396, soi hai cọc, thắng bằng kiếm thường, cả hai kết thúc và nạp lại cờ kết hồi. | Khi có khiên trùm đứng yên. Thiếu cảnh tan gỗ, áp giải và động tác sửa cầu. | Hồi sinh giữa trận, mọi tương tác sau kết, rò rỉ bộ nhớ dài hạn. |
| 5 | Quan sát ảnh trực tiếp ở cổng, giếng, sân cầu. Đã lùi camera trận trùm, dịch thanh máu và giới hạn hình học xa. | Nhân vật ghép khớp thủ tục, chưa có GLB da và xương. Ánh sáng, tre, nước, mưa, âm thanh còn tạm. Chưa có nhạc, đổi phím, đầy đủ tùy chọn, phụ đề và giao diện cảm ứng hoàn chỉnh. | GPU Windows, Android, iPad, các độ phân giải đích, chữ 150%, đa chạm, tốc độ và thời lượng 15–25 phút. |
| 6 | Cài sạch, 4/4 bài logic, kiểm tra kiểu, dựng Vite, mở file và HTTP /dist/, lưu dự phòng khi JSON hỏng. | Lưu theo mốc, không lưu từng tọa độ, thuốc hay sát thương. Chưa có nhập/xuất. | Chặn bộ nhớ, hết dung lượng, kiểm tra lỗi WebGL trên máy thật. |

## Kiểm thử

Chromium headless 158.0.8127.0 Linux SwiftShader. Playwright dùng W thực, sau đó đặt tọa độ trong bản dev để kiểm tra từng đoạn và dùng bước mô phỏng 1/60 giây. Không tính là hai lượt chơi thủ công. Thử trên file HTML có nạp trạng thái sẵn tại sân giếng. Không phát hiện lỗi JS trong lượt mở bản dựng. Bản phát hành không có window.testGame.

Bản tĩnh xấp xỉ 6,08 MB, gzip 1,34 MB. Cổng làng 1024 × 576, mức Cao, 12 khoảng requestAnimationFrame liên tiếp tính bằng ms sau tối ưu hình học

6, 223, 186, 142, 152, 145, 157, 173, 158, 182, 176, 154.

Trung vị 157,5 ms, p95 theo hạng gần nhất 223 ms. Mẫu ngắn, không đạt mục tiêu trong môi trường phần mềm. Chưa đo ngõ, trùm hoặc số lần vẽ trên phần cứng đích.

## Tiếp theo

1. Kiểm tra trọn tuyến trên Chrome Windows với GPU, đo ba vị trí rồi tối ưu hoạt cảnh, vật liệu và số lần vẽ.
2. Thay người cầm đèn bằng GLB có rig, trộn chuyển động và kiểm tra điểm tiếp xúc chân, đèn và kiếm. Dựng bờ dốc, bóng tiếp xúc và mưa trên nước.
3. Kiểm thử né, hồi sinh, tấn công liên tục và cảm ứng. Điều chỉnh nhịp nhiệm vụ sau khi đo người chơi lần đầu.

## 0.2 — thay đổi sau đợt 0.1

- Đã thay người chơi bằng hero.glb có da, xương, tóc, áo choàng, đai và giáp. Hai clip đứng và bước đi phối theo tốc độ. Khử trôi hông của clip Walk. Gắn vị trí đèn và kiếm theo xương bàn tay. Các mục về hình khối và dung lượng ở trên là lịch sử bản 0.1.
- Bản đồ góc phải và bản đồ toàn thôn M có đường, tường, cầu, tên địa điểm, hướng nhìn, địch và mục tiêu. Mở bản đồ không tạm dừng.
- Thử Chromium Linux trên bản HTML cục bộ, chụp màn hình tiêu đề, cổng, bản đồ lớn. Bốn kiểm thử logic đạt. Đã chạy hai nhánh bằng API phát triển sau thay nhân vật, trước tinh chỉnh hướng xoay cuối. Chưa đo lại FPS hoặc thử thiết bị di động.
- Cần tiếp tục với clip chạy, né và đánh kiếm riêng, xử lý xuyên vạt áo khi sải chân, nắm chuôi kiếm, chuyển động tóc và đổi NPC. Hiện chạy tăng nhịp Walk. Đòn đánh, né và nâng đèn vẫn phối bằng mã.

## 0.3 · An

- Dựng lại phần đầu và gương mặt theo ảnh mẫu đã duyệt. Bổ sung áo choàng, ngọc, dây buộc, tóc và trang trí chỉ bạc. GLB dùng 80 khớp, 96.748 tam giác và hai clip. Họa tiết da gắn theo UV. Không dùng mesh mặt cũ.
- Có trang xem nhân vật riêng và bản game dùng chung hero.glb. Đã kiểm tra cấu trúc GLB, chạy 4/4 bài logic, kiểm tra kiểu, dựng hai trang HTML tự chứa.
- Chưa có mô phỏng tóc và vải, rig biểu cảm hoặc clip giao chiến chuyên dụng. Cần chỉnh tiếp nếp gấp vùng vai, tư thế cầm đồ và thử trên thiết bị di động. Không dùng bản này làm chuẩn hiệu năng cuối.
