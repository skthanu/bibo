# Bi Bô: bé học tiếng Anh

Web cho bé 3–7 tuổi chưa biết đọc. Có 11 chủ đề, 22 bài, 89 từ, tất cả bằng hình và tiếng.

## Mở lên chơi

Bấm đúp `index.html`. Chạy trên Chrome, Edge, Safari, không cần cài gì và không cần mạng.
Muốn chơi trên điện thoại hoặc máy tính bảng thì đưa cả thư mục lên một nơi chứa web tĩnh có https.
Khi đó có thể "Thêm vào màn hình chính" và chơi được cả lúc mất mạng.

## Trong app có gì

- **Làng của Bô** (màn hình chính): bé dùng lúa kiếm được để đặt con vật, cây, xe vào làng, thay khăn, đội mũ và cho Bô ăn. Mỗi món đồ là một từ bé đã học. Bô xin ăn bằng tiếng Anh, bé phải nghe rồi đưa đúng món.
- **Học**: gặp từ, nghe rồi tìm, trò nhỏ, nói theo, mở quà.
- **Chạy**: nghé chạy ba làn, nghe từ và lao vào đúng hình.
- **Bán hàng**: khách gọi món bằng tiếng Anh, cấp cao gọi 2–3 món một lúc.
- **Tìm đêm**: rọi đèn pin tìm đồ trong bóng tối.
- **Chuyện**: 6 chuyện tương tác có sẵn, thêm chuyện do AI soạn.

Ba trò chơi có cấp độ, càng giỏi càng khó, và cũng hỏi lại những từ tới hạn ôn (sau 1, 2, 4, 8, 16, 30 ngày).

## Nhờ AI soạn chuyện

Vào góc **Bố mẹ**, mục "Nhờ AI soạn chuyện mới", gõ ý tưởng rồi bấm kết nối OpenRouter. Cần tài khoản OpenRouter của người lớn có sẵn ít tiền. AI viết 3 chuyện, bố mẹ đọc duyệt rồi bé mới thấy.

- Không có khóa API nào trong mã nguồn. Quyền truy cập xin qua đăng nhập, hết hạn sau 1 giờ, trần 1 đô, không lưu lại.
- Không gửi giọng nói, tên hay tiến độ của bé.
- Mô hình đang dùng ghi ở đầu `js/ai.js` (`MODEL`). **Đừng đổi sang Gemini:** điều khoản Gemini API cấm dùng trong ứng dụng hướng tới người dưới 18 tuổi, kể cả khi gọi qua OpenRouter.

## Các file

| Chỗ | Để làm gì |
|---|---|
| `js/data.js`, `js/story-data.js` | Từ vựng và chuyện có sẵn |
| `js/progress.js` | Lịch ôn, giới hạn giờ chơi, dữ liệu được lưu |
| `js/play.js` | Các hoạt động trong bài học |
| `js/village.js`, `js/games.js`, `js/stories.js` | Làng, ba trò chơi, đọc chuyện |
| `js/ai.js` | Kết nối OpenRouter, lọc câu trả lời |
| `js/app.js`, `js/parents.js` | Nối các màn hình, góc bố mẹ |
| `js/ui.js`, `js/sound.js` | Nghé Bô, biểu tượng, tiếng |
| `sw.js` | Chơi khi mất mạng |

## Sửa và đưa bản mới lên

1. Từ mới: thêm dòng vào `js/data.js`, tên hình vào `tools/pictures.json`, chạy `python tools/get_pictures.py`. Chuyện mới: thêm vào `js/story-data.js`.
2. Tạo tiếng: `python tools/make_audio.py <thư mục giọng đọc>` (cách tải giọng ghi ở đầu file).
3. Tăng số `CACHE` trong `sw.js` và số `?v=` trong `index.html`.
4. Kiểm thử: `python tests/play_all.py` và `python tests/play_games.py`.
5. Đẩy lên GitHub, trang tự cập nhật sau khoảng một phút.

## Nguồn

Hình: Fluent Emoji 3D, Microsoft (MIT). Giọng đọc: tạo bằng Kokoro-82M (Apache 2.0).
Phông chữ: Grandstander và Andika (SIL OFL). Nghé Bô vẽ riêng cho dự án này.
