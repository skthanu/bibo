// Lộ trình học của từng độ tuổi và luật "học trước, chơi sau".
// Mỗi trò chơi, mỗi việc chăm Bô, mỗi chuyện chỉ mở khi bé đã học đủ các từ mà nó hỏi tới. Chỉ có tính toán, không đụng tới màn hình.
(function (root) {
  const DATA = root.BIBO_DATA, EXTRA = root.BIBO_EXTRA, STORIES = root.BIBO_STORIES;

  const AGES = [
    { age: 3, name: "3–4 tuổi", pic: "animals-chicken", note: "Bài ngắn, ít hình để chọn, chỉ cần nghe và chạm" },
    { age: 5, name: "5–6 tuổi", pic: "animals-rabbit", note: "Nhiều từ hơn, tập đọc chữ, có thêm Lớp học" },
  ];

  // Thứ tự bài. Trái cây, từ chăm Bô, màu và cơ thể nằm sớm để bé sớm chăm được Bô; bé 3–4 tuổi chưa học số 6–10 và từ theo chữ cái.
  const ROADS = {
    3: `animals-0 fruits-0 care-0 colors-0 toys-0 body-0 care-1 body-1 care-2 animals-1 food-0 family-0 vehicles-0 numbers-0
        fruits-1 nature-0 clothes-0 food-1 toys-1 nature-1 vehicles-1 family-1 clothes-1 colors-1 food-2`.split(/\s+/),
    5: `animals-0 fruits-0 care-0 colors-0 body-0 care-1 toys-0 body-1 care-2 numbers-0 food-0 animals-1 vehicles-0 clothes-0 family-0
        colors-1 fruits-1 nature-0 food-1 numbers-1 toys-1 nature-1 vehicles-1 clothes-1 family-1 abc-0 food-2 abc-1`.split(/\s+/),
  };
  const CLASS_AFTER = 6; // bé 5–6 tuổi xong bấy nhiêu bài thì vào được Lớp học

  const LESSONS = {}, lessonOf = {}; // "animals-0" → { key, t: chủ đề, i, words }; mã từ → bài dạy từ đó
  for (const t of DATA.topics) t.lessons.forEach((words, i) => {
    const key = `${t.id}-${i}`;
    LESSONS[key] = { key, t, i, words };
    for (const w of words) lessonOf[w.id] = key;
  });

  const words = (...topics) => DATA.topics.filter(t => topics.includes(t.id)).flatMap(t => t.lessons.flat()).map(w => w.id);
  const DRINKS = EXTRA.drinks, FOODS = words("food", "fruits").filter(id => !DRINKS.includes(id));
  const COLORS = Object.keys(EXTRA.balls).map(c => "colors-" + c), SPOTS = ["body-ear", "body-nose", "body-hand", "body-foot"];
  const isThing = id => !/^(colors|numbers)-/.test(id); // màu và số không giấu được trong đêm, không đặt được trong mê cung

  // Mỗi luật nhận tập hợp mã các từ bé đã học xong.
  const some = (has, list, n) => list.filter(id => has.has(id)).length >= n, every = (has, ...list) => list.every(id => has.has(id));
  const things = (has, n) => [...has].filter(isThing).length >= n;
  const RULES = {
    run: has => has.size >= 4,
    sky: has => has.size >= 4,
    match: has => things(has, 4),
    sums: has => every(has, "numbers-one", "numbers-two", "numbers-three", "numbers-four", "numbers-five") && some(has, COLORS, 3) && things(has, 4),
    trace: has => some(has, EXTRA.letters.map(l => l.pic), 3),
    say: has => has.size >= 3, // nói theo những từ đã học
    song: () => true, // đàn hát chỉ cần bấm phím sáng, không hỏi từ nào
    shop: has => some(has, FOODS, 4),
    maze: has => things(has, 8),
    night: has => things(has, 8),
    hero: has => some(has, COLORS, 3) && things(has, 6),
    paint: has => some(has, COLORS, 3) && root.Shapes.SCENES.some(s => paintable(has, s).length >= 3),
    food: has => every(has, "care-hungry") && some(has, FOODS, 3),
    drink: has => every(has, "care-thirsty") && some(has, DRINKS, 2),
    clean: has => every(has, "care-dirty", "pet-bath") && some(has, SPOTS, 2),
    potty: has => every(has, "pet-toilet", "pet-soap", "body-hand"),
    sleep: has => every(has, "care-sleepy", "pet-bed"),
    fun: has => every(has, "toys-ball") && some(has, COLORS, 3),
    bake: has => RULES.food(has) && every(has, "food-cake") && some(has, EXTRA.bake, 4),
  };
  const paintable = (has, scene) => scene.things.map(x => x[0]).filter(id => has.has(id));
  // Mọi hình mà một chuyện cho bé chạm hay chọn đều phải học rồi.
  const storyWords = s => [...new Set([...(s.needs || []), ...s.scenes.flatMap(c => [...c.cast, ...(c.act && c.act.target ? [c.act.target] : []), ...(c.act && c.act.options || []).map(o => o.word)])])].filter(id => !id.startsWith("ui-"));
  for (const s of STORIES) { const need = storyWords(s); RULES["story-" + s.id] = has => every(has, ...need); }

  const road = age => ROADS[age] || ROADS[5];
  const ready = (has, id) => id in RULES ? RULES[id](has) : true;

  // Còn học tới bài nào thì mở được món này; null nếu lộ trình không có đủ từ.
  function opensAt(has, id, left) {
    const all = new Set(has);
    if (ready(all, id)) return null;
    for (const key of left) { for (const w of LESSONS[key].words) all.add(w.id); if (ready(all, id)) return key; }
    return null;
  }

  // Học lần lượt theo lộ trình thì mỗi bài mở thêm những gì: { "fruits-0": ["shop", …] }.
  function rewards(age) {
    const has = new Set(), open = new Set(Object.keys(RULES).filter(id => ready(has, id))), out = {};
    for (const key of road(age)) {
      for (const w of LESSONS[key].words) has.add(w.id);
      out[key] = Object.keys(RULES).filter(id => !open.has(id) && ready(has, id));
      out[key].forEach(id => open.add(id));
    }
    return out;
  }

  root.Path = { AGES, LESSONS, lessonOf, RULES, CLASS_AFTER, FOODS, DRINKS, COLORS, SPOTS, road, ready, opensAt, rewards, paintable, storyWords };
})(window);
