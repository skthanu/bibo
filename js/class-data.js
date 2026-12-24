// Lớp học nâng cao: mỗi chủ đề có từ (g là nhóm trong sơ đồ tư duy, key là chữ để đánh vần), bài thuyết trình và câu hỏi hiểu bài.
// Hai chủ đề đầu dựng theo bài bé đang học ở lớp. Phần sau dấu bằng phải giữ đúng dạng JSON vì công cụ tạo tiếng đọc thẳng file này.
window.BIBO_CLASS = {
"units": [
{"id": "christmas", "en": "Christmas", "vi": "Giáng sinh", "color": "#FF8A7A", "groups": ["Christmas friends", "Decorations", "Santa's trip"],
 "words": [
  {"id": "christmas-santa-claus", "en": "Santa Claus", "vi": "ông già Noel", "say": "It's Santa Claus!", "ask": "Where's Santa Claus?", "g": 0, "key": "Santa", "prop": 1},
  {"id": "christmas-christmas-tree", "en": "Christmas tree", "vi": "cây thông Noel", "say": "It's a Christmas tree.", "ask": "Where's the Christmas tree?", "g": 1, "key": "tree", "prop": 1},
  {"id": "christmas-snowman", "en": "snowman", "vi": "người tuyết", "say": "It's a snowman.", "ask": "Where's the snowman?", "g": 0, "prop": 1},
  {"id": "christmas-bell", "en": "bell", "vi": "cái chuông", "say": "It's a bell.", "ask": "Where's the bell?", "g": 1, "prop": 1},
  {"id": "christmas-reindeer", "en": "reindeer", "vi": "tuần lộc", "say": "It's a reindeer.", "ask": "Where's the reindeer?", "g": 0, "prop": 1},
  {"id": "christmas-sleigh", "en": "sleigh", "vi": "xe trượt tuyết", "say": "It's a sleigh.", "ask": "Where's the sleigh?", "g": 2, "prop": 1},
  {"id": "christmas-gingerbread-man", "en": "gingerbread man", "vi": "bánh gừng hình người", "say": "It's a gingerbread man.", "ask": "Where's the gingerbread man?", "g": 0, "key": "man", "prop": 1},
  {"id": "christmas-snowflake", "en": "snowflake", "vi": "bông tuyết", "say": "It's a snowflake.", "ask": "Where's the snowflake?", "g": 1, "prop": 1},
  {"id": "christmas-chimney", "en": "chimney", "vi": "ống khói", "say": "It's a chimney.", "ask": "Where's the chimney?", "g": 2, "prop": 1},
  {"id": "christmas-present", "en": "present", "vi": "hộp quà", "say": "It's a present.", "ask": "Where's the present?", "g": 2, "prop": 1},
  {"id": "christmas-ornament", "en": "ornament", "vi": "quả châu trang trí", "say": "It's an ornament.", "ask": "Where's the ornament?", "g": 1, "prop": 1},
  {"id": "christmas-wreath", "en": "wreath", "vi": "vòng lá treo cửa", "say": "It's a wreath.", "ask": "Where's the wreath?", "g": 1, "prop": 1}
 ],
 "talks": [
  {"title": "Santa Claus", "p": "christmas-santa-claus", "lines": [
    {"t": "This is Santa Claus.", "p": ["christmas-santa-claus"], "k": "Santa", "x": ["Snowman", "Bell"]},
    {"t": "He wears a red suit.", "p": ["christmas-santa-claus", "colors-red"], "k": "red", "x": ["blue", "green"]},
    {"t": "He has a white beard.", "p": ["christmas-santa-claus", "colors-white"], "k": "white", "x": ["black", "purple"]},
    {"t": "He brings presents to the kids.", "p": ["christmas-present", "ui-kids"], "k": "presents", "x": ["shells", "trees"]},
    {"t": "He says: Ho, ho, ho!", "p": ["christmas-santa-claus", "ui-speech"], "k": "says", "x": ["eats", "runs"]}]},
  {"title": "The Christmas tree", "p": "christmas-christmas-tree", "lines": [
    {"t": "This is a Christmas tree.", "p": ["christmas-christmas-tree"], "k": "tree", "x": ["bell", "bus"]},
    {"t": "It is green.", "p": ["christmas-christmas-tree", "colors-green"], "k": "green", "x": ["pink", "blue"]},
    {"t": "It has a big star.", "p": ["christmas-christmas-tree", "nature-star"], "k": "star", "x": ["car", "hat"]},
    {"t": "We put lights on it.", "p": ["christmas-christmas-tree", "pet-lamp"], "k": "lights", "x": ["shoes", "eggs"]},
    {"t": "We put presents under it.", "p": ["christmas-present", "christmas-christmas-tree"], "k": "under", "x": ["in", "over"]}]},
  {"title": "Reindeer and sleigh", "p": "christmas-reindeer", "lines": [
    {"t": "This is a reindeer.", "p": ["christmas-reindeer"], "k": "reindeer", "x": ["snowman", "sleigh"]},
    {"t": "It is brown.", "p": ["christmas-reindeer", "ui-brown"], "k": "brown", "x": ["green", "yellow"]},
    {"t": "It has four legs and two big antlers.", "p": ["christmas-reindeer", "numbers-four"], "k": "four", "x": ["two", "ten"]},
    {"t": "It pulls Santa's sleigh.", "p": ["christmas-reindeer", "christmas-sleigh"], "k": "pulls", "x": ["eats", "reads"]},
    {"t": "There are many presents on the sleigh.", "p": ["christmas-sleigh", "christmas-present"], "k": "presents", "x": ["crabs", "kites"]}]},
  {"title": "The snowman", "p": "christmas-snowman", "lines": [
    {"t": "This is a snowman.", "p": ["christmas-snowman"], "k": "snowman", "x": ["reindeer", "bell"]},
    {"t": "It is white and round.", "p": ["christmas-snowman", "colors-white"], "k": "round", "x": ["long", "red"]},
    {"t": "It has a carrot nose.", "p": ["christmas-snowman", "ui-carrot"], "k": "carrot", "x": ["banana", "candy"]},
    {"t": "It has two eyes.", "p": ["christmas-snowman", "body-eyes"], "k": "two", "x": ["five", "six"]},
    {"t": "It wears a red hat and a red scarf.", "p": ["clothes-hat", "weather-scarf"], "k": "wears", "x": ["eats", "says"]},
    {"t": "Merry Christmas! Thank you!", "p": ["christmas-bell", "ui-clap"], "k": "Christmas", "x": ["birthday", "beach"]}]}
 ],
 "quiz": [
  {"q": "What color is Santa's suit?", "a": "red", "x": ["blue", "green"]},
  {"q": "What color is Santa's beard?", "a": "white", "x": ["black", "yellow"]},
  {"q": "What does Santa say?", "a": "Ho, ho, ho!", "x": ["Moo, moo!", "Quack, quack!"]},
  {"q": "What is on top of the Christmas tree?", "a": "a star", "x": ["a car", "a fish"]},
  {"q": "Where do we put the presents?", "a": "under the tree", "x": ["in the bath", "on the moon"]},
  {"q": "What color is a reindeer?", "a": "brown", "x": ["purple", "blue"]},
  {"q": "How many legs does a reindeer have?", "a": "four", "x": ["two", "six"]},
  {"q": "What does the reindeer pull?", "a": "a sleigh", "x": ["a bus", "a boat"]},
  {"q": "What is the snowman's nose?", "a": "a carrot", "x": ["a banana", "an egg"]},
  {"q": "What does the snowman wear?", "a": "a hat and a scarf", "x": ["shorts and shoes", "glasses and a bag"]}
 ]},
{"id": "beach", "en": "At the Beach", "vi": "Bãi biển", "color": "#52D3E6", "groups": ["Places", "Things at the beach", "Activities", "Weather"],
 "words": [
  {"id": "beach-beach", "en": "beach", "vi": "bãi biển", "say": "It's a beach.", "ask": "Where's the beach?", "g": 0},
  {"id": "beach-umbrella", "en": "umbrella", "vi": "cái ô, dù", "say": "It's an umbrella.", "ask": "Where's the umbrella?", "g": 1, "prop": 1},
  {"id": "beach-shell", "en": "shell", "vi": "vỏ sò, vỏ ốc", "say": "It's a shell.", "ask": "Where's the shell?", "g": 1, "prop": 1},
  {"id": "beach-starfish", "en": "starfish", "vi": "sao biển", "say": "It's a starfish.", "ask": "Where's the starfish?", "g": 1, "prop": 1},
  {"id": "beach-crab", "en": "crab", "vi": "con cua", "say": "It's a crab.", "ask": "Where's the crab?", "g": 1, "prop": 1},
  {"id": "beach-bucket", "en": "bucket", "vi": "cái xô", "say": "It's a bucket.", "ask": "Where's the bucket?", "g": 1, "prop": 1},
  {"id": "beach-spade", "en": "spade", "vi": "cái xẻng", "say": "It's a spade.", "ask": "Where's the spade?", "g": 1, "prop": 1},
  {"id": "beach-towel", "en": "towel", "vi": "khăn tắm", "say": "It's a towel.", "ask": "Where's the towel?", "g": 1, "prop": 1},
  {"id": "beach-sandcastle", "en": "sandcastle", "vi": "lâu đài cát", "say": "It's a sandcastle.", "ask": "Where's the sandcastle?", "g": 1, "prop": 1},
  {"id": "beach-go-swimming", "en": "go swimming", "vi": "đi bơi", "say": "I can go swimming.", "ask": "Find the picture: go swimming!", "g": 2, "key": "swimming"},
  {"id": "beach-go-diving", "en": "go diving", "vi": "đi lặn", "say": "I can go diving.", "ask": "Find the picture: go diving!", "g": 2, "key": "diving"},
  {"id": "beach-go-surfing", "en": "go surfing", "vi": "đi lướt sóng", "say": "I can go surfing.", "ask": "Find the picture: go surfing!", "g": 2, "key": "surfing"},
  {"id": "beach-collect-shells", "en": "collect shells", "vi": "nhặt vỏ sò", "say": "I can collect shells.", "ask": "Find the picture: collect shells!", "g": 2, "key": "shells"},
  {"id": "beach-build-a-sandcastle", "en": "build a sandcastle", "vi": "xây lâu đài cát", "say": "I can build a sandcastle.", "ask": "Find the picture: build a sandcastle!", "g": 2, "key": "build"},
  {"id": "beach-play-beach-ball", "en": "play beach ball", "vi": "chơi bóng trên bãi biển", "say": "I can play beach ball.", "ask": "Find the picture: play beach ball!", "g": 2, "key": "ball"},
  {"id": "beach-sunny", "en": "sunny", "vi": "trời nắng", "say": "It's sunny today.", "ask": "Which one is sunny?", "g": 3},
  {"id": "beach-warm", "en": "warm", "vi": "ấm áp", "say": "It's warm today.", "ask": "Which one is warm?", "g": 3}
 ],
 "talks": [
  {"title": "My trip to the beach", "p": "beach-beach", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "I go to the beach.", "p": ["beach-beach"], "k": "beach", "x": ["moon", "bus"]},
    {"t": "It is sunny and warm.", "p": ["beach-sunny", "beach-warm"], "k": "sunny", "x": ["snowy", "cold"]},
    {"t": "I swim in the sea.", "p": ["beach-go-swimming"], "k": "swim", "x": ["sleep", "drive"]},
    {"t": "I play beach ball.", "p": ["beach-play-beach-ball"], "k": "ball", "x": ["book", "bell"]},
    {"t": "I love the beach!", "p": ["beach-beach", "ui-heart"], "k": "love", "x": ["eat", "wear"]}]},
  {"title": "My favorite activity", "p": "beach-build-a-sandcastle", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "My favorite activity at the beach is building a sandcastle.", "p": ["beach-build-a-sandcastle"], "k": "sandcastle", "x": ["snowman", "sleigh"]},
    {"t": "I use a bucket and a spade.", "p": ["beach-bucket", "beach-spade"], "k": "bucket", "x": ["bell", "bed"]},
    {"t": "It is so fun!", "p": ["beach-sandcastle", "ui-heart"], "k": "fun", "x": ["cold", "sad"]}]},
  {"title": "Things at the beach", "p": "beach-crab", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "At the beach, I can see a crab, a starfish and shells.", "p": ["beach-crab", "beach-starfish", "beach-shell"], "k": "crab", "x": ["cow", "car"]},
    {"t": "There is an umbrella and a towel.", "p": ["beach-umbrella", "beach-towel"], "k": "umbrella", "x": ["elephant", "apple"]},
    {"t": "I like the beach!", "p": ["beach-beach", "ui-heart"], "k": "like", "x": ["wash", "build"]}]}
 ],
 "quiz": [
  {"q": "How is the weather at the beach?", "a": "sunny and warm", "x": ["cold and snowy", "dark and rainy"]},
  {"q": "What do we build with sand?", "a": "a sandcastle", "x": ["a snowman", "a bus"]},
  {"q": "What do we use to build a sandcastle?", "a": "a bucket and a spade", "x": ["a hat and a bag", "an egg and milk"]},
  {"q": "Where do we swim?", "a": "in the sea", "x": ["in the tree", "in the car"]},
  {"q": "What can we collect at the beach?", "a": "shells", "x": ["buses", "clouds"]},
  {"q": "What do we need after swimming?", "a": "a towel", "x": ["a spade", "a sleigh"]},
  {"q": "What looks like a star?", "a": "a starfish", "x": ["a bucket", "a crab"]},
  {"q": "What do we sit under on a hot day?", "a": "an umbrella", "x": ["a crab", "a shell"]}
 ]},
{"id": "zoo", "en": "At the Zoo", "vi": "Sở thú", "color": "#8FD14F", "groups": ["Big cats", "Birds", "Very big animals"],
 "words": [
  {"id": "zoo-lion", "en": "lion", "vi": "sư tử", "say": "It's a lion.", "ask": "Where's the lion?", "g": 0, "prop": 1},
  {"id": "zoo-tiger", "en": "tiger", "vi": "con hổ", "say": "It's a tiger.", "ask": "Where's the tiger?", "g": 0, "prop": 1},
  {"id": "zoo-leopard", "en": "leopard", "vi": "con báo", "say": "It's a leopard.", "ask": "Where's the leopard?", "g": 0, "prop": 1},
  {"id": "zoo-penguin", "en": "penguin", "vi": "chim cánh cụt", "say": "It's a penguin.", "ask": "Where's the penguin?", "g": 1, "prop": 1},
  {"id": "zoo-parrot", "en": "parrot", "vi": "con vẹt", "say": "It's a parrot.", "ask": "Where's the parrot?", "g": 1, "prop": 1},
  {"id": "zoo-flamingo", "en": "flamingo", "vi": "chim hồng hạc", "say": "It's a flamingo.", "ask": "Where's the flamingo?", "g": 1, "prop": 1},
  {"id": "zoo-peacock", "en": "peacock", "vi": "con công", "say": "It's a peacock.", "ask": "Where's the peacock?", "g": 1, "prop": 1},
  {"id": "zoo-elephant", "en": "elephant", "vi": "con voi", "say": "It's an elephant.", "ask": "Where's the elephant?", "g": 2, "prop": 1},
  {"id": "zoo-giraffe", "en": "giraffe", "vi": "hươu cao cổ", "say": "It's a giraffe.", "ask": "Where's the giraffe?", "g": 2, "prop": 1},
  {"id": "zoo-hippo", "en": "hippo", "vi": "hà mã", "say": "It's a hippo.", "ask": "Where's the hippo?", "g": 2, "prop": 1},
  {"id": "zoo-rhino", "en": "rhino", "vi": "tê giác", "say": "It's a rhino.", "ask": "Where's the rhino?", "g": 2, "prop": 1}
 ],
 "talks": [
  {"title": "My trip to the zoo", "p": "zoo-giraffe", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "I go to the zoo with my family.", "p": ["family-mom", "family-dad", "zoo-lion"], "k": "zoo", "x": ["moon", "bath"]},
    {"t": "I see a lion and a tiger.", "p": ["zoo-lion", "zoo-tiger"], "k": "lion", "x": ["leaf", "bus"]},
    {"t": "The giraffe has a long neck.", "p": ["zoo-giraffe"], "k": "long", "x": ["red", "small"]},
    {"t": "The elephant is very big.", "p": ["zoo-elephant"], "k": "big", "x": ["small", "yellow"]},
    {"t": "I love the zoo!", "p": ["zoo-peacock", "ui-heart"], "k": "love", "x": ["drink", "wear"]}]},
  {"title": "My favorite animal", "p": "zoo-penguin", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "My favorite animal is the penguin.", "p": ["zoo-penguin", "ui-heart"], "k": "penguin", "x": ["parrot", "tiger"]},
    {"t": "It is black and white.", "p": ["zoo-penguin", "colors-black", "colors-white"], "k": "black", "x": ["pink", "orange"]},
    {"t": "It is a bird, but it can't fly.", "p": ["zoo-penguin"], "k": "fly", "x": ["swim", "eat"]},
    {"t": "It can swim very fast.", "p": ["zoo-penguin", "animals-fish"], "k": "swim", "x": ["read", "drive"]},
    {"t": "I love penguins!", "p": ["zoo-penguin", "ui-heart"], "k": "penguins", "x": ["pencils", "pizza"]}]},
  {"title": "The lion", "p": "zoo-lion", "lines": [
    {"t": "This is a lion.", "p": ["zoo-lion"], "k": "lion", "x": ["hippo", "parrot"]},
    {"t": "It is a big cat.", "p": ["zoo-lion", "animals-cat"], "k": "cat", "x": ["dog", "bird"]},
    {"t": "It has four legs and a long tail.", "p": ["zoo-lion", "numbers-four"], "k": "tail", "x": ["hat", "spade"]},
    {"t": "It lives with its family.", "p": ["zoo-lion", "treasure-lion", "animals-cat"], "k": "family", "x": ["bucket", "sleigh"]},
    {"t": "It says: Roar!", "p": ["zoo-lion", "ui-speech"], "k": "says", "x": ["wears", "flies"]}]}
 ],
 "quiz": [
  {"q": "What has a very long neck?", "a": "a giraffe", "x": ["a hippo", "a penguin"]},
  {"q": "Which bird can't fly?", "a": "a penguin", "x": ["a parrot", "a flamingo"]},
  {"q": "What color is a flamingo?", "a": "pink", "x": ["green", "blue"]},
  {"q": "What color is a penguin?", "a": "black and white", "x": ["red and green", "pink and yellow"]},
  {"q": "Which animal says: Roar?", "a": "a lion", "x": ["a duck", "a penguin"]},
  {"q": "Which animal has a long trunk?", "a": "an elephant", "x": ["a tiger", "a parrot"]},
  {"q": "What has black stripes?", "a": "a tiger", "x": ["a hippo", "a flamingo"]},
  {"q": "Where can we see many animals?", "a": "at the zoo", "x": ["in the bath", "on the bus"]}
 ]},
{"id": "weather", "en": "Weather and Clothes", "vi": "Thời tiết và quần áo", "color": "#8FA0F0", "groups": ["Weather", "How I feel", "Clothes"],
 "words": [
  {"id": "weather-sunny", "en": "sunny", "vi": "trời nắng", "say": "It's sunny today.", "ask": "Which one is sunny?", "g": 0},
  {"id": "weather-rainy", "en": "rainy", "vi": "trời mưa", "say": "It's rainy today.", "ask": "Which one is rainy?", "g": 0},
  {"id": "weather-cloudy", "en": "cloudy", "vi": "nhiều mây", "say": "It's cloudy today.", "ask": "Which one is cloudy?", "g": 0},
  {"id": "weather-windy", "en": "windy", "vi": "nhiều gió", "say": "It's windy today.", "ask": "Which one is windy?", "g": 0},
  {"id": "weather-snowy", "en": "snowy", "vi": "có tuyết", "say": "It's snowy today.", "ask": "Which one is snowy?", "g": 0},
  {"id": "weather-stormy", "en": "stormy", "vi": "có bão", "say": "It's stormy today.", "ask": "Which one is stormy?", "g": 0},
  {"id": "weather-hot", "en": "hot", "vi": "nóng", "say": "I am so hot!", "ask": "Which one is hot?", "g": 1},
  {"id": "weather-cold", "en": "cold", "vi": "lạnh", "say": "Brr! I am so cold!", "ask": "Which one is cold?", "g": 1},
  {"id": "weather-coat", "en": "coat", "vi": "áo khoác", "say": "It's a coat.", "ask": "Where's the coat?", "g": 2, "prop": 1},
  {"id": "weather-scarf", "en": "scarf", "vi": "khăn quàng", "say": "It's a scarf.", "ask": "Where's the scarf?", "g": 2, "prop": 1},
  {"id": "weather-gloves", "en": "gloves", "vi": "găng tay", "say": "They are gloves.", "ask": "Where are the gloves?", "g": 2, "prop": 1},
  {"id": "weather-boots", "en": "boots", "vi": "đôi ủng", "say": "They are boots.", "ask": "Where are the boots?", "g": 2, "prop": 1},
  {"id": "weather-sunglasses", "en": "sunglasses", "vi": "kính râm", "say": "They are sunglasses.", "ask": "Where are the sunglasses?", "g": 2, "prop": 1},
  {"id": "weather-shorts", "en": "shorts", "vi": "quần đùi", "say": "They are shorts.", "ask": "Where are the shorts?", "g": 2, "prop": 1}
 ],
 "talks": [
  {"title": "A snowy day", "p": "weather-snowy", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "Today is snowy.", "p": ["weather-snowy"], "k": "snowy", "x": ["sunny", "hot"]},
    {"t": "It is very cold.", "p": ["weather-cold"], "k": "cold", "x": ["hot", "green"]},
    {"t": "I wear a scarf and gloves.", "p": ["weather-scarf", "weather-gloves"], "k": "scarf", "x": ["shell", "bus"]},
    {"t": "I make a big snowman.", "p": ["christmas-snowman"], "k": "snowman", "x": ["sandcastle", "cake"]},
    {"t": "Snow is so much fun!", "p": ["christmas-snowflake", "ui-heart"], "k": "fun", "x": ["sad", "long"]}]},
  {"title": "A rainy day", "p": "weather-rainy", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "Today is rainy.", "p": ["weather-rainy"], "k": "rainy", "x": ["sunny", "snowy"]},
    {"t": "I wear a coat and boots.", "p": ["weather-coat", "weather-boots"], "k": "boots", "x": ["shorts", "books"]},
    {"t": "I have a big umbrella.", "p": ["letter-umbrella"], "k": "umbrella", "x": ["elephant", "egg"]},
    {"t": "I see a rainbow in the sky.", "p": ["nature-rainbow"], "k": "rainbow", "x": ["crab", "bed"]},
    {"t": "I like rainy days!", "p": ["weather-rainy", "ui-heart"], "k": "like", "x": ["eat", "build"]}]},
  {"title": "A sunny day", "p": "weather-sunny", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "Today is sunny.", "p": ["weather-sunny"], "k": "sunny", "x": ["rainy", "cold"]},
    {"t": "It is very hot.", "p": ["weather-hot"], "k": "hot", "x": ["snowy", "small"]},
    {"t": "I wear shorts and sunglasses.", "p": ["weather-shorts", "weather-sunglasses"], "k": "sunglasses", "x": ["gloves", "bells"]},
    {"t": "I eat ice cream.", "p": ["food-icecream"], "k": "eat", "x": ["wear", "read"]},
    {"t": "I love sunny days!", "p": ["weather-sunny", "ui-heart"], "k": "love", "x": ["wash", "pull"]}]}
 ],
 "quiz": [
  {"q": "What do we wear on a cold day?", "a": "a coat and a scarf", "x": ["shorts and sunglasses", "a towel and a bucket"]},
  {"q": "What do we wear on our hands?", "a": "gloves", "x": ["boots", "sunglasses"]},
  {"q": "What do we wear on our feet?", "a": "boots", "x": ["gloves", "a scarf"]},
  {"q": "What do we need on a rainy day?", "a": "an umbrella", "x": ["sunglasses", "a sandcastle"]},
  {"q": "When can we make a snowman?", "a": "on a snowy day", "x": ["on a hot day", "on a sunny day"]},
  {"q": "When do we fly a kite?", "a": "on a windy day", "x": ["on a stormy night", "in the bath"]},
  {"q": "What do we wear on our eyes?", "a": "sunglasses", "x": ["gloves", "boots"]},
  {"q": "What can we eat on a hot day?", "a": "ice cream", "x": ["a scarf", "an umbrella"]}
 ]},
{"id": "party", "en": "My Birthday", "vi": "Sinh nhật", "color": "#FF93BC", "groups": ["Food", "Party things", "Activities"],
 "words": [
  {"id": "party-birthday-cake", "en": "birthday cake", "vi": "bánh sinh nhật", "say": "It's a birthday cake.", "ask": "Where's the birthday cake?", "g": 0, "key": "cake", "prop": 1},
  {"id": "party-cupcake", "en": "cupcake", "vi": "bánh nướng nhỏ", "say": "It's a cupcake.", "ask": "Where's the cupcake?", "g": 0, "prop": 1},
  {"id": "party-pizza", "en": "pizza", "vi": "bánh pizza", "say": "It's a yummy pizza.", "ask": "Where's the pizza?", "g": 0, "prop": 1},
  {"id": "party-popcorn", "en": "popcorn", "vi": "bỏng ngô", "say": "I like popcorn.", "ask": "Where's the popcorn?", "g": 0, "prop": 1},
  {"id": "party-lollipop", "en": "lollipop", "vi": "kẹo mút", "say": "It's a lollipop.", "ask": "Where's the lollipop?", "g": 0, "prop": 1},
  {"id": "party-candle", "en": "candle", "vi": "cây nến", "say": "It's a candle.", "ask": "Where's the candle?", "g": 1, "prop": 1},
  {"id": "party-balloon", "en": "balloon", "vi": "bóng bay", "say": "It's a balloon.", "ask": "Where's the balloon?", "g": 1, "prop": 1},
  {"id": "party-party-popper", "en": "party popper", "vi": "pháo giấy", "say": "It's a party popper.", "ask": "Where's the party popper?", "g": 1, "key": "party", "prop": 1},
  {"id": "party-sing-songs", "en": "sing songs", "vi": "hát", "say": "I sing songs.", "ask": "Find the picture: sing songs!", "g": 2, "key": "songs"},
  {"id": "party-dance", "en": "dance", "vi": "nhảy múa", "say": "I dance with my friends.", "ask": "Find the picture: dance!", "g": 2},
  {"id": "party-take-photos", "en": "take photos", "vi": "chụp ảnh", "say": "I take photos.", "ask": "Find the picture: take photos!", "g": 2, "key": "photos"},
  {"id": "party-play-games", "en": "play games", "vi": "chơi trò chơi", "say": "I play games.", "ask": "Find the picture: play games!", "g": 2, "key": "games"}
 ],
 "talks": [
  {"title": "My birthday party", "p": "party-birthday-cake", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "Today is my birthday.", "p": ["party-birthday-cake"], "k": "birthday", "x": ["breakfast", "beach"]},
    {"t": "I am so happy.", "p": ["ui-happy"], "k": "happy", "x": ["cold", "dirty"]},
    {"t": "My friends sing songs and dance.", "p": ["party-sing-songs", "party-dance"], "k": "sing", "x": ["swim", "sleep"]},
    {"t": "We eat pizza and popcorn.", "p": ["party-pizza", "party-popcorn"], "k": "pizza", "x": ["shells", "boots"]},
    {"t": "Thank you for coming!", "p": ["ui-wave", "ui-heart"], "k": "Thank", "x": ["Wash", "Find"]}]},
  {"title": "My birthday cake", "p": "party-candle", "lines": [
    {"t": "This is my birthday cake.", "p": ["party-birthday-cake"], "k": "cake", "x": ["crab", "coat"]},
    {"t": "It has candles on it.", "p": ["party-birthday-cake", "party-candle"], "k": "candles", "x": ["clouds", "socks"]},
    {"t": "I make a wish.", "p": ["nature-star"], "k": "wish", "x": ["fish", "dish"]},
    {"t": "I blow out the candles.", "p": ["party-candle", "weather-windy"], "k": "blow", "x": ["eat", "wear"]},
    {"t": "It is so yummy!", "p": ["party-birthday-cake", "ui-heart"], "k": "yummy", "x": ["rainy", "windy"]}]}
 ],
 "quiz": [
  {"q": "What do we put on a birthday cake?", "a": "candles", "x": ["socks", "shells"]},
  {"q": "What do we say on a birthday?", "a": "Happy birthday!", "x": ["Good night!", "Merry Christmas!"]},
  {"q": "What do we do with the candles?", "a": "blow them out", "x": ["eat them", "wear them"]},
  {"q": "What do friends give you?", "a": "a present", "x": ["an elephant", "a bed"]},
  {"q": "What can we eat at a party?", "a": "pizza and cake", "x": ["balloons and candles", "shoes and socks"]},
  {"q": "What can fly up in the sky?", "a": "a balloon", "x": ["a pizza", "a cake"]},
  {"q": "What do we use to take photos?", "a": "a camera", "x": ["a cupcake", "a candle"]},
  {"q": "How do you feel on your birthday?", "a": "happy", "x": ["sleepy", "sick"]}
 ]},
{"id": "jobs", "en": "Jobs", "vi": "Nghề nghiệp", "color": "#FFB43B", "groups": ["People", "Cars and trucks", "Places"],
 "words": [
  {"id": "jobs-doctor", "en": "doctor", "vi": "bác sĩ", "say": "It's a doctor.", "ask": "Where's the doctor?", "g": 0},
  {"id": "jobs-teacher", "en": "teacher", "vi": "cô giáo", "say": "It's a teacher.", "ask": "Where's the teacher?", "g": 0},
  {"id": "jobs-firefighter", "en": "firefighter", "vi": "lính cứu hỏa", "say": "It's a firefighter.", "ask": "Where's the firefighter?", "g": 0},
  {"id": "jobs-police-officer", "en": "police officer", "vi": "cảnh sát", "say": "It's a police officer.", "ask": "Where's the police officer?", "g": 0, "key": "police"},
  {"id": "jobs-farmer", "en": "farmer", "vi": "bác nông dân", "say": "It's a farmer.", "ask": "Where's the farmer?", "g": 0},
  {"id": "jobs-chef", "en": "chef", "vi": "đầu bếp", "say": "It's a chef.", "ask": "Where's the chef?", "g": 0},
  {"id": "jobs-pilot", "en": "pilot", "vi": "phi công", "say": "It's a pilot.", "ask": "Where's the pilot?", "g": 0},
  {"id": "jobs-astronaut", "en": "astronaut", "vi": "phi hành gia", "say": "It's an astronaut.", "ask": "Where's the astronaut?", "g": 0},
  {"id": "jobs-ambulance", "en": "ambulance", "vi": "xe cứu thương", "say": "It's an ambulance.", "ask": "Where's the ambulance?", "g": 1, "prop": 1},
  {"id": "jobs-fire-truck", "en": "fire truck", "vi": "xe cứu hỏa", "say": "It's a fire truck.", "ask": "Where's the fire truck?", "g": 1, "key": "truck", "prop": 1},
  {"id": "jobs-police-car", "en": "police car", "vi": "xe cảnh sát", "say": "It's a police car.", "ask": "Where's the police car?", "g": 1, "key": "car", "prop": 1},
  {"id": "jobs-tractor", "en": "tractor", "vi": "máy kéo", "say": "It's a tractor.", "ask": "Where's the tractor?", "g": 1, "prop": 1},
  {"id": "jobs-hospital", "en": "hospital", "vi": "bệnh viện", "say": "It's a hospital.", "ask": "Where's the hospital?", "g": 2, "prop": 1},
  {"id": "jobs-school", "en": "school", "vi": "trường học", "say": "It's a school.", "ask": "Where's the school?", "g": 2, "prop": 1}
 ],
 "talks": [
  {"title": "When I grow up", "p": "jobs-doctor", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "When I grow up, I want to be a doctor.", "p": ["jobs-doctor"], "k": "doctor", "x": ["tractor", "donut"]},
    {"t": "I work in a hospital.", "p": ["jobs-hospital"], "k": "hospital", "x": ["bathtub", "rocket"]},
    {"t": "I help sick people.", "p": ["jobs-doctor", "jobs-ambulance"], "k": "help", "x": ["eat", "wear"]},
    {"t": "I am kind and smart.", "p": ["jobs-doctor", "ui-heart"], "k": "kind", "x": ["cold", "windy"]},
    {"t": "I love my job!", "p": ["jobs-doctor", "ui-heart"], "k": "job", "x": ["jam", "jet"]}]},
  {"title": "The firefighter", "p": "jobs-firefighter", "lines": [
    {"t": "This is a firefighter.", "p": ["jobs-firefighter"], "k": "firefighter", "x": ["farmer", "flamingo"]},
    {"t": "He wears a big helmet.", "p": ["jobs-firefighter", "shop-helmet"], "k": "helmet", "x": ["hippo", "pizza"]},
    {"t": "He drives a fire truck.", "p": ["jobs-fire-truck"], "k": "drives", "x": ["eats", "reads"]},
    {"t": "He puts out fires.", "p": ["ui-fire", "jobs-firefighter"], "k": "fires", "x": ["feet", "fish"]},
    {"t": "He is very brave!", "p": ["jobs-firefighter", "ui-heart"], "k": "brave", "x": ["rainy", "round"]}]},
  {"title": "The astronaut", "p": "jobs-astronaut", "lines": [
    {"t": "This is an astronaut.", "p": ["jobs-astronaut"], "k": "astronaut", "x": ["elephant", "apple"]},
    {"t": "She wears a white suit.", "p": ["jobs-astronaut", "colors-white"], "k": "white", "x": ["brown", "purple"]},
    {"t": "She flies in a rocket.", "p": ["treasure-rocket"], "k": "rocket", "x": ["bucket", "tractor"]},
    {"t": "She goes to the moon.", "p": ["nature-moon"], "k": "moon", "x": ["zoo", "sea"]},
    {"t": "I want to be an astronaut!", "p": ["jobs-astronaut", "ui-heart"], "k": "want", "x": ["wash", "build"]}]}
 ],
 "quiz": [
  {"q": "Who flies a plane?", "a": "a pilot", "x": ["a chef", "a farmer"]},
  {"q": "Who helps sick people?", "a": "a doctor", "x": ["a pilot", "a farmer"]},
  {"q": "Who cooks food?", "a": "a chef", "x": ["an astronaut", "a police officer"]},
  {"q": "Who drives a fire truck?", "a": "a firefighter", "x": ["a teacher", "a doctor"]},
  {"q": "Who goes to the moon?", "a": "an astronaut", "x": ["a chef", "a teacher"]},
  {"q": "Where does a doctor work?", "a": "in a hospital", "x": ["on the moon", "in the sea"]},
  {"q": "What does a farmer drive?", "a": "a tractor", "x": ["a rocket", "an ambulance"]},
  {"q": "Where does a teacher work?", "a": "at school", "x": ["in the bath", "on the moon"]}
 ]},
{"id": "day", "en": "My Day", "vi": "Một ngày của bé", "color": "#FFD533", "groups": ["At home", "Outside"],
 "words": [
  {"id": "day-wake-up", "en": "wake up", "vi": "thức dậy", "say": "I wake up in the morning.", "ask": "Find the picture: wake up!", "g": 0, "key": "wake"},
  {"id": "day-brush-my-teeth", "en": "brush my teeth", "vi": "đánh răng", "say": "I brush my teeth.", "ask": "Find the picture: brush my teeth!", "g": 0, "key": "teeth"},
  {"id": "day-eat-breakfast", "en": "eat breakfast", "vi": "ăn sáng", "say": "I eat breakfast.", "ask": "Find the picture: eat breakfast!", "g": 0, "key": "eat"},
  {"id": "day-go-to-school", "en": "go to school", "vi": "đi học", "say": "I go to school.", "ask": "Find the picture: go to school!", "g": 1, "key": "school"},
  {"id": "day-ride-my-bike", "en": "ride my bike", "vi": "đạp xe", "say": "I ride my bike.", "ask": "Find the picture: ride my bike!", "g": 1, "key": "bike"},
  {"id": "day-play-soccer", "en": "play soccer", "vi": "đá bóng", "say": "I play soccer.", "ask": "Find the picture: play soccer!", "g": 1, "key": "soccer"},
  {"id": "day-fly-a-kite", "en": "fly a kite", "vi": "thả diều", "say": "I fly a kite.", "ask": "Find the picture: fly a kite!", "g": 1, "key": "kite"},
  {"id": "day-plant-flowers", "en": "plant flowers", "vi": "trồng hoa", "say": "I plant flowers.", "ask": "Find the picture: plant flowers!", "g": 1, "key": "flowers"},
  {"id": "day-watch-tv", "en": "watch TV", "vi": "xem ti vi", "say": "I watch TV.", "ask": "Find the picture: watch TV!", "g": 0, "key": "watch"},
  {"id": "day-take-a-bath", "en": "take a bath", "vi": "đi tắm", "say": "I take a bath.", "ask": "Find the picture: take a bath!", "g": 0, "key": "bath"},
  {"id": "day-go-to-bed", "en": "go to bed", "vi": "đi ngủ", "say": "I go to bed at night.", "ask": "Find the picture: go to bed!", "g": 0, "key": "bed"}
 ],
 "talks": [
  {"title": "My morning", "p": "day-wake-up", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "I wake up at seven o'clock.", "p": ["day-wake-up", "numbers-seven"], "k": "wake", "x": ["jump", "sit"]},
    {"t": "I brush my teeth.", "p": ["day-brush-my-teeth"], "k": "teeth", "x": ["shoes", "trees"]},
    {"t": "I eat breakfast with my mom.", "p": ["day-eat-breakfast", "family-mom"], "k": "breakfast", "x": ["blocks", "bikes"]},
    {"t": "I go to school.", "p": ["day-go-to-school"], "k": "school", "x": ["snow", "star"]},
    {"t": "Have a nice day!", "p": ["nature-sun", "ui-wave"], "k": "day", "x": ["dog", "duck"]}]},
  {"title": "After school", "p": "day-ride-my-bike", "lines": [
    {"t": "Hello! I'm …", "me": 1, "p": ["ui-wave"]},
    {"t": "After school, I ride my bike.", "p": ["day-ride-my-bike"], "k": "ride", "x": ["eat", "wash"]},
    {"t": "I play soccer with my friends.", "p": ["day-play-soccer", "ui-kids"], "k": "soccer", "x": ["pizza", "breakfast"]},
    {"t": "I take a bath.", "p": ["day-take-a-bath"], "k": "bath", "x": ["bus", "bird"]},
    {"t": "I read a book with my dad.", "p": ["toys-book", "family-dad"], "k": "book", "x": ["boat", "ball"]},
    {"t": "I go to bed. Good night!", "p": ["day-go-to-bed", "nature-moon"], "k": "bed", "x": ["sea", "zoo"]}]}
 ],
 "quiz": [
  {"q": "What do we do in the morning?", "a": "wake up", "x": ["go to bed", "look at the moon"]},
  {"q": "What do we brush?", "a": "our teeth", "x": ["our bed", "our breakfast"]},
  {"q": "When do we go to bed?", "a": "at night", "x": ["in the morning", "at breakfast"]},
  {"q": "Where do we learn?", "a": "at school", "x": ["in the bath", "in bed"]},
  {"q": "What do we kick?", "a": "a soccer ball", "x": ["a book", "a bed"]},
  {"q": "What do we do when we are dirty?", "a": "take a bath", "x": ["watch TV", "fly a kite"]},
  {"q": "What flies in the wind?", "a": "a kite", "x": ["a bike", "a bed"]},
  {"q": "What do we ride?", "a": "a bike", "x": ["a book", "a bath"]}
 ]}
]
};
