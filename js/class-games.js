// Mười ba dạng bài của Lớp học. Mỗi bài là một hàm (R) => Promise: R lo khung màn hình, câu hỏi, đếm lỗi; bài chỉ lo cách chơi.
// ctx.want() luôn trả về chỗ đúng tiếp theo: bàn tay chỉ lần đầu, gợi ý khi bé sai và máy chơi thử đều dùng chung.
(function (root) {
  const { h, pic, icon, tint, shuffle, calf } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const { head, praise, rehit } = root.Games.tools;
  const C = root.Class, GONE = {}; // GONE: bé đã rời màn chơi
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const VOWELS = "aeiou", CONSONANTS = "bcdfghklmnprstwy";
  const spelled = w => w.key || w.en; // chữ để ghép: từ đơn, hoặc chữ chính của cụm từ
  const short = u => u.words.filter(w => /^[a-z]{3,11}$/i.test(spelled(w)));
  const once = list => { const seen = new Set(); return list.filter(w => !seen.has(spelled(w).toLowerCase()) && seen.add(spelled(w).toLowerCase())); };
  // Hai từ dễ nhầm hình với nhau thì không đứng chung một câu hỏi (sandcastle / build a sandcastle, sunny / warm).
  const clash = (a, b) => a.en.includes(b.en) || b.en.includes(a.en) || ["sunny", "warm", "hot"].filter(x => x === a.en || x === b.en).length === 2;
  const others = (u, w, n) => { const out = []; for (const x of shuffle(u.words)) if (x !== w && out.length < n && !clash(x, w) && !out.some(y => clash(x, y))) out.push(x); return out; };

  /* ---------- Khung chung ---------- */
  function room(app, u, id) {
    const rec = C.log(app, u)[id], lv = Math.min(rec ? rec.n || 0 : 0, 2), top = head(app, lv + 1), desk = h("main.desk");
    const text = h("span", { lang: "en" }), ask = h("button.ask-bar", { "aria-label": "Nghe lại", onclick: () => { fx("tap"); R.again(); } }, h("span.icon-box", {}, icon("speaker")), text);
    const ctx = app.show(h("div.game.cls.cls-" + id, { style: tint(u.color) }, top.bar, ask, desk), { play: true, tune: "play" });
    const R = {
      app, u, lv, top, desk, ctx, wrong: 0, all: 0, again() {},
      ask(line, ...clips) { text.textContent = line; R.again = () => talk(...clips); R.again(); },
      async ok(p) { const r = await p; if (!ctx.alive) throw GONE; return r; },
      // Mỗi câu hỏi tính một lần: đúng ngay lần chạm đầu được nhiều lúa hơn.
      mark(w, clean, rice = 2) { R.all++; if (!clean) R.wrong++; if (w) app.heard(w.id, clean); top.earn(clean ? rice : 1); },
      teach(steps) { return root.Guide.first(app, ctx, "c-" + id, () => steps().map(s => ({ ...s, act: s.act || (() => (typeof s.el === "function" ? s.el() : s.el).click()) })), () => R.again()); },
      hint(el) { if (el) { el.classList.add("hint"); wait(2600).then(() => el.classList.remove("hint")); } },
    };
    return R;
  }
  const game = (id, fn) => { root.ClassGames[id] = async (app, u, s) => {
    const R = room(app, u, id);
    try { await fn(R, u); await R.ok(0); } catch (e) { if (e === GONE) return; throw e; }
    C.done(app, u, s, { wrong: R.wrong, all: R.all, rice: R.top.total() });
  }; };
  root.ClassGames = {};

  /* ---------- Câu hỏi chọn đáp án, dùng cho nhiều bài ---------- */
  // q: { w, line, say, show, opts: [{ pic | text, clip, ok }], after }
  const asPic = (x, ok) => ({ pic: x.id, name: x.en, clip: x.id, ok }), asText = (x, ok) => ({ text: x.en, clip: x.id, ok });
  const speaker = R => h("button.big-speaker", { "aria-label": "Nghe lại", onclick: () => { fx("tap"); R.again(); } }, icon("speaker"));
  const ASK = {
    read: (R, w) => ({ w, line: root.BIBO_EXTRA.lines.readit, say: ["line-readit"], show: h("p.big-word", { lang: "en" }, w.en), opts: [asPic(w, true), ...others(R.u, w, 3).map(x => asPic(x))], after: [w.id], retry: [w.id] }),
    name: (R, w) => ({ w, line: root.BIBO_EXTRA.lines.whatisit, say: ["line-whatisit"], show: pic(w.id), opts: [asText(w, true), ...others(R.u, w, 3).map(x => asText(x))], after: [w.id], retry: [] }),
    hear: (R, w) => ({ w, line: root.BIBO_EXTRA.lines.hearit, say: ["line-hearit", 200, w.id, 500, w.id], show: speaker(R), opts: [asText(w, true), ...others(R.u, w, 3).map(x => asText(x))], after: [w.id], retry: [w.id] }),
    gap: (R, g) => ({ line: root.BIBO_EXTRA.lines.fillin, say: ["line-fillin"], show: h("div.gap-line", {}, pic(g.l.p[0]), gapText(g.l)), opts: [{ text: g.l.k, ok: true }, ...g.l.x.map(text => ({ text }))], after: [g.clip], fill: g.l.k }),
    know: (R, i) => { const q = R.u.quiz[i], clip = `quiz-${R.u.id}-${i}`; return { line: q.q, say: [clip], opts: [q.a, ...q.x].map((text, k) => ({ text, clip: "opt-" + C.slug(text), ok: !k })), after: ["opt-" + C.slug(q.a)], retry: [clip] }; },
  };
  function gapText(l) {
    const at = l.t.search(new RegExp(`\\b${l.k}\\b`));
    return h("p.sentence", { lang: "en" }, l.t.slice(0, at), h("span.blank", {}, " "), l.t.slice(at + l.k.length));
  }
  const gaps = u => shuffle(u.talks.flatMap((t, i) => t.lines.map((l, k) => ({ l, clip: `talk-${u.id}-${i}-${k}` })).filter(g => g.l.k)));

  // Trả về true nếu bé đúng ngay lần đầu. where: chỗ đặt câu hỏi (mặc định là cả bàn).
  function choice(R, q, where = R.desk) {
    return new Promise(done => {
      let tries = 0, over = false;
      const btns = shuffle(q.opts).map(o => {
        const b = h("button.opt" + (o.pic ? ".pic" : ".txt"), { "aria-label": o.name || o.text, onclick: async () => {
          if (over || b.disabled || !R.ctx.alive) return;
          tries++;
          if (!o.ok) {
            fx("wrong"); rehit(b, "shake"); b.disabled = true;
            if (tries >= 2) R.hint(btns.find(x => x.ok));
            talk(...(o.clip ? [o.clip, 350] : []), ...root.Guide.again(tries), ...(q.retry || q.say));
            return;
          }
          over = true; fx("right");
          for (const x of btns) x.classList.add(x === b ? "chosen" : "gone");
          const blank = where.querySelector(".blank"); if (blank) { blank.textContent = q.fill; blank.classList.add("full"); }
          await talk(200, ...q.after, 250);
          if (R.ctx.alive) done(tries === 1);
        } }, o.pic ? pic(o.pic) : h("span", { lang: "en" }, o.text));
        b.ok = !!o.ok;
        return b;
      });
      R.ctx.want = () => over ? null : btns.find(b => b.ok);
      R.quiz = { btns, half() { const bad = shuffle(btns.filter(b => !b.ok && !b.disabled)); for (const b of bad.slice(0, Math.max(1, bad.length - 1))) b.disabled = true; }, live: () => !over, drop() { over = true; done(null); } };
      where.replaceChildren(h("div.qz" + (q.show ? "" : ".solo"), {}, q.show && h("div.qz-show", {}, q.show), h("div.qz-opts" + (q.opts[0].pic ? ".pics" : ".words"), {}, btns)));
      R.ask(q.line, 250, ...q.say);
    });
  }

  /* ---------- 1. Thẻ từ: mặt trước là hình và từ, mặt sau là câu ---------- */
  game("cards", async (R, u) => {
    const words = u.words;
    let i = 0;
    R.all = words.length;
    await R.ok(new Promise(done => {
      const go = h("button.go", { "aria-label": "Thẻ tiếp theo", onclick: () => { fx("tap"); if (i === words.length - 1) return done(); i++; draw(); } }, icon("next"));
      const prev = h("button.go.prev", { "aria-label": "Thẻ trước", onclick: () => { fx("tap"); i--; draw(); } }, icon("back"));
      const spot = h("div.flash-spot");
      R.desk.replaceChildren(spot, h("div.flash-nav", {}, prev, go));
      R.ctx.back = () => { if (!i) return false; i--; draw(); return true; };
      R.ctx.want = () => go;
      function draw() {
        const w = words[i], quiz = R.lv > 0; // chơi lại: chỉ hiện hình, bé tự nói từ trước rồi mới lật xem
        root.Progress.learn(R.app.state, w.id, R.app.today()); R.app.save();
        const front = h("span.face.front", {}, pic(w.id), h("b", { lang: "en" }, quiz ? "?" : w.en), !quiz && R.app.state.settings.vi && h("small", {}, w.vi));
        const card = h("button.flash", { "aria-label": w.en, onclick: () => { fx("flip"); const open = card.classList.toggle("open"); R.again = () => talk(open ? w.id + "-say" : w.id); quiz && open ? talk(150, w.id, 300, w.id + "-say") : R.again(); } },
          front, h("span.face.back", {}, pic(w.id), h("b", { lang: "en" }, w.say), h("small", {}, quiz ? `${w.en}: ${w.vi}` : w.vi)));
        card.classList.add("enter");
        spot.replaceChildren(card);
        prev.hidden = !i;
        R.top.steps(i, words.length);
        if (i && i % 3 === 0) R.top.earn(1);
        quiz ? R.ask(root.BIBO_EXTRA.lines.whatisit, 200, "line-whatisit") : R.ask(root.BIBO_EXTRA.lines.cards, ...(i ? [250] : ["line-cards", 300]), w.id, 600, w.id);
      }
      draw();
      R.teach(() => [{ vi: "cards", el: () => spot.firstChild }]);
    }));
    R.top.earn(4);
  });

  /* ---------- 2. Đọc và chọn: đọc từ tìm hình, nhìn hình tìm từ, nghe tìm từ, điền câu, hiểu bài ---------- */
  function mix(R, kinds) {
    const words = shuffle(R.u.words), line = gaps(R.u), know = shuffle(R.u.quiz.map((_, i) => i));
    return kinds.map(k => () => k === "gap" ? ASK.gap(R, line.pop()) : k === "know" ? ASK.know(R, know.pop()) : ASK[k](R, words.length ? words.pop() : pick(R.u.words)));
  }
  game("quiz", async R => {
    const kinds = R.lv ? ["read", "hear", "gap", "know", "name", "know", "gap", "hear", "know", "gap"] : ["read", "name", "read", "hear", "name", "gap", "read", "know", "hear", "know"];
    const line = mix(R, kinds);
    for (const [k, make] of line.entries()) {
      R.top.steps(k, line.length);
      const q = make(), p = choice(R, q);
      if (!k) R.teach(() => [{ vi: "quiz", el: R.ctx.want }]);
      R.mark(q.w, await R.ok(p));
    }
  });

  /* ---------- 3. Nối từ với hình ---------- */
  game("connect", async (R, u) => {
    const size = innerHeight < 480 ? 4 : R.lv ? 6 : 5, rounds = 2, all = shuffle(u.words);
    for (let r = 0; r < rounds; r++) {
      const set = [];
      for (const w of [...all.slice(r * size), ...all]) if (set.length < size && !set.includes(w) && !set.some(x => clash(x, w))) set.push(w);
      R.top.steps(r, rounds);
      await R.ok(new Promise(done => {
        let held = null, left = set.length;
        const bad = new Set(), svg = h("div.wires", { "aria-hidden": "true" }), tied = [];
        const make = (w, kind) => { const b = h("button.plug." + kind, { "aria-label": w.en, onclick: () => tap(b) }, kind === "word" ? h("span", { lang: "en" }, w.en) : pic(w.id)); b.word = w; b.kind = kind; return b; };
        const words = shuffle(set).map(w => make(w, "word")), pics = shuffle(set).map(w => make(w, "pic")), box = h("div.link", { style: { "--n": size } }, svg, h("div.col", {}, words), h("div.col", {}, pics));
        const wire = () => { // vẽ lại mỗi khi xoay máy
          const o = box.getBoundingClientRect();
          svg.innerHTML = `<svg width="${o.width}" height="${o.height}">${tied.map(([a, b], i) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), x1 = p.right - o.left - 6, y1 = p.top + p.height / 2 - o.top, x2 = q.left - o.left + 6, y2 = q.top + q.height / 2 - o.top, m = (x1 + x2) / 2; return `<path d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}" stroke="${["#e8353f", "#1c79dc", "#1fa35b", "#8a3ffc", "#ff7a2f", "#0f8f9c"][i % 6]}"/>`; }).join("")}</svg>`;
        };
        function tap(b) {
          if (b.disabled) return;
          if (!held || held.kind === b.kind) { if (held) held.classList.remove("held"); held = b; b.classList.add("held"); fx("tap"); talk(b.word.id); return; }
          const a = held; held = null; a.classList.remove("held");
          if (a.word !== b.word) { bad.add(a.word); fx("wrong"); rehit(a, "shake"); rehit(b, "shake"); if (bad.size > 1) R.hint(pics.find(x => x.word === (a.kind === "word" ? a : b).word)); talk(b.word.id, 300, a.word.id); return; }
          for (const x of [a, b]) { x.disabled = true; x.classList.add("tied"); }
          tied.push(a.kind === "word" ? [a, b] : [b, a]); wire();
          fx("right"); R.mark(a.word, !bad.has(a.word));
          left--;
          (left ? talk(150, a.word.id) : talk(150, a.word.id, 250, praise()).then(() => wait(300))).then(() => { if (!left && R.ctx.alive && !box.done) { box.done = true; done(); } });
        }
        R.ctx.want = () => held ? (held.kind === "word" ? pics : words).find(x => x.word === held.word) : words.find(x => !x.disabled) || null;
        R.desk.replaceChildren(box);
        new ResizeObserver(wire).observe(box);
        R.ask(root.BIBO_EXTRA.lines.connect, 200, "line-connect");
        if (!r) R.teach(() => [{ vi: "connect1", el: R.ctx.want }, { vi: "connect2", el: () => R.ctx.want() }]);
      }));
    }
  });

  /* ---------- 4. Lật thẻ: từ đi với hình ---------- */
  game("memory", async (R, u) => {
    const n = R.lv ? 8 : 6, set = [];
    for (const w of shuffle(u.words)) if (set.length < n && !set.some(x => clash(x, w))) set.push(w);
    let slips = 0;
    await R.ok(new Promise(done => {
      let first = null, busy = false, left = set.length;
      const cards = shuffle(set.flatMap(w => [[w, 0], [w, 1]])).map(([w, face]) => {
        const c = h("button.card", { "aria-label": "Thẻ úp", onclick: async () => {
          if (busy || c.classList.contains("open")) return;
          fx("flip"); c.classList.add("open");
          if (!first) { first = c; talk(w.id); return; }
          const a = first; first = null;
          if (a.word === w) {
            a.classList.add("matched"); c.classList.add("matched"); left--; fx("right"); R.top.steps(set.length - left, set.length); R.top.earn(2);
            await talk(200, w.id, ...(left ? [] : [250, praise()]));
            if (!left && R.ctx.alive) done();
          } else {
            busy = true; slips++;
            await Promise.all([talk(w.id), wait(1200)]);
            for (const x of [a, c]) x.classList.remove("open");
            busy = false;
          }
        } }, h("span.back"), h("span.front" + (face ? ".has-word" : ""), {}, face ? h("b", { lang: "en", style: { "--len": Math.max(...w.en.split(" ").map(x => x.length)) } }, w.en) : pic(w.id)));
        c.word = w;
        return c;
      });
      R.ctx.want = () => busy ? null : first ? cards.find(c => c !== first && c.word === first.word) : cards.find(c => !c.classList.contains("open")) || null;
      R.desk.replaceChildren(h("div.cards.wordy.n-" + n, {}, cards));
      R.top.steps(0, set.length);
      R.ask(root.BIBO_DATA.lines.pairs, 200, "line-pairs");
      R.teach(() => [{ vi: "memory", el: R.ctx.want }, { vi: "pairs2", el: () => R.ctx.want() }]);
    }));
    R.all = n * 3; R.wrong = Math.max(0, slips - n); // lật thử vài lần là chuyện bình thường
  });

  /* ---------- Ô chữ dùng cho điền chữ, ghép chữ, câu cá, đoán từ ---------- */
  // text: cả cụm; hide(i): ô thứ i có trống không. Trả về phần tử và danh sách ô trống theo thứ tự.
  function slots(text, hide) {
    const holes = [], parts = text.split(" ");
    let i = 0, longest = 0;
    const el = h("p.slots", { lang: "en" }, parts.map(part => {
      if (![...part].some((_, k) => hide(i + k))) { i += part.length + 1; return h("span.slot-plain", {}, part); } // từ không có ô trống thì viết liền
      longest = Math.max(longest, part.length);
      const group = h("span.slot-word", {}, [...part].map(ch => { const s = h("span.slot", {}, ch); if (hide(i++)) { s.textContent = ""; s.classList.add("empty"); s.ch = ch; holes.push(s); } return s; }));
      i++;
      return group;
    }));
    el.style.setProperty("--len", longest);
    return { el, holes, fill(s) { s.textContent = s.ch; s.classList.remove("empty", "now"); s.classList.add("full"); }, aim() { for (const s of holes) s.classList.remove("now"); const s = holes.find(x => x.classList.contains("empty")); if (s) s.classList.add("now"); return s || null; } };
  }
  const keyAt = w => { const at = w.en.indexOf(spelled(w)); return i => i >= at && i < at + spelled(w).length; };
  const say = ch => /[a-z]/i.test(ch) ? "abc-" + ch.toLowerCase() : null;
  const tile = (ch, onclick, cls = "") => { const b = h("button.key" + cls, { "aria-label": "Chữ " + ch, onclick }, h("span", { lang: "en" }, ch)); b.ch = ch; return b; };

  /* ---------- 5. Chữ còn thiếu ---------- */
  game("missing", async (R, u) => {
    const words = shuffle(u.words).slice(0, 8);
    for (const [k, w] of words.entries()) {
      R.top.steps(k, words.length);
      const spots = [...w.en].map((ch, i) => [ch, i]).filter(([ch]) => /[a-z]/i.test(ch)), vowels = spots.filter(([ch]) => VOWELS.includes(ch));
      const from = R.lv < 2 && vowels.length > R.lv ? vowels : spots, gone = shuffle(from).slice(0, R.lv + 1).map(([, i]) => i);
      const S = slots(w.en, i => gone.includes(i)), keys = h("div.abc-keys");
      let slips = 0;
      R.desk.replaceChildren(h("div.word-task", {}, h("div.task-pic", {}, pic(w.id)), S.el, keys));
      const p = new Promise(done => {
        const next = () => {
          const s = S.aim();
          if (!s) return talk(150, w.id, 250, w.id + "-say").then(() => { if (R.ctx.alive) done(); });
          const low = s.ch.toLowerCase(), pool = shuffle([...(VOWELS.includes(low) ? VOWELS : CONSONANTS)].filter(c => c !== low)).slice(0, 3);
          const list = shuffle([s.ch, ...pool.map(c => s.ch === low ? c : c.toUpperCase())]).map(ch => tile(ch, () => {
            if (s.classList.contains("full")) return;
            if (ch !== s.ch) { slips++; fx("wrong"); const b = list.find(x => x.ch === ch); rehit(b, "shake"); b.disabled = true; if (slips > 1) R.hint(list.find(x => x.ch === s.ch)); talk(say(ch), 300, w.id); return; }
            fx("right"); S.fill(s); talk(say(ch)).then(() => { if (R.ctx.alive) next(); });
          }));
          R.ctx.want = () => s.classList.contains("full") ? null : list.find(b => b.ch === s.ch);
          keys.replaceChildren(...list);
        };
        next();
      });
      R.ask(root.BIBO_EXTRA.lines.missing, ...(k ? [250] : ["line-missing", 250]), w.id, 500, w.id);
      if (!k) R.teach(() => [{ vi: "missing", el: R.ctx.want }]);
      await R.ok(p);
      R.mark(w, !slips);
    }
  });

  /* ---------- 6. Ghép chữ ---------- */
  function toSpell(R, n) { // lượt đầu lấy từ ngắn, chơi lại thì từ dài dần
    const list = once(shuffle(short(R.u))).sort((a, b) => spelled(a).length - spelled(b).length);
    return shuffle(R.lv === 0 ? list.slice(0, n + 2) : R.lv === 1 ? list : list.slice(-(n + 2))).slice(0, n).sort((a, b) => spelled(a).length - spelled(b).length);
  }
  game("spell", async R => {
    const words = toSpell(R, 6);
    for (const [k, w] of words.entries()) {
      R.top.steps(k, words.length);
      const S = slots(w.en, keyAt(w)), extra = R.lv === 2 ? shuffle([...CONSONANTS]).filter(c => !spelled(w).includes(c)).slice(0, 2) : [];
      let slips = 0, stuck = 0;
      const p = new Promise(done => {
        let s = S.aim();
        const keys = shuffle([...spelled(w), ...extra]).map(ch => { const b = tile(ch, () => {
          if (b.disabled || !s) return;
          if (ch !== s.ch) { slips++; stuck++; fx("wrong"); rehit(b, "shake"); if (stuck > 1) R.hint(R.ctx.want()); talk(say(ch)); return; }
          stuck = 0; b.disabled = true; b.classList.add("used"); fx("pop"); S.fill(s); s = S.aim();
          if (s) { talk(say(ch)); return; }
          fx("right"); rehit(S.el, "bounce");
          talk(say(ch), 200, w.id, 250, praise()).then(() => { if (R.ctx.alive) done(); });
        }); return b; });
        R.ctx.want = () => s ? keys.find(b => !b.disabled && b.ch === s.ch) : null;
        R.desk.replaceChildren(h("div.word-task", {}, h("div.task-pic", {}, pic(w.id)), S.el, h("div.abc-keys", {}, keys)));
      });
      R.ask(root.BIBO_EXTRA.lines.spell, ...(k ? [250] : ["line-spell", 250]), w.id, 500, w.id);
      if (!k) R.teach(() => [{ vi: "spell", el: R.ctx.want }]);
      await R.ok(p);
      R.mark(w, slips < 2, 3);
    }
  });

  /* ---------- 7. Tìm chữ ẩn ---------- */
  function grid(n, words, slant) {
    const DIRS = slant ? [[1, 0], [0, 1], [1, 1]] : [[1, 0], [0, 1]];
    for (let t = 0; t < 300; t++) {
      const g = Array.from({ length: n }, () => Array(n).fill("")), at = new Map();
      const fits = words.every(w => { const s = spelled(w).toLowerCase(); for (let k = 0; k < 80; k++) {
        const [dx, dy] = pick(DIRS), x = Math.floor(Math.random() * (dx ? n - s.length + 1 : n)), y = Math.floor(Math.random() * (dy ? n - s.length + 1 : n));
        if ([...s].every((c, i) => !g[y + dy * i][x + dx * i] || g[y + dy * i][x + dx * i] === c)) { [...s].forEach((c, i) => { g[y + dy * i][x + dx * i] = c; }); at.set(w, [y * n + x, (y + dy * (s.length - 1)) * n + x + dx * (s.length - 1)]); return true; }
      } return false; });
      if (fits) return { at, cells: g.flat().map(c => c || pick([..."abcdefghiklmnoprstuwy"])) };
    }
    return grid(n, words.slice(1), slant);
  }
  game("search", async (R, u) => {
    const n = Math.min([7, 8, 9][R.lv], Math.max(7, Math.floor(Math.min((innerHeight - (innerWidth > innerHeight ? 138 : 336)) / 35, (innerWidth - 51) / 35)))), G = grid(n, once(shuffle(short(u).filter(w => spelled(w).length <= n - (R.lv ? 0 : 1)))).slice(0, innerHeight < 700 && innerWidth < innerHeight ? 4 : 4 + R.lv), R.lv === 2), left = new Set(G.at.keys()), total = left.size;
    const colors = ["#ffb3b8", "#a9dcff", "#b5ecc0", "#e2c8ff", "#ffd59a", "#a8eef0"];
    await R.ok(new Promise(done => {
      let from = null, start = null, slips = 0;
      const cells = G.cells.map((c, i) => h("button.cell", { "aria-label": c, "data-i": i, onclick: e => { if (e.detail === 0) tap(i); } }, h("span", { lang: "en" }, c)));
      const line = (a, b) => { const dx = b % n - a % n, dy = Math.floor(b / n) - Math.floor(a / n), len = Math.max(Math.abs(dx), Math.abs(dy)); return dx && dy && Math.abs(dx) !== Math.abs(dy) ? null : Array.from({ length: len + 1 }, (_, i) => a + Math.sign(dx) * i + Math.sign(dy) * i * n); };
      const paint = (path, cls) => { for (const c of cells) c.classList.remove("path"); if (path) for (const i of path) cells[i].classList.add(cls); };
      const list = [...G.at.keys()].map(w => { const b = h("button.clue", { "aria-label": w.en, onclick: () => { fx("tap"); talk(w.id); if (left.has(w)) R.hint(cells[G.at.get(w)[0]]); } }, pic(w.id), h("span", { lang: "en" }, spelled(w).toLowerCase())); b.word = w; return b; });
      function check(a, b) {
        const w = [...left].find(x => { const [p, q] = G.at.get(x); return p === a && q === b || p === b && q === a; });
        if (!w) { const path = line(a, b) || [a, b], word = path.map(i => G.cells[i]).join(""), same = [...left].find(x => [word, [...word].reverse().join("")].includes(spelled(x).toLowerCase())); return same ? found(same, path) : miss(path); } // chữ trùng tình cờ cũng tính
        found(w, line(a, b));
      }
      function miss(path) { slips++; fx("wrong"); for (const i of path) rehit(cells[i], "shake"); if (slips % 3 === 0) R.hint(cells[G.at.get([...left][0])[0]]); }
      function found(w, path) {
        const color = colors[(total - left.size) % colors.length];
        left.delete(w); for (const i of path) { cells[i].classList.add("found"); cells[i].style.setProperty("--ink-pen", color); }
        list.find(b => b.word === w).classList.add("got"); fx("right"); R.mark(w, slips < 4, 3); slips = 0;
        R.top.steps(total - left.size, total);
        talk(150, w.id, ...(left.size ? [] : [250, praise()])).then(() => { if (!left.size && R.ctx.alive) done(); });
      }
      // Hai cách: chạm chữ đầu rồi chữ cuối, hoặc vuốt một đường qua cả từ.
      function tap(i) {
        if (!left.size) return;
        if (start === null || start === i) { start = start === i ? null : i; fx("tap"); for (const c of cells) c.classList.toggle("picked", +c.dataset.i === start); return; }
        const a = start; start = null; for (const c of cells) c.classList.remove("picked");
        check(a, i);
      }
      const under = e => { const el = document.elementFromPoint(e.clientX, e.clientY), c = el && el.closest(".cell"); return c ? +c.dataset.i : null; };
      const board = h("div.letters-board", { style: { "--n": n } }, cells);
      board.addEventListener("pointerdown", e => { from = under(e); if (from !== null) board.setPointerCapture(e.pointerId); });
      board.addEventListener("pointermove", e => { if (from === null) return; const i = under(e); if (i !== null) paint(i === from ? null : line(from, i), "path"); });
      const up = e => { if (from === null) return; const a = from, b = e.type === "pointercancel" ? null : under(e); from = null; paint(null); if (b === null) return; a === b ? tap(a) : left.size && check(a, b); };
      board.addEventListener("pointerup", up); board.addEventListener("pointercancel", up);
      R.ctx.want = () => { const w = [...left][0]; if (!w) return null; const [a, b] = G.at.get(w); return cells[start === a ? b : a]; };
      R.ctx.tap = el => tap(+el.dataset.i); // để bàn tay chỉ và máy chơi thử bấm hộ
      R.desk.replaceChildren(h("div.search", {}, h("div.clues", {}, list), board));
      R.top.steps(0, total);
      R.ask(root.BIBO_EXTRA.lines.search, 200, "line-search");
      R.teach(() => [{ vi: "search1", el: list[0], act: () => fx("tap") }, { vi: "search2", el: () => R.ctx.want(), act: () => R.ctx.tap(R.ctx.want()) }]);
    }));
  });

  /* ---------- 8. Sơ đồ tư duy: xếp từ vào nhóm ---------- */
  game("mindmap", async (R, u) => {
    const n = u.groups.length, list = [], pool = shuffle(u.words);
    for (let g = 0; g < n; g++) list.push(...pool.filter(w => w.g === g).slice(0, n > 3 ? 2 : 3));
    const words = shuffle(list).concat(R.lv ? shuffle(pool.filter(w => !list.includes(w))).slice(0, 3) : []);
    const card = h("div.map-card"), dropped = u.groups.map(() => h("span.dropped"));
    let done = () => {}, cur = null, slips = 0;
    const nodes = u.groups.map((name, g) => h("button.map-node.at" + g, { "aria-label": name, onclick: () => {
      if (!cur) return;
      if (cur.g !== g) { slips++; fx("wrong"); rehit(nodes[g], "shake"); if (slips > 1) R.hint(nodes[cur.g]); talk(`group-${u.id}-${g}`, 350, cur.id); return; }
      const w = cur; cur = null; fx("right"); dropped[g].append(pic(w.id)); rehit(nodes[g], "bounce"); card.classList.add("gone");
      R.mark(w, !slips); talk(100, w.id, 200, `group-${u.id}-${g}`).then(() => { if (R.ctx.alive) done(); });
    } }, h("b", { lang: "en" }, name), dropped[g]));
    const lines = h("div.map-lines", { "aria-hidden": "true" }), heart = h("div.map-heart", {}, h("b.map-title", { lang: "en" }, u.en), card), map = h("div.map.g" + n, {}, lines, nodes, heart);
    const mid = el => { const o = map.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; };
    const join = () => { const [a, b] = mid(heart); lines.innerHTML = `<svg>${nodes.map(el => { const [x, y] = mid(el); return `<path d="M${a} ${b}Q${x} ${b} ${x} ${y}"/>`; }).join("")}</svg>`; }; // nối theo chỗ thật của các nhóm, máy ngang hay dọc đều đúng
    R.desk.replaceChildren(map);
    new ResizeObserver(join).observe(map);
    R.ctx.want = () => cur ? nodes[cur.g] : null;
    for (const [k, w] of words.entries()) {
      R.top.steps(k, words.length);
      slips = 0; card.classList.remove("gone"); card.replaceChildren(pic(w.id), h("b", { lang: "en" }, w.en)); rehit(card, "enter");
      const p = new Promise(r => { done = r; });
      cur = w;
      R.ask(root.BIBO_EXTRA.lines.mindmap, ...(k > 1 ? [200, w.id] : [200, w.id, 250, "line-mindmap"]));
      if (!k) R.teach(() => [{ vi: "mindmap", el: R.ctx.want }]);
      await R.ok(p);
    }
  });

  /* ---------- 9. Câu cá chữ: bắt cá theo đúng thứ tự chữ ---------- */
  game("fish", async R => {
    const words = toSpell(R, R.lv ? 4 : 3), COLORS = ["#ff8a5c", "#ffd23f", "#ff6f91", "#7ddf64", "#c58bff", "#5bc8ff"];
    for (const [k, w] of words.entries()) {
      R.top.steps(k, words.length);
      const S = slots(w.en, keyAt(w)), sea = h("div.fish-sea", {}, h("i.weed", { "aria-hidden": "true" }), h("i.weed.w2", { "aria-hidden": "true" })), N = innerHeight < 480 ? 4 : 6;
      let slips = 0, stuck = 0, s = S.aim();
      const p = new Promise(done => {
        const letter = f => { // luôn có ít nhất một con mang chữ đang cần
          const need = s && s.ch, there = fish.some(x => x !== f && x.ch === need && !x.gone);
          f.ch = !there && need ? need : pick([...spelled(w), ...pick([VOWELS, CONSONANTS])]);
          f.querySelector("text").textContent = f.ch;
          f.setAttribute("aria-label", "Cá chữ " + f.ch);
        };
        const fish = Array.from({ length: N }, (_, i) => {
          const f = h("button.fish", { style: { "--row": i * 6 / N, "--t": 11 + Math.random() * 6 + "s", "--late": -Math.random() * 20 + "s" }, onpointerdown: () => hit(f), onclick: e => { if (e.detail === 0) hit(f); },
            html: `<span class="fish-body"><svg viewBox="0 0 120 80"><path class="tail" d="M96 40l22-26q-6 26 0 52z" fill="${COLORS[i]}"/><path d="M52 12q14-16 34-8l-12 14z" fill="${COLORS[i]}"/><ellipse cx="54" cy="40" rx="48" ry="31" fill="${COLORS[i]}"/><ellipse cx="54" cy="47" rx="38" ry="20" fill="#fff" opacity=".3"/><circle cx="24" cy="32" r="7" fill="#fff"/><circle cx="22" cy="32" r="4" fill="#1b2347"/><path d="M12 48q7 6 14 2" fill="none" stroke="#1b2347" stroke-width="3" stroke-linecap="round"/></svg></span><svg class="fish-letter" viewBox="0 0 120 80"><circle cx="60" cy="40" r="24" fill="#fff"/><text x="60" y="52" text-anchor="middle" lang="en"></text></svg>` });
          return f;
        });
        fish.forEach(letter);
        function hit(f) {
          if (f.gone || !s) return;
          if (f.ch !== s.ch) { slips++; stuck++; fx("wrong"); rehit(f, "shy"); if (stuck > 1) R.hint(R.ctx.want()); talk(say(f.ch)); return; }
          stuck = 0; f.gone = true; f.classList.add("caught"); fx("plop"); S.fill(s); const ch = s.ch; s = S.aim();
          wait(650).then(() => { if (!R.ctx.alive) return; f.gone = false; letter(f); f.classList.remove("caught"); });
          if (s) { const free = fish.filter(x => !x.gone); if (!free.some(x => x.ch === s.ch)) letter(pick(free)); talk(say(ch)); return; }
          fx("right"); talk(say(ch), 200, w.id, 250, praise()).then(() => { if (R.ctx.alive) done(); });
        }
        R.ctx.want = () => s ? fish.find(f => !f.gone && f.ch === s.ch) : null;
        R.ctx.tap = f => hit(f);
        sea.append(...fish);
        R.desk.replaceChildren(h("div.fishing", {}, h("div.fish-top", {}, pic(w.id), S.el), sea));
      });
      R.ask(root.BIBO_EXTRA.lines.fishing, ...(k ? [250] : ["line-fishing", 250]), w.id, 500, w.id);
      if (!k) R.teach(() => [{ vi: "fish", el: R.ctx.want, act: () => { const f = R.ctx.want(); if (f) R.ctx.tap(f); } }]);
      await R.ok(p);
      R.mark(w, slips < 2, 4);
    }
  });

  /* ---------- 10. Xếp từ thành câu ---------- */
  game("sentence", async (R, u) => {
    const most = [5, 7, 11][R.lv], len = l => l.t.split(" ").length, all = gaps(u).map(g => ({ t: g.l.t, p: g.l.p, clip: g.clip })), extra = shuffle(u.words).map(w => ({ t: w.say, p: [w.id], clip: w.id + "-say" }));
    const list = [...all, ...extra].filter(l => len(l) >= 3 && len(l) <= most && !/[.!] /.test(l.t)).slice(0, 6).sort((a, b) => len(a) - len(b));
    for (const [k, l] of list.entries()) {
      R.top.steps(k, list.length);
      const words = l.t.split(" "), out = h("p.line-slots", { lang: "en" }, words.map(() => h("span.word-slot", {}, " ")));
      let at = 0, slips = 0, stuck = 0;
      const p = new Promise(done => {
        let bits = shuffle(words); if (bits.join(" ") === l.t) bits = [...bits].reverse();
        const btns = bits.map(text => { const b = h("button.chip", { "aria-label": text, onclick: () => {
          if (b.disabled || at >= words.length) return;
          if (text !== words[at]) { slips++; stuck++; fx("wrong"); rehit(b, "shake"); if (stuck > 1) R.hint(R.ctx.want()); if (stuck === 2) talk(l.clip); return; }
          stuck = 0; b.disabled = true; b.classList.add("used"); fx("pop"); const s = out.children[at++]; s.textContent = text; s.classList.add("full");
          if (at < words.length) return;
          fx("right"); rehit(out, "bounce"); talk(200, l.clip, 250, praise()).then(() => { if (R.ctx.alive) done(); });
        } }, h("span", { lang: "en" }, text)); b.text = text; return b; });
        R.ctx.want = () => at < words.length ? btns.find(b => !b.disabled && b.text === words[at]) : null;
        R.desk.replaceChildren(h("div.line-task", {}, h("div.line-pics", {}, l.p.map(x => pic(x))), out, h("div.chips", {}, btns)));
      });
      R.ask(root.BIBO_EXTRA.lines.sentence, ...(k ? [200] : ["line-sentence", 250]), l.clip);
      if (!k) R.teach(() => [{ vi: "sentence", el: R.ctx.want }]);
      await R.ok(p);
      R.mark(null, slips < 2, 3);
    }
  });

  /* ---------- 11. Cờ ba ô với quái vật ---------- */
  const ROWS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  game("threerow", async R => {
    const kinds = R.lv ? ["gap", "know", "hear"] : ["read", "name", "hear"];
    let stock = [], opened = 0;
    const draw = () => { if (!stock.length) stock = shuffle(mix(R, [...kinds, ...kinds])); return stock.pop()(); };
    for (let set = 0; set < 3; set++) {
      const at = Array(9).fill(null), panel = h("div.row-panel"), line = who => ROWS.find(r => r.every(i => at[i] === who)), closing = who => ROWS.flatMap(r => r.filter(i => at[i] === null && r.filter(x => at[x] === who).length === 2));
      let choose = () => {};
      const cells = at.map((_, i) => h("button.ttt", { "aria-label": `Ô ${i + 1}`, onclick: () => { if (at[i] === null) choose(i); } }));
      const put = (i, who) => { at[i] = who; cells[i].replaceChildren(who === "me" ? calf("happy") : pic("ui-monster")); cells[i].classList.add(who); };
      const full = () => at.every(Boolean);
      R.top.steps(set, 3);
      R.desk.replaceChildren(h("div.threerow", {}, h("div.ttt-board", {}, cells), panel));
      while (!line("me") && !line("foe") && !full()) {
        panel.replaceChildren(h("div.vs", {}, calf(), h("b", {}, "VS"), pic("ui-monster")));
        panel.parentNode.classList.remove("asking");
        const p = new Promise(r => { choose = r; });
        R.ctx.want = () => cells[closing("me")[0] ?? closing("foe")[0] ?? [4, 0, 2, 6, 8, 1, 3, 5, 7].find(i => at[i] === null)];
        if (!opened++) { R.ask(root.BIBO_EXTRA.lines.threerow, 200, "line-threerow"); R.teach(() => [{ vi: "threerow", el: R.ctx.want }]); }
        const i = await R.ok(p); choose = () => {}; R.ctx.want = () => null; fx("tap"); cells[i].classList.add("aim");
        panel.parentNode.classList.add("asking");
        const q = draw(), clean = await R.ok(choice(R, q, panel));
        cells[i].classList.remove("aim"); R.mark(q.w, clean); put(i, clean ? "me" : "foe"); fx(clean ? "star" : "plop");
        if (line("me") || line("foe") || full()) break;
        if (clean) { // quái vật đi: lượt đầu đi bừa và không tự thắng, chơi lại thì biết chặn
          await R.ok(wait(700));
          const free = at.map((v, k) => v === null ? k : -1).filter(k => k >= 0), kind = free.filter(k => !closing("foe").includes(k)), block = closing("me")[0];
          put(R.lv && block !== undefined && Math.random() < .35 * R.lv ? block : pick(kind.length ? kind : free), "foe"); fx("plop");
          await R.ok(wait(500));
        }
      }
      const win = line("me");
      if (win) { for (const i of win) cells[i].classList.add("win"); fx("star"); R.top.earn(5); await R.ok(talk(300, "line-champion", 300)); return; }
      await R.ok(talk(300, "line-tryagain", 300));
    }
  });

  /* ---------- 12. Đoán từ: Bô bay bằng bóng, đoán sai một chữ thì vỡ một quả ---------- */
  game("guess", async R => {
    const words = toSpell(R, R.lv ? 4 : 3), LIVES = 6, COLORS = ["#e8353f", "#ffc61a", "#2f8bff", "#1fa35b", "#8a3ffc", "#ff7a2f"];
    for (const [k, w] of words.entries()) {
      R.top.steps(k, words.length);
      const S = slots(w.en, keyAt(w)), mine = [...new Set(spelled(w).toLowerCase())], shadow = h("div.task-pic.shade-pic", {}, pic(w.id));
      let lives = LIVES;
      const p = new Promise(done => {
        const balloons = COLORS.map((c, i) => h("i.lift", { style: { "--c1": c, "--i": i } })), flyer = h("div.flyer", { "aria-hidden": "true" }, h("div.lifts", {}, balloons), calf());
        const end = async ok => {
          R.ctx.want = () => null;
          shadow.classList.remove("shade-pic");
          if (!ok) S.holes.filter(s => s.classList.contains("empty")).forEach(s => S.fill(s));
          fx(ok ? "star" : "plop");
          await talk(250, w.id, 250, ok ? praise() : w.id);
          if (R.ctx.alive) done(ok);
        };
        const keys = shuffle([...mine, ...shuffle([...VOWELS, ...CONSONANTS].filter(c => !mine.includes(c))).slice(0, Math.max(4, 11 - mine.length))]).sort().map(ch => { const b = tile(ch, () => {
          if (b.disabled || !lives) return;
          b.disabled = true;
          const hits = S.holes.filter(s => s.ch.toLowerCase() === ch && s.classList.contains("empty"));
          if (hits.length) { b.classList.add("good"); fx("right"); hits.forEach(s => S.fill(s)); if (S.holes.every(s => s.classList.contains("full"))) { lives = 0; end(true); } else talk(say(ch)); return; }
          b.classList.add("bad"); fx("pop"); balloons[--lives].classList.add("burst"); flyer.style.setProperty("--down", (LIVES - lives) / LIVES);
          lives ? talk(say(ch)) : end(false);
        }); return b; });
        R.ctx.want = () => keys.find(b => !b.disabled && mine.includes(b.ch)) || null;
        R.desk.replaceChildren(h("div.guess", {}, flyer, h("div.word-task", {}, shadow, S.el, h("div.abc-keys.many", {}, keys))));
      });
      R.ask(root.BIBO_EXTRA.lines.guess, ...(k ? [] : [200]), "line-guess", 200, `group-${R.u.id}-${w.g}`);
      if (!k) R.teach(() => [{ vi: "guess", el: R.ctx.want }]);
      R.mark(w, await R.ok(p), 4);
    }
  });

  /* ---------- 13. Leo tháp đố vui ---------- */
  game("million", async R => {
    const plan = R.lv ? ["name", "hear", "gap", "know", "gap", "know", "gap", "know"] : ["read", "name", "hear", "read", "gap", "know", "gap", "know"], N = plan.length;
    const steps = plan.map((_, i) => h("li", {}, h("span", {}, i === N - 1 ? pic("ui-million") : i + 1))), tower = h("ol.tower", { "aria-label": "Tháp đố vui" }, [...steps].reverse()), panel = h("div.tower-panel");
    const stock = {}, make = kind => { if (!(stock[kind] || []).length) stock[kind] = mix(R, Array(kind === "know" ? 6 : 7).fill(kind)); return stock[kind].pop()(); };
    const used = new Set(), help = (id, label, image, go) => { const b = h("button.lifeline", { "aria-label": label, onclick: () => { if (used.has(id) || !R.quiz.live()) return; used.add(id); b.disabled = true; fx("star"); go(); } }, image); return b; };
    let assisted = false;
    const lines = h("div.lifelines", {},
      help("half", "Bỏ bớt câu sai", h("b", {}, "50:50"), () => R.quiz.half()),
      help("bo", "Nhờ Bô chỉ", calf(), () => { assisted = true; R.hint(R.ctx.want()); R.again(); }),
      help("swap", "Đổi câu khác", pic("ui-replay"), () => R.quiz.drop()));
    R.desk.replaceChildren(h("div.million", {}, tower, h("div.tower-main", {}, panel, lines)));
    for (let k = 0; k < N;) {
      steps.forEach((s, i) => { s.className = i < k ? "past" : i === k ? "here" : ""; });
      R.top.steps(k, N);
      assisted = false;
      const q = make(plan[k]), p = choice(R, q, panel);
      if (!k && !R.all) R.teach(() => [{ vi: "quiz", el: R.ctx.want, act: () => fx("tap") }, { vi: "million", el: lines, act: () => fx("tap") }]);
      const clean = await R.ok(p);
      if (clean === null) continue; // đã đổi câu
      R.mark(q.w, clean && !assisted, 2 + Math.floor(k / 3));
      if (clean) { k++; fx("star"); } else await R.ok(talk("line-tryagain")); // nhầm thì đứng yên ở bậc đó, không bị tụt
    }
    steps.forEach(s => { s.className = "past"; });
    fx("star"); R.top.earn(5);
    await R.ok(talk(300, "line-champion", 300));
  });
})(window);
