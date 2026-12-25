// Ba trò chơi có cấp độ. Trò nào cũng phải nghe hiểu mới thắng được, chơi càng giỏi càng khó hơn.
(function (root) {
  const { h, pic, shuffle, icon, nav } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const praise = () => pick(["line-yes", "line-great", "line-welldone", "line-wonderful"]);

  function rehit(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  // Đầu màn chơi: nút về làng, tiến độ, số lúa vừa kiếm được.
  function head(app, level) {
    const dots = h("div.gate-dots"), rice = h("b", {}, "0");
    const bar = h("header.head.game-head", {},
      nav(app),
      h("span.level", { "aria-label": `Cấp ${level}` }, pic("ui-flag"), h("b", {}, level)), dots,
      h("button.help-btn", { "aria-label": "Chỉ lại cách chơi", onclick: () => { fx("tap"); app.help(); } }, "?"),
      h("span.purse", {}, pic("ui-rice"), rice));
    let sum = 0;
    return {
      bar,
      earn(n) { sum += n; rice.textContent = sum; rehit(rice.parentNode, "bump"); },
      total: () => sum,
      steps(done, all) { dots.replaceChildren(...Array.from({ length: all }, (_, i) => h("i" + (i < done ? ".on" : "")))); },
    };
  }

  // Chọn chữ để hỏi: từ tới hạn ôn trước, rồi trộn đều.
  function questions(app, pool, n) {
    const due = pool.filter(w => app.isDue(w.id)), rest = shuffle(pool.filter(w => !due.includes(w)));
    const line = [...shuffle(due), ...rest];
    return Array.from({ length: n }, (_, i) => line[i % line.length]);
  }

  /* ----- Số và phép tính, chỉ dùng những số bé đã học (1 đến 5, rồi 1 đến 10) ----- */
  const NUMS = root.BIBO_DATA.topics.find(t => t.id === "numbers").lessons.flat(), most = app => NUMS.filter(w => app.knows(w.id)).length;
  const digit = n => h("b.digit", {}, String(n)), few = (n, id, cut = 0) => h("span.few", { "data-n": n, style: { "--cols": Math.min(n, 3) } }, Array.from({ length: n }, (_, i) => pic(id, i >= n - cut ? ".cut" : "")));
  // Mấy số để chọn: số đúng và những số sát bên.
  const around = (app, n, many) => shuffle([n, ...shuffle(Array.from({ length: most(app) }, (_, i) => i + 1).filter(x => x !== n)).sort((a, b) => Math.abs(a - n) - Math.abs(b - n)).slice(0, many - 1)]).map(x => NUMS[x - 1]);
  // Một phép tính vừa sức: cấp 1 cộng trong 5, cấp 2 cộng trong 7, từ cấp 3 thêm trừ và lên tới 10. board(hình): số to, kèm hình để đếm nếu cần.
  function sum(app, level, last) {
    const top = Math.min(most(app), [5, 7][level - 1] || 10), minus = level >= 3 && Math.random() < .5;
    for (let i = 0; ; i++) {
      const x = 2 + Math.floor(Math.random() * (top - 1)), b = 1 + Math.floor(Math.random() * (x - 1)), a = minus ? x : x - b, n = minus ? x - b : x, id = `${minus ? "less" : "sum"}-${a}-${b}`;
      if (id === last && i < 9) continue;
      return { n, id, board: thing => { // hình để đếm nằm ngay dưới từng số; phép trừ thì gạch mờ số hình bị bớt
        const part = (x, pics) => h("span.sum-part", {}, digit(x), pics);
        return [h("span.sum", {}, part(a, thing && few(a, thing, minus ? b : 0)), h("i", {}, minus ? "–" : "+"), part(b, thing && !minus && few(b, thing)), h("i", {}, "="), h("b.digit.what", {}, "?"))];
      } };
    }
  }

  /* ================= Nghé chạy ================= */
  const THEMES = [
    { sky: "#c4ecff", far: "#7cc4a0", ground: "#8fd14f", road: "#e9c98a", line: "#fff4d6", side: ["nature-tree", "nature-flower"] },
    { sky: "#ffd9b0", far: "#ff9a5c", ground: "#ffd533", road: "#c98d5a", line: "#ffe9c4", side: ["fruits-pineapple", "nature-tree"] },
    { sky: "#bfe0ff", far: "#7dbbff", ground: "#52d3e6", road: "#ffe3a3", line: "#fff", side: ["vehicles-boat", "nature-flower"] },
    { sky: "#28336f", far: "#3d4c96", ground: "#4a5bb0", road: "#8b98dc", line: "#dfe5ff", side: ["nature-star", "nature-tree"] },
  ];

  function run(app) {
    const level = app.level("run"), theme = THEMES[(level - 1) % THEMES.length], little = app.little, GATES = little ? 5 : level <= 2 ? 7 : 10;
    const pool = app.pool().slice(0, 14), line = questions(app, pool, GATES);
    const top = head(app, level), canvas = h("canvas.track-view", { "aria-label": "Đường chạy: chạm vào hình hoặc vào làn đường để nghé chạy tới" });
    const word = h("button.call", { onclick: () => call() }, h("span.icon-box", {}, icon("speaker")), h("span", { lang: "en" }, ""));
    // Ba ô tròn dưới chân Bô: chạm ô nào thì Bô chạy sang làn đó. Ô có mũi tên là chỗ chạm được, ô vàng là chỗ Bô đang đứng.
    const pads = [-1, 0, 1].map(l => h("button.pad", { "aria-label": ["Chạy sang trái", "Chạy vào giữa", "Chạy sang phải"][l + 1], onpointerdown: () => steer(l), onclick: e => { if (e.detail === 0) steer(l); } }));
    const helper = h("span.pad-hand", { "aria-hidden": "true", hidden: true }, pic("ui-point")), deck = h("div.pads", {}, pads, helper);
    const ctx = app.show(h("div.game.run", { style: { background: theme.sky } }, canvas, deck, top.bar, word), { play: true, tune: "play" });
    const g = canvas.getContext("2d");
    const img = {};
    const load = id => img[id] || (img[id] = Object.assign(new Image(), { src: `img/${id}.webp` }));
    [...pool.map(w => w.id), ...theme.side, "ui-rice", "ui-flag", "clothes-hat", "clothes-glasses"].forEach(load);
    const hero = root.UI.calfImage();

    let W = 0, H = 0, deckTop = 0, lane = 0, x = 0, dist = 0, t = 0, last = 0, speedUp = 0, stun = 0, jump = 0;
    let objs = [], bits = [], gate = 0, good = 0, target = null, over = false, combo = 0;
    let taught = !!app.state.told.run, moved = true, lost = false; // moved: bé có đổi làn từ lúc hiện hình chưa; lost: bé đang cần bàn tay chỉ giúp
    const side = Array.from({ length: 8 }, (_, i) => ({ z: i / 8, s: i % 2 ? 1 : -1, id: theme.side[i % 3 ? 0 : 1] }));

    function size() {
      const r = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * r; canvas.height = H * r;
      g.setTransform(r, 0, 0, r, 0, 0);
      deckTop = deck.offsetTop;
      pads.forEach((p, i) => { p.style.left = px(i - 1, 1) + "px"; });
      deck.style.setProperty("--w", laneW() * .88 + "px");
    }
    const FAR = 1 / 5.2;
    const near = z => (1 / (1 + 4.2 * z) - FAR) / (1 - FAR); // 0 ở chân trời, 1 ở chỗ nghé
    const horizon = () => H * .34, floor = () => Math.min(H * .84, deckTop - laneW() * .16), laneW = () => Math.min(W * .3, H * .27);
    const px = (l, k) => W / 2 + l * laneW() * k, py = k => horizon() + (floor() - horizon()) * k;

    function call() { if (target) talk(target.id, 450, target.id); }
    function spawnGate() {
      if (gate >= GATES) { objs.push({ kind: "end", z: 1.05 }); target = null; word.hidden = true; return; }
      target = line[gate];
      const others = shuffle(pool.filter(w => w.en !== target.en)).sort((a, b) => (app.topicOf[b.id] === app.topicOf[target.id]) - (app.topicOf[a.id] === app.topicOf[target.id]));
      const three = shuffle([target, ...others.slice(0, 2)]);
      three.forEach((w, i) => objs.push({ kind: "pic", z: 1, lane: i - 1, w }));
      word.lastChild.textContent = target.en;
      word.hidden = false;
      moved = false;
      call();
    }
    function spawnTreats() {
      const l = Math.floor(Math.random() * 3) - 1;
      for (let i = 0; i < 3; i++) objs.push({ kind: "rice", z: 1 + i * .13, lane: l });
      if (level >= 2) objs.push({ kind: "mud", z: 1.13, lane: pick([-1, 0, 1].filter(v => v !== l)) });
      objs.push({ kind: "next", z: 1.45 });
    }
    function spark(l, color, n = 12) {
      for (let i = 0; i < n; i++) bits.push({ x: px(l, 1), y: floor() - H * .12, vx: (Math.random() - .5) * 420, vy: -Math.random() * 420 - 80, a: 1, c: pick([color, "#fff", "#ffd533"]) });
    }
    function meet(o) {
      const mine = o.lane === clamp(Math.round(x), -1, 1);
      if (o.kind === "rice" && mine) { top.earn(1); fx("pop"); spark(o.lane, "#ffd533", 5); }
      if (o.kind === "mud" && mine) { stun = .7; fx("wrong"); spark(o.lane, "#8a5a33", 10); }
      if (o.kind === "next") spawnGate();
      if (o.kind === "end") finish();
      if (o.kind !== "pic" || !mine) return;
      const right = o.w === target;
      lost = !right && (!moved || lost || combo === 0); // không đụng tay, hoặc sai liền hai lần
      app.heard(target.id, right);
      gate++;
      if (right) {
        good++; combo++; jump = 1; speedUp = Math.min(speedUp + .012, .14);
        top.earn(combo >= 3 ? 3 : 2);
        fx("right"); spark(o.lane, "#ff93bc", 18);
        talk(combo % 3 === 0 ? praise() : target.id);
      } else {
        combo = 0; stun = .8; speedUp = 0;
        fx("wrong");
        talk(o.w.id, 300, target.id);
        if (line.length < GATES + 3) line.splice(Math.min(gate + 1, line.length), 0, target); // gặp lại từ vừa nhầm
      }
      top.steps(gate, GATES);
      target = null; word.hidden = true;
      spawnTreats();
    }
    async function finish() {
      if (over) return;
      over = true;
      fx("star");
      const up = good >= GATES - (little ? 1 : 2);
      await wait(900);
      if (ctx.alive) app.win({ game: "run", rice: top.total(), up, again: () => run(app), color: theme.ground });
    }

    function frame(now) {
      if (!ctx.alive) return;
      requestAnimationFrame(frame);
      if (canvas.clientWidth !== W || canvas.clientHeight !== H) size();
      const dt = Math.min((now - (last || now)) / 1000, .05);
      last = now;
      if (document.hidden) return;
      t += dt;
      stun = Math.max(0, stun - dt); jump = Math.max(0, jump - dt * 1.9);
      const v = (little ? Math.min(.14 + level * .012, .26) : Math.min(.18 + level * .024, .42)) + speedUp, move = ctx.teaching ? 0 : dt * v * (stun ? .35 : over ? .5 : 1);
      dist += move;
      x += clamp(lane - x, -dt * 7, dt * 7);
      for (const o of objs) o.z -= move;
      const hit = objs.filter(o => o.z <= 0 && !o.done);
      for (const o of hit) o.done = true;
      for (const o of hit.sort((a, b) => (a.kind === "next") - (b.kind === "next"))) meet(o);
      objs = objs.filter(o => o.z > -.09);
      for (const s of side) { s.z -= move; if (s.z < -.08) s.z += 1.08; }
      for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; b.a -= dt * 1.4; }
      bits = bits.filter(b => b.a > 0);
      draw();
      const goal = objs.find(o => o.kind === "pic" && o.w === target && !o.done);
      if (!taught && goal && goal.z < .17) { taught = true; ctx.coach().then(() => { if (ctx.alive) { app.state.told.run = 1; app.save(); } }); }
      const show = lost && goal && goal.z < .72 && goal.lane !== lane && !ctx.teaching;
      helper.hidden = !show;
      if (show) helper.style.left = px(goal.lane, 1) + "px";
    }

    function sprite(id, cx, cy, s) { const i = load(id); if (i.complete && i.naturalWidth) g.drawImage(i, cx - s / 2, cy - s, s, s); }
    function draw() {
      const hz = horizon(), fl = floor();
      g.fillStyle = theme.sky; g.fillRect(0, 0, W, H);
      sprite(level % 4 === 0 ? "nature-moon" : "nature-sun", W * .8, hz * .82, Math.min(W, H) * .16);
      g.fillStyle = theme.far;
      for (const [cx, r] of [[.15, .32], [.5, .22], [.88, .36]]) { g.beginPath(); g.ellipse(W * cx, hz + 4, W * r, H * r * .32, 0, Math.PI, 0); g.fill(); }
      g.fillStyle = theme.ground; g.fillRect(0, hz, W, H - hz);
      const edge = 1.62, kb = (H - hz) / (fl - hz);
      g.fillStyle = theme.road;
      g.beginPath(); g.moveTo(px(-edge, .02), hz); g.lineTo(px(edge, .02), hz); g.lineTo(px(edge, kb), H); g.lineTo(px(-edge, kb), H); g.fill();
      g.fillStyle = theme.line;
      for (let i = 0; i < 9; i++) {
        const z = ((i / 9 - dist) % 1 + 1) % 1, a = near(z), b = near(Math.max(z - .045, 0));
        for (const l of [-.5, .5]) { g.beginPath(); g.moveTo(px(l - .02, a), py(a)); g.lineTo(px(l + .02, a), py(a)); g.lineTo(px(l + .03, b), py(b)); g.lineTo(px(l - .03, b), py(b)); g.fill(); }
      }
      const base = laneW() * .86;
      const things = [...side.map(s => ({ kind: "side", z: s.z, lane: s.s * 2.35, id: s.id })), ...objs].sort((a, b) => b.z - a.z);
      let heroDone = false;
      for (const o of things) {
        if (o.z > 1) continue;
        if (o.z < 0 && !heroDone) { drawHero(base); heroDone = true; }
        const k = o.z >= 0 ? near(o.z) : 1 - o.z * 3, X = px(o.lane || 0, k), Y = py(k), s = base * k;
        if (o.kind === "side") sprite(o.id, X, Y, s * 1.5);
        if (o.kind === "rice") sprite("ui-rice", X, Y - s * .1, s * .5);
        if (o.kind === "mud") { g.fillStyle = "#8a5a33"; g.beginPath(); g.ellipse(X, Y, s * .5, s * .16, 0, 0, 7); g.fill(); }
        if (o.kind === "pic" && !(o.done && o.lane === Math.round(x))) {
          g.fillStyle = "rgba(27,35,71,.16)"; g.beginPath(); g.ellipse(X, Y, s * .46, s * .12, 0, 0, 7); g.fill();
          g.fillStyle = "#fff"; g.beginPath(); g.ellipse(X, Y - s * .56, s * .52, s * .52, 0, 0, 7); g.fill();
          sprite(o.w.id, X, Y - s * .2, s * .72);
        }
        if (o.kind === "end") for (const l of [-1.4, -.7, 0, .7, 1.4]) sprite("ui-flag", px(l, k), Y, s);
      }
      if (!heroDone) drawHero(base);
      for (const b of bits) { g.globalAlpha = Math.max(b.a, 0); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, 6, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    function drawHero(base) {
      const s = base * 1.12, hop = Math.sin(jump * Math.PI) * s * .5, bob = stun ? 0 : Math.abs(Math.sin(t * 9)) * s * .09;
      g.fillStyle = "rgba(27,35,71,.2)"; g.beginPath(); g.ellipse(px(x, 1), floor() + s * .1, s * .36, s * .08, 0, 0, 7); g.fill();
      g.save();
      g.translate(px(x, 1), floor() + s * .1 - hop - bob);
      g.rotate(clamp(lane - x, -1, 1) * .22 + (stun ? Math.sin(t * 30) * .1 : 0));
      const u = s / 240;
      const [hx, hy, hw, hh] = root.UI.IMAGE;
      if (hero.complete) g.drawImage(hero, (hx - 120) * u, (hy - 250) * u, hw * u, hh * u);
      for (const id of [root.UI.look.eyes, root.UI.look.head]) if (root.UI.FIT[id]) { const [x, y, size] = root.UI.FIT[id]; g.drawImage(load(id), (x - 120) * u, (y - 250) * u, size * u, size * u); }
      g.restore();
    }

    const arrows = () => pads.forEach((p, i) => { const l = i - 1; p.classList.toggle("here", l === lane); p.replaceChildren(...(l === lane ? [] : [icon(l < lane ? "back" : "next")])); });
    function steer(l) {
      if (over) return;
      moved = true; l = clamp(l, -1, 1);
      if (l !== lane) { lane = l; fx("flip"); arrows(); }
    }
    arrows();
    // Chạm vào hình đang tới, hoặc vào làn đường: hình ở xa thì làn cũng hẹp lại, phải tính theo chỗ bé chạm.
    function laneAt(X, Y) {
      const pics = objs.filter(o => o.kind === "pic" && !o.done && o.z <= 1).map(o => { const k = near(Math.max(o.z, 0)), s = laneW() * .86 * k; return { lane: o.lane, off: Math.hypot(X - px(o.lane, k), Y - (py(k) - s * .56)), r: Math.max(s * .56, 26) }; }).sort((a, b) => a.off - b.off);
      if (pics.length && pics[0].off < pics[0].r) return pics[0].lane; // ở xa các hình nằm sát nhau: lấy hình gần ngón tay nhất
      const rel = (X - W / 2) / (laneW() * clamp((Y - horizon()) / (floor() - horizon()), .18, 1));
      return rel < -.5 ? -1 : rel > .5 ? 1 : 0;
    }
    // Vuốt cũng được: chờ một chút xem bé chạm hay vuốt; mỗi quãng vuốt là một làn.
    let from = null;
    const tap = f => { if (from === f && !f.used) { f.used = true; steer(laneAt(f.x, f.y)); } };
    const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener("pointerdown", e => { const [x, y] = at(e), f = from = { id: e.pointerId, x, y, lane, need: 26 }; try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* chuột ảo */ } setTimeout(() => tap(f), 110); });
    canvas.addEventListener("pointermove", e => {
      if (!from || from.id !== e.pointerId) return;
      const [x] = at(e), dx = x - from.x;
      if (Math.abs(dx) < from.need) return;
      from.used = true;
      steer(from.lane + Math.sign(dx));
      from.x = x; from.lane = lane; from.need = laneW() * .7;
    });
    const lift = e => { if (from && from.id === e.pointerId) { tap(from); from = null; } };
    canvas.addEventListener("pointerup", lift); canvas.addEventListener("pointercancel", lift);
    ctx.root.addEventListener("keydown", e => { if (e.key === "ArrowLeft") steer(lane - 1); if (e.key === "ArrowRight") steer(lane + 1); });
    canvas.tabIndex = 0; canvas.focus({ preventScroll: true });
    word.hidden = true;
    top.steps(0, GATES);
    ctx.probe = () => ({ gate, good, lane, over, pics: objs.filter(o => o.kind === "pic" && !o.done && o.z < 1).map(o => { const k = near(o.z), r = canvas.getBoundingClientRect(); return { lane: o.lane, z: o.z, x: r.left + px(o.lane, k), y: r.top + py(k) - laneW() * .86 * k * .56 }; }), want: target && (objs.find(o => o.kind === "pic" && o.w === target && !o.done) || {}).lane, steer });
    // Cách chơi: tự tay chạm ô bên phải, ô bên trái, rồi tới hình đúng đầu tiên thì dừng lại chỉ thêm.
    const column = l => { const r = canvas.getBoundingClientRect(), o = objs.find(o => o.kind === "pic" && o.lane === l && !o.done), k = o ? near(o.z) : 1, w = laneW(), edge = side => [px(l, 1) + side * w * .46, px(l, k) + side * w * k * .46]; return { left: r.left + Math.min(...edge(-1)), right: r.left + Math.max(...edge(1)), top: r.top + py(k) - w * k * .95, bottom: r.top + deckTop + deck.offsetHeight }; };
    root.Guide.first(app, ctx, "run", () => {
      const o = objs.find(o => o.kind === "pic" && o.w === target && !o.done);
      return o ? [{ vi: "run3", then: [target.id], el: () => column(o.lane), act: () => { steer(o.lane); call(); } }]
        : [{ vi: "run1", el: pads[2], act: () => steer(1) }, { vi: "run2", el: pads[0], act: () => steer(-1) }];
    }).then(() => { if (!taught && ctx.alive) { delete app.state.told.run; app.save(); } return ctx.alive && talk("line-run", 200, ...root.Guide.open(ctx, "run", "run3")); }).then(() => { if (ctx.alive) spawnGate(); });
    requestAnimationFrame(frame);
    return ctx;
  }

  /* ================= Cửa hàng của Bô ================= */
  const GUESTS = ["animals-cat", "animals-dog", "animals-cow", "animals-pig", "animals-duck", "animals-chicken", "animals-rabbit", "family-grandma", "family-grandpa", "family-baby", "toys-robot", "toys-teddy"];

  async function shop(app) {
    const level = app.level("shop"), little = app.little, COUNT = little ? 4 : 6;
    const goods = app.pool(["food", "fruits"]).slice(0, little ? clamp(2 + level, 3, 5) : clamp(3 + level, 4, 8));
    const most = little ? 1 : level >= 6 ? 3 : level >= 3 ? 2 : 1; // cấp cao: khách gọi nhiều món, bé phải nhớ
    const top = head(app, level), seat = h("div.seat"), counter = h("div.counter"), shelf = h("div.shelf");
    const repeat = h("button.call", { "aria-label": "Nghe lại", onclick: () => ask && ask() }, h("span.icon-box", {}, icon("speaker")));
    const ctx = app.show(h("div.game.shop", {}, top.bar, h("div.awning", { "aria-hidden": "true" }), h("div.hall", {}, seat, repeat), counter, shelf), { play: true, tune: "play" });
    let ask = null, onPick = null, perfect = 0;
    const buttons = shuffle(goods).map(w => { const b = h("button.good", { "aria-label": w.en, onclick: () => onPick && onPick(w, b) }, pic(w.id)); b.word = w; return b; });
    shelf.append(...buttons);
    top.steps(0, COUNT);
    const order = w => w.want ? w.id + "-want" : w.id + "-say";
    const wanted = questions(app, goods, COUNT * most), guests = shuffle(GUESTS).slice(0, COUNT);
    ctx.probe = () => ({ need: ctx.need ? ctx.need.map(w => w.en) : [] });
    await talk("line-shop", 200, ...root.Guide.open(ctx, "shop", "shop1"));
    for (let c = 0; c < COUNT && ctx.alive; c++) {
      const n = most === 1 ? 1 : clamp(1 + (c % most), 1, most);
      const need = [];
      while (need.length < n && wanted.length) { const w = wanted.shift(); if (!need.includes(w)) need.push(w); }
      if (!need.length) need.push(pick(goods));
      const all = [...need];
      const guest = h("div.guest", {}, pic(guests[c]));
      seat.replaceChildren(guest);
      // Mỗi món khách gọi là một đĩa trống trên quầy, để bé thấy khách còn đợi mấy món.
      counter.replaceChildren(...all.map(() => h("span.sold")));
      ask = () => talk(...all.filter(w => need.includes(w)).flatMap(w => [order(w), 250]));
      await wait(450);
      if (!ctx.alive) return;
      ask();
      ctx.need = need;
      let slips = 0;
      await new Promise(done => {
        onPick = (w, b) => {
          if (need.includes(w)) {
            need.splice(need.indexOf(w), 1);
            if (!slips) app.heard(w.id, true);
            fx("right"); rehit(b, "bounce"); b.classList.remove("hint");
            const plate = counter.querySelector(".sold:not(.full)");
            plate.classList.add("full"); plate.append(pic(w.id));
            if (need.length) talk(w.id, 300, order(need[0])); else done(); // còn món thì khách nói lại ngay, phòng khi bé đưa nhanh quá chưa kịp nghe
          } else {
            slips++;
            if (slips === 1) app.heard(need[0].id, false);
            fx("wrong"); rehit(b, "shake"); rehit(guest, "no");
            if (slips >= 2) buttons.find(x => x.word === need[0]).classList.add("hint");
            talk(w.id, 250, ...root.Guide.again(slips), order(need[0]));
          }
        };
        root.Guide.first(app, ctx, "shop", () => { const b = onPick && need.length && buttons.find(x => x.word === need[0]); return b ? [{ vi: "shop1", then: [order(need[0])], el: guest }, { vi: "shop2", then: [order(need[0])], el: b, act: () => b.click() }] : []; });
      });
      onPick = null; ask = null;
      if (!ctx.alive) return;
      if (!slips) perfect++;
      top.earn(slips ? 1 : 2 + all.length);
      top.steps(c + 1, COUNT);
      guest.classList.add("glad");
      await talk("line-thanks");
      if (!ctx.alive) return;
      guest.classList.add("bye");
      await wait(450);
    }
    if (ctx.alive) app.win({ game: "shop", rice: top.total(), up: perfect >= COUNT - 1, again: () => shop(app), color: "#FF93BC" });
  }

  /* ================= Trốn tìm trong đêm ================= */
  async function night(app) {
    const level = app.level("night"), little = app.little, ROUNDS = little ? 4 : 6;
    const seen = new Set();
    const pool = app.pool(null, ["numbers", "colors"]).filter(w => !seen.has(w.en) && seen.add(w.en));
    const hidden = questions(app, pool, Math.min(pool.length, little ? Math.min(5 + level, 8) : Math.min(7 + level, 12))).filter((w, i, a) => a.indexOf(w) === i);
    const top = head(app, level), field = h("div.dark-field"), dark = h("div.dark", { "aria-hidden": "true" });
    const caption = h("button.call", { onclick: () => ask && ask() }, h("span.icon-box", {}, icon("speaker")), h("span", { lang: "en" }, ""));
    const ctx = app.show(h("div.game.night-game", {}, field, dark, top.bar, caption), { play: true, tune: "village" });
    const el = ctx.root, reach = little ? clamp(35 - level, 26, 34) : clamp(30 - level * 1.6, 16, 30); // bán kính đèn, % cạnh ngắn
    let ask = null, onTap = null, lx = innerWidth / 2, ly = innerHeight / 2;
    el.style.setProperty("--r", reach + "vmin");
    const cols = innerWidth > innerHeight ? 4 : 3, rows = Math.ceil(12 / cols), roof = innerHeight < 480 ? 36 : 19; // chừa chỗ cho ô chữ ở trên
    const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i));
    const things = hidden.map((w, i) => {
      const cx = cells[i] % cols, cy = Math.floor(cells[i] / cols);
      const b = h("button.hider", { "aria-label": w.en, style: { left: (cx + .5 + (Math.random() - .5) * .3) / cols * 100 + "%", top: roof + (cy + .5 + (Math.random() - .5) * .3) / rows * (93 - roof) + "%" } }, pic(w.id));
      b.word = w;
      b.addEventListener("click", e => { if (e.detail === 0 && onTap) onTap(b); }); // bàn phím
      return b;
    });
    field.append(...Array.from({ length: 7 }, (_, i) => h("span.bush", { style: { left: i * 16 - 3 + "%", top: 24 + (i * 37 % 64) + "%" } }, pic("nature-tree"))), ...things);
    const aim = e => { lx = e.clientX; ly = e.clientY; el.style.setProperty("--mx", lx + "px"); el.style.setProperty("--my", ly + "px"); };
    let sx = 0, sy = 0;
    el.addEventListener("pointermove", aim);
    el.addEventListener("pointerdown", e => { aim(e); sx = e.clientX; sy = e.clientY; });
    el.addEventListener("pointerup", e => {
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 16 || !onTap) return; // đang rọi đèn, chưa chọn
      const b = things.find(b => { const r = b.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && !b.classList.contains("caught"); });
      if (b) onTap(b);
    });
    top.steps(0, ROUNDS);
    let clean = 0;
    const targets = hidden.slice(0, ROUNDS);
    ctx.probe = () => ({ want: ctx.want });
    await talk("line-night", 200, ...root.Guide.open(ctx, "night", "night1"));
    for (let k = 0; k < targets.length && ctx.alive; k++) {
      const w = targets[k];
      let slips = 0;
      caption.lastChild.textContent = w.ask;
      ask = () => talk(w.id + "-ask");
      ask();
      ctx.want = w.en;
      const found = await new Promise(done => {
        onTap = b => {
          if (b.word === w) return done(b);
          slips++;
          if (slips === 1) app.heard(w.id, false);
          fx("wrong"); rehit(b, "shake");
          if (slips >= 3) things.find(x => x.word === w).classList.add("glow");
          talk(b.word.id, 250, ...root.Guide.again(slips), w.id + "-ask");
        };
        const goal = things.find(x => x.word === w), lamp = (x, y) => aim({ clientX: x, clientY: y });
        root.Guide.first(app, ctx, "night", () => onTap ? [
          { vi: "night1", el: field, track: t => { const x = innerWidth * (.5 + .34 * Math.sin(t * 1.5)), y = innerHeight * (.55 + .16 * Math.sin(t * 2.3)); lamp(x, y); return [x, y]; } },
          { vi: "night2", then: [w.id], el: () => { const r = goal.getBoundingClientRect(); lamp(r.left + r.width / 2, r.top + r.height / 2); return goal; }, act: () => onTap && onTap(goal) }] : []);
      });
      onTap = null; ctx.want = null;
      if (!ctx.alive) return;
      if (!slips) { clean++; app.heard(w.id, true); }
      fx("right");
      found.classList.remove("glow");
      found.classList.add("caught");
      top.earn(slips ? 1 : 3);
      top.steps(k + 1, targets.length);
      await talk(w.id, 150, praise());
    }
    if (ctx.alive) app.win({ game: "night", rice: top.total(), up: clean >= ROUNDS - 1, again: () => night(app), color: "#7DBBFF" });
  }

  root.Games = { run, shop, night, tools: { head, questions, praise, rehit, digit, few, sum, around, NUMS } };
})(window);
