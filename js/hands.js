// Bốn trò làm bằng tay: tô chữ, tô màu, mê cung, đàn hát.
(function (root) {
  const { h, pic, shuffle, calf, icon, shade } = root.UI;
  const { talk, fx, wait, note } = root.Sound;
  const { head, questions, praise, rehit } = root.Games.tools;
  const EXTRA = root.BIBO_EXTRA, Shapes = root.Shapes;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const svg = (box, inner, cls) => h("div." + cls, { html: `<svg viewBox="${box}">${inner}</svg>` });
  const callBtn = (text, again) => h("button.call", { onclick: again }, h("span.icon-box", {}, icon("speaker")), h("span", { lang: "en" }, text));

  /* ================= Tô chữ ================= */
  const GROUPS = ["ABCDE", "FGHIJ", "KLMNO", "PQRST", "UVWXYZ"];
  async function trace(app) {
    const level = app.level("trace"), small = Math.floor((level - 1) / 5) % 2 === 1, group = [...GROUPS[(level - 1) % 5]];
    const top = head(app, level), board = h("div.board"), side = h("div.trace-side");
    let ask = () => talk("line-trace"), cur = null;
    const call = callBtn("", () => ask());
    const ctx = app.show(h("div.game.trace", {}, top.bar, call, board, side), { play: true, tune: "village" });
    ctx.probe = () => cur && { path: cur.path, at: cur.at, len: cur.len };
    call.hidden = true;
    top.steps(0, group.length);
    await talk("line-trace", 200);
    for (let n = 0; n < group.length && ctx.alive; n++) {
      const L = EXTRA.letters.find(x => x.ch === group[n]), ch = small ? L.ch.toLowerCase() : L.ch, strokes = Shapes[small ? "LOWER" : "UPPER"][ch];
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
        await new Promise(done => {
          let down = false, ticks = 0;
          const move = e => {
            if (!down) return;
            const m = s.getScreenCTM().inverse(), x = e.clientX * m.a + m.e, y = e.clientY * m.d + m.f;
            // Tìm điểm xa nhất trên nét, ngay trước chấm tròn, mà ngón tay đang ở gần.
            let best = cur.at;
            for (let l = cur.at; l <= Math.min(cur.at + 30, len); l += 2) { const p = path.getPointAtLength(l); if (Math.hypot(p.x - x, p.y - y) < 15) best = l; }
            if (best > cur.at) { cur.at = best; if (++ticks % 7 === 0) fx("flip"); place(); }
            if (cur.at >= len - 5) { cur.at = len; place(); s.onpointerdown = s.onpointermove = null; done(); }
          };
          s.onpointerdown = e => { down = true; try { s.setPointerCapture(e.pointerId); } catch (err) { /* chuột ảo khi kiểm thử */ } move(e); };
          s.onpointermove = move;
          s.onpointerup = s.onpointercancel = () => { down = false; };
        });
        if (!ctx.alive) return;
        fx("pop");
      }
      cur = null;
      lane.remove(); dot.remove();
      view.classList.add("done");
      fx("right"); top.earn(3); top.steps(n + 1, group.length);
      side.replaceChildren(h("button.prize-pic", { "aria-label": L.en, onclick: () => ask() }, pic(L.pic)));
      await talk(250, "letter-" + L.ch.toLowerCase(), 350, praise());
      if (!ctx.alive) return;
      await wait(350);
    }
    if (ctx.alive) app.win({ game: "trace", rice: top.total(), up: true, again: () => trace(app), color: "#FFD533" });
  }

  /* ================= Tô màu ================= */
  async function paint(app) {
    const level = app.level("paint"), S = Shapes.SCENES[(level - 1) % Shapes.SCENES.length];
    const inks = ["red", "blue", "yellow", "green", "orange", "purple", "black"].slice(0, clamp(3 + level, 4, 7));
    const top = head(app, level), pots = h("div.pots"), go = h("button.go.game-go", { "aria-label": "Xong tranh", hidden: true }, icon("next"));
    let ask = null, onPaint = null, brush = null, want = null;
    const call = callBtn("", () => ask && ask());
    const sheet = svg("0 0 500 440", `<rect width="500" height="440" fill="${S.sky}"/>${S.back}` + S.things.map(([id, x, y, k]) => `<g class="thing" data-id="${id}" transform="translate(${x} ${y}) scale(${k})"><rect class="catch" width="100" height="100"/>${Shapes.THINGS[id]}</g>`).join(""), "sheet");
    const ctx = app.show(h("div.game.paint", {}, top.bar, call, sheet, pots, go), { play: true, tune: "play" });
    ctx.probe = () => ({ want, free: !go.hidden });
    call.hidden = true;
    const things = [...sheet.querySelectorAll(".thing")];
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
    await talk("line-paint", 200);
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
          talk(x !== g ? x.dataset.id : "colors-" + brush, 250, "paint-" + id, 60, "colors-" + c);
        };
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
    if (ctx.alive) app.win({ game: "paint", rice: top.total(), up: clean >= 4, again: () => paint(app), color: "#FF93BC" });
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
    const level = app.level("maze"), MAPS = 2, FIND = 3, tall = innerHeight > innerWidth;
    const short = clamp(3 + Math.ceil(level / 2), 4, 7), long = short + (short < 6 ? 2 : 3), cols = tall ? short : long, rows = tall ? long : short;
    const things = level >= 4 ? 5 : 4;
    const top = head(app, level), field = h("div.maze-field"), call = callBtn("", () => ask && ask());
    let ask = null, at = 0, open = null, want = null, items = [], clean = 0, done = 0;
    const ctx = app.show(h("div.game.maze", {}, top.bar, call, field), { play: true, tune: "play" });
    ctx.probe = () => { const it = want && items.find(i => i.w === want); return it ? { step: route(open, at, it.cell)[0] } : {}; };
    call.hidden = true;
    top.steps(0, MAPS * FIND);
    const pool = app.pool(things * MAPS, null, ["numbers", "colors"]), line = questions(app, pool, pool.length);
    await talk("line-maze", 200);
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
            talk(it.w.id, 250, w.id + "-ask");
          };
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
    if (ctx.alive) app.win({ game: "maze", rice: top.total(), up: clean >= 5, again: () => maze(app), color: "#8FD14F" });
  }

  /* ================= Đàn hát ================= */
  const KEYS = [60, 62, 64, 65, 67, 69, 71, 72], HUES = ["#e8353f", "#ff7a2f", "#ffc61a", "#5cbf3a", "#25b8c9", "#2f6bff", "#8a3ffc", "#ff5fa2"];
  async function song(app) {
    const level = app.level("song"), S = EXTRA.songs[(level - 1) % EXTRA.songs.length];
    const top = head(app, level), band = h("div.band", {}, S.cast.map(id => h("span.player", {}, pic(id)))), lyric = h("p.lyric", { lang: "en" });
    let next = null, ask = null;
    const again = h("button.call.sing-again", { "aria-label": "Nghe lại câu hát", onclick: () => ask && ask() }, h("span.icon-box", {}, icon("speaker")), h("span", { lang: "en" }, S.title));
    const bars = KEYS.map((m, i) => h("button.bar-key", { "aria-label": `Phím ${i + 1}`, style: { "--k": HUES[i], "--kd": shade(HUES[i], -.25), "--h": 100 - i * 6 + "%" },
      onpointerdown: () => hit(i), onclick: e => { if (e.detail === 0) hit(i); } })); // detail 0 = bấm bằng bàn phím
    const ctx = app.show(h("div.game.song", {}, top.bar, again, band, lyric, h("div.keys", {}, bars)), { play: true });
    ctx.probe = () => ({ next });
    let onHit = null;
    function hit(i) { note(KEYS[i]); rehit(bars[i], "struck"); if (onHit) onHit(i); }
    const light = i => { next = i; bars.forEach((b, k) => b.classList.toggle("lit", k === i)); };
    const show = line => {
      const bits = [], re = /([^·\s-]+-?)([·\s]?)/g;
      for (let m; (m = re.exec(line.text));) { bits.push(h("i", {}, m[1])); if (/\s/.test(m[2])) bits.push(" "); }
      lyric.replaceChildren(...bits);
      return bits.filter(b => b !== " ");
    };
    top.steps(0, S.lines.length);
    await talk("line-song", 200);
    for (let n = 0; n < S.lines.length && ctx.alive; n++) {
      const line = S.lines[n], bits = show(line);
      ask = () => talk(`song-${S.id}-${n}`);
      await ask();
      if (!ctx.alive) return;
      for (let k = 0; k < line.notes.length; k++) {
        light(line.notes[k]); bits[k].className = "now";
        await new Promise(ok => { onHit = i => { if (i === line.notes[k]) ok(); }; });
        if (!ctx.alive) return;
        bits[k].className = "sung";
        rehit(band.children[k % band.children.length], "hop");
      }
      onHit = null; light(null);
      top.earn(3); top.steps(n + 1, S.lines.length);
      await wait(350);
    }
    if (!ctx.alive) return;
    // Cả ban nhạc chơi lại trọn bài.
    again.hidden = true;
    await talk("line-sing", 200);
    band.classList.add("dancing");
    for (let n = 0; n < S.lines.length && ctx.alive; n++) {
      const line = S.lines[n], bits = show(line);
      for (let k = 0; k < line.notes.length && ctx.alive; k++) {
        note(KEYS[line.notes[k]], 0, .4 + line.beats[k] * .4);
        if (k % 2 === 0) note(KEYS[line.notes[0]] - 24, 0, .5);
        rehit(bars[line.notes[k]], "struck"); bits[k].className = "sung";
        await wait(line.beats[k] * 480);
      }
    }
    if (ctx.alive) app.win({ game: "song", rice: top.total(), up: true, again: () => song(app), color: "#B3A6FF" });
  }

  Object.assign(root.Games, { trace, paint, maze, song });
})(window);
