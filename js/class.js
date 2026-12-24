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

  // Thứ tự từ dễ tới khó. Bài nào cũng mở sẵn, ngón tay chỉ gợi ý bài kế tiếp.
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
  const TOTAL = STATIONS.length;

  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const log = (app, u) => app.state.cls[u.id] || (app.state.cls[u.id] = {}); // { cards: { s: số sao cao nhất, n: số lần đã chơi }, talk0: { step } }
  const starsIn = (app, u) => STATIONS.reduce((a, s) => a + ((log(app, u)[s.id] || {}).s || 0), 0);
  const doneIn = (app, u) => STATIONS.filter(s => log(app, u)[s.id]).length;
  const nextIn = (app, u) => STATIONS.find(s => !log(app, u)[s.id]) || null;
  const stars = n => h("span.stars", { "aria-label": `${n} trên 3 sao` }, [0, 1, 2].map(i => pic("ui-star", i < n ? "" : ".off")));

  // Bài kế tiếp cho Hành trình: làm dở chủ đề nào thì làm tiếp chủ đề đó; xong hết thì chọn bài ít sao nhất.
  function upNext(app) {
    const u = UNITS.find(x => doneIn(app, x) > 0 && nextIn(app, x)) || UNITS.find(x => nextIn(app, x));
    if (u) return [u, nextIn(app, u)];
    const all = shuffle(UNITS.flatMap(x => STATIONS.map(s => [x, s])));
    return all.sort((a, b) => log(app, a[0])[a[1].id].s - log(app, b[0])[b[1].id].s)[0];
  }

  function start(app, u, s) { if (app.tired()) return app.sleepy(); root.ClassGames[s.id](app, u, s); }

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
        return h("button.speech", { "aria-label": "Tập thuyết trình: " + t.title, onclick: () => { fx("tap"); app.tired() ? app.sleepy() : root.ClassTalk.open(app, u, i); } }, pic(t.p), h("b", { lang: "en" }, t.title), h("span.speech-steps", { "aria-label": `Xong ${step} trên 4 bước` }, [0, 1, 2, 3].map(k => h("i" + (k < step ? ".on" : "")))));
      }))),
      h("section.stations", {}, h("h2", {}, pic("ui-games"), "Bài tập và trò chơi"), h("div.station-grid", {}, STATIONS.map(s => h("button.station" + (s === next ? ".beckon" : "") + (rec[s.id] ? ".done" : ""), { "aria-label": s.vi, onclick: () => { fx("tap"); start(app, u, s); } },
        pic("ui-" + s.id), h("b", { lang: "en" }, s.en), h("small", {}, s.vi), stars((rec[s.id] || {}).s || 0)))))),
    { play: true, place: { id: "unit-" + u.id, open: () => unit(app, u) } });
    if (aloud) talk("unit-" + u.id);
  }

  root.Class = { UNITS, STATIONS, unitOf, wordOf, open, unit, done, graduate, upNext, next: app => start(app, ...upNext(app)), log, slug, starsIn, doneIn, stars };
})(window);
