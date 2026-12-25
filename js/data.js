// Kho từ vựng của Bi Bô. Sửa chữ xong thì chạy lại tools/make_audio.py để tạo tiếng cho từ mới.
// Phần sau dấu bằng phải giữ đúng dạng JSON vì công cụ tạo tiếng đọc thẳng file này.
window.BIBO_DATA = {
"lines": {"hello": "Hello! Let's play!",
  "listen": "Listen!",
  "sayit": "Say it with me!",
  "yourturn": "Your turn!",
  "yes": "Yes!",
  "great": "Great job!",
  "welldone": "Well done!",
  "wonderful": "Wonderful!",
  "tryagain": "Try again!",
  "pairs": "Find the pairs!",
  "bubbles": "Pop the bubbles!",
  "shadows": "Match the shadows!",
  "review": "Let's play again!",
  "finish": "You did it! Hooray!",
  "book": "This is your sticker book!",
  "sleepy": "I'm sleepy. See you later!",
  "notyet": "Not yet! Let's learn this one soon.",
  "village": "Welcome to our village!",
  "hungry": "I'm hungry!",
  "yummy": "Yummy! Thank you!",
  "notthat": "Hmm, no thank you. Listen again.",
  "run": "Run and catch!",
  "shop": "Welcome to my shop!",
  "night": "It's dark! Find it with your light!",
  "thanks": "Thank you! Bye bye!",
  "levelup": "Level up!",
  "norice": "Oh no! We need more rice. Let's play a game!",
  "gift": "A present for you! Open it!",
  "pretty": "Wow! So pretty!",
  "storytime": "Story time!",
  "ouch": "Oops!"},
"topics": [
{"id": "animals", "en": "Animals", "vi": "Con vật", "color": "#8FD14F", "lessons": [
 [
  {"id": "animals-cat", "en": "cat", "vi": "con mèo", "say": "It's a cat.", "ask": "Where's the cat?"},
  {"id": "animals-dog", "en": "dog", "vi": "con chó", "say": "It's a dog.", "ask": "Where's the dog?"},
  {"id": "animals-cow", "en": "cow", "vi": "con bò", "say": "It's a cow.", "ask": "Where's the cow?"},
  {"id": "animals-pig", "en": "pig", "vi": "con heo", "say": "It's a pig.", "ask": "Where's the pig?"}
 ],
 [
  {"id": "animals-duck", "en": "duck", "vi": "con vịt", "say": "It's a duck.", "ask": "Where's the duck?"},
  {"id": "animals-chicken", "en": "chicken", "vi": "con gà", "say": "It's a chicken.", "ask": "Where's the chicken?"},
  {"id": "animals-fish", "en": "fish", "vi": "con cá", "say": "It's a fish.", "ask": "Where's the fish?"},
  {"id": "animals-rabbit", "en": "rabbit", "vi": "con thỏ", "say": "It's a rabbit.", "ask": "Where's the rabbit?"}
 ]
]},
{"id": "fruits", "en": "Fruits", "vi": "Trái cây", "color": "#FFD533", "lessons": [
 [
  {"id": "fruits-apple", "en": "apple", "vi": "quả táo", "say": "Yummy! It's an apple.", "ask": "Where's the apple?", "want": "I want an apple, please."},
  {"id": "fruits-banana", "en": "banana", "vi": "quả chuối", "say": "Yummy! It's a banana.", "ask": "Where's the banana?", "want": "I want a banana, please."},
  {"id": "fruits-orange", "en": "orange", "vi": "quả cam", "say": "Yummy! It's an orange.", "ask": "Where's the orange?", "want": "I want an orange, please."},
  {"id": "fruits-grapes", "en": "grapes", "vi": "quả nho", "say": "Yummy! They're grapes.", "ask": "Where are the grapes?", "want": "I want some grapes, please."}
 ],
 [
  {"id": "fruits-mango", "en": "mango", "vi": "quả xoài", "say": "Yummy! It's a mango.", "ask": "Where's the mango?", "want": "I want a mango, please."},
  {"id": "fruits-watermelon", "en": "watermelon", "vi": "dưa hấu", "say": "Yummy! It's a watermelon.", "ask": "Where's the watermelon?", "want": "I want some watermelon, please."},
  {"id": "fruits-strawberry", "en": "strawberry", "vi": "dâu tây", "say": "Yummy! It's a strawberry.", "ask": "Where's the strawberry?", "want": "I want a strawberry, please."},
  {"id": "fruits-pineapple", "en": "pineapple", "vi": "quả dứa", "say": "Yummy! It's a pineapple.", "ask": "Where's the pineapple?", "want": "I want a pineapple, please."}
 ]
]},
{"id": "care", "en": "Care", "vi": "Chăm Bô", "color": "#5ED0C0", "lessons": [
 [
  {"id": "care-hungry", "en": "hungry", "vi": "đói bụng", "say": "I'm hungry!", "ask": "Who is hungry?"},
  {"id": "care-thirsty", "en": "thirsty", "vi": "khát nước", "say": "I'm thirsty!", "ask": "Who is thirsty?"},
  {"id": "drink-water", "en": "water", "vi": "nước", "say": "I want some water, please.", "ask": "Where's the water?"},
  {"id": "drink-juice", "en": "juice", "vi": "nước ép", "say": "I want some juice, please.", "ask": "Where's the juice?"}
 ],
 [
  {"id": "care-dirty", "en": "dirty", "vi": "bị bẩn", "say": "I'm so dirty!", "ask": "Who is dirty?"},
  {"id": "care-clean", "en": "clean", "vi": "sạch sẽ", "say": "I'm all clean!", "ask": "Who is clean?"},
  {"id": "pet-bath", "en": "bath", "vi": "bồn tắm", "say": "I need a bath!", "ask": "Where's the bath?"},
  {"id": "pet-bubbles", "en": "bubbles", "vi": "bong bóng xà phòng", "say": "Look at the bubbles!", "ask": "Where are the bubbles?"}
 ],
 [
  {"id": "care-sleepy", "en": "sleepy", "vi": "buồn ngủ", "say": "I'm sleepy!", "ask": "Who is sleepy?"},
  {"id": "pet-bed", "en": "bed", "vi": "cái giường", "say": "I want to go to bed.", "ask": "Where's the bed?"},
  {"id": "pet-toilet", "en": "toilet", "vi": "nhà vệ sinh", "say": "I need the toilet!", "ask": "Where's the toilet?"},
  {"id": "pet-soap", "en": "soap", "vi": "xà phòng", "say": "Wash your hands with soap!", "ask": "Where's the soap?"}
 ]
]},
{"id": "colors", "en": "Colors", "vi": "Màu sắc", "color": "#FFB43B", "lessons": [
 [
  {"id": "colors-red", "en": "red", "vi": "màu đỏ", "say": "A red heart!", "ask": "Can you find red?"},
  {"id": "colors-blue", "en": "blue", "vi": "màu xanh dương", "say": "A blue heart!", "ask": "Can you find blue?"},
  {"id": "colors-yellow", "en": "yellow", "vi": "màu vàng", "say": "A yellow heart!", "ask": "Can you find yellow?"},
  {"id": "colors-green", "en": "green", "vi": "màu xanh lá", "say": "A green heart!", "ask": "Can you find green?"}
 ],
 [
  {"id": "colors-orange", "en": "orange", "vi": "màu cam", "say": "An orange heart!", "ask": "Can you find orange?"},
  {"id": "colors-purple", "en": "purple", "vi": "màu tím", "say": "A purple heart!", "ask": "Can you find purple?"},
  {"id": "colors-black", "en": "black", "vi": "màu đen", "say": "A black heart!", "ask": "Can you find black?"},
  {"id": "colors-white", "en": "white", "vi": "màu trắng", "say": "A white heart!", "ask": "Can you find white?"}
 ]
]},
{"id": "numbers", "en": "Numbers", "vi": "Số đếm", "color": "#FF9A5C", "lessons": [
 [
  {"id": "numbers-one", "en": "one", "vi": "một", "say": "One chick!", "ask": "Can you find one?"},
  {"id": "numbers-two", "en": "two", "vi": "hai", "say": "Two chicks!", "ask": "Can you find two?"},
  {"id": "numbers-three", "en": "three", "vi": "ba", "say": "Three chicks!", "ask": "Can you find three?"},
  {"id": "numbers-four", "en": "four", "vi": "bốn", "say": "Four chicks!", "ask": "Can you find four?"},
  {"id": "numbers-five", "en": "five", "vi": "năm", "say": "Five chicks!", "ask": "Can you find five?"}
 ],
 [
  {"id": "numbers-six", "en": "six", "vi": "sáu", "say": "Six chicks!", "ask": "Can you find six?"},
  {"id": "numbers-seven", "en": "seven", "vi": "bảy", "say": "Seven chicks!", "ask": "Can you find seven?"},
  {"id": "numbers-eight", "en": "eight", "vi": "tám", "say": "Eight chicks!", "ask": "Can you find eight?"},
  {"id": "numbers-nine", "en": "nine", "vi": "chín", "say": "Nine chicks!", "ask": "Can you find nine?"},
  {"id": "numbers-ten", "en": "ten", "vi": "mười", "say": "Ten chicks!", "ask": "Can you find ten?"}
 ]
]},
{"id": "family", "en": "Family", "vi": "Gia đình", "color": "#FF8A7A", "lessons": [
 [
  {"id": "family-mom", "en": "mom", "vi": "mẹ", "say": "This is my mom.", "ask": "Where's mom?"},
  {"id": "family-dad", "en": "dad", "vi": "bố", "say": "This is my dad.", "ask": "Where's dad?"},
  {"id": "family-sister", "en": "sister", "vi": "chị, em gái", "say": "This is my sister.", "ask": "Where's my sister?"},
  {"id": "family-brother", "en": "brother", "vi": "anh, em trai", "say": "This is my brother.", "ask": "Where's my brother?"}
 ],
 [
  {"id": "family-grandma", "en": "grandma", "vi": "bà", "say": "This is my grandma.", "ask": "Where's grandma?"},
  {"id": "family-grandpa", "en": "grandpa", "vi": "ông", "say": "This is my grandpa.", "ask": "Where's grandpa?"},
  {"id": "family-baby", "en": "baby", "vi": "em bé", "say": "This is my baby.", "ask": "Where's the baby?"}
 ]
]},
{"id": "body", "en": "My body", "vi": "Cơ thể", "color": "#FF93BC", "lessons": [
 [
  {"id": "body-eyes", "en": "eyes", "vi": "đôi mắt", "say": "Close your eyes!", "ask": "Where are the eyes?"},
  {"id": "body-nose", "en": "nose", "vi": "cái mũi", "say": "Touch your nose!", "ask": "Where's the nose?"},
  {"id": "body-mouth", "en": "mouth", "vi": "cái miệng", "say": "Open your mouth!", "ask": "Where's the mouth?"},
  {"id": "body-ear", "en": "ear", "vi": "cái tai", "say": "Touch your ear!", "ask": "Where's the ear?"}
 ],
 [
  {"id": "body-hand", "en": "hand", "vi": "bàn tay", "say": "Wave your hand!", "ask": "Where's the hand?"},
  {"id": "body-foot", "en": "foot", "vi": "bàn chân", "say": "Stamp your foot!", "ask": "Where's the foot?"},
  {"id": "body-leg", "en": "leg", "vi": "cẳng chân", "say": "Shake your leg!", "ask": "Where's the leg?"},
  {"id": "body-tooth", "en": "tooth", "vi": "cái răng", "say": "Brush your teeth!", "ask": "Where's the tooth?"}
 ]
]},
{"id": "food", "en": "Food", "vi": "Đồ ăn", "color": "#E09BF0", "lessons": [
 [
  {"id": "food-milk", "en": "milk", "vi": "sữa", "say": "I want some milk, please.", "ask": "Where's the milk?"},
  {"id": "food-bread", "en": "bread", "vi": "bánh mì", "say": "I want some bread, please.", "ask": "Where's the bread?"},
  {"id": "food-egg", "en": "egg", "vi": "quả trứng", "say": "I want an egg, please.", "ask": "Where's the egg?"},
  {"id": "food-rice", "en": "rice", "vi": "cơm", "say": "I want some rice, please.", "ask": "Where's the rice?"}
 ],
 [
  {"id": "food-cake", "en": "cake", "vi": "bánh kem", "say": "I want some cake, please.", "ask": "Where's the cake?"},
  {"id": "food-cookie", "en": "cookie", "vi": "bánh quy", "say": "I want a cookie, please.", "ask": "Where's the cookie?"},
  {"id": "food-candy", "en": "candy", "vi": "cái kẹo", "say": "I want some candy, please.", "ask": "Where's the candy?"},
  {"id": "food-icecream", "en": "ice cream", "vi": "cây kem", "say": "I want some ice cream, please.", "ask": "Where's the ice cream?"}
 ],
 [
  {"id": "food-carrot", "en": "carrot", "vi": "củ cà rốt", "say": "I want a carrot, please.", "ask": "Where's the carrot?"},
  {"id": "food-cheese", "en": "cheese", "vi": "phô mai", "say": "I want some cheese, please.", "ask": "Where's the cheese?"},
  {"id": "food-noodles", "en": "noodles", "vi": "mì, phở", "say": "I want some noodles, please.", "ask": "Where are the noodles?"},
  {"id": "drink-coconut", "en": "coconut", "vi": "quả dừa", "say": "I want a coconut, please.", "ask": "Where's the coconut?"}
 ]
]},
{"id": "vehicles", "en": "Vehicles", "vi": "Xe cộ", "color": "#B3A6FF", "lessons": [
 [
  {"id": "vehicles-car", "en": "car", "vi": "ô tô", "say": "Here comes the car!", "ask": "Where's the car?"},
  {"id": "vehicles-bus", "en": "bus", "vi": "xe buýt", "say": "Here comes the bus!", "ask": "Where's the bus?"},
  {"id": "vehicles-bike", "en": "bike", "vi": "xe đạp", "say": "Here comes the bike!", "ask": "Where's the bike?"},
  {"id": "vehicles-train", "en": "train", "vi": "tàu hỏa", "say": "Here comes the train!", "ask": "Where's the train?"}
 ],
 [
  {"id": "vehicles-motorbike", "en": "motorbike", "vi": "xe máy", "say": "Here comes the motorbike!", "ask": "Where's the motorbike?"},
  {"id": "vehicles-truck", "en": "truck", "vi": "xe tải", "say": "Here comes the truck!", "ask": "Where's the truck?"},
  {"id": "vehicles-boat", "en": "boat", "vi": "thuyền", "say": "Here comes the boat!", "ask": "Where's the boat?"},
  {"id": "vehicles-plane", "en": "plane", "vi": "máy bay", "say": "Here comes the plane!", "ask": "Where's the plane?"}
 ]
]},
{"id": "clothes", "en": "Clothes", "vi": "Quần áo", "color": "#7DBBFF", "lessons": [
 [
  {"id": "clothes-hat", "en": "hat", "vi": "cái mũ", "say": "Put on your hat!", "ask": "Where's the hat?"},
  {"id": "clothes-shirt", "en": "shirt", "vi": "cái áo", "say": "Put on your shirt!", "ask": "Where's the shirt?"},
  {"id": "clothes-dress", "en": "dress", "vi": "cái váy", "say": "Put on your dress!", "ask": "Where's the dress?"},
  {"id": "clothes-shoe", "en": "shoe", "vi": "chiếc giày", "say": "Put on your shoes!", "ask": "Where's the shoe?"}
 ],
 [
  {"id": "clothes-socks", "en": "socks", "vi": "đôi tất", "say": "Put on your socks!", "ask": "Where are the socks?"},
  {"id": "clothes-pants", "en": "pants", "vi": "quần dài", "say": "Put on your pants!", "ask": "Where are the pants?"},
  {"id": "clothes-glasses", "en": "glasses", "vi": "cái kính", "say": "Put on your glasses!", "ask": "Where are the glasses?"},
  {"id": "clothes-bag", "en": "bag", "vi": "cái cặp", "say": "Take your bag!", "ask": "Where's the bag?"}
 ]
]},
{"id": "nature", "en": "Nature", "vi": "Thiên nhiên", "color": "#52D3E6", "lessons": [
 [
  {"id": "nature-sun", "en": "sun", "vi": "mặt trời", "say": "Look at the sun!", "ask": "Where's the sun?"},
  {"id": "nature-moon", "en": "moon", "vi": "mặt trăng", "say": "Look at the moon!", "ask": "Where's the moon?"},
  {"id": "nature-star", "en": "star", "vi": "ngôi sao", "say": "Look at the star!", "ask": "Where's the star?"},
  {"id": "nature-cloud", "en": "cloud", "vi": "đám mây", "say": "Look at the cloud!", "ask": "Where's the cloud?"}
 ],
 [
  {"id": "nature-flower", "en": "flower", "vi": "bông hoa", "say": "Look at the flower!", "ask": "Where's the flower?"},
  {"id": "nature-tree", "en": "tree", "vi": "cái cây", "say": "Look at the tree!", "ask": "Where's the tree?"},
  {"id": "nature-rainbow", "en": "rainbow", "vi": "cầu vồng", "say": "Look at the rainbow!", "ask": "Where's the rainbow?"},
  {"id": "nature-leaf", "en": "leaf", "vi": "chiếc lá", "say": "Look at the leaf!", "ask": "Where's the leaf?"}
 ]
]},
{"id": "toys", "en": "Toys", "vi": "Đồ chơi", "color": "#4FDBAE", "lessons": [
 [
  {"id": "toys-ball", "en": "ball", "vi": "quả bóng", "say": "Let's play with the ball!", "ask": "Where's the ball?"},
  {"id": "toys-kite", "en": "kite", "vi": "con diều", "say": "Let's fly a kite!", "ask": "Where's the kite?"},
  {"id": "toys-book", "en": "book", "vi": "quyển sách", "say": "Let's read a book!", "ask": "Where's the book?"},
  {"id": "toys-balloon", "en": "balloon", "vi": "bóng bay", "say": "Let's play with the balloon!", "ask": "Where's the balloon?"}
 ],
 [
  {"id": "toys-robot", "en": "robot", "vi": "rô-bốt", "say": "Let's play with the robot!", "ask": "Where's the robot?"},
  {"id": "toys-drum", "en": "drum", "vi": "cái trống", "say": "Let's play the drum!", "ask": "Where's the drum?"},
  {"id": "toys-teddy", "en": "teddy", "vi": "gấu bông", "say": "Let's play with the teddy!", "ask": "Where's the teddy?"},
  {"id": "toys-yo-yo", "en": "yo-yo", "vi": "cái yo-yo", "say": "Let's play with the yo-yo!", "ask": "Where's the yo-yo?"}
 ]
]},
{"id": "abc", "en": "ABC words", "vi": "Từ theo chữ cái", "color": "#C9A0FF", "lessons": [
 [
  {"id": "letter-jeans", "en": "jeans", "vi": "quần bò", "say": "Put on your jeans!", "ask": "Where are the jeans?"},
  {"id": "letter-queen", "en": "queen", "vi": "nữ hoàng", "say": "Look at the queen!", "ask": "Where's the queen?"},
  {"id": "letter-umbrella", "en": "umbrella", "vi": "cái ô", "say": "Open the umbrella!", "ask": "Where's the umbrella?"}
 ],
 [
  {"id": "letter-violin", "en": "violin", "vi": "đàn vi-ô-lông", "say": "Let's play the violin!", "ask": "Where's the violin?"},
  {"id": "letter-fox", "en": "fox", "vi": "con cáo", "say": "It's a fox.", "ask": "Where's the fox?"},
  {"id": "letter-zebra", "en": "zebra", "vi": "ngựa vằn", "say": "It's a zebra.", "ask": "Where's the zebra?"}
 ]
]}
]
};
