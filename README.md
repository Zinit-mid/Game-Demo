# Dư Âm Thảo Miếu — Hồi I · Tiếng gõ dưới cầu

Bản thử chơi đơn 3D tiếng Việt. Nhập tên, chọn Bắt đầu. Tiếp tục khôi phục theo mốc. Chưa mở Hồi II.

## Windows

Mở trực tiếp bản dựng index.html trong Edge hoặc Chrome có WebGL 2. Giữ nguyên đường dẫn và trình duyệt để tiếp tục lượt lưu. Một số trình duyệt hạn chế lưu khi mở tệp trên đĩa. Khi đó dùng máy chủ cục bộ.

Từ thư mục mã nguồn, dùng Node.js 24 (đã thử 24.24.0), npm 11, TypeScript 5.9.3, Babylon.js 8.56.2, Vite 6.4.6.

```powershell
npm ci
npm test
npm run dev
```

Mở địa chỉ Vite in ra. Để dựng bản tĩnh, dừng máy chủ bằng Ctrl+C và chạy

```powershell
npm run build
npx vite preview
```

Chỉ cần chép dist/index.html lên máy chủ tĩnh khi muốn xuất bản. Không cần CDN. Không bật Pages tự động.

## Điều khiển

- WASD đi, Shift trái chạy, Space nhảy, kéo chuột phải đổi hướng. Trên màn hình cảm ứng dùng cần trái và vuốt vùng trống.
- Q bật hoặc hạ đèn, E nói chuyện hoặc dùng đồ, J nhật ký, Esc tạm dừng. Tìm Tạ Nghi bên trái xe, giếng bên phải đường và xưởng ở phải làng. Bếp nằm bên trái.
- Tab khóa mục tiêu gần, chuột trái chém từng nhát, C né, R kiếm khí, 1 uống thuốc. Né vùng báo đòn. Bấm Tab nếu muốn quay tự do.
- Dùng E kéo ván sau khi có cả hai dấu. Dẹp ba địch rồi mở chốt, nghỉ ở đèn và đi sang phía trái cầu. E gõ, Q soi, E cắt.
- Khi còn 396 máu trùm được bảo vệ. Hướng camera vào từng cọc từ dưới 8 m, giữ đèn sáng 0,8 giây. Khi cả hai dây đứt, đánh tiếp. Khai báo ở sân rồi trở về xe. Có thể đi ngược qua lối tắt ở tường phía tây ngõ.
- Tiến độ theo trình duyệt nằm trong localStorage ở thaoMieu1, thaoMieu1bak. Thiết lập dùng mieuOpts. Không dùng tài khoản.

## Chỉnh sửa

story.ts chứa cấu trúc lưu, manh mối, kết quả và thông số kiếm. main.ts xử lý thoại, nhiệm vụ, mô phỏng 60 Hz, giao diện và chiến đấu. world.ts dựng cảnh, vật cản. art.ts tạo mô hình, vật liệu, tư thế khớp và ánh sáng. audio.ts tạo âm thanh.

Để thay nhân vật, thêm @babylonjs/loaders cùng phiên bản, nạp GLB tự tạo, ánh xạ xương tay với kiếm và đèn. Giữ giao diện root, body, lamp, pose của person trong art.ts. Chuyển pose sang phối trọng số AnimationGroup. Kiểm tra lại hướng +Z, chiều cao 1,9 m, va chạm và bản dựng ngoại tuyến.

## Kiểm tra đường chơi

Chạy npm run dev rồi chạy node browser-check.cjs trong cửa sổ khác sau khi cài Playwright và Chromium cho môi trường kiểm thử. Kịch bản dùng API chỉ tồn tại ở bản dev, đưa nhân vật tới từng điểm để kiểm tra logic, không đo thời lượng chơi.

## Bản 0.2 — Nhân vật và bản đồ

Nhấn M hoặc chạm bản đồ để xem toàn thôn, nhấn lại để thu nhỏ. Mũi tên ngọc là vị trí và hướng camera. Hình thoi vàng là mục tiêu. Chấm đỏ là địch. Bắc nằm phía trên. Vẫn có thể bị tấn công khi xem bản đồ.

Mô hình người chơi nằm trong hero.glb, nạp và phối chuyển động qua avatar.ts. NPC và tà vật dùng art.ts. Bản đồ đọc vị trí trên mặt XZ trong map.ts. Để tạo lại GLB tùy chọn, tải models/kenji_formal.glb từ phiên bản Avatar Studio trong ASSETS.md rồi thực hiện trong thư mục dự án.

```
blender -b -t 4 -P tailor.py -- kenji_formal.glb
npm install --no-save --package-lock=false @gltf-transform/core@4.5.1 @gltf-transform/functions@4.5.1
node pack-avatar.mjs
```

## An · mẫu 3D 0.3

Mở An-3D.html để xem riêng nhân vật. Kéo ngang hoặc dọc để xoay, dùng bánh xe chuột để thu phóng. Có thể chọn Cận mặt, Sau lưng, Toàn thân, Xoay 360°, Đi bộ và Soi đèn. Chọn lại nút đang sáng để tắt chuyển động tương ứng.

- npm ci và npm run studio tạo showroom/studio.html có nhúng mô hình, chạy trực tiếp trên trình duyệt có WebGL.
- npm run build tạo bản game có cùng nhân vật. npm test kiểm tra logic trò chơi.
- hero.glb chứa nhân vật, trang phục, khung xương, Idle_Rig và Walk_Rig. Kiếm và đèn được gắn riêng trong avatar.ts để dùng trong chiến đấu và khi soi.
- Tạo lại GLB từ thư mục gốc bằng Blender 4.3.2 với lệnh bên dưới. Dùng cùng kenji_formal.glb của phiên bản 0.2 đã ghi nguồn trong ASSETS.md. Giữ face.png trong thư mục làm việc. Lệnh thay hero.glb nên giữ bản sao nếu đã tự chỉnh sửa.

```
blender -b -t 4 -P an.py -- kenji_formal.glb
```

Để khôi phục bản cũ, lấy hero.glb và avatar.ts của commit afeb7cc08770fae30a92c4459419e9df4c582981. tailor.py và pack-avatar.mjs dành riêng cho 0.2.
