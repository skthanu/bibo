// Chuyện có sẵn. Dạng JSON như data.js; chuyện do AI soạn cũng theo đúng dạng này.
// act: null | {"type":"tap","text","target"} | {"type":"choose","text","options":[{"word","reply"}]} | {"type":"do","text"}
window.BIBO_STORIES = [
{"id": "moo", "title": "Who says moo?", "vi": "Ai kêu ụm bò?", "bg": "farm", "scenes": [
 {"text": "Good morning, farm! Good morning, Cow!", "vi": "Chào buổi sáng, nông trại! Chào Bò!", "cast": ["animals-cow"], "act": null},
 {"text": "Moo! Moo! Who says moo?", "vi": "Ụm bò! Ụm bò! Ai kêu thế nhỉ?", "cast": ["animals-cat", "animals-cow", "animals-pig"], "act": {"type": "tap", "text": "Find the cow!", "target": "animals-cow"}},
 {"text": "Woof! Woof! Who says woof?", "vi": "Gâu! Gâu! Ai kêu thế nhỉ?", "cast": ["animals-dog", "animals-cat"], "act": {"type": "tap", "text": "Find the dog!", "target": "animals-dog"}},
 {"text": "Shh! The cat is sleeping.", "vi": "Suỵt! Mèo đang ngủ.", "cast": ["animals-cat"], "act": {"type": "do", "text": "Say it with me. Shh!"}},
 {"text": "Good morning, Cat! Wake up!", "vi": "Chào Mèo! Dậy thôi!", "cast": ["animals-cat"], "act": {"type": "choose", "text": "Who wakes up the cat?", "options": [{"word": "animals-pig", "reply": "Oink, oink! Good morning, Cat!"}, {"word": "animals-dog", "reply": "Woof, woof! Good morning, Cat!"}]}},
 {"text": "Moo! Woof! Oink! Meow! What a noisy farm! The end!", "vi": "Ụm bò! Gâu! Ụt ịt! Meo! Nông trại ồn ào quá! Hết chuyện!", "cast": ["animals-cow", "animals-dog", "animals-pig"], "act": null}]},
{"id": "fruit", "title": "Fruit for Cow", "vi": "Trái cây cho Bò", "bg": "farm", "scenes": [
 {"text": "Pig has a banana. Pig is happy!", "vi": "Heo có quả chuối. Heo vui lắm!", "cast": ["animals-pig", "fruits-banana"], "act": null},
 {"text": "Pig has some grapes too. Yum, yum!", "vi": "Heo còn có nho nữa. Ngon quá!", "cast": ["animals-pig", "fruits-grapes", "fruits-banana"], "act": {"type": "tap", "text": "Find the grapes!", "target": "fruits-grapes"}},
 {"text": "Look at Cow. Cow is sad. Cow has no fruit!", "vi": "Nhìn Bò kìa. Bò buồn. Bò không có trái cây!", "cast": ["animals-cow"], "act": {"type": "choose", "text": "What can Pig give Cow?", "options": [{"word": "fruits-apple", "reply": "An apple! Crunch, crunch! Thank you, Pig!"}, {"word": "fruits-orange", "reply": "An orange! So sweet! Thank you, Pig!"}]}},
 {"text": "Now Cow is happy. Let's dance!", "vi": "Giờ Bò vui rồi. Cùng nhảy nào!", "cast": ["animals-cow", "animals-pig"], "act": {"type": "do", "text": "Dance with me!"}},
 {"text": "Here come Cat and Dog. They want to dance too!", "vi": "Mèo và Chó tới. Các bạn cũng muốn nhảy!", "cast": ["animals-cat", "animals-dog"], "act": {"type": "tap", "text": "Who says meow?", "target": "animals-cat"}},
 {"text": "Everybody is happy! Hooray for fruit! The end!", "vi": "Ai cũng vui! Hoan hô trái cây! Hết chuyện!", "cast": ["animals-cow", "fruits-apple", "animals-pig"], "act": null}]},
{"id": "bath", "title": "Pig takes a bath", "vi": "Heo đi tắm", "bg": "home", "needs": ["care-dirty", "care-clean"], "scenes": [
 {"text": "Look at Pig! Pig is so dirty!", "vi": "Nhìn Heo kìa! Heo bẩn quá!", "cast": ["animals-pig"], "act": null},
 {"text": "Pig needs a bath. Splash!", "vi": "Heo phải đi tắm. Tõm!", "cast": ["animals-pig", "pet-bath"], "act": {"type": "do", "text": "Jump! Splash! Jump! Splash!"}},
 {"text": "Look at the bubbles! So many bubbles!", "vi": "Nhìn bong bóng kìa! Nhiều bong bóng quá!", "cast": ["pet-bubbles", "animals-pig", "pet-bath"], "act": {"type": "tap", "text": "Find the bubbles!", "target": "pet-bubbles"}},
 {"text": "Now, wash, wash, wash!", "vi": "Bây giờ kỳ cọ nào!", "cast": ["animals-pig"], "act": {"type": "choose", "text": "What can we wash?", "options": [{"word": "body-nose", "reply": "Wash the nose! Hee hee! That tickles!"}, {"word": "body-ear", "reply": "Wash the ear! Now Pig can hear you!"}]}},
 {"text": "Now Pig is clean. Good job!", "vi": "Giờ Heo sạch rồi. Giỏi quá!", "cast": ["animals-pig"], "act": {"type": "do", "text": "Clap your hands!"}},
 {"text": "Oh no! Mud! Splash! Pig is dirty again! The end!", "vi": "Ôi không! Bùn! Tõm! Heo lại bẩn rồi! Hết chuyện!", "cast": ["animals-pig"], "act": null}]},
{"id": "pig", "title": "The hungry pig", "vi": "Chú heo háu ăn", "bg": "farm", "scenes": [
 {"text": "This is Pig. Pig is very, very hungry!", "vi": "Đây là Heo. Heo đói lắm!", "cast": ["animals-pig"], "act": null},
 {"text": "Pig sees a hat. Crunch! Pig eats the hat!", "vi": "Heo thấy cái mũ. Rộp! Heo ăn luôn cái mũ!", "cast": ["animals-pig", "clothes-hat"], "act": null},
 {"text": "Pig is still hungry.", "vi": "Heo vẫn còn đói.", "cast": ["animals-pig"], "act": {"type": "choose", "text": "What can Pig eat now?", "options": [{"word": "clothes-shoe", "reply": "Yuck! The shoe is smelly!"}, {"word": "food-cake", "reply": "Yum! The cake is sweet!"}]}},
 {"text": "Here comes Cow. Cow is angry. Where is my hat?", "vi": "Bò tới. Bò giận lắm. Mũ của tôi đâu?", "cast": ["animals-cow", "animals-pig", "animals-duck"], "act": {"type": "tap", "text": "Who ate the hat?", "target": "animals-pig"}},
 {"text": "Pig says, burp! And the hat flies out!", "vi": "Heo ợ một cái. Cái mũ bay ra!", "cast": ["animals-pig", "clothes-hat"], "act": {"type": "do", "text": "Clap your hands!"}},
 {"text": "Cow laughs. Cow gives Pig an apple. The end!", "vi": "Bò cười. Bò cho Heo quả táo. Hết chuyện!", "cast": ["animals-cow", "fruits-apple", "animals-pig"], "act": null}]},
{"id": "moon", "title": "The cat on the moon", "vi": "Mèo lên mặt trăng", "bg": "night", "scenes": [
 {"text": "Cat looks up. Wow! The moon is so big!", "vi": "Mèo nhìn lên. Ôi! Mặt trăng to quá!", "cast": ["animals-cat", "nature-moon"], "act": null},
 {"text": "Cat wants to go to the moon.", "vi": "Mèo muốn lên mặt trăng.", "cast": ["animals-cat"], "act": {"type": "choose", "text": "How can Cat go?", "options": [{"word": "vehicles-plane", "reply": "Zoom! The plane goes very fast!"}, {"word": "toys-balloon", "reply": "Up, up, up! The balloon flies high!"}]}},
 {"text": "Are you ready to fly?", "vi": "Con sẵn sàng bay chưa?", "cast": ["animals-cat", "nature-star"], "act": {"type": "do", "text": "Say it with me. Three, two, one, go!"}},
 {"text": "Cat is on the moon! But the moon is not cheese.", "vi": "Mèo tới mặt trăng rồi! Nhưng mặt trăng không phải phô mai.", "cast": ["nature-moon", "animals-cat"], "act": null},
 {"text": "Cat is hungry. Cat has a bag.", "vi": "Mèo đói. Mèo có một cái cặp.", "cast": ["animals-cat", "clothes-bag", "animals-fish", "clothes-socks"], "act": {"type": "tap", "text": "Find the fish!", "target": "animals-fish"}},
 {"text": "Yum yum! Good night, Cat. Good night, moon. The end!", "vi": "Ngon quá! Mèo ngủ ngon. Trăng ngủ ngon. Hết chuyện!", "cast": ["animals-cat", "nature-moon", "nature-star"], "act": null}]},
{"id": "teddy", "title": "Where is Teddy?", "vi": "Gấu bông đâu rồi?", "bg": "home", "scenes": [
 {"text": "It's bedtime. But where is Teddy?", "vi": "Tới giờ ngủ rồi. Nhưng Gấu Bông đâu?", "cast": ["family-baby"], "act": null},
 {"text": "Look! Something is under the bed. It's a sock!", "vi": "Nhìn kìa! Có gì dưới gầm giường. Là chiếc tất!", "cast": ["family-baby", "clothes-socks"], "act": {"type": "do", "text": "Hold your nose!"}},
 {"text": "Let's ask Robot. Robot says, beep beep!", "vi": "Hỏi Rô-bốt đi. Rô-bốt nói bíp bíp!", "cast": ["toys-robot", "toys-ball", "toys-drum"], "act": {"type": "tap", "text": "Tap the robot!", "target": "toys-robot"}},
 {"text": "Robot looks and looks. Where can Teddy be?", "vi": "Rô-bốt tìm mãi. Gấu Bông ở đâu nhỉ?", "cast": ["toys-robot"], "act": {"type": "choose", "text": "Where do we look?", "options": [{"word": "clothes-bag", "reply": "Is Teddy in the bag? No! It's a banana!"}, {"word": "nature-tree", "reply": "Is Teddy in the tree? No! It's a sleepy bird!"}]}},
 {"text": "Shh! Listen. Who is sleeping in the kitchen?", "vi": "Suỵt! Nghe này. Ai đang ngủ trong bếp?", "cast": ["toys-teddy", "food-cookie", "food-milk"], "act": {"type": "tap", "text": "Find Teddy!", "target": "toys-teddy"}},
 {"text": "Teddy ate all the cookies! Good night, Teddy. The end!", "vi": "Gấu Bông ăn hết bánh quy! Ngủ ngon nhé. Hết chuyện!", "cast": ["family-baby", "toys-teddy", "food-cookie"], "act": null}]},
{"id": "race", "title": "The big race", "vi": "Cuộc đua lớn", "bg": "city", "scenes": [
 {"text": "Today is the big race! Everybody is here.", "vi": "Hôm nay có cuộc đua lớn! Mọi người đều tới.", "cast": ["animals-rabbit", "vehicles-car", "animals-chicken"], "act": null},
 {"text": "Rabbit is fast. The car is very fast. Chicken is slow.", "vi": "Thỏ nhanh. Ô tô rất nhanh. Gà thì chậm.", "cast": ["animals-rabbit", "vehicles-car", "animals-chicken"], "act": {"type": "tap", "text": "Who is slow?", "target": "animals-chicken"}},
 {"text": "Ready, steady, go!", "vi": "Sẵn sàng, chuẩn bị, chạy!", "cast": ["animals-rabbit", "vehicles-car", "animals-chicken"], "act": {"type": "do", "text": "Run, run, run!"}},
 {"text": "Oh no! The car stops. Rabbit stops too. They see something yummy.", "vi": "Ôi! Ô tô dừng. Thỏ cũng dừng. Họ thấy món ngon.", "cast": ["vehicles-car", "animals-rabbit"], "act": {"type": "choose", "text": "What do they see?", "options": [{"word": "food-icecream", "reply": "Ice cream! Everybody wants ice cream!"}, {"word": "fruits-strawberry", "reply": "Strawberries! So red and so sweet!"}]}},
 {"text": "But Chicken does not stop. Go, Chicken, go!", "vi": "Nhưng Gà không dừng. Cố lên, Gà ơi!", "cast": ["animals-chicken"], "act": {"type": "do", "text": "Shout with me. Go, Chicken, go!"}},
 {"text": "Chicken wins the race! Cluck, cluck, hooray! The end!", "vi": "Gà về nhất! Cục tác, hoan hô! Hết chuyện!", "cast": ["animals-chicken", "nature-star"], "act": null}]},
{"id": "rain", "title": "Dog and the rain", "vi": "Chó con và cơn mưa", "bg": "sea", "scenes": [
 {"text": "Dog wants to play. But look at the cloud!", "vi": "Chó muốn chơi. Nhưng nhìn đám mây kìa!", "cast": ["animals-dog", "nature-cloud"], "act": null},
 {"text": "Drip, drop, drip, drop. It's raining!", "vi": "Tí tách, tí tách. Mưa rồi!", "cast": ["nature-cloud", "animals-dog"], "act": {"type": "do", "text": "Jump! Splash! Jump! Splash!"}},
 {"text": "Now there is water everywhere!", "vi": "Giờ chỗ nào cũng là nước!", "cast": ["animals-dog"], "act": {"type": "choose", "text": "What does Dog need?", "options": [{"word": "vehicles-boat", "reply": "Yes! Dog sails the boat!"}, {"word": "vehicles-bike", "reply": "Glug, glug! The bike goes under the water!"}]}},
 {"text": "Dog sees Duck. Duck is very happy.", "vi": "Chó gặp Vịt. Vịt vui lắm.", "cast": ["animals-dog", "animals-duck", "animals-cat"], "act": {"type": "tap", "text": "Who loves the rain?", "target": "animals-duck"}},
 {"text": "The rain stops. Here comes the sun!", "vi": "Mưa tạnh. Mặt trời ló ra!", "cast": ["nature-sun", "animals-dog"], "act": null},
 {"text": "Red, orange, yellow, green, blue! It's a rainbow! The end!", "vi": "Đỏ, cam, vàng, xanh lá, xanh dương! Cầu vồng! Hết chuyện!", "cast": ["nature-rainbow", "animals-dog", "animals-duck"], "act": null}]},
{"id": "party", "title": "Happy birthday, Robot!", "vi": "Chúc mừng sinh nhật Rô-bốt!", "bg": "home", "scenes": [
 {"text": "Today is Robot's birthday! Shh! It's a surprise.", "vi": "Hôm nay sinh nhật Rô-bốt! Suỵt! Bất ngờ đó.", "cast": ["toys-robot"], "act": {"type": "do", "text": "Shh! Be very quiet!"}},
 {"text": "We need a cake. We need a balloon.", "vi": "Mình cần bánh kem. Mình cần bóng bay.", "cast": ["food-cake", "toys-balloon", "fruits-banana"], "act": {"type": "tap", "text": "Find the balloon!", "target": "toys-balloon"}},
 {"text": "Here comes Robot. Surprise! Robot is so happy!", "vi": "Rô-bốt tới. Bất ngờ chưa! Rô-bốt vui quá!", "cast": ["toys-robot", "food-cake"], "act": {"type": "do", "text": "Blow out the candles!"}},
 {"text": "Robot opens a big, big gift.", "vi": "Rô-bốt mở món quà to thật to.", "cast": ["toys-robot"], "act": {"type": "choose", "text": "What is in the gift?", "options": [{"word": "toys-drum", "reply": "A drum! Boom, boom, boom!"}, {"word": "clothes-pants", "reply": "Pants! But Robot has no legs!"}]}},
 {"text": "Everybody is dancing!", "vi": "Mọi người cùng nhảy!", "cast": ["toys-robot", "toys-teddy", "animals-rabbit"], "act": {"type": "do", "text": "Dance with me!"}},
 {"text": "Happy birthday, Robot! We love you! The end!", "vi": "Chúc mừng sinh nhật Rô-bốt! Yêu bạn nhiều! Hết chuyện!", "cast": ["toys-robot", "food-cake", "ui-heart"], "act": null}]}
];
