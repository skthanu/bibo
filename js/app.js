// Nối các màn hình: chào, làng, ruộng bậc thang (chọn bài), bài học, trò chơi, chuyện, sổ sticker, đi ngủ.
(function (root) {
  const { h, pic, tint, shuffle, calf, icon, shade } = root.UI;
  const { talk, fx, stop, unlock, wait } = root.Sound;
  const { tell } = root.Guide;
  const P = root.Progress, Play = root.Play, DATA = root.BIBO_DATA, Path = root.Path;
  const app = document.getElementById("app");

  const topicOf = {}, wordOf = {};
  for (const t of DATA.topics) for (const w of t.lessons.flat()) { topicOf[w.id] = t; wordOf[w.id] = w; }

  for (const t of root.BIBO_EXTRA.treasures) { wordOf[t.id] = t; topicOf[t.id] = { id: "treasure" }; }

  Object.assign(wordOf, root.Class.wordOf); Object.assign(topicOf, root.Class.unitOf); // từ của Lớp học nâng cao

  const Kids = root.Kids;
  let kid = Kids.current().id; // bé đang chơi; mọi thứ lưu vào ngăn của bé này
  let state = P.restore(Kids.read(kid));
  let ctx = { alive: false };
  let trail = [], visiting = false, step = null; // các màn đã qua, đang ở trong một màn chơi hay không, chặng hành trình đang làm
  let counting = false, touched = Date.now();
  settle();

  function save() { Kids.write(kid, JSON.stringify(state)); }
  function settle() { Kids.now = kid; root.Sound.setSlow(state.settings.slow); root.Sound.setMusic(state.settings.music); root.UI.look = root.Village.lookOf(state); }
  function switchKid(id) { kid = id; Kids.use(id); state = P.restore(Kids.read(id)); trail = []; step = null; game.owing = null; settle(); }
  const today = () => P.dayOf(new Date());

  // Chỉ tính giờ khi màn hình đang mở và bé còn chạm trong 60 giây gần đây.
  addEventListener("pointerdown", () => { touched = Date.now(); });
  setInterval(() => {
    if (counting && !document.hidden && Date.now() - touched < 60000) { P.addSeconds(state, 5, today()); save(); }
  }, 5000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  addEventListener("contextmenu", e => { if (e.target.closest("button, img")) e.preventDefault(); });

  // iPad có lúc vẫn kéo cả trang khi bé đang rê ngón tay trong trò chơi, làm đứt nét.
  document.addEventListener("touchmove", e => { if (e.cancelable && e.target.closest && e.target.closest(".letter, .maze-board, .track-view, .pad, .coach, .hero-game, .night-game, .room-stage, .prop, .piece, .bar-key, .letters-board, .fish-sea")) e.preventDefault(); }, { passive: false });

  // place: màn "chỗ đứng" (làng, bậc thang, phòng trò chơi…) mà nút Quay lại có thể đưa bé về. Màn không có place là một lượt chơi.
  function show(el, { play = false, place = null, tune = place ? "village" : null } = {}) {
    if (place) {
      const i = trail.findIndex(p => p.id === place.id);
      if (i >= 0) trail.length = i;
      trail.push(place);
      step = null;
    }
    visiting = !place;
    // Nút Back của điện thoại, trình duyệt cũng quay lại màn trước thay vì thoát app.
    if (trail.length && !(place && place.id === "village") && !(history.state && history.state.deep)) history.pushState({ deep: 1 }, "");
    root.Sound.music(tune);
    ctx.alive = false;
    stop();
    counting = play;
    document.body.classList.remove("talking");
    app.replaceChildren(el);
    scrollTo(0, 0);
    ctx = { alive: true, root: el, settings: state.settings, lines: DATA.lines, told: state.told, cued: new Set(), little: age() === 3 }; // told, cued: lời dặn bé đã nghe, câu lệnh đã nói trong màn này (xem guide.js)
    return ctx;
  }

  function back() {
    if (ctx.back && ctx.back()) return; // lùi một bước trong bài hoặc một trang chuyện
    if (!visiting) trail.pop();
    const last = trail[trail.length - 1];
    last ? last.open() : village();
  }
  addEventListener("popstate", () => { if (trail.length && (visiting || trail.length > 1 || trail[0].id !== "village")) back(); });

  /* ---------- Chào ---------- */
  function welcome() {
    if (Kids.asks()) return who();
    const go = () => { unlock(); fx("star"); enter(); };
    show(h("button.welcome", { onclick: go, "aria-label": "Vào chơi" },
      h("span.title", {}, "Bi Bô"),
      h("span.stack", {}, DATA.topics.slice(0, 5).reverse().map((t, i) => h("i", { style: { ...tint(t.color), "--i": i } }))),
      calf("happy"),
      h("span.start", {}, icon("next"))));
  }

  // Mỗi bé được hỏi tuổi một lần; bố mẹ đổi lại trong góc Bố mẹ.
  function askAge() {
    const k = Kids.all().find(x => x.id === kid);
    show(h("div.who.ask-age", {}, h("h1", {}, `${k.name} mấy tuổi rồi?`), h("p", {}, "Bố mẹ chọn giúp bé, để Bô đưa bài vừa sức."),
      h("div.age-cards", {}, Path.AGES.map(a => h("button.age-card", { "aria-label": a.name, onclick: () => { fx("star"); Kids.setAge(kid, a.age); enter(); } }, pic(a.pic), h("b", {}, a.name), h("small", {}, a.note)))),
      h("p", {}, h("small", {}, "Đổi lại lúc nào cũng được trong góc Bố mẹ. Những gì bé đã học vẫn giữ nguyên."))));
    talk("vi-age");
  }

  function enter() {
    if (!Kids.all().find(k => k.id === kid).age) return askAge();
    const away = state.petAt && Date.now() - state.petAt > 6 * 3600000; // vắng nhà lâu: Bô nhớ bé
    const praised = state.praise.length > 0; // có lời khen của bố mẹ thì làng tự đọc lời khen
    village(); if (!praised) talk("line-hello", 200, away ? "line-sad" : "line-village");
  }

  // Bé vừa kiếm lúa: nếu lúc nãy hết lúa giữa chừng thì về đúng chỗ đang chăm dở, còn không thì xem Bô có đang cần gì.
  const PAID = 8;
  function carer() {
    const first = root.House.needy(game), n = first && first.need, back = game.owing && state.rice >= PAID ? game.owing : null;
    if (back) game.owing = null;
    return { need: n, back, go: () => { fx("tap"); back ? home(back) : game.house(undefined, first ? first.who : undefined); } };
  }

  const home = to => game.house(to.view, to.who);

  // Nhà có nhiều bé: hỏi ai chơi, bé chạm vào con vật của mình.
  function who(aloud) {
    show(h("div.who", {}, h("h1", { lang: "en" }, "Who is playing?"),
      h("div.kids", {}, Kids.all().map(k => h("button.kid", { "aria-label": k.name, onclick: () => { unlock(); fx("star"); switchKid(k.id); enter(); } }, h("span", { style: { "--tone": Kids.tone(k) } }, pic(Kids.face(k))), h("b", {}, k.name))))));
    if (aloud) talk("line-whoplays");
  }

  /* ---------- Làng và những gì các trò chơi cần ---------- */
  const allWords = DATA.topics.flatMap(t => t.lessons.flat()), classWords = Object.values(root.Class.wordOf);
  // Học trước, chơi sau: chỉ tính là đã biết khi bé học xong cả bài dạy từ đó. Từ của Lớp học thì tính khi xem hết bộ thẻ từ.
  const known = w => w.id in state.words && (w.id in Path.lessonOf ? Path.lessonOf[w.id] in state.lessons : !topicOf[w.id].isClass || root.Class.taught(state, topicOf[w.id]));
  const learned = () => new Set([...allWords, ...classWords].filter(known).map(w => w.id));
  const age = () => Kids.all().find(k => k.id === kid).age || 5;
  const nextLesson = () => P.nextLesson(state, Path.road(age()));
  const due = () => P.dueWords(state, today()).filter(id => wordOf[id] && known(wordOf[id]));
  const classOpen = () => age() > 3 && (Path.road(5).filter(key => key in state.lessons).length >= Path.CLASS_AFTER || Object.keys(state.cls).length > 0);
  // Những thứ mở được bằng cách học: trò chơi, việc chăm Bô, chuyện, Lớp học.
  const features = () => [...Object.keys(Path.RULES), ...(age() > 3 ? ["class"] : [])];
  function feature(id) {
    const care = root.House.VIEWS[id], play = root.Journey.GAMES.find(g => g.id === id), tale = root.BIBO_STORIES.find(s => "story-" + s.id === id);
    if (care) return { icon: care.icon, vi: care.vi, care: true, go: () => game.house(id) };
    if (play) return { icon: play.pic, vi: play.vi, go: () => id === "song" ? game.songs() : game.play(id) };
    if (tale) return { icon: tale.scenes[0].cast[0], vi: tale.vi, story: true, go: () => root.Stories.play(game, tale) };
    return id === "bake" ? { icon: "food-cake", vi: "Làm bánh", care: true, go: () => game.house("food") } : { icon: "ui-school", vi: "Lớp học", go: () => game.classroom() };
  }
  const game = {
    get state() { return state; },
    get kid() { return kid; },
    get age() { return age(); },
    get little() { return age() === 3; }, // bé 3–4 tuổi: ít hình để chọn hơn, ván ngắn hơn, không có phần đọc chữ
    get hard() { return age() > 3 && !!state.settings.hard; },
    knows: id => !!wordOf[id] && known(wordOf[id]), learned, nextLesson, feature,
    ready: id => id === "class" ? classOpen() : Path.ready(learned(), id),
    // Xong bài kế tiếp thì món này đã mở chưa (hành trình luôn bắt đầu bằng một bài học).
    readySoon(id) { const key = nextLesson(); return Path.ready(new Set([...learned(), ...(key ? Path.LESSONS[key].words.map(w => w.id) : [])]), id); },
    // Ổ khóa ghi số bài phải học tới; bé chạm vào thì Bô bảo học bài mới rồi dẫn tới ruộng bậc thang.
    lock(id) {
      const road = Path.road(age()), key = id === "class" ? road[Path.CLASS_AFTER - 1] : Path.opensAt(learned(), id, road.filter(k => !(k in state.lessons)));
      return h("span.shut-tag", {}, pic("ui-lock"), key && h("b", {}, "Bài " + (road.indexOf(key) + 1)));
    },
    async locked(id) {
      const c = ctx, f = feature(id);
      fx("wrong");
      if (await talk(...tell(game, f.story ? "lockstory" : f.care ? "lockcare" : "locked"), 200) && c.alive) map();
    },
    me: () => root.Me.open(game),
    // Bé vừa nói một từ hay một câu: nhớ ngày nói, cất bản thu (nếu có) vào ngăn của đúng bé này.
    spoke(item, clip) {
      state.said[item.key] = today(); save();
      if (!clip) return;
      const who = kid, s = state;
      root.Voice.keep(who, item, clip.blob).then(() => { s.takes++; Kids.write(who, JSON.stringify(s)); }, () => {});
    },
    who: () => who(true), house: (view, who) => root.House.open(game, view, who), rice: owing => root.Rice.open(game, owing), owing: null, market: tab => root.Market.open(game, tab), songs: () => root.Games.songbook(game),
    petName: kind => root.BIBO_EXTRA.pets.find(p => p.id === "mate-" + kind).en,
    dress: () => { root.UI.look = root.Village.lookOf(state); }, dropping: null,
    show, save, today, topicOf, wordOf,
    knownWords: () => [...classWords, ...allWords].filter(known), classroom: () => root.Class.open(game), classNext: () => root.Class.next(game),
    dueCount: () => due().length,
    isDue: id => id in state.words && state.words[id].due <= today(),
    // Từ để chơi: chỉ lấy từ bé đã học xong, không bao giờ mượn từ mới. Không để hai từ trùng chữ (orange).
    pool(topics, skip = []) {
      const mine = allWords.filter(w => known(w) && (!topics || topics.includes(topicOf[w.id].id)) && !skip.includes(topicOf[w.id].id));
      // Bé đã sang bài nâng cao thì các trò chơi hỏi từ nâng cao trước, từ cơ bản sau.
      const extra = topics || game.little ? [] : shuffle(classWords.filter(known)), list = game.hard ? [...extra, ...shuffle(mine)] : shuffle([...extra, ...mine]);
      const seen = new Set();
      return list.filter(w => !seen.has(w.en) && seen.add(w.en));
    },
    // Trò chơi cũng tính vào lịch ôn, nhưng chỉ với từ bé đã học.
    heard(id, right) { if (id in state.words) { P.answer(state, id, right, today()); save(); } },
    level: name => state.levels[name] || 1,
    tired: () => P.isTired(state, today()),
    play(name) { if (game.tired()) return sleepy(); if (!game.ready(name)) return game.locked(name); root.Games[name](game); },
    place(id) {
      const it = { w: id, x: Math.round(12 + Math.random() * 76), y: Math.round(52 + Math.random() * 28) };
      state.items.push(it); save();
      return it;
    },
    back, confetti: () => confetti(), help: () => { if (ctx.help) ctx.help(); },
    away: () => trail.length > 0 && trail[trail.length - 1].id !== "village",
    trip: () => root.Journey.open(game), arcade: () => root.Journey.arcade(game),
    follow(k) { step = k; },
    arrived() { if (step !== null) { state.trip.done = Math.max(state.trip.done, step + 1); step = null; } save(); },
    lesson() { // bài kế tiếp; học hết rồi thì ôn, không có gì để ôn thì chọn một bài cũ
      const key = nextLesson();
      if (!key && game.dueCount()) return startReview();
      startLesson(key || shuffle(Path.road(age()))[0]);
    },
    tale() { // chuyện chưa đọc, hoặc đọc lâu nhất rồi
      const all = [...state.aiStories, ...root.BIBO_STORIES.filter(s => game.ready("story-" + s.id))];
      root.Stories.play(game, all.sort((a, b) => (state.read[a.id] || 0) - (state.read[b.id] || 0))[0]);
    },
    village: () => village(), map: () => map(), book: () => book(), stories: () => root.Stories.shelf(game),
    sleepy: () => sleepy(), parents: () => parents(), win: result => win(result),
  };

  function village() { if (!Kids.all().find(k => k.id === kid).age) return askAge(); root.UI.look = root.Village.lookOf(state); root.Village.open(game); }

  // Hết một ván: nhận lúa, có thể lên cấp.
  // stars: số sao của ván này. more: nút thử thách tiếp theo (hát nhanh hơn).
  function win({ game: name, rice, up, again, color, stars, more }) {
    const tired = game.tired();
    const before = state.rice;
    state.rice += rice;
    if (name && up) state.levels[name] = game.level(name) + 1;
    game.arrived();
    const care = carer(), shop = root.Market.goalReady(game) || !care.need;
    show(h("div.finish", { style: tint(color) },
      h("div.confetti", { "aria-hidden": "true" }, confetti()),
      stars ? root.Class.stars(stars) : null,
      h("div.prize", {}, pic("ui-rice"), h("b", {}, "+" + rice)),
      root.Market.goalBar(game, before),
      calf("happy"),
      name && up ? h("p.levelup", {}, pic("ui-flag"), h("b", {}, game.level(name))) : null,
      h("div.ground", { "aria-hidden": "true" }),
      h("div.after", {},
        !tired && h("button.tool.big", { "aria-label": "Chơi lại", onclick: () => { fx("tap"); again(); } }, pic("ui-replay")),
        !tired && more && h("button.tool.big" + (more.beckon ? ".beckon" : ""), { "aria-label": more.label, onclick: () => { fx("tap"); more.go(); } }, pic(more.pic)),
        !tired && !shop && h("button.tool.big.beckon", { "aria-label": "Về chăm thú", onclick: care.go }, pic(care.need.icon)),
        !tired && shop && h("button.tool.big" + (root.Market.goalReady(game) ? ".beckon" : ""), { "aria-label": "Đi chợ tiêu lúa", onclick: () => { fx("tap"); game.market(); } }, pic("ui-market")),
        h("button.go", { "aria-label": "Đi tiếp", onclick: () => { fx("tap"); tired ? sleepy() : care.back ? home(care.back) : back(); } }, icon("next")))), { play: true });
    fx("star");
    talk(400, name && up ? "line-levelup" : "line-finish", ...(care.back ? [300, ...tell(game, "enough")] : !tired && more && more.say ? [300, ...tell(game, more.say)] : []));
  }

  const confetti = () => Array.from({ length: 26 }, (_, i) => h("i", {
    style: { "--x": Math.random() * 100 + "%", "--d": Math.random() * .7 + "s", "--r": Math.random() * 720 - 360 + "deg", background: shade(DATA.topics[i % DATA.topics.length].color, i % 2 ? 0 : -.12) },
  }));

  /* ---------- Ruộng bậc thang ---------- */
  const CREST = [
    "M0 60C160 8 330 4 520 30S860 66 1000 26V100H0Z",
    "M0 26C190 66 330 62 520 34S840 6 1000 52V100H0Z",
    "M0 44C120 14 260 16 420 40S760 60 1000 20V100H0Z",
  ];

  // Mỗi bậc là một bài, học lần lượt từ dưới lên. Cạnh tên bài là những thứ bài đó mở ra: trò chơi, việc chăm Bô, chuyện.
  function map() {
    const next = nextLesson(), waiting = due().length, road = Path.road(age()), gifts = Path.rewards(age());
    if (!game.little) gifts[road[Path.CLASS_AFTER - 1]].push("class");
    const steps = [...road, ...Object.keys(state.lessons).filter(key => key in Path.LESSONS && !road.includes(key))]; // bài đã học ngoài lộ trình (bé đổi nhóm tuổi) vẫn mở lại được
    let here = null;
    const terraces = steps.map((key, n) => {
      const { t, words } = Path.LESSONS[key], isNext = key === next, done = key in state.lessons, open = done || isNext;
      const b = h("button.lesson" + (isNext ? ".next" : "") + (done ? ".done" : "") + (open ? "" : ".shut"),
        { "data-key": key, "aria-label": `Bài ${n + 1}, ${t.vi}${done ? ", đã học" : open ? "" : ", chưa mở"}`, onclick: () => {
          if (open) { fx("tap"); return startLesson(key); }
          fx("wrong"); talk(...tell(game, "locklesson"));
          if (here) { here.scrollIntoView({ block: "center", behavior: "smooth" }); const go = here.querySelector(".lesson"); go.classList.remove("bounce"); void go.offsetWidth; go.classList.add("bounce"); }
        } },
        pic(words[0].id), done ? pic("ui-star", ".badge") : !open && pic("ui-lock", ".badge"));
      const spot = h("div.spot", {}, isNext && calf(), b);
      if (isNext) here = spot;
      const opens = (gifts[key] || []).map(id => { const f = feature(id); return h("span" + (game.ready(id) ? ".on" : ""), { "aria-label": f.vi }, pic(f.icon)); });
      return h("section.terrace" + (n % 2 ? ".odd" : ""), { style: { ...tint(t.color), "z-index": 50 - n } },
        h("div.crest", { "aria-hidden": "true", html: `<svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path class="bank" d="${CREST[n % 3]}"/><path class="field" d="${CREST[n % 3]}" transform="translate(0 13)"/></svg>` }),
        h("div.soil", {}, h("h2", {}, h("span", { lang: "en" }, t.en), h("small", {}, `Bài ${n + 1}: ${t.vi}`), opens.length > 0 && h("span.opens", {}, opens)), h("div.spots", {}, spot)));
    }).reverse();
    show(h("div.home", {},
      h("header.bar", {},
        root.UI.nav(game, false), h("span.gap"),
        waiting > 0 && h("button.tool", { onclick: () => { fx("tap"); startReview(); }, "aria-label": `Ôn tập ${waiting} từ` }, pic("ui-basket"), h("b", {}, waiting)),
        classOpen() && h("button.tool", { onclick: () => { fx("tap"); game.classroom(); }, "aria-label": "Lớp học nâng cao" }, pic("ui-school")),
        h("button.tool", { onclick: () => { fx("tap"); book(); }, "aria-label": "Sổ sticker" }, pic("ui-book"))),
      h("div.top-sky", { "aria-hidden": "true" }, pic("nature-sun"), pic("nature-cloud"), pic("nature-cloud")),
      h("main.field", {}, terraces)), { place: { id: "map", open: map } });
    if (here) here.scrollIntoView({ block: "center" });
    else scrollTo(0, document.body.scrollHeight);
  }

  /* ---------- Bài học ---------- */
  // Hình để chọn: chỉ dùng từ bé đã học, ưu tiên từ cùng chủ đề. from: chỉ lấy trong những từ này (đang ở giữa bài).
  function options(w, n, from) {
    const near = x => topicOf[x.id] === topicOf[w.id], pool = shuffle(from || [...allWords, ...classWords].filter(known)).filter(x => x.en !== w.en);
    if (!from) pool.sort((a, b) => near(b) - near(a));
    return [w, ...pool.slice(0, n - 1)];
  }

  function gameFor(ti, i, t) {
    const g = ["shadows", "bubbles", "pairs"][(ti * 2 + i) % 3];
    // Trái tim các màu, đàn gà và các mặt của Bô có bóng khó phân biệt, nên chơi lật cặp.
    return g === "shadows" && ["colors", "numbers", "care"].includes(t.id) ? "pairs" : g;
  }

  // Bé 3–4 tuổi: 2 đến 3 hình để chọn, bài ngắn. Bé 5–6 tuổi: đủ 4 hình, thêm phần đọc chữ rồi tìm hình.
  function startLesson(key) {
    if (P.isTired(state, today())) return sleepy();
    const { t, i, words } = Path.LESSONS[key], steps = [], met = [], little = game.little;
    for (let k = 0; k < words.length; k += 2) {
      const duo = words.slice(k, k + 2);
      for (const w of duo) { met.push(w); steps.push(c => { P.learn(state, w.id, today()); return Play.meet(c, w); }); }
      const seen = [...met];
      for (const w of shuffle(duo)) steps.push(c => Play.find(c, w, options(w, Math.min(little ? (k ? 3 : 2) : 4, seen.length), seen)));
    }
    // Câu xin món ("I want an apple, please.") phải nghe quen trong bài, vì Bô và khách mua hàng sẽ nói câu đó.
    for (const w of shuffle(words.filter(w => w.want)).slice(0, 2)) steps.push(c => Play.find(c, w, options(w, little ? 2 : 4, words), { count: false, clip: w.id + "-want", text: w.want }));
    const mini = gameFor(DATA.topics.indexOf(t), i, t);
    steps.push(c => Play[mini](c, shuffle(words).slice(0, little ? 3 : 4)));
    if (!little) for (const w of shuffle(words).slice(0, 2)) steps.push(c => Play.read(c, w, options(w, 4, words)));
    const drill = toDrill(1).filter(w => !words.includes(w)); // từ bố mẹ bảo cần luyện thêm
    for (const w of [...shuffle(words).slice(0, little ? 2 : 3), ...drill]) steps.push(c => Play.speak(c, w));
    // Xen vài từ cũ đã tới hạn ôn.
    const old = due().filter(id => !words.includes(wordOf[id])).slice(0, little ? 1 : 2);
    for (const id of old) steps.push(c => Play.find(c, wordOf[id], options(wordOf[id], little ? 3 : 4)));
    run(t.color, steps, words, () => { // xong bài: xem bài này vừa mở thêm được gì
      const had = features().filter(game.ready);
      state.lessons[key] = today();
      return features().filter(id => game.ready(id) && !had.includes(id));
    });
  }

  // Từ bố mẹ đánh dấu "Cần luyện", từ lâu chưa nói đứng trước.
  const toDrill = n => Object.keys(state.say).filter(id => state.say[id][0] === "again" && wordOf[id] && known(wordOf[id])).sort((a, b) => (state.said[a] || 0) - (state.said[b] || 0)).slice(0, n).map(id => wordOf[id]);

  // Trò "Bé nói": nói theo Bô, trước là từ cần luyện, rồi tới từ chưa nói hoặc lâu chưa nói.
  root.Games.say = () => {
    const drill = toDrill(3), rest = game.pool().filter(w => !drill.includes(w)).sort((a, b) => (state.said[a.id] || 0) - (state.said[b.id] || 0)), words = [...drill, ...rest].slice(0, game.little ? 4 : 6);
    const opening = state.told.say ? null : tell(game, "say"); state.told.say = 1;
    run("#7ED9C3", words.map(w => c => Play.speak(c, w)), words, () => { game.win({ game: "say", rice: words.length * 3, up: true, color: "#7ED9C3", again: () => game.play("say") }); return null; }, opening);
  };

  function startReview() {
    if (P.isTired(state, today())) return sleepy();
    const words = due().map(id => wordOf[id]).slice(0, game.little ? 6 : 8);
    if (!words.length) return village();
    const steps = words.map(w => c => Play.find(c, w, options(w, game.little ? 3 : 4)));
    if (words.length >= 3) steps.splice(4, 0, c => Play.pairs(c, words.slice(0, 4)));
    steps.push(c => Play.speak(c, words[0]));
    run(topicOf[words[0].id].color, steps, words, () => [], ["line-review"]);
  }

  async function run(color, steps, words, onDone, opening) {
    const main = h("main.stage"), bar = h("div.track", { role: "progressbar", "aria-label": "Tiến độ bài", "aria-valuemin": 0, "aria-valuemax": steps.length },
      h("span.way"), h("span.walker", {}, calf()));
    const next = h("button.go", { "aria-label": "Tiếp", hidden: true }, icon("next"));
    const guide = h("button.guide", { "aria-label": "Nghe lại", onclick: () => { if (c.again) { fx("tap"); c.again(); } } }, calf(), h("span.say", {}, icon("speaker")));
    const el = h("div.play", { style: tint(color) },
      h("header.head", {}, root.UI.nav(game, true), bar),
      main, h("div.ground", { "aria-hidden": "true" }), h("footer.foot", {}, guide, next));
    const c = show(el, { play: true });
    Object.assign(c, {
      main, next, app: game, again: null,
      caption: text => { main.querySelector(".caption").textContent = text; },
      answered: (id, right) => { P.answer(state, id, right, today()); save(); },
      cheer: () => { guide.classList.remove("jump"); void guide.offsetWidth; guide.classList.add("jump"); },
    });
    if (opening) { await talk(...opening, 200); if (!c.alive) return; }
    let k = 0, leave = null;
    c.back = () => { if (k === 0 || !leave) return false; leave("back"); return true; };
    while (k < steps.length) {
      bar.style.setProperty("--p", k / steps.length);
      bar.setAttribute("aria-valuenow", k);
      // Mỗi bước có khung riêng, để khi bé quay lại thì bước đang dở dừng hẳn.
      let gone = false;
      const own = Object.create(c, { alive: { get: () => c.alive && !gone }, again: { get: () => c.again, set: f => { c.again = f; } } });
      const how = await Promise.race([steps[k](own), new Promise(r => { leave = r; })]);
      leave = null; gone = true;
      if (!c.alive) return;
      if (how === "back") { stop(); k--; continue; }
      k++;
      save();
      await wait(250);
      if (!c.alive) return;
    }
    const opened = onDone();
    save();
    if (opened) finish(color, words, opened); // trò chơi thì tự hiện màn thắng
  }

  // Xong bài: mở quà. Trong quà là một thứ vừa học, mang về làng được.
  function finish(color, words, opened) {
    const tired = game.tired(), useful = words.filter(w => root.Village.useOf(w.id, topicOf) === "place");
    const present = useful.length ? shuffle(useful)[0] : null;
    let taps = 0;
    state.rice += 20;
    if (present && state.items.length < 40) game.place(present.id);
    const onTrip = step !== null, care = onTrip ? {} : carer();
    game.arrived();
    const go = h("button.go", { "aria-label": "Đi tiếp", hidden: true, onclick: () => { fx("tap"); tired ? sleepy() : onTrip ? back() : care.back ? home(care.back) : village(); } }, icon("next"));
    const box = h("button.gift", { "aria-label": "Mở quà", onclick: () => {
      if (taps >= 3) return;
      taps++;
      fx("pop"); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      if (taps < 3) return;
      fx("star");
      box.replaceChildren(pic(present ? present.id : "ui-rice"));
      box.classList.add("opened");
      box.parentNode.append(h("div.confetti", { "aria-hidden": "true" }, confetti()));
      go.hidden = false;
      const home = [...(opened.length ? [300, ...tell(game, opened.some(id => feature(id).care) ? "opencare" : "opened")] : []), ...(care.back ? [300, ...tell(game, "enough")] : [])];
      if (opened.length) won.replaceWith(h("div.unlocked", {}, h("p", {}, "Mở được rồi!"), opened.slice(0, 3).map((id, i) => { const f = feature(id); return h("button.new-card", { "aria-label": f.vi, style: { "--i": i }, onclick: () => { fx("star"); tired ? sleepy() : f.go(); } }, pic(f.icon), h("b", {}, f.vi)); })));
      present ? talk(300, present.id, 250, present.id + "-say", ...home) : talk(300, "line-finish", ...home);
    } }, pic("ui-gift"));
    const won = h("div.won", {}, words.slice(0, 8).map((w, i) => h("button.sticker", { "aria-label": w.en, style: { "--i": i }, onclick: () => { fx("tap"); talk(w.id); } }, pic(w.id))));
    show(h("div.finish", { style: tint(color) }, won,
      box, h("div.prize.small", {}, pic("ui-rice"), h("b", {}, "+20")),
      h("div.ground", { "aria-hidden": "true" }), h("div.after", {}, go)), { play: true });
    fx("star");
    talk(500, "line-finish", 200, "line-gift");
  }

  /* ---------- Sổ sticker ---------- */
  function book() {
    const count = game.knownWords().length, pages = [...DATA.topics, ...root.Class.UNITS.filter(u => u.words.some(w => w.id in state.words))];
    show(h("div.book", {},
      h("header.head", {}, root.UI.nav(game),
        h("p.count", {}, pic("ui-star"), h("b", {}, count))),
      h("section.page.treasures", { style: tint("#FFB43B") }, h("h2", { lang: "en" }, "Treasures"), h("div.stickers", {}, root.BIBO_EXTRA.treasures.map(t => {
        const got = state.won.includes(t.id);
        return h("button.sticker" + (got ? "" : ".empty"), { "aria-label": got ? t.en : "Kho báu chưa tìm thấy", onclick: () => { fx("tap"); got ? talk(t.id, 300, t.id + "-say") : talk("line-notyet"); } }, pic(t.id));
      }))),
      pages.map(t => h("section.page", { style: tint(t.color) },
        h("h2", { lang: "en" }, t.en),
        h("div.stickers", {}, t.lessons.flat().map(w => {
          const got = w.id in state.words;
          const b = h("button.sticker" + (got ? "" : ".empty"), {
            "aria-label": got ? w.en : "Chưa có sticker",
            onclick: () => { fx("tap"); b.classList.remove("bounce"); void b.offsetWidth; b.classList.add("bounce"); got ? talk(w.id, 300, w.id + "-say") : talk("line-notyet"); },
          }, pic(w.id));
          return b;
        }))))), { play: true, place: { id: "book", open: book } });
    talk("line-book");
  }

  /* ---------- Hết giờ chơi ---------- */
  function sleepy() {
    show(h("div.bedtime", {},
      pic("nature-moon", ".moon"),
      calf("sleep"),
      h("p", {}, `Hôm nay chơi đủ ${state.settings.limit} phút rồi. Mai mình chơi tiếp nhé!`),
      h("button.adult", { onclick: () => root.Parents.gate(() => { P.giveMore(state, 10, today()); save(); village(); }) }, "Bố mẹ cho chơi thêm 10 phút"),
      h("button.adult", { onclick: () => village() }, "Về làng")));
    talk("line-sleepy");
  }

  function parents(idea) {
    show(root.Parents.page({
      state, data: DATA, today: today(), topicOf, wordOf, back, game, idea, kid, age: age(),
      open: id => { switchKid(id); trail = [{ id: "village", open: () => village() }]; parents(); },
      changed: () => { save(); settle(); },
      reset: () => { const { settings, aiStories } = state; state = P.fresh(); Object.assign(state, { settings, aiStories }); save(); settle(); parents(); },
    }), { place: { id: "parents", open: () => parents() }, tune: null });
  }

  welcome();
  // Bố mẹ vừa kết nối xong và được đưa về đây: mở lại góc bố mẹ và soạn tiếp.
  root.AI.resume().then(r => { if (!r) return; if (Kids.all().some(k => k.id === r.kid)) switchKid(r.kid); parents(r.idea); }, e => parents({ error: e.message }));
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    const link = h("link", { rel: "manifest", href: "manifest.webmanifest" });
    document.head.append(link);
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})(window);
