# Bi Bô: bé học tiếng Anh

Web cho bé 3–7 tuổi chưa biết đọc. Có 11 chủ đề, 22 bài, 89 từ, tất cả bằng hình và tiếng.

## Mở lên chơi

Bấm đúp `index.html`. Chạy trên Chrome, Edge, Safari, không cần cài gì và không cần mạng.
Muốn chơi trên điện thoại hoặc máy tính bảng thì đưa cả thư mục lên một nơi chứa web tĩnh có https.
Khi đó có thể "Thêm vào màn hình chính" và chơi được cả lúc mất mạng.

## Một bài gồm

1. **Gặp từ**: nhìn hình, nghe từ, nghe câu.
2. **Nghe rồi tìm**: "Where's the cat?". Sai thì nghe tên hình vừa chạm và thử lại.
3. **Trò chơi**: lật cặp, chọc bong bóng hoặc ghép bóng.
4. **Nói theo** nghé Bô. Bật "Thu giọng" trong góc bố mẹ thì bé được nghe lại giọng mình.
5. **Nhận sticker** vào sổ.

Từ đã học được hỏi lại sau 1, 2, 4, 8, 16, 30 ngày (chiếc giỏ trên màn hình chính).

## Các file

| Chỗ | Để làm gì |
|---|---|
| `js/data.js` | Toàn bộ từ, câu mẫu, câu hỏi, màu chủ đề |
| `js/progress.js` | Tính lịch ôn, giới hạn giờ chơi |
| `js/play.js` | Các hoạt động trong bài |
| `js/app.js`, `js/parents.js` | Các màn hình, góc bố mẹ |
| `js/ui.js`, `js/sound.js` | Nghé Bô, biểu tượng, tiếng |
| `sw.js` | Chơi khi mất mạng |

## Thêm từ mới

1. Thêm một dòng vào `js/data.js` và tên hình vào `tools/pictures.json`.
2. Chạy `python tools/get_pictures.py`, rồi `python tools/make_audio.py <thư mục giọng đọc>` (cách tải giọng ghi ở đầu file).
3. Tăng số `CACHE` trong `sw.js`.
4. Chạy `python tests/play_all.py`: máy tự chơi hết mọi bài và báo nếu thiếu hình, thiếu tiếng hoặc kẹt bài.

## Nguồn

Hình: Fluent Emoji 3D, Microsoft (MIT). Giọng đọc: tạo bằng Kokoro-82M (Apache 2.0).
Phông chữ: Grandstander và Andika (SIL OFL). Nghé Bô vẽ riêng cho dự án này.
