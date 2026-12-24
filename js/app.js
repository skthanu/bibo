// Nối các màn hình: chào, làng, ruộng bậc thang (chọn bài), bài học, trò chơi, chuyện, sổ sticker, đi ngủ.
(function (root) {
  const { h, pic, tint, shuffle, calf, icon, shade } = root.UI;
  const { talk, fx, stop, unlock, wait } = root.Sound;
  const P = root.Progress, Play = root.Play, DATA = root.BIBO_DATA;
  const app = document.getElementById("app");

  const topicOf = {}, wordOf = {};
  for (const t of DATA.topics) for (const w of t.lessons.flat()) { topicOf[w.id] = t; wordOf[w.id] = w; }

  for (const t of root.BIBO_EXTRA.treasures) { wordOf[t.id] = t; topicOf[t.id] = { id: "treasure" }; }

  for (const t of root.BIBO_EXTRA.drinks) if (!wordOf[t.id]) { wordOf[t.id] = t; topicOf[t.id] = { id: "drink" }; }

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
    ctx = { alive: true, root: el, settings: state.settings, lines: DATA.lines };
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

  function enter() {
    const away = state.petAt && Date.now() - state.petAt > 6 * 3600000; // vắng nhà lâu: Bô nhớ bé
    village(); talk("line-hello", 200, away ? "line-sad" : "line-village");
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
      h("div.kids", {}, Kids.all().map(k => h("button.kid", { "aria-label": k.name, onclick: () => { unlock(); fx("star"); switchKid(k.id); enter(); } }, h("span", {}, pic(k.pic)), h("b", {}, k.name))))));
    if (aloud) talk("line-whoplays");
  }

  /* ---------- Làng và những gì các trò chơi cần ---------- */
  const allWords = DATA.topics.flatMap(t => t.lessons.flat()), classWords = Object.values(root.Class.wordOf);
  const known = w => w.id in state.words;
  const game = {
    get state() { return state; },
    get kid() { return kid; },
    who: () => who(true), house: (view, who) => root.House.open(game, view, who), rice: owing => root.Rice.open(game, owing), owing: null, market: tab => root.Market.open(game, tab), songs: () => root.Games.songbook(game),
    petName: kind => root.BIBO_EXTRA.pets.find(p => p.id === "mate-" + kind).en,
    dress: () => { root.UI.look = root.Village.lookOf(state); }, dropping: null,
    show, save, today, topicOf, wordOf,
    knownWords: () => [...classWords, ...allWords].filter(known), classroom: () => root.Class.open(game), classNext: () => root.Class.next(game),
    dueCount: () => P.dueWords(state, today()).filter(id => wordOf[id]).length,
    isDue: id => id in state.words && state.words[id].due <= today(),
    // Từ bé đã biết trong các chủ đề cần; thiếu thì mượn thêm từ đầu chủ đề. Không để hai từ trùng chữ (orange).
    pool(min, topics, skip = []) {
      const mine = allWords.filter(w => (!topics || topics.includes(topicOf[w.id].id)) && !skip.includes(topicOf[w.id].id));
      // Bé đã sang bài nâng cao thì các trò chơi hỏi từ nâng cao trước, từ cơ bản sau.
      const extra = topics ? [] : shuffle(classWords.filter(known)), list = state.settings.hard ? [...extra, ...shuffle(mine.filter(known))] : shuffle([...extra, ...mine.filter(known)]);
      for (const w of mine) if (list.length < min && !list.includes(w)) list.push(w);
      const seen = new Set();
      return list.filter(w => !seen.has(w.en) && seen.add(w.en));
    },
    // Trò chơi cũng tính vào lịch ôn, nhưng chỉ với từ bé đã học.
    heard(id, right) { if (id in state.words) { P.answer(state, id, right, today()); save(); } },
    level: name => state.levels[name] || 1,
    tired: () => P.isTired(state, today()),
    play(name) { if (game.tired()) return sleepy(); root.Games[name](game); },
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
      const key = P.nextLesson(state, DATA), t = key ? DATA.topics.find(x => x.id === key.split("-")[0]) : shuffle(DATA.topics)[0];
      if (!key && game.dueCount()) return startReview();
      startLesson(t, key ? +key.split("-")[1] : Math.floor(Math.random() * t.lessons.length));
    },
    tale() { // chuyện chưa đọc, hoặc đọc lâu nhất rồi
      const all = [...state.aiStories, ...root.BIBO_STORIES];
      root.Stories.play(game, all.sort((a, b) => (state.read[a.id] || 0) - (state.read[b.id] || 0))[0]);
    },
    village: () => village(), map: () => map(), book: () => book(), stories: () => root.Stories.shelf(game),
    sleepy: () => sleepy(), parents: () => parents(), win: result => win(result),
  };

  function village() { root.UI.look = root.Village.lookOf(state); root.Village.open(game); }

  // Hết một ván: nhận lúa, có thể lên cấp.
  // stars: số sao của một bài trong Lớp học.
  function win({ game: name, rice, up, again, color, stars }) {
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
        !tired && !shop && h("button.tool.big.beckon", { "aria-label": "Về chăm thú", onclick: care.go }, pic(care.need.icon)),
        !tired && shop && h("button.tool.big" + (root.Market.goalReady(game) ? ".beckon" : ""), { "aria-label": "Đi chợ tiêu lúa", onclick: () => { fx("tap"); game.market(); } }, pic("ui-market")),
        h("button.go", { "aria-label": "Đi tiếp", onclick: () => { fx("tap"); tired ? sleepy() : care.back ? home(care.back) : back(); } }, icon("next")))), { play: true });
    fx("star");
    talk(400, name && up ? "line-levelup" : "line-finish", ...(care.back ? [300, "vi-enough"] : []));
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

  function map() {
    const next = P.nextLesson(state, DATA), due = P.dueWords(state, today()).length;
    let here = null;
    const terraces = DATA.topics.map((t, ti) => {
      const lessons = t.lessons.map((words, i) => {
        const key = `${t.id}-${i}`, isNext = key === next, done = key in state.lessons;
        const b = h("button.lesson" + (isNext ? ".next" : "") + (done ? ".done" : ""),
          { onclick: () => { fx("tap"); startLesson(t, i); }, "aria-label": `${t.vi}, bài ${i + 1}${done ? ", đã học" : ""}` },
          pic(words[0].id), done && pic("ui-star", ".badge"));
        const spot = h("div.spot", {}, isNext && calf(), b);
        if (isNext) here = spot;
        return spot;
      });
      return h("section.terrace" + (ti % 2 ? ".odd" : ""), { style: { ...tint(t.color), "z-index": 50 - ti } },
        h("div.crest", { "aria-hidden": "true", html: `<svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path class="bank" d="${CREST[ti % 3]}"/><path class="field" d="${CREST[ti % 3]}" transform="translate(0 13)"/></svg>` }),
        h("div.soil", {}, h("h2", {}, h("span", { lang: "en" }, t.en), h("small", {}, t.vi)), h("div.spots", {}, lessons)));
    }).reverse();
    show(h("div.home", {},
      h("header.bar", {},
        root.UI.nav(game, false), h("span.gap"),
        due > 0 && h("button.tool", { onclick: () => { fx("tap"); startReview(); }, "aria-label": `Ôn tập ${due} từ` }, pic("ui-basket"), h("b", {}, due)),
        h("button.tool", { onclick: () => { fx("tap"); game.classroom(); }, "aria-label": "Lớp học nâng cao" }, pic("ui-school")),
        h("button.tool", { onclick: () => { fx("tap"); book(); }, "aria-label": "Sổ sticker" }, pic("ui-book"))),
      h("div.top-sky", { "aria-hidden": "true" }, pic("nature-sun"), pic("nature-cloud"), pic("nature-cloud")),
      h("main.field", {}, terraces)), { place: { id: "map", open: map } });
    if (here) here.scrollIntoView({ block: "center" });
    else scrollTo(0, document.body.scrollHeight);
  }

  /* ---------- Bài học ---------- */
  const sameTopic = w => topicOf[w.id].lessons.flat().filter(x => x !== w);

  // Chọn hình để hỏi: ưu tiên những từ bé đã gặp.
  function options(w, n, from) {
    const pool = shuffle(from || sameTopic(w)).filter(x => x !== w);
    if (!from) pool.sort((a, b) => (b.id in state.words) - (a.id in state.words));
    return [w, ...pool.slice(0, n - 1)];
  }

  function gameFor(ti, i, t) {
    const g = ["shadows", "bubbles", "pairs"][(ti * 2 + i) % 3];
    // Trái tim các màu và đàn gà có bóng khó phân biệt, nên chơi lật cặp.
    return g === "shadows" && (t.id === "colors" || t.id === "numbers") ? "pairs" : g;
  }

  function startLesson(t, i) {
    if (P.isTired(state, today())) return sleepy();
    const words = t.lessons[i], steps = [], met = [];
    for (let k = 0; k < words.length; k += 2) {
      const duo = words.slice(k, k + 2);
      for (const w of duo) { met.push(w); steps.push(c => { P.learn(state, w.id, today()); return Play.meet(c, w); }); }
      const seen = [...met];
      for (const w of shuffle(duo)) steps.push(c => Play.find(c, w, options(w, Math.min(4, seen.length), seen)));
    }
    const game = gameFor(DATA.topics.indexOf(t), i, t);
    steps.push(c => Play[game](c, shuffle(words).slice(0, 4)));
    for (const w of shuffle(words).slice(0, 3)) steps.push(c => Play.speak(c, w));
    // Xen 2 từ cũ đã tới hạn ôn.
    const old = P.dueWords(state, today()).filter(id => wordOf[id] && !words.includes(wordOf[id])).slice(0, 2);
    for (const id of old) steps.push(c => Play.find(c, wordOf[id], options(wordOf[id], 4)));
    run(t.color, steps, words, () => { state.lessons[`${t.id}-${i}`] = today(); });
  }

  function startReview() {
    if (P.isTired(state, today())) return sleepy();
    const words = P.dueWords(state, today()).map(id => wordOf[id]).filter(Boolean).slice(0, 8);
    if (!words.length) return village();
    const steps = words.map(w => c => Play.find(c, w, options(w, 4)));
    if (words.length >= 3) steps.splice(4, 0, c => Play.pairs(c, words.slice(0, 4)));
    steps.push(c => Play.speak(c, words[0]));
    run(topicOf[words[0].id].color, steps, words, () => {}, "line-review");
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
    if (opening) { await talk(opening, 200); if (!c.alive) return; }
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
    onDone();
    save();
    finish(color, words);
  }

  // Xong bài: mở quà. Trong quà là một thứ vừa học, mang về làng được.
  function finish(color, words) {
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
      const home = care.back ? [300, "vi-enough"] : [];
      present ? talk(300, present.id, 250, present.id + "-say", ...home) : talk(300, "line-finish", ...home);
    } }, pic("ui-gift"));
    show(h("div.finish", { style: tint(color) },
      h("div.won", {}, words.slice(0, 8).map((w, i) => h("button.sticker", { "aria-label": w.en, style: { "--i": i }, onclick: () => { fx("tap"); talk(w.id); } }, pic(w.id)))),
      box, h("div.prize.small", {}, pic("ui-rice"), h("b", {}, "+20")),
      h("div.ground", { "aria-hidden": "true" }), h("div.after", {}, go)), { play: true });
    fx("star");
    talk(500, "line-finish", 200, "line-gift");
  }

  /* ---------- Sổ sticker ---------- */
  function book() {
    const known = game.knownWords().length, pages = [...DATA.topics, ...root.Class.UNITS.filter(u => u.words.some(w => w.id in state.words))];
    show(h("div.book", {},
      h("header.head", {}, root.UI.nav(game),
        h("p.count", {}, pic("ui-star"), h("b", {}, known))),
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
      state, data: DATA, today: today(), topicOf, wordOf, back, game, idea, kid,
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
