# Bi Bô: bé học tiếng Anh

Web cho bé 3–7 tuổi chưa biết đọc. Có 11 chủ đề, 22 bài, 89 từ, tất cả bằng hình và tiếng.

## Mở lên chơi

Bấm đúp `index.html`. Chạy trên Chrome, Edge, Safari, không cần cài gì và không cần mạng.
Muốn chơi trên điện thoại hoặc máy tính bảng thì đưa cả thư mục lên một nơi chứa web tĩnh có https.
Khi đó có thể "Thêm vào màn hình chính" và chơi được cả lúc mất mạng.

## Trong app có gì

- **Làng của Bô** (màn hình chính): con vật, cây, xe bé mua về đặt ở đây, kéo đi đâu cũng được, kéo xuống thanh dưới là trả lại lấy lúa.
- **Nhà của Bô** (chạm vào ngôi nhà hoặc bong bóng cạnh đầu Bô): Bô lúc thì đói, buồn ngủ, mắc vệ sinh, lấm bẩn hay thèm làm bánh, nhìn mặt là biết. Bé nghe Bô nói tiếng Anh rồi cho ăn đúng món, tắt đèn cho ngủ, xả nước rửa tay, cọ đúng chỗ, bỏ đúng thứ vào bánh. Chăm 5 lần đầy 5 tim, Bô tặng 25 lúa. Chăm xong khoảng một phút sau Bô mới cần việc khác. Bật "Thu giọng bé" trong góc bố mẹ thì có thêm micro để Bô nhại lời bé.
- **Chợ** (thanh dưới, hoặc chạm vào ô đếm lúa): nơi tiêu lúa. Có đồ cho làng (từ bé đã học), đồ cho Bô mặc, nhà mới, vùng đất mới. Món chưa đủ lúa thì thành món để dành, thanh màu cam cho thấy còn thiếu bao nhiêu.
- **Nút đỏ ở giữa** (hành trình hôm nay): dẫn bé đi 5 chặng: bài học, một trò chơi, một trò làm bằng tay, một chuyện, rồi mở rương kho báu. Mỗi ngày một hành trình mới, mỗi rương một kho báu chưa có (15 món, xem ở đầu sổ sticker).
- **Học**: gặp từ, nghe rồi tìm, trò nhỏ, nói theo, mở quà.
- **Trò chơi** (bảy trò, đều có cấp độ): Nghé chạy, Mê cung, Bán hàng, Tìm đêm, Tô màu, Tô chữ (A–Z rồi a–z), Đàn hát (6 bài). Đàn hát có hai cách chơi: từng câu, đàn chờ bé bấm đúng nốt; và cả bài, Bô hát chậm, bóng rơi xuống phím nào thì bé bấm phím đó. Xong một câu là chuyển sang cả bài được.
- **Chuyện**: 6 chuyện tương tác có sẵn, thêm chuyện do AI soạn.

Nút **Quay lại** (mũi tên đỏ) có ở mọi màn. Trong bài học và trong chuyện, nó lùi một bước; ở chỗ khác, nó về màn trước. Nút Back của điện thoại làm y như vậy.

Các trò nghe hiểu cũng hỏi lại những từ tới hạn ôn (sau 1, 2, 4, 8, 16, 30 ngày). Nhạc nền tắt được trong góc bố mẹ.

## Nhà có nhiều bé

Góc **Bố mẹ**, mục "Hồ sơ các bé": thêm bé, đặt tên gọi, chọn hình, xem, xóa (tối đa 6 bé). Sticker, lúa, làng, giờ chơi và cài đặt của mỗi bé hoàn toàn riêng. Có từ hai bé thì mở app sẽ hỏi "Who is playing?"; bé nào có máy riêng thì chọn bé đó ở "Máy này dành cho". Hồ sơ chỉ nằm trên máy đang dùng, không tự chuyển sang máy khác.

## Nhờ AI soạn chuyện

Vào góc **Bố mẹ**, mục "Nhờ AI soạn chuyện mới", gõ ý tưởng rồi bấm kết nối OpenRouter. Cần tài khoản OpenRouter của người lớn có sẵn ít tiền. AI viết 3 chuyện, bố mẹ đọc duyệt rồi bé mới thấy.

- Không có khóa API nào trong mã nguồn. Quyền truy cập xin qua đăng nhập, hết hạn sau 1 giờ, trần 1 đô, không lưu lại.
- Không gửi giọng nói, tên hay tiến độ của bé.
- Mô hình đang dùng ghi ở đầu `js/ai.js` (`MODEL`). **Đừng đổi sang Gemini:** điều khoản Gemini API cấm dùng trong ứng dụng hướng tới người dưới 18 tuổi, kể cả khi gọi qua OpenRouter.

## Các file

| Chỗ | Để làm gì |
|---|---|
| `js/data.js`, `js/story-data.js` | Từ vựng và chuyện có sẵn |
| `js/extra-data.js` | Chữ cái, kho báu, hàng ở chợ, bài hát, tên đồ để tô màu |
| `js/shapes.js` | Nét chữ và tranh tô màu |
| `js/progress.js` | Lịch ôn, giới hạn giờ chơi, dữ liệu được lưu |
| `js/play.js` | Các hoạt động trong bài học |
| `js/village.js`, `js/house.js`, `js/market.js` | Làng, nhà và các nhu cầu của Bô, chợ |
| `js/journey.js` | Hành trình hôm nay, phòng trò chơi |
| `js/kids.js` | Hồ sơ từng bé |
| `js/games.js`, `js/hands.js`, `js/stories.js` | Chạy, bán hàng, tìm đêm; tô chữ, tô màu, mê cung, đàn hát; đọc chuyện |
| `js/ai.js` | Kết nối OpenRouter, lọc câu trả lời |
| `js/app.js`, `js/parents.js` | Nối các màn hình, góc bố mẹ |
| `js/ui.js`, `js/sound.js` | Nghé Bô, biểu tượng, tiếng |
| `sw.js` | Chơi khi mất mạng |

## Sửa và đưa bản mới lên

1. Từ mới: thêm dòng vào `js/data.js`, tên hình vào `tools/pictures.json`, chạy `python tools/get_pictures.py`. Chuyện mới: thêm vào `js/story-data.js`.
2. Tạo tiếng: `python tools/make_audio.py <thư mục giọng đọc>` (cách tải giọng ghi ở đầu file). Đổi bài hát thì chạy `python tools/make_songs.py <thư mục giọng đọc> <mã bài>` trước.
3. Tăng số `CACHE` trong `sw.js` và số `?v=` trong `index.html`.
4. Kiểm thử: `python tests/play_all.py`, `python tests/play_games.py` và `python tests/look.py` (soi hình bị mất, nút tràn ở 4 cỡ máy).
5. Đẩy lên GitHub, trang tự cập nhật sau khoảng một phút.

## Nguồn

Hình: Fluent Emoji 3D, Microsoft (MIT). Giọng đọc: tạo bằng Kokoro-82M (Apache 2.0).
Phông chữ: Grandstander và Andika (SIL OFL). Nghé Bô vẽ riêng cho dự án này.
