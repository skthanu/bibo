// Bốn trò làm bằng tay: tô chữ, tô màu, mê cung, đàn hát.
(function (root) {
  const { h, pic, shuffle, calf, icon, shade } = root.UI;
  const { talk, fx, wait, note } = root.Sound;
  const { head, questions, praise, rehit } = root.Games.tools;
  const EXTRA = root.BIBO_EXTRA, Shapes = root.Shapes, Path = root.Path;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const svg = (box, inner, cls) => h("div." + cls, { html: `<svg viewBox="${box}">${inner}</svg>` });
  const callBtn = (text, again) => h("button.call", { onclick: again }, h("span.icon-box", {}, icon("speaker")), h("span", { lang: "en" }, text));

  /* ================= Tô chữ ================= */
  // Chờ bé rê ngón tay hết một nét. Bé được viết liền tay từ nét này sang nét sau, đặt thêm ngón khác hay tì tay lên màn hình cũng không sao.
  function follow(s, cur, place) {
    const { path, len } = cur;
    return new Promise(done => {
      let last = null, ticks = 0, near = 17, ghost = null, idle = 0;
      const nap = () => { clearTimeout(idle); idle = setTimeout(show, 3500); };
      // Bé dừng lâu: một chấm mờ chạy dọc theo nét để chỉ đường.
      function show() {
        if (!s.isConnected || ghost) return;
        ghost = document.createElementNS("http://www.w3.org/2000/svg", "g"); ghost.setAttribute("class", "ghost");
        ghost.innerHTML = `<circle r="8"><animateMotion dur="${(1 + len / 90).toFixed(1)}s" begin="indefinite" repeatCount="indefinite" path="${path.getAttribute("d")}"/></circle>`;
        s.append(ghost);
        const run = ghost.querySelector("animateMotion"); if (run.beginElement) run.beginElement();
      }
      const step = (x, y) => {
        // Tìm điểm xa nhất trên nét, ngay trước chấm tròn, mà ngón tay đang ở gần.
        let best = cur.at;
        for (let l = cur.at; l <= Math.min(cur.at + 34, len); l += 2) { const p = path.getPointAtLength(l); if (Math.hypot(p.x - x, p.y - y) < near) best = l; }
        cur.at = best;
      };
      const move = e => {
        const m = s.getScreenCTM().inverse(), x = e.clientX * m.a + m.e, y = e.clientY * m.d + m.f, was = cur.at;
        // Tay quẹt nhanh thì máy chỉ báo vài điểm cách xa nhau: đi từng bước nhỏ giữa hai điểm.
        const from = last && last.id === e.pointerId ? last : { x, y }, n = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 5));
        for (let i = 1; i <= n; i++) step(from.x + (x - from.x) * i / n, from.y + (y - from.y) * i / n);
        last = { id: e.pointerId, x, y };
        if (cur.at > was) { if (++ticks % 7 === 0) fx("flip"); if (ghost) { ghost.remove(); ghost = null; } nap(); place(); }
        if (cur.at >= len - 6) { cur.at = len; place(); clearTimeout(idle); if (ghost) ghost.remove(); s.onpointerdown = s.onpointermove = null; done(); }
      };
      const touching = e => e.pointerType === "touch" || e.buttons > 0 || (last && last.id === e.pointerId);
      s.onpointerdown = e => { last = null; try { s.setPointerCapture(e.pointerId); } catch (err) { /* chuột ảo khi kiểm thử */ } move(e); };
      s.onpointermove = e => { if (touching(e)) move(e); };
      // Nhấc tay mà chưa xong nét: lần sau dễ hơn một chút.
      s.onpointerup = s.onpointercancel = e => { if (last && last.id === e.pointerId) last = null; near = Math.min(near + 3, 30); };
      s.ontouchstart = e => { if (e.cancelable) e.preventDefault(); }; // iPad: không cuộn trang, không phóng to, không hiện kính lúp
      nap();
    });
  }

  // Chỉ tô chữ cái của những từ bé đã học (A của apple…). Chữ ít tô nhất đứng trước, nên từ vừa học là có ngay chữ mới.
  // Chữ thường mở ra khi bé đã tô chữ hoa của nó; bé 3–4 tuổi chỉ tô chữ hoa. state.traced: đã tô mỗi chữ mấy lần.
  function letters(app) {
    const n = app.little ? 3 : 5, times = ch => app.state.traced[ch] || 0, list = [];
    for (const L of EXTRA.letters) if (app.knows(L.pic)) {
      list.push({ L, ch: L.ch });
      if (!app.little && times(L.ch)) list.push({ L, ch: L.ch.toLowerCase() });
    }
    return list.sort((a, b) => times(a.ch) - times(b.ch)).slice(0, n);
  }
  async function trace(app) {
    const level = app.level("trace"), group = letters(app);
    const top = head(app, level), board = h("div.board"), side = h("div.trace-side");
    let ask = () => talk("line-trace"), cur = null;
    const call = callBtn("", () => ask());
    const ctx = app.show(h("div.game.trace", {}, top.bar, call, board, side), { play: true, tune: "village" });
    ctx.probe = () => cur && { path: cur.path, at: cur.at, len: cur.len };
    call.hidden = true;
    top.steps(0, group.length);
    await talk("line-trace", 200);
    for (let n = 0; n < group.length && ctx.alive; n++) {
      const { L, ch } = group[n], strokes = (Shapes.UPPER[ch] || Shapes.LOWER[ch]);
      const color = root.Village.SCARF[["red", "blue", "green", "orange", "purple", "red"][n]];
      const view = svg("-4 -4 108 160", '<path class="rule" d="M-4 10H104M-4 110H104"/><path class="rule mid" d="M-4 50H104"/>' + strokes.map(d => `<path class="bed" d="${d}"/>`).join("") + strokes.map(d => `<path class="ink" d="${d}" stroke="${color}"/>`).join("") + '<path class="lane"/><g class="dot"><circle r="8.5"/><path d="M-3 -4L3 0L-3 4"/></g>', "letter");
      board.replaceChildren(view); side.replaceChildren();
      const s = view.firstChild, inks = [...s.querySelectorAll(".ink")], lane = s.querySelector(".lane"), dot = s.querySelector(".dot");
      inks.forEach(p => { const len = p.getTotalLength(); p.style.strokeDasharray = `${len} ${len + 40}`; p.style.strokeDashoffset = len; p.style.visibility = "hidden"; });
      call.hidden = false; call.lastChild.textContent = ch;
      ask = () => talk("letter-" + L.ch.toLowerCase());
      ask();
      for (let k = 0; k < strokes.length; k++) {
        const path = inks[k], len = path.getTotalLength();
        path.style.visibility = "";
        lane.setAttribute("d", strokes[k]);
        cur = { path, len, at: 0 };
        const place = () => {
          const p = path.getPointAtLength(cur.at), q = path.getPointAtLength(Math.min(cur.at + 3, len)), back = path.getPointAtLength(Math.max(cur.at - 3, 0));
          const a = cur.at + 3 <= len ? Math.atan2(q.y - p.y, q.x - p.x) : Math.atan2(p.y - back.y, p.x - back.x);
          dot.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${a * 180 / Math.PI})`);
          path.style.strokeDashoffset = len - cur.at;
        };
        place();
        root.Guide.first(app, ctx, "trace", () => cur && [{ vi: "trace", el: board, track: t => {
          const m = s.getScreenCTM(), p = path.getPointAtLength(cur.at + (len - cur.at) * Math.min(t % 3.2 / 2.4, 1));
          return [p.x * m.a + m.e, p.y * m.d + m.f];
        } }], () => ask());
        await follow(s, cur, place);
        if (!ctx.alive) return;
        fx("pop");
      }
      s.ontouchstart = s.onpointerdown = s.onpointermove = s.onpointerup = s.onpointercancel = null;
      cur = null;
      lane.remove(); dot.remove();
      view.classList.add("done");
      fx("right"); top.earn(3); top.steps(n + 1, group.length);
      app.state.traced[ch] = (app.state.traced[ch] || 0) + 1; app.save();
      side.replaceChildren(h("button.prize-pic", { "aria-label": L.en, onclick: () => ask() }, pic(L.pic)));
      await talk(250, "letter-" + L.ch.toLowerCase(), 350, praise());
      if (!ctx.alive) return;
      await wait(350);
    }
    if (ctx.alive) app.win({ game: "trace", rice: top.total(), up: true, again: () => trace(app), color: "#FFD533" });
  }

  /* ================= Tô màu ================= */
  const NATURAL = { "nature-sun": "#ffc61a", "nature-star": "#ffc61a", "nature-cloud": "#ffffff", "nature-tree": "#1fa35b", "nature-leaf": "#1fa35b", "nature-flower": "#ff93bc", "food-cake": "#ffc2dc" }, EASEL = ["#ff9a5c", "#7dbbff", "#ffd533", "#c9a0ff", "#8fd14f"];
  async function paint(app) {
    // Chỉ dùng tranh có từ 3 đồ vật bé đã học. Đồ chưa học được tô sẵn làm nền, không hỏi tới; lọ màu cũng chỉ gồm màu đã học.
    const known = app.learned(), level = app.level("paint"), fit = Shapes.SCENES.filter(s => Path.paintable(known, s).length >= 3), S = fit[(level - 1) % fit.length], mine = new Set(Path.paintable(known, S));
    const inks = ["red", "blue", "yellow", "green", "orange", "purple", "black"].filter(c => app.knows("colors-" + c)).slice(0, app.little ? clamp(2 + level, 3, 5) : clamp(3 + level, 4, 7));
    const top = head(app, level), pots = h("div.pots"), go = h("button.go.game-go", { "aria-label": "Xong tranh", hidden: true }, icon("next"));
    let ask = null, onPaint = null, brush = null, want = null;
    const call = callBtn("", () => ask && ask());
    const sheet = svg("0 0 500 440", `<rect width="500" height="440" fill="${S.sky}"/>${S.back}` + S.things.map(([id, x, y, k]) => `<g class="thing" data-id="${id}" transform="translate(${x} ${y}) scale(${k})"><rect class="catch" width="100" height="100"/>${Shapes.THINGS[id]}</g>`).join(""), "sheet");
    const ctx = app.show(h("div.game.paint", {}, top.bar, call, sheet, pots, go), { play: true, tune: "play" });
    ctx.probe = () => ({ want, free: !go.hidden });
    call.hidden = true;
    const all = [...sheet.querySelectorAll(".thing")], things = all.filter(g => mine.has(g.dataset.id));
    all.forEach((g, i) => { if (!things.includes(g)) { g.style.setProperty("--fill", NATURAL[g.dataset.id] || EASEL[i % EASEL.length]); g.classList.add("wet", "backdrop"); } });
    const buttons = inks.map(c => {
      const b = h("button.pot", { "aria-label": c, style: { "--p": root.Village.SCARF[c], "--pd": shade(root.Village.SCARF[c], -.25) }, onclick: () => {
        brush = c; buttons.forEach(x => { x.classList.toggle("on", x === b); x.classList.remove("hint"); }); fx("tap"); talk("colors-" + c);
      } });
      b.color = c;
      return b;
    });
    pots.append(...buttons);
    things.forEach(g => g.addEventListener("click", () => onPaint && onPaint(g)));
    const fill = (g, c) => { g.style.setProperty("--fill", root.Village.SCARF[c]); g.classList.add("wet"); g.classList.remove("hint"); fx("pop"); };
    top.steps(0, things.length);
    await talk("line-paint", 200, ...root.Guide.open(ctx, "paint", "paint1"));
    let clean = 0, last = null;
    const order = shuffle(things);
    for (let n = 0; n < order.length && ctx.alive; n++) {
      const g = order[n], id = g.dataset.id, c = shuffle(inks.filter(x => x !== last))[0];
      last = c;
      let slips = 0;
      want = { id, color: c };
      call.hidden = false;
      call.lastChild.textContent = `Color the ${app.wordOf[id].en} ${c}.`;
      ask = () => talk("paint-" + id, 60, "colors-" + c);
      ask();
      await new Promise(done => {
        onPaint = x => {
          if (!brush) { buttons.forEach(b => rehit(b, "bounce")); ask(); return; }
          if (x === g && brush === c) return done();
          slips++;
          if (slips === 1) { app.heard(id, x === g); app.heard("colors-" + c, brush === c); }
          fx("wrong");
          if (slips >= 2) { g.classList.add("hint"); buttons.find(b => b.color === c).classList.add("hint"); }
          talk(x !== g ? x.dataset.id : "colors-" + brush, 250, ...root.Guide.again(slips), "paint-" + id, 60, "colors-" + c);
        };
        const pot = buttons.find(b => b.color === c);
        root.Guide.first(app, ctx, "paint", () => want ? [{ vi: "paint1", then: ["paint-" + id, 60, "colors-" + c], el: pot, act: () => pot.click() }, { vi: "paint2", el: g, act: () => onPaint && onPaint(g) }] : []);
      });
      onPaint = null; want = null;
      if (!ctx.alive) return;
      if (!slips) { clean++; app.heard(id, true); app.heard("colors-" + c, true); }
      buttons.forEach(b => b.classList.remove("hint"));
      fill(g, c);
      top.earn(slips ? 1 : 3); top.steps(n + 1, order.length);
      await talk(200, praise());
    }
    if (!ctx.alive) return;
    // Xong phần nghe: bé tô lại tùy thích.
    call.hidden = true;
    onPaint = g => { if (brush) { fill(g, brush); talk("colors-" + brush, 80, g.dataset.id); } };
    go.hidden = false;
    talk("line-free");
    await new Promise(r => go.addEventListener("click", r, { once: true }));
    if (ctx.alive) app.win({ game: "paint", rice: top.total(), up: clean >= order.length - 1, again: () => paint(app), color: "#FF93BC" });
  }

  /* ================= Mê cung ================= */
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function carve(cols, rows) {
    const open = Array.from({ length: cols * rows }, () => new Set()), seen = new Set([0]), stack = [0];
    while (stack.length) {
      const a = stack[stack.length - 1], x = a % cols, y = Math.floor(a / cols);
      const next = shuffle(DIRS).map(([dx, dy]) => [x + dx, y + dy]).filter(([u, v]) => u >= 0 && v >= 0 && u < cols && v < rows && !seen.has(v * cols + u))[0];
      if (!next) { stack.pop(); continue; }
      const b = next[1] * cols + next[0];
      open[a].add(b); open[b].add(a); seen.add(b); stack.push(b);
    }
    return open;
  }
  function route(open, from, to) {
    const prev = new Map([[from, null]]), line = [from];
    for (const a of line) { if (a === to) break; for (const b of open[a]) if (!prev.has(b)) { prev.set(b, a); line.push(b); } }
    const out = [];
    for (let a = to; a !== from; a = prev.get(a)) out.unshift(a);
    return out;
  }

  async function maze(app) {
    const level = app.level("maze"), little = app.little, MAPS = 2, FIND = little ? 2 : 3, tall = innerHeight > innerWidth;
    const short = little ? clamp(2 + Math.ceil(level / 2), 3, 5) : clamp(3 + Math.ceil(level / 2), 4, 7), long = short + (short < 6 ? 2 : 3), cols = tall ? short : long, rows = tall ? long : short;
    const things = little ? 3 : level >= 4 ? 5 : 4;
    const top = head(app, level), field = h("div.maze-field"), call = callBtn("", () => ask && ask());
    let ask = null, at = 0, open = null, want = null, items = [], clean = 0, done = 0;
    const ctx = app.show(h("div.game.maze", {}, top.bar, call, field), { play: true, tune: "play" });
    ctx.probe = () => { const it = want && items.find(i => i.w === want); return it ? { step: route(open, at, it.cell)[0] } : {}; };
    call.hidden = true;
    top.steps(0, MAPS * FIND);
    const pool = app.pool(null, ["numbers", "colors"]), line = questions(app, pool, pool.length);
    await talk("line-maze", 200, ...root.Guide.open(ctx, "maze"));
    for (let m = 0; m < MAPS && ctx.alive; m++) {
      let ends = [];
      for (let t = 0; t < 300 && ends.length < things; t++) { open = carve(cols, rows); ends = open.map((s, i) => i && s.size === 1 ? i : 0).filter(Boolean); }
      const words = [...line.slice(m * things), ...line].filter((w, i, a) => a.indexOf(w) === i).slice(0, Math.min(things, ends.length));
      items = shuffle(ends).slice(0, words.length).map((cell, i) => ({ cell, w: words[i] }));
      const X = c => c % cols * 10 + 5, Y = c => Math.floor(c / cols) * 10 + 5;
      const ways = open.flatMap((s, a) => [...s].filter(b => b > a).map(b => `M${X(a)} ${Y(a)}L${X(b)} ${Y(b)}`)).join("");
      const board = svg(`0 0 ${cols * 10} ${rows * 10}`, `<path class="hedge" d="${ways}"/><path class="way" d="${ways}"/><path class="steps"/>`, "maze-board");
      board.style.setProperty("--cols", cols); board.style.setProperty("--rows", rows);
      const put = (el, c) => { el.style.left = X(c) / cols * 10 + "%"; el.style.top = Y(c) / rows * 10 + "%"; };
      const hero = h("div.maze-hero", {}, calf());
      at = 0; put(hero, 0);
      for (const it of items) { it.el = h("span.maze-item", {}, pic(it.w.id)); put(it.el, it.cell); board.append(it.el); }
      board.append(hero);
      field.replaceChildren(board);
      const trail = board.querySelector(".steps");
      let walked = `M${X(0)} ${Y(0)}`, reach = null, walking = false, dragging = false, queue = [];

      async function walk() {
        if (walking) return;
        walking = true;
        while (queue.length && ctx.alive && reach) {
          const c = queue.shift();
          if (!open[at].has(c)) { queue = []; break; }
          hero.style.setProperty("--flip", X(c) < X(at) ? -1 : X(c) > X(at) ? 1 : hero.style.getPropertyValue("--flip") || 1);
          at = c; put(hero, c);
          walked += `L${X(c)} ${Y(c)}`; trail.setAttribute("d", walked);
          const it = items.find(i => i.cell === c && !i.got);
          if (it) { queue = []; dragging = false; reach(it); }
          await wait(95);
        }
        walking = false;
      }
      const aim = e => {
        const r = board.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * cols), y = Math.floor((e.clientY - r.top) / r.height * rows);
        if (x < 0 || y < 0 || x >= cols || y >= rows) return;
        const c = y * cols + x, last = queue.length ? queue[queue.length - 1] : at;
        if (c === last) return;
        const path = route(open, at, c);
        if (path.length && path.length <= 5) { queue = path; walk(); } // xa hơn thì bé phải tự dò đường
      };
      board.onpointerdown = e => { dragging = true; try { board.setPointerCapture(e.pointerId); } catch (err) { /* chuột ảo */ } aim(e); };
      board.onpointermove = e => { if (dragging) aim(e); };
      board.onpointerup = board.onpointercancel = () => { dragging = false; };
      ctx.go = c => { queue = [c]; walk(); };
      ctx.root.onkeydown = e => {
        const k = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(e.key);
        if (k < 0) return;
        e.preventDefault();
        const x = at % cols + DIRS[k][0], y = Math.floor(at / cols) + DIRS[k][1];
        if (x >= 0 && y >= 0 && x < cols && y < rows) { queue = [y * cols + x]; walk(); }
      };
      ctx.root.tabIndex = -1; ctx.root.focus({ preventScroll: true });

      for (const w of shuffle(items).slice(0, FIND).map(i => i.w)) {
        want = w;
        let slips = 0;
        call.hidden = false; call.lastChild.textContent = w.ask;
        ask = () => talk(w.id + "-ask");
        ask();
        const got = await new Promise(ok => {
          reach = it => {
            if (it.w === w) return ok(it);
            slips++;
            if (slips === 1) app.heard(w.id, false);
            fx("wrong"); rehit(it.el, "shake");
            if (slips >= 2) items.find(i => i.w === w).el.classList.add("hint");
            talk(it.w.id, 250, ...root.Guide.again(slips), w.id + "-ask");
          };
          const line = route(open, at, items.find(i => i.w === w).cell).slice(0, 5);
          root.Guide.first(app, ctx, "maze", () => reach ? [{ vi: "maze", el: board, track: t => {
            const r = board.getBoundingClientRect(), all = [at, ...line], q = Math.min(t % 3.4 / 2.6, 1) * (all.length - 1), i = Math.min(Math.floor(q), all.length - 2), f = q - i;
            return [r.left + (X(all[i]) + (X(all[i + 1]) - X(all[i])) * f) / cols / 10 * r.width, r.top + (Y(all[i]) + (Y(all[i + 1]) - Y(all[i])) * f) / rows / 10 * r.height];
          } }] : [], () => ask());
        });
        reach = null; want = null; got.got = true;
        if (!ctx.alive) return;
        if (!slips) { clean++; app.heard(w.id, true); }
        fx("right"); got.el.classList.remove("hint"); got.el.classList.add("got");
        rehit(hero, "glad");
        top.earn(slips ? 1 : 3); top.steps(++done, MAPS * FIND);
        await talk(w.id, 150, praise());
        if (!ctx.alive) return;
      }
      await wait(300);
    }
    if (ctx.alive) app.win({ game: "maze", rice: top.total(), up: clean >= MAPS * FIND - 1, again: () => maze(app), color: "#8FD14F" });
  }

  /* ================= Đàn hát ================= */
  const KEYS = [60, 62, 64, 65, 67, 69, 71, 72], HUES = ["#e8353f", "#ff7a2f", "#ffc61a", "#5cbf3a", "#25b8c9", "#2f6bff", "#8a3ffc", "#ff5fa2"];
  const COUNT_IN = 4; // số phách dạo đầu, giống COUNT_IN trong tools/make_songs.py

  // Ba tốc độ: rùa hát chậm để tập, thỏ nhanh hơn chút, tên lửa nhanh như bài hát thật.
  const PACES = [{ pic: "ui-turtle", vi: "Chậm" }, { pic: "animals-rabbit", vi: "Vừa" }, { pic: "treasure-rocket", vi: "Nhanh" }];
  const beatOf = (S, pace) => [S.beat, ...S.faster][pace];

  // Mọi nốt của bài kèm giờ hát (giây), khớp với file audio/sing-<bài>.mp3 của tốc độ đó.
  // Hát nhanh thì các nốt giống nhau dồn sát (mer-ri-ly) gộp thành một lần bấm: with là nốt đi kèm nốt trước.
  function score(S, pace = 0) {
    const list = [], starts = [], beat = beatOf(S, pace);
    let t = COUNT_IN * beat, head = null;
    S.lines.forEach((line, n) => {
      starts.push(t);
      line.notes.forEach((key, k) => {
        const e = { t, key, line: n, k }, tail = pace > 0 && head && head.key === key && head.line === n && t - head.t < .4;
        if (tail) e.with = head; else head = e;
        list.push(e); t += line.beats[k] * beat;
      });
      t += (line.rest || 0) * beat;
    });
    return { list, starts, total: t + .6 };
  }

  // Tập từng câu, rồi hát cả bài. pick: bé tự chọn bài; whole: vào thẳng phần cả bài.
  async function song(app, pick, whole, pace = 0) {
    const level = app.level("song"), due = EXTRA.songs[(level - 1) % EXTRA.songs.length], S = pick || due;
    const top = head(app, level), band = h("div.band", {}, S.cast.map(id => h("span.player", {}, pic(id)))), lyric = h("p.lyric", { lang: "en" });
    let next = null, ask = null, skip = null;
    const skipped = new Promise(r => { skip = r; });
    const again = h("button.call.sing-again", { "aria-label": "Nghe lại câu hát", onclick: () => ask && ask() }, h("span.icon-box", {}, icon("speaker")), h("span", { lang: "en" }, S.title));
    const all = h("button.whole-btn", { hidden: true, "aria-label": "Hát cả bài", onclick: () => { fx("star"); whole = true; skip(); } }, pic("ui-song"), h("span", {}, "Cả bài"));
    const bars = KEYS.map((m, i) => h("button.bar-key", { "aria-label": `Phím ${i + 1}`, style: { "--k": HUES[i], "--kd": shade(HUES[i], -.25), "--h": 100 - i * 6 + "%" },
      onpointerdown: () => hit(i), onclick: e => { if (e.detail === 0) hit(i); } })); // detail 0 = bấm bằng bàn phím
    // Lúc hát cả bài: ba nút tốc độ luôn ở trên, bé đổi lúc nào thì hát lại từ đầu với tốc độ đó.
    let swap = null;
    const paces = h("div.paces", { hidden: true }, PACES.map((p, i) => h("button.pace-btn", { "aria-label": "Hát " + p.vi.toLowerCase(), onclick: () => { if (i === pace || !swap) return; fx("tap"); pace = i; swap(); } }, pic(p.pic), h("small", {}, p.vi))));
    const el = h("div.game.song", {}, top.bar, h("div.song-top", {}, again, all, paces), band, lyric, h("div.keys", {}, bars));
    const ctx = app.show(el, { play: true });
    ctx.probe = () => ({ next, pace });
    let onHit = null;
    function hit(i) { rehit(bars[i], "struck"); if (onHit) onHit(i); else note(KEYS[i]); }
    const light = i => { if (i === next) return; next = i; bars.forEach((b, k) => b.classList.toggle("lit", k === i)); };
    const show = line => {
      const bits = [], re = /([^·\s-]+-?)([·\s]?)/g;
      for (let m; (m = re.exec(line.text));) { bits.push(h("i", {}, m[1])); if (/\s/.test(m[2])) bits.push(" "); }
      lyric.replaceChildren(...bits);
      return bits.filter(b => b !== " ");
    };

    /* ----- Từng câu: đàn chờ bé bấm đúng nốt ----- */
    top.steps(0, S.lines.length);
    if (!whole) await talk("line-song", 200);
    for (let n = 0; n < S.lines.length && ctx.alive && !whole; n++) {
      const line = S.lines[n], bits = show(line);
      ask = () => talk(`song-${S.id}-${n}`);
      await Promise.race([ask(), skipped]);
      for (let k = 0; k < line.notes.length && ctx.alive && !whole; k++) {
        light(line.notes[k]); bits[k].className = "now";
        await Promise.race([skipped, new Promise(ok => { onHit = i => { note(KEYS[i]); if (i === line.notes[k]) ok(); };
          root.Guide.first(app, ctx, "song", () => next == null ? [] : [{ vi: "song", el: () => bars[next], act: () => hit(next) }]); })]);
        if (!ctx.alive || whole) break;
        bits[k].className = "sung";
        rehit(band.children[k % band.children.length], "hop");
      }
      onHit = null; light(null);
      if (!ctx.alive) return;
      if (whole) break;
      top.earn(3); top.steps(n + 1, S.lines.length);
      all.hidden = false; // xong một câu là hát cả bài được
      await wait(350);
    }
    if (!ctx.alive) return;

    /* ----- Cả bài: Bô hát, bóng rơi xuống phím nào thì bé bấm phím đó. Bấm lỡ cũng không sao. ----- */
    again.hidden = all.hidden = true;
    el.classList.add("whole"); band.classList.add("dancing");
    paces.hidden = false;
    const FALL = 1.7;
    let got = 0, all1 = 1, cut = true;
    await root.Guide.first(app, ctx, "whole", () => [{ vi: "whole", el: () => el.querySelector(".keys") }]);
    ctx.help = null; // đang hát thì không dừng giữa chừng được
    if (!ctx.alive) return;
    const hide = () => { if (document.hidden) cut = true; };
    document.addEventListener("visibilitychange", hide);
    while (cut && ctx.alive) { // rời app giữa chừng (tiếng tắt) hoặc đổi tốc độ thì hát lại từ đầu
      const { list, starts, total } = score(S, pace), beat = beatOf(S, pace), mine = pace;
      cut = false; got = 0; all1 = list.filter(e => !e.with).length;
      el.querySelectorAll(".ball").forEach(b => b.remove());
      [...paces.children].forEach((b, i) => b.classList.toggle("on", i === pace));
      const swapped = new Promise(r => { swap = () => { cut = true; r(); }; });
      top.steps(0, S.lines.length);
      let shown = 0, bits = show(S.lines[0]), t = 0, last = null;
      await Promise.race([talk("line-whole", 300), swapped]);
      if (!ctx.alive) break;
      if (mine !== pace) continue;
      if (document.hidden) { await new Promise(r => document.addEventListener("visibilitychange", r, { once: true })); cut = true; continue; }
      const track = root.Sound.sing(S.id + ["", "-2", "-3"][pace], total);
      await Promise.race([track.ready, swapped]);
      onHit = i => {
        const e = list.filter(x => x.key === i && !x.hit && !x.with && Math.abs(x.t - t) < .5).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
        if (!e) return fx("tap");
        e.hit = true; got++;
        note(KEYS[i], 0, .5);
        if (e.ball) { e.ball.classList.add("caught"); const b = e.ball; setTimeout(() => b.remove(), 350); e.ball = null; }
        if (got % 5 === 0) { top.earn(1); rehit(band.children[got / 5 % band.children.length], "hop"); }
      };
      await new Promise(ok => {
        const frame = now => {
          if (!ctx.alive || cut) return ok();
          const dt = last === null ? 0 : Math.min((now - last) / 1000, .1), heard = track.time();
          last = now; t += dt;
          if (heard !== null) t = Math.abs(heard - t) > .25 ? heard : t + (heard - t) * .1; // bám theo tiếng hát
          const n = starts.filter(s => s <= t + beat).length - 1;
          if (n > shown) { shown = n; bits = show(S.lines[n]); top.steps(n, S.lines.length); }
          let now2 = null;
          for (const e of list) {
            const left = e.t - t;
            if (e.line === shown && bits[e.k]) bits[e.k].className = left <= 0 ? (left > -.35 ? "now" : "sung") : "";
            if (e.with) continue;
            if (left < .35 && left > -.4 && !e.hit && !now2) now2 = e;
            if (left < FALL && left > -.4 && !e.hit) {
              if (!e.ball) { e.ball = h("i.ball"); bars[e.key].append(e.ball); }
              e.ball.style.setProperty("--p", Math.min(1 - left / FALL, 1));
              e.ball.classList.toggle("late", left < -.15);
            } else if (e.ball) { e.ball.remove(); e.ball = null; }
          }
          light(now2 ? now2.key : null);
          t >= total ? ok() : requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      });
      onHit = null; light(null);
    }
    document.removeEventListener("visibilitychange", hide);
    if (!ctx.alive) return;
    top.steps(S.lines.length, S.lines.length);
    // Sao theo số bóng bấm trúng; hát xong là có ít nhất một sao. Từ hai sao thì rủ bé thử tốc độ nhanh hơn.
    const stars = got >= all1 * .8 ? 3 : got >= all1 * .5 ? 2 : 1, key = S.id + "-" + pace, dare = stars > 1 && pace < 2;
    app.state.sung[S.id] = 1;
    app.state.beats[key] = Math.max(app.state.beats[key] || 0, stars);
    app.win({ game: "song", rice: top.total() + 5 + pace * 3, up: S === due, stars, again: () => song(app, S, true, pace), color: "#B3A6FF",
      more: pace < 2 && { pic: PACES[pace + 1].pic, label: "Hát nhanh hơn", beckon: dare, say: dare && "faster", go: () => song(app, S, true, pace + 1) } });
  }

  // Danh sách bài hát: tập từng câu, hoặc hát luôn cả bài.
  function songbook(app) {
    const go = (s, whole, pace) => { fx("tap"); app.tired() ? app.sleepy() : song(app, s, whole, pace); };
    const best = (s, i) => app.state.beats[s.id + "-" + i] || (i ? 0 : app.state.sung[s.id] ? 1 : 0); // hát từ bản cũ thì tính là đã xong tốc độ chậm
    const ctx = app.show(h("div.arcade.songs", {}, h("header.head", {}, root.UI.nav(app), h("h1", { lang: "en" }, "Songs"), h("span.gap"), h("span.purse", {}, pic("ui-rice"), h("b", {}, app.state.rice))),
      h("div.tiles", {}, EXTRA.songs.map((s, i) => h("div.tile", { style: root.UI.tint(["#B3A6FF", "#FFD533", "#52D3E6", "#8FD14F", "#FF93BC", "#FF9A5C"][i % 6]) },
        pic(s.cast[0]), h("b", { lang: "en" }, s.title),
        h("button.way-btn", { "aria-label": `${s.title}, tập từng câu`, onclick: () => go(s, false) }, pic("ui-learn"), h("small", {}, "Tập từng câu")),
        h("div.song-ways", {}, PACES.map((p, k) => h("button.pace-btn", { "aria-label": `${s.title}, hát ${p.vi.toLowerCase()}, ${best(s, k)} sao`, onclick: () => go(s, true, k) }, pic(p.pic), h("small", {}, p.vi),
          h("span.pace-stars", { "aria-hidden": "true" }, [1, 2, 3].map(n => h("i" + (n <= best(s, k) ? ".on" : "")))))))))) ),
    { play: true, place: { id: "songs", open: () => songbook(app) } });
    ctx.help = null;
    root.Guide.first(app, ctx, "pace", () => [{ vi: "pace", el: ctx.root.querySelector(".song-ways") }]);
  }

  Object.assign(root.Games, { trace, paint, maze, song, songbook });
})(window);
