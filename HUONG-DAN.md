# Bi Bô: bé học tiếng Anh

Web cho bé 3–7 tuổi. Chia hai nhóm tuổi: bé 3–4 tuổi học 25 bài, bé 5–6 tuổi học 28 bài (13 chủ đề, 111 từ), tất cả bằng hình và tiếng. Phần **Lớp học** cho bé đã đọc được từ và nói thành câu: 7 chủ đề, 91 từ, 13 dạng bài, 18 bài thuyết trình.

## Mở lên chơi

Bấm đúp `index.html`. Chạy trên Chrome, Edge, Safari, không cần cài gì và không cần mạng.
Muốn chơi trên điện thoại hoặc máy tính bảng thì đưa cả thư mục lên một nơi chứa web tĩnh có https.
Khi đó có thể "Thêm vào màn hình chính" và chơi được cả lúc mất mạng.

## Nghe lại giọng bé và theo dõi tiến độ

- **Bật thu giọng**: góc Bố mẹ, mục "Giọng của bé", bấm "Bật thu giọng bé" rồi cho phép micro. Từ đó mỗi lần bé nói theo (trong bài học, trò "Bé nói", bài thuyết trình của Lớp học) app cất lại bản thu. Có bản thu mới thì nút Bố mẹ có chấm đỏ.
- **Nghe và chấm**: "Bé nói", "Giọng mẫu", "Lần đầu" để so. App không tự chấm phát âm. Bấm "Đúng rồi" thì bé được Bô khen và tặng 5 lúa mỗi từ; bấm "Cần luyện" thì từ đó được nói lại ở bài sau và đứng đầu trò "Bé nói".
- **Chỗ cất**: ngay trên máy của bé (IndexedDB, `js/voice.js`), không gửi đi đâu. Mỗi từ giữ lần đầu và 3 lần mới nhất. Xóa dữ liệu trình duyệt là mất. Trên iPad nên "Thêm vào màn hình chính", vì Safari có thể tự dọn dữ liệu của trang lâu không mở.
- **Tiến độ**: số bài, số từ, tỉ lệ trả lời đúng, số phút chơi 14 ngày qua (`js/report.js`).

## Nhân vật và hình của bé

- **Nhân vật** (Chợ, mục "Nhân vật"): Bô biến thành cảnh sát trưởng, siêu anh hùng, công chúa, phi hành gia, lính cứu hỏa… ở mọi màn chơi. Nhân vật đầu tiên miễn phí, sau đó 80 tới 120 lúa. Tất cả tự vẽ trong `js/cast.js`; tên, giá ở mục "cast" của `js/extra-data.js`. Trang đang công khai nên đừng vẽ theo nhân vật có bản quyền (Người Nhện, Elsa, chó Labrador trong phim…).
- **Hình của bé**: chạm vào hình ở góc trên trái làng để chọn hình, màu nền, đổi nhân vật, đổi bé.

## Học trước, chơi sau

- **Hai lộ trình theo tuổi.** Mỗi bé được hỏi tuổi một lần, đổi lại ở góc Bố mẹ. Bé 3–4 tuổi: bài ngắn, 2–3 hình để chọn, trò chơi chậm và ngắn, không có Lớp học. Bé 5–6 tuổi: 4 hình để chọn, thêm phần đọc chữ rồi tìm hình, trò chơi nhanh hơn, Lớp học mở sau 6 bài đầu.
- **Học lần lượt.** Trên ruộng bậc thang mỗi bậc là một bài; chỉ mở bài đã học và bài kế tiếp. Hình tròn nhỏ cạnh tên bài là những thứ bài đó mở ra.
- **Trò chơi, chuyện, việc chăm Bô chỉ mở khi bé đã học đủ từ**, và chỉ hỏi từ đã học. Còn khóa thì ghi "Bài mấy" mới mở. Bô chỉ đòi món ăn, đồ uống bé đã học; tắm, vệ sinh, ngủ, chơi bóng cũng vậy. Đàn hát luôn mở vì chỉ cần bấm phím sáng.
- **"Đã học" nghĩa là** học xong cả bài dạy từ đó (từ của Lớp học: xem hết bộ thẻ từ). Bé biết sẵn rồi thì vào góc Bố mẹ, mục "Lộ trình học", bấm "Bé đã biết".
- Thứ tự bài và luật mở nằm hết ở `js/path.js`.

