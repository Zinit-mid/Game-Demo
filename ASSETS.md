# Nguồn tài nguyên

| Mã | Tác giả và nguồn | Quyền và chỉnh sửa |
|---|---|---|
| person, hero, ta, lu, foes | Tạo mới cho Game-Demo bằng art.ts và main.ts | Hình học, trang phục và chuyển động thủ tục. Chưa quy định giấy phép phát hành riêng. |
| gate, house, roof, well, bridge, paving, rain | Tạo mới cho Game-Demo trong world.ts và art.ts | Hình học và kết cấu sinh tại chỗ. Không dùng ảnh hoặc mô hình trích từ game khác. |
| knocks, tone, rain audio | Tạo mới bằng Web Audio trong audio.ts | Không dùng mẫu thu ngoài. |
| Sổ cứu hộ và thoại | Dựa theo đề bài người dùng, lời thoại biên tập cho bản thử | Chưa xác minh quyền thương mại đối với tên và bối cảnh tác phẩm của Tiêu Đỉnh. |
| Babylon.js | Babylon.js Contributors, https://github.com/BabylonJS/Babylon.js | Apache-2.0. Dùng qua npm, giữ thông báo và giấy phép đi kèm. |
| Phông chữ | Georgia, serif, system-ui trên máy | Không phân phối tệp font. |

## Người cầm đèn 0.2

hero.glb dựng từ kenji_formal.glb trong [Avatar Studio](https://github.com/memoriesrohit/avatar-studio/tree/2fd9ec82fbe1613d40ae38aadcca3f410725f740), dựa trên Microsoft Rocketbox, MIT. Xem Rocketbox.md. Giữ đầu có kết cấu da, tay, khung xương, áo cơ sở, quần, giày và hai clip Idle, Walk. Dựng thêm tóc búi, giáp vai, vạt và đai, thay vật liệu và xử lý chuyển động. Blender 4.3.2 và glTF Transform 4.5.1. Không cần tải tài nguyên khi chơi.

## An 0.3

- Bản dựng mới dùng lại bộ xương, tay, áo nền, quần, giày và hai clip của nguồn Rocketbox qua Avatar Studio đã ghi ở trên. Xem Rocketbox.md.
- an.py dựng đầu mới theo các mặt cắt, tạo mũi, hốc mắt, môi và cằm. face.png là ảnh chính diện tạo bằng công cụ tạo ảnh từ thiết kế An đã duyệt, chiếu UV lên khuôn mặt. Chưa rig mắt hoặc miệng riêng.
- Tóc buộc, dây đỏ, cổ áo, áo choàng, hạc, đai, ngọc bội, tà áo và cổ giày được tạo riêng trong Blender. Kiếm và đèn đồng là phụ kiện do mã Babylon.js của dự án tạo. Không dùng tệp tài nguyên của Where Winds Meet.
