// Chữ cái, kho báu, tranh tô màu và bài hát (bài hát dân gian, đã hết bản quyền). Dấu · ngắt âm tiết, mỗi âm tiết một nốt.
// Phần dưới phải giữ đúng dạng JSON vì công cụ tạo tiếng đọc thẳng file này.
window.BIBO_EXTRA = {
"lines": {
 "path": "Let's go!",
 "trace": "Trace the letter with your finger!",
 "paint": "Let's paint!",
 "free": "Beautiful! Now paint anything you like!",
 "maze": "Help me find the way!",
 "song": "Let's play a song!",
 "sing": "Now, sing with me!",
 "treasure": "Wow! A treasure for our village!",
 "tomorrow": "All done! See you tomorrow!",
 "arcade": "Let's play a game!"
},
"letters": [
 {"ch": "A", "pic": "fruits-apple", "en": "apple", "text": "A is for apple!", "say": "Eigh is for apple!"},
 {"ch": "B", "pic": "toys-ball", "en": "ball", "text": "B is for ball!"},
 {"ch": "C", "pic": "animals-cat", "en": "cat", "text": "C is for cat!"},
 {"ch": "D", "pic": "animals-dog", "en": "dog", "text": "D is for dog!"},
 {"ch": "E", "pic": "food-egg", "en": "egg", "text": "E is for egg!"},
 {"ch": "F", "pic": "animals-fish", "en": "fish", "text": "F is for fish!"},
 {"ch": "G", "pic": "fruits-grapes", "en": "grapes", "text": "G is for grapes!"},
 {"ch": "H", "pic": "clothes-hat", "en": "hat", "text": "H is for hat!"},
 {"ch": "I", "pic": "food-icecream", "en": "ice cream", "text": "I is for ice cream!"},
 {"ch": "J", "pic": "letter-jeans", "en": "jeans", "text": "J is for jeans!"},
 {"ch": "K", "pic": "toys-kite", "en": "kite", "text": "K is for kite!"},
 {"ch": "L", "pic": "nature-leaf", "en": "leaf", "text": "L is for leaf!"},
 {"ch": "M", "pic": "nature-moon", "en": "moon", "text": "M is for moon!"},
 {"ch": "N", "pic": "body-nose", "en": "nose", "text": "N is for nose!"},
 {"ch": "O", "pic": "fruits-orange", "en": "orange", "text": "O is for orange!"},
 {"ch": "P", "pic": "animals-pig", "en": "pig", "text": "P is for pig!"},
 {"ch": "Q", "pic": "letter-queen", "en": "queen", "text": "Q is for queen!"},
 {"ch": "R", "pic": "animals-rabbit", "en": "rabbit", "text": "R is for rabbit!"},
 {"ch": "S", "pic": "nature-sun", "en": "sun", "text": "S is for sun!"},
 {"ch": "T", "pic": "nature-tree", "en": "tree", "text": "T is for tree!"},
 {"ch": "U", "pic": "letter-umbrella", "en": "umbrella", "text": "U is for umbrella!"},
 {"ch": "V", "pic": "letter-violin", "en": "violin", "text": "V is for violin!"},
 {"ch": "W", "pic": "fruits-watermelon", "en": "watermelon", "text": "W is for watermelon!"},
 {"ch": "X", "pic": "letter-fox", "en": "fox", "text": "X is in fox!"},
 {"ch": "Y", "pic": "toys-yo-yo", "en": "yo-yo", "text": "Y is for yo-yo!"},
 {"ch": "Z", "pic": "letter-zebra", "en": "zebra", "text": "Z is for zebra!"}
],
"treasures": [
 {"id": "treasure-castle", "en": "castle", "vi": "lâu đài", "say": "Wow! A castle!"},
 {"id": "treasure-rocket", "en": "rocket", "vi": "tên lửa", "say": "Wow! A rocket!"},
 {"id": "treasure-dinosaur", "en": "dinosaur", "vi": "khủng long", "say": "Wow! A dinosaur!", "walk": 1},
 {"id": "treasure-unicorn", "en": "unicorn", "vi": "kỳ lân", "say": "Wow! A unicorn!", "walk": 1},
 {"id": "treasure-ferriswheel", "en": "ferris wheel", "vi": "đu quay", "say": "Wow! A ferris wheel!"},
 {"id": "treasure-snowman", "en": "snowman", "vi": "người tuyết", "say": "Wow! A snowman!"},
 {"id": "treasure-elephant", "en": "elephant", "vi": "con voi", "say": "Wow! An elephant!", "walk": 1},
 {"id": "treasure-tent", "en": "tent", "vi": "cái lều", "say": "Wow! A tent!"},
 {"id": "treasure-lion", "en": "lion", "vi": "sư tử", "say": "Wow! A lion!", "walk": 1},
 {"id": "treasure-fountain", "en": "fountain", "vi": "đài phun nước", "say": "Wow! A fountain!"},
 {"id": "treasure-penguin", "en": "penguin", "vi": "chim cánh cụt", "say": "Wow! A penguin!", "walk": 1},
 {"id": "treasure-giraffe", "en": "giraffe", "vi": "hươu cao cổ", "say": "Wow! A giraffe!", "walk": 1},
 {"id": "treasure-butterfly", "en": "butterfly", "vi": "con bướm", "say": "Wow! A butterfly!", "walk": 1},
 {"id": "treasure-monkey", "en": "monkey", "vi": "con khỉ", "say": "Wow! A monkey!", "walk": 1},
 {"id": "treasure-octopus", "en": "octopus", "vi": "bạch tuộc", "say": "Wow! An octopus!", "walk": 1}
],
"paint": ["animals-fish", "food-cake", "food-candy", "vehicles-car", "vehicles-bus", "vehicles-truck", "vehicles-boat", "vehicles-plane", "clothes-hat", "clothes-shirt", "clothes-dress", "clothes-shoe", "clothes-socks", "clothes-pants", "clothes-bag", "nature-sun", "nature-star", "nature-cloud", "nature-flower", "nature-tree", "nature-leaf", "toys-ball", "toys-kite", "toys-book", "toys-balloon", "toys-drum"],
"songs": [
 {"id": "twinkle", "title": "Twinkle, Twinkle, Little Star", "cast": ["nature-star", "nature-moon", "nature-cloud"], "lines": [{"text": "Twin·kle, twin·kle, lit·tle star,", "notes": [0, 0, 4, 4, 5, 5, 4], "beats": [1, 1, 1, 1, 1, 1, 2]}, {"text": "How I won·der what you are.", "notes": [3, 3, 2, 2, 1, 1, 0], "beats": [1, 1, 1, 1, 1, 1, 2]}, {"text": "Up a·bove the world so high,", "notes": [4, 4, 3, 3, 2, 2, 1], "beats": [1, 1, 1, 1, 1, 1, 2]}, {"text": "Like a dia·mond in the sky.", "notes": [4, 4, 3, 3, 2, 2, 1], "beats": [1, 1, 1, 1, 1, 1, 2]}, {"text": "Twin·kle, twin·kle, lit·tle star,", "notes": [0, 0, 4, 4, 5, 5, 4], "beats": [1, 1, 1, 1, 1, 1, 2]}, {"text": "How I won·der what you are.", "notes": [3, 3, 2, 2, 1, 1, 0], "beats": [1, 1, 1, 1, 1, 1, 2]}]},
 {"id": "row", "title": "Row, Row, Row Your Boat", "cast": ["animals-duck", "vehicles-boat", "animals-fish"], "lines": [{"text": "Row, row, row your boat,", "notes": [0, 0, 0, 1, 2], "beats": [1, 1, 0.67, 0.33, 1]}, {"text": "Gent·ly down the stream.", "notes": [2, 1, 2, 3, 4], "beats": [0.67, 0.33, 0.67, 0.33, 2]}, {"text": "Mer·ri·ly, mer·ri·ly, mer·ri·ly, mer·ri·ly,", "notes": [7, 7, 7, 4, 4, 4, 2, 2, 2, 0, 0, 0], "beats": [0.34, 0.33, 0.33, 0.34, 0.33, 0.33, 0.34, 0.33, 0.33, 0.34, 0.33, 0.33]}, {"text": "Life is but a dream.", "notes": [4, 3, 2, 1, 0], "beats": [0.67, 0.33, 0.67, 0.33, 2]}]},
 {"id": "farm", "title": "Old MacDonald", "cast": ["family-grandpa", "animals-cow", "animals-chicken"], "lines": [{"text": "Old Mac·Don·ald had a farm,", "notes": [3, 3, 3, 0, 1, 1, 0], "beats": [1, 1, 1, 1, 1, 1, 2]}, {"text": "E-I-E-I-O!", "notes": [5, 5, 4, 4, 3], "beats": [1, 1, 1, 1, 2], "say": "E, I, E, I, O!"}, {"text": "And on his farm he had a cow,", "notes": [0, 3, 3, 3, 0, 1, 1, 0], "beats": [1, 1, 1, 1, 1, 1, 1, 2]}, {"text": "E-I-E-I-O!", "notes": [5, 5, 4, 4, 3], "beats": [1, 1, 1, 1, 2], "say": "E, I, E, I, O!"}]},
 {"id": "mary", "title": "Mary Had a Little Lamb", "cast": ["family-sister", "song-lamb", "nature-flower"], "lines": [{"text": "Ma·ry had a lit·tle lamb,", "notes": [2, 1, 0, 1, 2, 2, 2], "beats": [1, 1, 1, 1, 1, 1, 2]}, {"text": "Lit·tle lamb, lit·tle lamb,", "notes": [1, 1, 1, 2, 4, 4], "beats": [1, 1, 2, 1, 1, 2]}, {"text": "Ma·ry had a lit·tle lamb,", "notes": [2, 1, 0, 1, 2, 2, 2], "beats": [1, 1, 1, 1, 1, 1, 2]}, {"text": "Its fleece was white as snow.", "notes": [2, 1, 1, 2, 1, 0], "beats": [1, 1, 1, 1, 1, 2]}]},
 {"id": "bridge", "title": "London Bridge", "cast": ["vehicles-car", "vehicles-bus", "vehicles-boat"], "lines": [{"text": "Lon·don Bridge is fall·ing down,", "notes": [4, 5, 4, 3, 2, 3, 4], "beats": [1.5, 0.5, 1, 1, 1, 1, 2]}, {"text": "Fall·ing down, fall·ing down,", "notes": [1, 2, 3, 2, 3, 4], "beats": [1, 1, 2, 1, 1, 2]}, {"text": "Lon·don Bridge is fall·ing down,", "notes": [4, 5, 4, 3, 2, 3, 4], "beats": [1.5, 0.5, 1, 1, 1, 1, 2]}, {"text": "My fair la·dy.", "notes": [1, 4, 2, 0], "beats": [2, 2, 1, 2]}]}
]
};