## Lời dặn: tiếng Anh trước, tiếng Việt khi cần

Nội dung học luôn là tiếng Anh. Tiếng Việt chỉ để bé hiểu cách chơi, và rút dần.

- **Khoảng mười câu lệnh ngắn dùng chung cho mọi trò**: Listen! Tap here! Listen and tap! Find it! Listen and match! Choose one! Count and tap! Move your finger! Tap, tap, tap! Your turn! Try again! ("Try again!" chỉ nói ở lần chọn sai đầu tiên của mỗi câu hỏi.)
- **Bé 3–4 tuổi**: lần đầu vào trò nghe câu tiếng Anh rồi lời dặn tiếng Việt, có bàn tay chỉ. Các lần sau chỉ còn câu tiếng Anh ở đầu ván. Câu lệnh nào bé chưa từng nghe kèm nghĩa thì kèm nghĩa một lần.
- **Bé 5–6 tuổi**: nghe tiếng Anh kèm bàn tay chỉ trước; để yên 5 giây hoặc bấm nút **?** mới có tiếng Việt. Trò chỉ làm mẫu (tô chữ, mê cung…) thì xem xong mà 12 giây chưa chạm gì là chỉ lại bằng tiếng Việt. Trò luật dài (danh sách `LONG` trong `js/guide.js`) thì lần đầu có cả hai thứ tiếng.
- **Luôn nói tiếng Việt**: bài còn khóa, hết lúa, lời khen của bố mẹ (danh sách `ALWAYS`), và góc Bố mẹ.
- **Tắt hẳn**: góc Bố mẹ, "Lời dặn tiếng Việt". Khi đó mọi lời dặn, kể cả lúc bài còn khóa, chỉ còn tiếng Anh. "Hiện nghĩa tiếng Việt" là nút riêng, cho nghĩa của từ và lời kể chuyện. Chữ trên nút (Học, Trò chơi, Chợ…) vẫn là tiếng Việt.
- **Thêm lời dặn mới**: viết câu tiếng Việt ở mục "guide", chọn câu tiếng Anh đi cùng ở mục "cue" (tên một câu trong "lines") của `js/extra-data.js`. Trong trò dùng `Guide.first` để chỉ lần đầu, `Guide.open` cho câu lệnh đầu ván, `Guide.again` khi chọn sai, `Guide.tell` cho lời nhắn ngoài lúc chơi; đừng gọi thẳng `talk("vi-…")`, vì sẽ không theo nút tắt của bố mẹ. Kiểm bằng `python tests/play_games.py words`.

## Trong app có gì

