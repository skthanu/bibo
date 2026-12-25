// Lớp học nâng cao: mỗi chủ đề có một bộ từ khó hơn, 13 dạng bài (đọc, ghép chữ, xếp câu, đố vui…) và phần tập thuyết trình.
// File này lo chọn chủ đề, chọn bài, tính sao; từng dạng bài nằm ở class-games.js và class-talk.js.
(function (root) {
  const { h, pic, icon, nav, tint, shuffle } = root.UI;
  const { talk, fx } = root.Sound;
  const UNITS = root.BIBO_CLASS.units, unitOf = {}, wordOf = {};
  for (const u of UNITS) {
    // Có "lessons" như một chủ đề thường để các trò chơi, giỏ ôn tập và sổ sticker dùng chung được.
    u.lessons = [u.words];
    u.isClass = true;
    for (const w of u.words) { wordOf[w.id] = w; unitOf[w.id] = u; }
  }

  // Thứ tự từ dễ tới khó, ngón tay chỉ gợi ý bài kế tiếp. Thẻ từ dạy hết từ của chủ đề nên phải làm trước; xem xong thì các bài hỏi từ mở ra.
  // Bài hỏi cả câu (SPOKEN) lấy câu trong các bài thuyết trình, nên bé phải nghe Bô thuyết trình (bước 1) hết các bài đã.
  const STATIONS = [
    { id: "cards", en: "Cards", vi: "Thẻ từ" },
    { id: "quiz", en: "Quiz", vi: "Đọc và chọn" },
    { id: "connect", en: "Connect", vi: "Nối từ với hình" },
    { id: "memory", en: "Memory", vi: "Lật thẻ tìm cặp" },
    { id: "missing", en: "Missing letter", vi: "Chữ còn thiếu" },
    { id: "spell", en: "Spelling", vi: "Ghép chữ" },
    { id: "search", en: "Word search", vi: "Tìm chữ ẩn" },
    { id: "mindmap", en: "Mind map", vi: "Sơ đồ tư duy" },
    { id: "fish", en: "Letter fish", vi: "Câu cá chữ" },
    { id: "sentence", en: "Sentences", vi: "Xếp thành câu" },
    { id: "threerow", en: "Three in a row", vi: "Cờ ba ô" },
    { id: "guess", en: "Guess the word", vi: "Đoán từ" },
    { id: "million", en: "Champion quiz", vi: "Leo tháp đố vui" },
  ];
  const TOTAL = STATIONS.length, SPOKEN = ["quiz", "sentence", "threerow", "million"];

  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const log = (app, u) => app.state.cls[u.id] || (app.state.cls[u.id] = {}); // { cards: { s: số sao cao nhất, n: số lần đã chơi }, talk0: { step } }
  const starsIn = (app, u) => STATIONS.reduce((a, s) => a + ((log(app, u)[s.id] || {}).s || 0), 0);
  const doneIn = (app, u) => STATIONS.filter(s => log(app, u)[s.id]).length;
  const taught = (state, u) => u.words.every(w => w.id in state.words);
  const unheard = (app, u) => u.talks.findIndex((_, i) => !((log(app, u)["talk" + i] || {}).step > 0));
  // Bài này còn phải chờ gì: "cards" (thẻ từ), "talk" (nghe thuyết trình) hay null là làm được. Bài đã từng làm thì luôn mở.
  function waits(app, u, id) {
    if (id === "cards" || log(app, u)[id]) return null;
    return !taught(app.state, u) ? "cards" : SPOKEN.includes(id) && unheard(app, u) >= 0 ? "talk" : null;
  }
  // Bài kế tiếp trong chủ đề: một dạng bài, hoặc { talk: số } khi phải nghe thuyết trình rồi mới làm tiếp được.
  function nextIn(app, u) {
    const left = STATIONS.filter(s => !log(app, u)[s.id]), s = left.find(s => !waits(app, u, s.id));
    return s || (left.length ? { talk: unheard(app, u) } : null);
  }
  const stars = n => h("span.stars", { "aria-label": `${n} trên 3 sao` }, [0, 1, 2].map(i => pic("ui-star", i < n ? "" : ".off")));

  // Bài kế tiếp cho Hành trình: làm dở chủ đề nào thì làm tiếp chủ đề đó; xong hết thì chọn bài ít sao nhất.
  function upNext(app) {
    const u = UNITS.find(x => doneIn(app, x) > 0 && nextIn(app, x)) || UNITS.find(x => nextIn(app, x));
    if (u) return [u, nextIn(app, u)];
    const all = shuffle(UNITS.flatMap(x => STATIONS.map(s => [x, s])));
    return all.sort((a, b) => log(app, a[0])[a[1].id].s - log(app, b[0])[b[1].id].s)[0];
  }

  function start(app, u, s) { if (app.tired()) return app.sleepy(); "talk" in s ? root.ClassTalk.open(app, u, s.talk) : root.ClassGames[s.id](app, u, s); }

  // Xong một bài: chấm sao theo số lần nhầm, không bao giờ dưới một sao.
  function done(app, u, s, { wrong, all, rice }) {
    const n = wrong <= all * .1 ? 3 : wrong <= all * .4 ? 2 : 1, rec = log(app, u)[s.id] || { s: 0, n: 0 };
    log(app, u)[s.id] = { s: Math.max(rec.s, n), n: rec.n + 1 };
    graduate(app);
    app.win({ rice, stars: n, color: u.color, again: () => start(app, u, s) });
  }
  // Bé đã làm được bài nâng cao thì Hành trình và các trò chơi cũng khó lên theo (bố mẹ tắt được).
  function graduate(app) { if (app.state.settings.hard === null) app.state.settings.hard = true; app.save(); }

  /* ---------- Chọn chủ đề ---------- */
  function open(app) {
    const now = upNext(app)[0];
    app.show(h("div.classroom", {},
      h("header.head", {}, nav(app, false), h("h1", { lang: "en" }, "My class"), h("span.gap"), h("span.purse", {}, pic("ui-rice"), h("b", {}, app.state.rice))),
      h("div.units", {}, UNITS.map(u => h("button.unit" + (u === now ? ".now" : ""), { style: tint(u.color), "aria-label": u.vi, onclick: () => { fx("tap"); unit(app, u, true); } },
        h("span.unit-art", { "aria-hidden": "true" }, [u.words[0], u.words[4], u.words[u.words.length - 2]].map(w => pic(w.id))),
        h("b", { lang: "en" }, u.en), h("small", {}, u.vi),
        h("span.unit-stars", { "aria-label": `${starsIn(app, u)} trên ${TOTAL * 3} sao` }, pic("ui-star"), h("i", {}, h("i", { style: { width: starsIn(app, u) / TOTAL / 3 * 100 + "%" } })), h("b", {}, starsIn(app, u))))))),
    { play: true, place: { id: "class", open: () => open(app) } });
    talk("line-class");
  }

  /* ---------- Chọn bài trong một chủ đề ---------- */
  function unit(app, u, aloud) {
    const rec = log(app, u), next = nextIn(app, u);
    app.show(h("div.unit-page", { style: tint(u.color) },
      h("header.head", {}, nav(app), h("h1", {}, h("span", { lang: "en" }, u.en), h("small", {}, u.vi)), h("span.gap"), h("span.purse", {}, pic("ui-star"), h("b", {}, starsIn(app, u)))),
      h("section.speeches", {}, h("h2", {}, pic("ui-talk"), "Tập thuyết trình"), h("div.speech-row", {}, u.talks.map((t, i) => {
        const step = (rec["talk" + i] || {}).step || 0;
        const wait = waits(app, u, "talk" + i);
        return h("button.speech" + (wait ? ".shut" : next && next.talk === i ? ".beckon" : ""), { "aria-label": "Tập thuyết trình: " + t.title, onclick: () => { if (wait) return hold(wait); fx("tap"); app.tired() ? app.sleepy() : root.ClassTalk.open(app, u, i); } }, pic(t.p), h("b", { lang: "en" }, t.title), h("span.speech-steps", { "aria-label": `Xong ${step} trên 4 bước` }, [0, 1, 2, 3].map(k => h("i" + (k < step ? ".on" : "")))));
      }))),
      h("section.stations", {}, h("h2", {}, pic("ui-games"), "Bài tập và trò chơi"), h("div.station-grid", {}, STATIONS.map(s => { const wait = waits(app, u, s.id); return h("button.station" + (s === next ? ".beckon" : "") + (rec[s.id] ? ".done" : "") + (wait ? ".shut" : ""), { "aria-label": s.vi + (wait ? ", chưa mở" : ""), onclick: () => { if (wait) return hold(wait); fx("tap"); start(app, u, s); } },
        pic("ui-" + s.id), h("b", { lang: "en" }, s.en), h("small", {}, s.vi), wait ? pic("ui-lock", ".station-lock") : stars((rec[s.id] || {}).s || 0)); })))),
    { play: true, place: { id: "unit-" + u.id, open: () => unit(app, u) } });
    if (aloud) talk("unit-" + u.id);
    // Chưa tới lượt: nói cho bé biết phải làm gì trước, và cho chỗ đó nảy lên.
    function hold(wait) {
      fx("wrong"); talk(...root.Guide.tell(app, wait === "cards" ? "cardsfirst" : "talkfirst"));
      const el = document.querySelector(wait === "cards" ? ".station" : ".speech.beckon") || document.querySelector(".speech");
      el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.remove("bounce"); void el.offsetWidth; el.classList.add("bounce");
    }
  }

  root.Class = { UNITS, STATIONS, unitOf, wordOf, open, unit, done, graduate, upNext, taught, waits, nextIn, next: app => start(app, ...upNext(app)), log, slug, starsIn, doneIn, stars };
})(window);
