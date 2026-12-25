// Hai trò quen từ "Toán cùng Bô", nay chơi bằng tiếng Anh: Nhảy mây (nghe từ, chạm đúng mây để Bô nhảy lên trời) và Nối đúng (nghe từ, nối với hình).
// Không có thua: chạm sai thì mây tan hoặc hình lắc đầu, bé thử lại.
(function (root) {
  const { h, pic, calf, icon, shuffle } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const { open, again } = root.Guide;
  const { head, questions, praise, rehit, digit, few, sum, around, NUMS } = root.Games.tools;
  const PASS = ["nature-sun", "treasure-butterfly", "vehicles-plane", "nature-rainbow", "toys-balloon", "nature-moon", "nature-star", "treasure-rocket"];

  /* ================= Nhảy mây ================= */
  async function sky(app) {
    const level = app.level("sky"), little = app.little, GOAL = little ? 8 : 12, MANY = little && level < 3 ? 2 : 3, COLS = MANY === 2 ? [28, 72] : [18, 50, 82], PERCH = 86;
    const row = i => innerHeight > innerWidth && MANY === 3 && i === 1 ? 33 : 47; // cầm dọc: mây giữa cao hơn để ba đám không dính nhau
    const pool = app.pool().slice(0, 16), line = questions(app, pool, GOAL), near = (x, w) => app.topicOf[x.id] === app.topicOf[w.id];
    const math = !little && level >= 2 && app.knows("numbers-five"), full = !little && level >= 3; // cấp cao: xen phép tính, hỏi cả câu
    const top = head(app, level), lives = h("div.jump-lives", { "aria-hidden": "true" }, [0, 1, 2].map(() => pic("toys-balloon"))), air = h("div.jump-air");
    const word = h("button.call", { "aria-label": "Nghe lại", hidden: true, onclick: () => call && call() }, h("span.icon-box", {}, icon("speaker")), h("span", { lang: "en" }, ""));
    let perch = h("span.jump-cloud.perch", { style: { left: "50%", top: PERCH + "%" } }), call = null, want = null, left = 3, slipped = 0, last = "";
    const bo = h("div.jump-bo", { style: { left: "50%", top: PERCH + "%" } }, calf());
    air.append(perch, bo);
    const ctx = app.show(h("div.game.jump-game", { "data-sky": 0 }, air, lives, top.bar, word), { play: true, tune: "play" });
    ctx.probe = () => ({ want: want && !ctx.teaching ? want.en : null });
    top.steps(0, GOAL);

    function quest(i) {
      if (math && i % 3 === 2) { const s = sum(app, level, last); last = s.id; return { w: NUMS[s.n - 1], opts: around(app, s.n, MANY), cue: s.id, face: s.board(false), draw: x => digit(NUMS.indexOf(x) + 1) }; }
      const w = line[i], others = shuffle(pool.filter(x => x.en !== w.en));
      if (full) others.sort((a, b) => near(b, w) - near(a, w));
      return { w, opts: shuffle([w, ...others.slice(0, MANY - 1)]), cue: full ? w.id + "-ask" : w.id, face: [full ? w.ask : w.en], draw: x => pic(x.id) };
    }

    await talk("line-up", 200, ...open(ctx, "sky"));
    for (let at = 0; at < GOAL && ctx.alive; at++) {
      const q = quest(at);
      word.lastChild.replaceChildren(...q.face); word.hidden = false;
      const clouds = q.opts.map((x, i) => { const b = h("button.jump-cloud", { "aria-label": x.en, style: { left: COLS[i] + "%", top: "-22%" } }, q.draw(x)); b.word = x; return b; });
      air.append(...clouds); void air.offsetWidth;
      clouds.forEach((b, i) => { b.style.top = row(i) + "%"; });
      const right = clouds.find(b => b.word === q.w);
      if (at && at % 2 === 0) { const p = h("span.jump-pass", { "aria-hidden": "true", style: { left: (at % 4 ? 20 : 78) + "%" } }, pic(PASS[(at / 2 - 1 + (level - 1) * 2) % PASS.length])); air.prepend(p); setTimeout(() => p.remove(), 5200); }
      call = () => talk(q.cue); want = q.w;
      let slips = 0;
      await new Promise(done => {
        const go = b => {
          if (want !== q.w || !ctx.alive) return;
          if (b === right) return done();
          b.disabled = true; b.classList.add("poof"); fx("wrong"); rehit(bo, "wobble");
          if (!slips++) app.heard(q.w.id, false);
          slipped++;
          if (left > 0) lives.children[--left].classList.add("lost");
          if (slips >= 2 || MANY === 2) right.classList.add("hint");
          talk(b.word.id, 250, ...again(slips), q.cue);
        };
        clouds.forEach(b => b.addEventListener("click", () => go(b)));
        call();
        root.Guide.first(app, ctx, "sky", () => want === q.w ? [{ vi: "sky", then: [q.cue], el: right, act: () => go(right) }] : []);
        (async () => { while (ctx.alive && want === q.w) { await wait(9000); if (ctx.alive && want === q.w && !ctx.teaching) call(); } })(); // bé để yên thì nhắc lại
      });
      if (!ctx.alive) return;
      want = call = null; right.classList.remove("hint");
      if (!slips) app.heard(q.w.id, true);
      top.earn(slips ? 1 : 2); top.steps(at + 1, GOAL);
      fx("whoosh");
      bo.style.left = right.style.left; bo.style.top = parseFloat(right.style.top) + 3 + "%"; bo.classList.add("up");
      const said = talk(q.w.id, 80, ...(at % 4 === 3 ? [praise()] : []));
      await wait(430);
      if (!ctx.alive) return;
      fx("right"); bo.classList.remove("up"); word.hidden = true;
      await said;
      if (!ctx.alive) return;
      // Cả bầu trời trôi xuống, đám mây vừa đáp thành chỗ đứng mới.
      ctx.root.dataset.sky = Math.min(3, Math.floor((at + 1) / GOAL * 4));
      const old = perch;
      old.style.top = "130%"; clouds.forEach(b => { if (b !== right) b.style.top = "130%"; });
      right.style.top = bo.style.top = PERCH + "%"; right.disabled = true; right.classList.add("perch"); perch = right;
      setTimeout(() => { old.remove(); clouds.forEach(b => { if (b !== right) b.remove(); }); }, 700);
      await wait(520);
    }
    if (!ctx.alive) return;
    // Tới nơi: mặt trăng hạ xuống đón Bô. Mỗi quả bóng bay còn giữ được thưởng thêm lúa.
    const moon = h("span.jump-moon", { "aria-hidden": "true", style: { top: "-30%" } }, pic("nature-moon"));
    air.prepend(moon); void air.offsetWidth; moon.style.top = "34%";
    await wait(600);
    if (!ctx.alive) return;
    fx("whoosh"); bo.classList.add("up", "home"); bo.style.left = "50%"; bo.style.top = "44%"; perch.style.top = "130%";
    await wait(500);
    if (!ctx.alive) return;
    bo.classList.remove("up"); bo.replaceChildren(calf("happy")); fx("star");
    if (left) top.earn(left * 2);
    await talk("line-top"); await wait(300);
    if (ctx.alive) app.win({ game: "sky", rice: top.total(), up: slipped <= 2, stars: slipped === 0 ? 3 : slipped <= 3 ? 2 : 1, again: () => sky(app), color: "#8FC9FF" });
  }

  /* ================= Nối đúng ================= */
  const HUES = ["#e8353f", "#2f6bff", "#ff9a1f", "#1fa35b", "#8a3ffc"];
  async function match(app) {
    const level = app.level("match"), little = app.little, ROUNDS = little ? 2 : 3, N = Math.min((little ? 3 : 4) + (level >= 3 ? 1 : 0), app.pool().length);
    const pool = app.pool().slice(0, 18), line = questions(app, pool, 60), top = head(app, level), ALL = ROUNDS * N;
    const numbers = app.knows("numbers-five") ? NUMS.filter(w => app.knows(w.id)) : [], things = app.pool(null, ["colors", "numbers"]);
    const wires = h("div.tie-wires", { "aria-hidden": "true" }), above = h("div.tie-row"), below = h("div.tie-row"), field = h("div.tie-field", {}, wires, above, below);
    const ctx = app.show(h("div.game.tie-game", {}, top.bar, field), { play: true, tune: "play" });
    let now = null, slipped = 0, done = 0, lines = [];
    ctx.probe = () => ({ want: now && !ctx.teaching ? now.en : null });
    top.steps(0, ALL);
    function draw() {
      // Cầm ngang thì nối từ trên xuống, cầm dọc thì nối từ trái sang phải.
      const f = field.getBoundingClientRect(), side = getComputedStyle(field).flexDirection === "row";
      const at = (el, low) => { const r = el.getBoundingClientRect(), k = low ? .1 : .9; return side ? [r.left + r.width * k - f.left, r.top + r.height / 2 - f.top] : [r.left + r.width / 2 - f.left, r.top + r.height * k - f.top]; };
      wires.innerHTML = `<svg width="${f.width}" height="${f.height}">${lines.map(([a, b, c]) => { const [x, y] = at(a), [u, v] = at(b, true), m = side ? (x + u) / 2 : (y + v) / 2, bend = side ? `${m} ${y} ${m} ${v}` : `${x} ${m} ${u} ${m}`; return `<path d="M${x} ${y}C${bend} ${u} ${v}" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/>`; }).join("")}</svg>`;
    }
    addEventListener("resize", function fit() { ctx.alive ? draw() : removeEventListener("resize", fit); });

    await talk("line-matchup", 200);
    for (let r = 0; r < ROUNDS && ctx.alive; r++) {
      const count = r === 1 && numbers.length >= N && things.length > 0; // lượt hai: nối con số với nhóm có đúng bấy nhiêu hình
      const set = [], seen = new Set();
      if (count) set.push(...shuffle(numbers).slice(0, N));
      else while (set.length < N) { const w = line.shift() || pool[Math.floor(Math.random() * pool.length)]; if (!seen.has(w.en)) { seen.add(w.en); set.push(w); } }
      const thing = count && things[Math.floor(Math.random() * things.length)].id, tied = new Set();
      lines = []; draw(); now = null;
      field.style.setProperty("--pairs", N);
      const tops = set.map((w, i) => h("button.tie-top", { "aria-label": "Nghe từ " + (i + 1), style: { "--c": HUES[i] }, onclick: () => { if (!tied.has(w)) { fx("tap"); choose(w); } } },
        count ? digit(NUMS.indexOf(w) + 1) : icon("speaker"), !little && !count && h("small", { lang: "en", style: { "--n": Math.max(6, w.en.length) } }, w.en)));
      let finish, slips = 0;
      const over = new Promise(ok => { finish = ok; });
      const lows = shuffle(set).map(w => h("button.tie-low" + (count ? ".group" : ""), { "aria-label": w.en, onclick: e => answer(w, e.currentTarget) }, count ? few(NUMS.indexOf(w) + 1, thing) : pic(w.id)));
      const low = w => lows.find(b => b.getAttribute("aria-label") === w.en);
      above.replaceChildren(...tops); below.replaceChildren(...lows);
      const ask = (...lead) => talk(...lead, now.id);
      function choose(w, ...lead) { if (now !== w) slips = 0; now = w; tops.forEach((b, i) => b.classList.toggle("on", set[i] === w)); lows.forEach(b => b.classList.remove("hint")); ask(...lead); }
      function answer(w, b) {
        if (!now || tied.has(w)) return;
        if (w !== now) {
          fx("wrong"); rehit(b, "shake"); slipped++;
          if (!slips++) app.heard(now.id, false);
          if (slips >= 2) low(now).classList.add("hint");
          return talk(w.id, 250, ...again(slips), now.id);
        }
        const i = set.indexOf(w);
        tied.add(w); fx("right"); b.classList.remove("hint"); b.classList.add("tied"); b.style.setProperty("--c", HUES[i]); tops[i].classList.add("tied");
        lines.push([tops[i], b, HUES[i]]); draw(); rehit(b, "bounce");
        if (!slips) app.heard(w.id, true);
        top.earn(slips ? 1 : 2); top.steps(++done, ALL);
        slips = 0; now = null;
        const next = set.find(x => !tied.has(x));
        talk(w.id, 250, ...(next ? [] : [praise()])).then(fine => { if (!ctx.alive) return; if (!next) return finish(); if (fine && !now) choose(next); });
        if (next) setTimeout(() => { if (ctx.alive && !now && !tied.has(next)) choose(next); }, 2600); // tiếng bị ngắt thì vẫn sang câu kế
        else setTimeout(finish, 4000);
      }
      choose(set[0], ...(count ? open(ctx, "matchnum") : []));
      const key = count ? "matchnum" : "match";
      root.Guide.first(app, ctx, key, () => now ? [{ vi: key, then: [now.id], el: low(now), act: () => answer(now, low(now)) }] : []);
      (async () => { let was = null; while (ctx.alive && tied.size < N) { was = now; await wait(9000); if (ctx.alive && now && now === was && !ctx.teaching) ask(); } })();
      await over;
      await wait(500);
    }
    if (ctx.alive) app.win({ game: "match", rice: top.total() + 3, up: slipped <= (little ? 1 : 2), stars: slipped === 0 ? 3 : slipped <= 3 ? 2 : 1, again: () => match(app), color: "#FFB86B" });
  }

  Object.assign(root.Games, { sky, match });
})(window);