- **Làng của Bô** (màn hình chính): con vật, cây, xe bé mua về đặt ở đây, kéo đi đâu cũng được, kéo xuống thanh dưới là trả lại lấy lúa. Bô, thú cưng, con vật và một, hai nhân vật tới chơi tự đi lại, ôm nhau, đuổi bắt, đá bóng, nhảy múa, rồng rắn. Chạm vào bãi cỏ thì Bô chạy tới đó, chạm vào bạn nào thì Bô tới chơi với bạn đó. Khi Bô cần gì thì Bô đứng giữa sân chờ bé.
- **Nhà của Bô** (chạm vào ngôi nhà hoặc bong bóng cạnh đầu Bô): nuôi Bô như nuôi thú. Sáu vòng tròn ở dưới (ăn, uống, vệ sinh, tắm, ngủ, chơi) vơi dần khi bé chơi; vòng nào dưới một nửa là Bô đòi, nhìn mặt là biết. Bé phải nghe hiểu tiếng Anh mới chăm đúng: đưa đúng món, cọ đúng chỗ, ném đúng quả bóng. Đói nhiều thì phải ăn mấy món mới no. Ăn 8 lúa, uống 5, tắm 6, làm bánh 15; vệ sinh, ngủ, chơi thì không mất lúa.
- **Bô lớn lên**: năm nấc, từ nghé con mặc bỉm tới trâu lớn sừng dài đeo chuông, sau 8, 25, 60 và 120 lần chăm. Mỗi lần lớn được tặng 50 lúa. Bé nghỉ mấy hôm thì Bô chỉ đói và nhớ bé, không ốm, không bé lại. Mức vơi, giá và số lần chăm chỉnh ở đầu `js/pet.js`.
- **Thú cưng** (Chợ, mục "Thú cưng"): cún, mèo, thỏ, lợn, gấu trúc, rồng, giá 60 tới 250 lúa. Mua về thì đi quanh làng, có đủ sáu vòng tròn, nét mặt và phòng chăm như Bô, nhưng vơi chậm bằng nửa. Năm cấp, lên cấp sau 5, 15, 35 và 70 lần chăm, mỗi lần tặng 30 lúa. Trong nhà có cột ảnh nhỏ bên trái để đổi con đang chăm, chấm đỏ là con đang cần. Bé mới chơi thì cún con là món để dành đầu tiên.
- **Chỉ cách chơi**: lần đầu vào mỗi trò, màn hình tối lại, bàn tay chỉ đúng chỗ và Bô dặn cách chơi (tiếng nào thì xem mục Lời dặn ở trên); bé tự chạm đúng thì mới đi tiếp. Nút **?** ở đầu trò chơi chỉ lại. Các bước nằm ngay trong từng trò (`Guide.first`), câu dặn ở mục "guide" của `js/extra-data.js`.
- **Kiếm lúa** (chạm ô lúa có dấu +, hoặc tự hiện khi hết lúa): chỉ cho bé bốn cách kiếm lúa và lúa dùng để làm gì, có lời dặn tiếng Việt. Kiếm xong thì đưa bé về đúng chỗ đang chăm dở.
- **Chợ** (thanh dưới, hoặc chạm vào ô đếm lúa): nơi tiêu lúa. Có đồ cho làng (từ bé đã học), đồ cho Bô mặc, nhà mới, vùng đất mới. Món chưa đủ lúa thì thành món để dành, thanh màu cam cho thấy còn thiếu bao nhiêu.
- **Nút đỏ ở giữa** (hành trình hôm nay): dẫn bé đi 5 chặng: bài học, hai trò nghe hiểu khác nhau, một món nhẹ nhàng (chuyện, tô màu, hát hoặc tô chữ, thay nhau), rồi mở rương kho báu. Mỗi ngày một hành trình mới, mỗi rương một kho báu chưa có (15 món, xem ở đầu sổ sticker).
- **Học**: gặp từ, nghe rồi tìm, trò nhỏ, đọc chữ (bé 5–6 tuổi), nói theo, mở quà và xem vừa mở được trò gì.
- **Trò chơi** (mười hai trò, đều có cấp độ): Bé nói (nói theo Bô, từ cần luyện trước), Siêu nhân (xem dưới), Nghé chạy (bấm một trong ba ô tròn dưới chân Bô, chạm thẳng vào hình, hoặc vuốt; sai liền mấy lần thì bàn tay chỉ giúp), Mê cung, Bán hàng, Tìm đêm, Tô màu, Tô chữ (chữ cái của những từ đã học; tô chữ hoa rồi mới tới chữ thường), Đàn hát (6 bài). Đàn hát có hai cách chơi: từng câu, đàn chờ bé bấm đúng nốt; và cả bài, bóng rơi xuống phím nào thì bé bấm phím đó. Xong một câu là chuyển sang cả bài được.
- **Ba tốc độ hát**: rùa (chậm, để tập), thỏ (nhanh hơn chút), tên lửa (nhanh như các bản hát phổ biến, khoảng 100–120 nhịp một phút). Mỗi tốc độ có ba sao riêng, tính theo số bóng bấm trúng; đang hát vẫn đổi được. Số giây mỗi nhịp nằm ở `beat` và `faster` của từng bài trong `js/extra-data.js`; đổi thì phải tạo lại tiếng hát.
- **Ba trò quen từ Toán cùng Bô**, nay chơi bằng tiếng Anh: **Nhảy mây** (nghe từ, chạm đúng đám mây để Bô nhảy lên tới mặt trăng), **Nối đúng** (nghe từ rồi nối với hình; có lượt nối con số với nhóm hình), **Quái vật số** (trận đấu như Siêu nhân, nhưng bé 3–4 tuổi đếm hình, bé 5–6 tuổi nghe và làm phép cộng, từ cấp 3 thêm phép trừ). Quái vật số mở khi bé đã học số từ một tới năm và chỉ dùng những số đã học.
- **Siêu nhân**: bé chọn màu áo, Bô biến hình và đấu ba quái vật, con cuối là trùm. Nghe từ tiếng Anh, chạm đúng hình thì Bô mới tung chiêu (punch, kick, spin around, jump); quái vật choáng thì chạm thật nhanh, nó ném bùn thì chạm cục bùn để đỡ, trùm thì chạm liên tục để nạp siêu năng lượng. Không có thua; quái vật thua thì cười và làm bạn. Từ cấp 3 hỏi cả câu và có bốn hình. Thú cưng của bé (tối đa ba con) mặc áo siêu nhân đứng cùng đội. Số quái vật, tốc độ ném bùn, quái vật mới chỉnh ở `js/hero.js`.
- **Lớp học** (ngôi trường bên phải làng): bài khó hơn, theo kiểu bài bé làm ở lớp. Bảy chủ đề: Christmas, At the Beach, At the Zoo, Weather and Clothes, My Birthday, Jobs, My Day. Mỗi chủ đề có:
  - **13 dạng bài** (học thẻ từ trước, nghe thuyết trình rồi mới tới bài hỏi cả câu): thẻ từ, đố vui, nối từ với hình, lật thẻ, chữ còn thiếu, ghép chữ, tìm chữ ẩn, sơ đồ tư duy, câu cá chữ, xếp thành câu, cờ ba ô, đoán từ, leo tháp đố vui. Mỗi dạng ba cấp, chơi lại là lên cấp; làm đúng nhiều thì được ba sao.
  - **Tập thuyết trình**: nghe cả bài, nói theo từng câu, điền từ còn thiếu, rồi lên sân khấu tự nói chỉ nhìn hình gợi ý (quên thì chạm con mắt). App không chấm phát âm; bố mẹ bật thu giọng thì bé nghe lại được giọng mình, và bản thu cất trên máy cho bố mẹ nghe.
  - Làm xong bài đầu tiên thì hành trình mỗi ngày tự chuyển sang bài của Lớp học và các trò chơi hỏi từ khó trước. Tắt ở góc Bố mẹ, mục "Bài nâng cao trong hành trình".
