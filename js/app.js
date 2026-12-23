// Các màn hình: chào, ruộng bậc thang (chọn bài), bài học, sổ sticker, đi ngủ.
(function (root) {
  const { h, pic, tint, shuffle, calf, icon, shade } = root.UI;
  const { talk, fx, stop, unlock, wait } = root.Sound;
  const P = root.Progress, Play = root.Play, DATA = root.BIBO_DATA;
  const KEY = "bibo";
  const app = document.getElementById("app");

  const topicOf = {}, wordOf = {};
  for (const t of DATA.topics) for (const w of t.lessons.flat()) { topicOf[w.id] = t; wordOf[w.id] = w; }

  let state = P.restore(read());
  let ctx = { alive: false };
  let counting = false, touched = Date.now();
  root.Sound.setSlow(state.settings.slow);

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* chế độ riêng tư: chơi được nhưng không nhớ */ } }
  const today = () => P.dayOf(new Date());

  // Chỉ tính giờ khi màn hình đang mở và bé còn chạm trong 60 giây gần đây.
  addEventListener("pointerdown", () => { touched = Date.now(); });
  setInterval(() => {
    if (counting && !document.hidden && Date.now() - touched < 60000) { P.addSeconds(state, 5, today()); save(); }
  }, 5000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  addEventListener("contextmenu", e => { if (e.target.closest("button, img")) e.preventDefault(); });

  function show(el, { play = false } = {}) {
    ctx.alive = false;
    stop();
    counting = play;
    document.body.classList.remove("talking");
    app.replaceChildren(el);
    scrollTo(0, 0);
    ctx = { alive: true, root: el, settings: state.settings, lines: DATA.lines };
    return ctx;
  }

  /* ---------- Chào ---------- */
  function welcome() {
    const go = () => { unlock(); fx("star"); home(); talk("line-hello"); };
    show(h("button.welcome", { onclick: go, "aria-label": "Vào chơi" },
      h("span.title", {}, "Bi Bô"),
      h("span.stack", {}, DATA.topics.slice(0, 5).reverse().map((t, i) => h("i", { style: { ...tint(t.color), "--i": i } }))),
      calf("happy"),
      h("span.start", {}, icon("next"))));
  }

  /* ---------- Ruộng bậc thang ---------- */
  const CREST = [
    "M0 60C160 8 330 4 520 30S860 66 1000 26V100H0Z",
    "M0 26C190 66 330 62 520 34S840 6 1000 52V100H0Z",
    "M0 44C120 14 260 16 420 40S760 60 1000 20V100H0Z",
  ];

  function home() {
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
        h("span.brand", {}, "Bi Bô"),
        due > 0 && h("button.tool", { onclick: () => { fx("tap"); startReview(); }, "aria-label": `Ôn tập ${due} từ` }, pic("ui-basket"), h("b", {}, due)),
        h("button.tool", { onclick: () => { fx("tap"); book(); }, "aria-label": "Sổ sticker" }, pic("ui-book")),
        h("button.adult", { onclick: () => root.Parents.gate(() => parents()) }, "Bố mẹ")),
      h("div.top-sky", { "aria-hidden": "true" }, pic("nature-sun"), pic("nature-cloud"), pic("nature-cloud")),
      h("main.field", {}, terraces)), { play: false });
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
    if (!words.length) return home();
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
      h("header.head", {}, h("button.home-btn", { "aria-label": "Về nhà", onclick: () => { fx("tap"); home(); } }, pic("ui-home")), bar),
      main, h("div.ground", { "aria-hidden": "true" }), h("footer.foot", {}, guide, next));
    const c = show(el, { play: true });
    Object.assign(c, {
      main, next, again: null,
      caption: text => { main.querySelector(".caption").textContent = text; },
      answered: (id, right) => { P.answer(state, id, right, today()); save(); },
      cheer: () => { guide.classList.remove("jump"); void guide.offsetWidth; guide.classList.add("jump"); },
    });
    if (opening) { await talk(opening, 200); if (!c.alive) return; }
    for (let k = 0; k < steps.length; k++) {
      bar.style.setProperty("--p", k / steps.length);
      bar.setAttribute("aria-valuenow", k);
      await steps[k](c);
      if (!c.alive) return;
      save();
      await wait(250);
      if (!c.alive) return;
    }
    onDone();
    save();
    finish(color, words);
  }

  function finish(color, words) {
    const tired = P.isTired(state, today());
    const bits = Array.from({ length: 26 }, (_, i) => h("i", {
      style: { "--x": Math.random() * 100 + "%", "--d": Math.random() * .7 + "s", "--r": Math.random() * 720 - 360 + "deg", background: shade(DATA.topics[i % DATA.topics.length].color, i % 2 ? 0 : -.12) },
    }));
    show(h("div.finish", { style: tint(color) },
      h("div.confetti", { "aria-hidden": "true" }, bits),
      h("div.won", {}, words.slice(0, 8).map((w, i) => h("button.sticker", { "aria-label": w.en, style: { "--i": i }, onclick: () => { fx("tap"); talk(w.id); } }, pic(w.id)))),
      calf("happy"),
      h("div.ground", { "aria-hidden": "true" }),
      h("div.after", {},
        h("button.tool.big", { "aria-label": "Sổ sticker", onclick: () => { fx("tap"); book(); } }, pic("ui-book")),
        h("button.go", { "aria-label": "Tiếp", onclick: () => { fx("tap"); tired ? sleepy() : home(); } }, icon("next")))), { play: true });
    fx("star");
    talk(500, "line-finish");
  }

  /* ---------- Sổ sticker ---------- */
  function book() {
    const known = DATA.topics.flatMap(t => t.lessons.flat()).filter(w => w.id in state.words).length;
    show(h("div.book", {},
      h("header.head", {}, h("button.home-btn", { "aria-label": "Về nhà", onclick: () => { fx("tap"); home(); } }, pic("ui-home")),
        h("p.count", {}, pic("ui-star"), h("b", {}, known))),
      DATA.topics.map(t => h("section.page", { style: tint(t.color) },
        h("h2", { lang: "en" }, t.en),
        h("div.stickers", {}, t.lessons.flat().map(w => {
          const got = w.id in state.words;
          const b = h("button.sticker" + (got ? "" : ".empty"), {
            "aria-label": got ? w.en : "Chưa có sticker",
            onclick: () => { fx("tap"); b.classList.remove("bounce"); void b.offsetWidth; b.classList.add("bounce"); got ? talk(w.id, 300, w.id + "-say") : talk("line-notyet"); },
          }, pic(w.id));
          return b;
        }))))), { play: true });
    talk("line-book");
  }

  /* ---------- Hết giờ chơi ---------- */
  function sleepy() {
    show(h("div.night", {},
      pic("nature-moon", ".moon"),
      calf("sleep"),
      h("p", {}, `Hôm nay chơi đủ ${state.settings.limit} phút rồi. Mai mình chơi tiếp nhé!`),
      h("button.adult", { onclick: () => root.Parents.gate(() => { P.giveMore(state, 10, today()); save(); home(); }) }, "Bố mẹ cho chơi thêm 10 phút"),
      h("button.adult", { onclick: () => home() }, "Về nhà")));
    talk("line-sleepy");
  }

  function parents() {
    show(root.Parents.page({
      state, data: DATA, today: today(), topicOf, wordOf, back: home,
      changed: () => { save(); root.Sound.setSlow(state.settings.slow); },
      reset: () => { const keep = state.settings; state = P.fresh(); state.settings = keep; save(); parents(); },
    }));
  }

  welcome();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    const link = h("link", { rel: "manifest", href: "manifest.webmanifest" });
    document.head.append(link);
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})(window);