- **Chuyện**: 9 chuyện tương tác có sẵn, mỗi trang một câu rất ngắn (tối đa 7 từ), hình diễn đúng ý của câu, từ đã học tô đỏ và chạm vào nghe được. Lần đầu nghe thì mỗi câu đọc tiếng Anh, tiếng Việt, rồi lại tiếng Anh; nghe lại lần sau thì chỉ còn tiếng Anh, bấm lá cờ mới nghe nghĩa. Thêm chuyện do AI soạn.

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
| `js/path.js` | Lộ trình bài học của hai độ tuổi, luật "học trước, chơi sau" |
| `js/shapes.js` | Nét chữ và tranh tô màu |
| `js/progress.js` | Lịch ôn, giới hạn giờ chơi, dữ liệu được lưu |
| `js/play.js` | Các hoạt động trong bài học |
| `js/village.js`, `js/house.js`, `js/market.js` | Làng, nhà và các nhu cầu của Bô, chợ |
| `js/pet.js`, `js/rice.js` | Các mức no, khát… và cấp của Bô, thú cưng; màn Kiếm lúa |
| `js/voice.js`, `js/report.js` | Cất giọng bé trên máy; mục Tiến độ và Giọng của bé cho bố mẹ |
| `js/cast.js`, `js/me.js` | Nhân vật Bô biến thành; trang bé chọn hình |
| `js/yard.js` | Bô và các bạn đi lại, chơi với nhau trong làng |
| `js/sky.js` | Nhảy mây, Nối đúng |
| `js/guide.js` | Bàn tay chỉ cách chơi lần đầu; luật lời dặn nói tiếng Anh hay tiếng Việt |
| `js/journey.js` | Hành trình hôm nay, phòng trò chơi |
| `js/kids.js` | Hồ sơ từng bé |
| `js/games.js`, `js/hands.js`, `js/stories.js` | Chạy, bán hàng, tìm đêm; tô chữ, tô màu, mê cung, đàn hát; đọc chuyện |
| `js/class-data.js` | Từ, câu hỏi, bài thuyết trình của Lớp học |
| `js/class.js`, `js/class-games.js`, `js/class-talk.js` | Lớp học: chọn chủ đề và tính sao; 13 dạng bài; tập thuyết trình |
| `js/hero.js` | Trò siêu nhân, quái vật số và các quái vật |
| `js/ai.js` | Kết nối OpenRouter, lọc câu trả lời |
| `js/app.js`, `js/parents.js` | Nối các màn hình, góc bố mẹ |
| `js/ui.js`, `js/sound.js` | Nghé Bô, thú cưng, biểu tượng, tiếng |
| `sw.js` | Chơi khi mất mạng |

## Sửa và đưa bản mới lên

1. Từ mới: thêm dòng vào `js/data.js` (bài mới thì thêm mã bài vào lộ trình trong `js/path.js`), tên hình vào `tools/pictures.json`, chạy `python tools/get_pictures.py`. Chuyện mới: thêm vào `js/story-data.js`. Chủ đề Lớp học: thêm vào `js/class-data.js`, tên hình vào `tools/pictures-class.json`; hình không có sẵn thì vẽ trong `tools/draw_pictures.py`.
2. Tạo tiếng: `python tools/make_audio.py <thư mục giọng đọc>` (cách tải giọng ghi ở đầu file). Đổi bài hát thì chạy `python tools/make_songs.py <thư mục giọng đọc> <mã bài>` trước. Đổi lời dặn tiếng Việt hay chuyện thì chạy `python tools/make_vi.py <file giọng>` trước.
3. Tăng số `CACHE` trong `sw.js` và số `?v=` trong `index.html`.
4. Kiểm thử: `python tests/play_all.py` (học hết bài của hai độ tuổi), `python tests/learned.py` (soát không chỗ nào hỏi từ chưa học), `python tests/play_games.py`, `python tests/play_class.py` (chơi hết Lớp học), `python tests/voice.py` (thu giọng, chấm, nhân vật, hình của bé), `python tests/look.py` (soi hình bị mất, nút tràn ở 4 cỡ máy) `python tests/offline.py` (tải về máy rồi ngắt mạng chơi thử; thêm địa chỉ trang để thử bản trên mạng) và `python tests/letters.py` (tô 52 chữ trên nhân Safari của iPad, viết liền tay).
5. Đẩy lên GitHub, trang tự cập nhật sau khoảng một phút.

## Nguồn

Hình: Fluent Emoji 3D, Microsoft (MIT). Giọng đọc: tạo bằng Kokoro-82M (Apache 2.0). Lời dặn tiếng Việt: Piper, giọng VAIS-1000 (CC BY 4.0).
Phông chữ: Grandstander và Andika (SIL OFL). Nghé Bô và thú cưng vẽ riêng cho dự án này.
