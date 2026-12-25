// Siêu nhân Bô: nghe đúng từ thì Bô mới tung được chiêu. Trò "Quái vật số" dùng chung trận này, chỉ khác câu hỏi: đếm hình (bé 3–4 tuổi) hoặc cộng trừ. Chỉ cần chạm, không cần vuốt; bé không bao giờ bị thua, quái vật thua thì thành bạn.
(function (root) {
  const { h, pic, shuffle, icon, fighter } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const { head, questions, praise, rehit, digit, few, sum, around, NUMS } = root.Games.tools;
  const SUITS = root.BIBO_EXTRA.balls;
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const MASH = 3400, TAPS = 10, POWER = 8; // đánh liên hoàn trong mấy mili giây, tối đa mấy cú; chạm mấy cái thì đầy siêu năng lượng

  /* ----- Quái vật: thân, màu, sừng, số mắt. Nét mặt đổi theo lớp CSS: thường, đau, choáng, hiền ----- */
  const spikes = (n, a, b) => "M" + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = i / n * Math.PI; return `${(100 + Math.sin(t) * r).toFixed(1)} ${(122 - Math.cos(t) * r).toFixed(1)}`; }).join("L") + "z";
  const HORNS = {
    bull: '<path d="M52 52C26 46 18 24 26 6c12 18 26 22 44 26zM148 52c26-6 34-28 26-46-12 18-26 22-44 26z" fill="#FFE9B8"/>',
    antenna: '<path d="M80 40L66 8M120 40l14-32" stroke="#1B2347" stroke-width="6" stroke-linecap="round"/><circle cx="65" cy="8" r="10" fill="#FFD533"/><circle cx="135" cy="8" r="10" fill="#FFD533"/>',
    one: '<path d="M84 42C88 20 96 6 104-8c8 16 12 30 14 50z" fill="#FFE9B8"/><path d="M90 26l22-6M88 36l26-6" stroke="#E0B96A" stroke-width="4"/>',
    leaf: '<path d="M100 40C98 20 78 6 56 10c2 20 20 32 44 30zM100 40c2-16 18-30 40-26-2 18-18 30-40 26z" fill="#1FA35B"/>',
    bolt: '<path d="M96-10L66 34h22l-8 26 38-42H96l14-28z" fill="#FFD533"/>',
    none: "",
  };
  const FOES = [
    { body: "M100 34c46 0 62 50 70 96 6 36 20 70-4 76-16 4-24-12-38-4-12 8-28 12-40 2-14-10-24 8-42 4-28-6-18-40-12-76 8-48 20-98 66-98z", c: "#7ED957", d: "#4FA531", horn: "antenna", eyes: 1 },
    { body: spikes(13, 92, 72), c: "#B06BFF", d: "#7D3BD1", horn: "bull", eyes: 2 },
    { body: "M56 40l56-10 50 22 24 62-10 78-54 18-74-4-30-44 4-72z", c: "#FF8A4C", d: "#CC5A22", horn: "none", eyes: 2, spots: '<path d="M48 70l22 14-12 20M158 96l-20 10 10 22M60 176l22-8 8 20" fill="none" stroke="#CC5A22" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' },
    { body: "M100 30c50 0 78 46 78 100 0 48-26 78-78 78s-78-30-78-78c0-54 28-100 78-100z", c: "#FF6FA5", d: "#D13C78", horn: "one", eyes: 3, spots: '<g fill="#D13C78" opacity=".5"><circle cx="42" cy="150" r="9"/><circle cx="160" cy="146" r="11"/><circle cx="52" cy="176" r="6"/></g>' },
    { body: "M44 38h112q22 0 22 22v124q0 22-22 22H44q-22 0-22-22V60q0-22 22-22z", c: "#8FA3C8", d: "#5B6E96", horn: "antenna", eyes: 2, spots: '<g fill="#5B6E96"><circle cx="40" cy="56" r="6"/><circle cx="160" cy="56" r="6"/><circle cx="40" cy="188" r="6"/><circle cx="160" cy="188" r="6"/></g>' },
    { body: "M52 206c-34 0-50-26-40-52-14-30 6-58 32-58 4-36 34-58 64-50 30-8 58 14 58 46 28 6 36 38 22 60 10 30-10 54-40 54z", c: "#6E86E8", d: "#4358B8", horn: "bolt", eyes: 2 },
    { body: "M100 28c22 22 74 54 74 114 0 42-32 66-74 66s-74-24-74-66c0-60 52-92 74-114z", c: "#3CC7D9", d: "#1C8FA3", horn: "none", eyes: 1 },
    { body: spikes(9, 94, 78), c: "#FFC23C", d: "#D98E12", horn: "leaf", eyes: 3 },
  ];
  const EYES = { 1: [[100, 98, 27]], 2: [[70, 98, 20], [130, 98, 20]], 3: [[56, 102, 15], [100, 90, 19], [144, 102, 15]] };
  const swirl = (x, y, r) => "M" + Array.from({ length: 26 }, (_, i) => { const t = i / 25, a = t * 13; return `${(x + Math.cos(a) * r * .82 * t).toFixed(1)} ${(y + Math.sin(a) * r * .82 * t).toFixed(1)}`; }).join("L");
  function foeSvg(F, boss) {
    const E = EYES[F.eyes], each = f => E.map(([x, y, r]) => f(x, y, r)).join(""), ink = 'fill="none" stroke="#1B2347" stroke-linecap="round" stroke-linejoin="round"';
    const arm = (cls, d, x, y) => `<g class="${cls}"><path d="${d}" fill="none" stroke="${F.d}" stroke-width="20" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="17" fill="${F.c}" stroke="${F.d}" stroke-width="5"/></g>`;
    return `<svg viewBox="0 0 200 220">${HORNS[F.horn]}${arm("foe-arm-l", "M34 140Q6 144-6 166", -8, 172)}${arm("foe-arm-r", "M166 140q28 4 40 26", 208, 172)}
      <path d="M62 200h26v12q0 6-6 6H56q-8 0-6-8zM112 200h26l12 10q2 8-6 8h-26q-6 0-6-6z" fill="${F.d}"/>
      <path d="${F.body}" fill="${F.c}" stroke="${F.d}" stroke-width="6" stroke-linejoin="round"/>${F.spots || ""}
      <g class="f-angry">${each((x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x - r * .28}" cy="${y + r * .1}" r="${r * .5}" fill="#1B2347"/><circle cx="${x - r * .42}" cy="${y - r * .12}" r="${r * .16}" fill="#fff"/>`)}
        <path d="M${E[0][0] - E[0][2] - 4} ${E[0][1] - E[0][2] - 8}L${F.eyes === 1 ? 100 : 94} ${E[0][1] - E[0][2] + 8}L${F.eyes === 1 ? 100 : 106} ${E[0][1] - E[0][2] + 8}L${200 - (E[0][0] - E[0][2] - 4)} ${E[0][1] - E[0][2] - 8}" stroke-width="9" ${ink}/>
        <path d="M60 146q40-16 80 0-4 34-40 34t-40-34z" fill="#5A1F3A"/><path d="M66 143l8 14 9-17 9 15 8-16 8 16 9-15 9 17 8-14z" fill="#fff"/></g>
      <g class="f-hurt">${each((x, y, r) => `<path d="M${x - r * .7} ${y - r * .6}L${x + r * .5} ${y}L${x - r * .7} ${y + r * .6}" stroke-width="8" ${ink}/>`)}<ellipse cx="100" cy="158" rx="16" ry="19" fill="#5A1F3A"/></g>
      <g class="f-dizzy">${each((x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><path class="swirl" style="transform-origin:${x}px ${y}px" d="${swirl(x, y, r)}" stroke-width="${Math.max(r * .16, 3)}" ${ink}/>`)}<path d="M70 158q10-12 20 0t20 0 20 0" stroke-width="7" ${ink}/><path d="M104 164c0 24 24 24 24 0z" fill="#FF7C88"/></g>
      <g class="f-glad">${each((x, y, r) => `<path d="M${x - r * .7} ${y + r * .3}q${r * .7}-${r} ${r * 1.4} 0" stroke-width="8" ${ink}/>`)}<path d="M68 142h64c0 46-64 46-64 0z" fill="#5A1F3A"/><path d="M82 168c8-10 28-10 36 0-8 10-28 10-36 0z" fill="#FF8C94"/><g fill="#FF9DA5" opacity=".8"><ellipse cx="44" cy="132" rx="11" ry="7"/><ellipse cx="156" cy="132" rx="11" ry="7"/></g></g>
      ${boss ? '<path d="M58 40l-8-42 26 18 24-30 24 30 26-18-8 42z" fill="#FFD533" stroke="#D99A12" stroke-width="5" stroke-linejoin="round"/><circle cx="100" cy="24" r="8" fill="#E8353F"/>' : ""}</svg>`;
  }

  /* ----- Bốn nơi đánh nhau: trời, tia sáng, dãy nhà hoặc núi, mặt đất ----- */
  const hill = "M0 200V120Q90 40 190 110T400 90 610 100 800 60V200z", town = "M0 200V90h60V50h70v60h40V20h50l20-20 20 20v90h50V70h80v50h40V30h70v80h40V60h60v40h40V20h70v70h60V60h50v140z", peak = "M0 200V130L90 40l70 80 80-100 100 120 90-80 80 70L620 20l80 100 60-50 40 40v90z";
  const WORLDS = [
    { sky: "#8fe0ff", ray: "#b5ecff", far: "#4fc08d", ground: "#8fd14f", edge: "#6fb336", shape: hill, orb: "nature-sun" },
    { sky: "#ffb45e", ray: "#ffc985", far: "#d9546a", ground: "#7c4fc4", edge: "#5e37a0", shape: town, orb: "nature-sun" },
    { sky: "#27296b", ray: "#33368a", far: "#4c50b8", ground: "#8f7bea", edge: "#6d58cf", shape: peak, orb: "nature-moon" },
    { sky: "#ffc2dc", ray: "#ffd6e8", far: "#ff86b4", ground: "#5fd6d0", edge: "#38b0ab", shape: hill, orb: "nature-star" },
  ];
  const MOVES = [["punch", "PUNCH!"], ["kick", "KICK!"], ["spin", "SPIN!"], ["jump", "JUMP!"]];
  const GONE = {}; // bé đã rời màn chơi

  async function hero(app, math = false) {
    const level = app.level(math ? "sums" : "hero"), world = WORLDS[(level - (math ? 0 : 1)) % WORLDS.length], little = app.little, LIVES = little ? [1, 2, 2] : level < 3 ? [2, 2, 3] : level < 6 ? [2, 3, 3] : [3, 3, 4], ALL = LIVES.reduce((a, b) => a + b);
    const CHOICES = little ? (level < 3 ? 2 : 3) : level < 3 ? 3 : 4, full = !little && level >= 3; // từ cấp 3: hỏi cả câu, bốn hình gần giống loại nhau
    const pool = app.pool(null, ["colors", "numbers"]).slice(0, 16), line = math ? [] : questions(app, pool, ALL), top = head(app, level);
    const dress = Object.keys(SUITS).filter(c => app.knows("colors-" + c)); // chỉ những màu áo bé đã học
    let suit = dress.includes(app.state.suit) ? app.state.suit : dress[0], me = fighter("bo", SUITS[suit]), foe = null, F = null;
    const team = app.state.pets.slice(0, 3).map(p => p.kind), crew = h("div.crew", { "aria-hidden": "true" }), hearts = h("div.foe-life"), foeSpot = h("div.foe-spot"), meSpot = h("div.me-spot", {}, me);
    const arena = h("div.arena", {},
      h("div.rays", { "aria-hidden": "true" }), h("div.sky-orb", { "aria-hidden": "true" }, pic(world.orb)),
      h("div.skyline", { "aria-hidden": "true", html: `<svg viewBox="0 0 800 200" preserveAspectRatio="none"><path d="${world.shape}" fill="${world.far}"/></svg>` }),
      h("div.turf", { "aria-hidden": "true" }), crew, meSpot, foeSpot);
    const canvas = h("canvas.sparks", { "aria-hidden": "true" }), deck = h("div.hero-deck"), tally = h("b.tally", { hidden: true });
    const word = h("button.call", { hidden: true, "aria-label": "Nghe lại", onclick: () => call && call() }, h("span.icon-box", {}, icon("speaker")), h("span", { lang: "en" }, ""));
    const ctx = app.show(h("div.game.hero-game", { style: { "--sky-c": world.sky, "--ray": world.ray, "--floor": world.ground, "--edge": world.edge } }, arena, canvas, deck, tally, top.bar, word), { play: true, tune: "battle" });
    const g = canvas.getContext("2d");
    let W = 0, H = 0, last = 0, bits = [], beam = 0, tick = null, onHit = null, call = null, phase = "", target = null, combo = 0, clean = 0, done = 0;

    const ok = async p => { const r = await p; if (!ctx.alive) throw GONE; return r; }; // rời màn giữa chừng thì dừng hẳn
    const box = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, left: r.left, right: r.right, top: r.top, bottom: r.bottom }; };
    const flash = (el, cls, ms = 450) => { rehit(el, cls); wait(ms).then(() => el.classList.remove(cls)); };

    /* ----- Hiệu ứng ----- */
    function spark(x, y, n, colors, force = 1) {
      for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (120 + Math.random() * 420) * force; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * force, a: 1, r: 5 + Math.random() * 9 * force, s: Math.random() < .5, c: pick(colors), t: Math.random() * 6 }); }
      if (bits.length > 220) bits.splice(0, bits.length - 220);
    }
    const burst = Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 36 : 49, a = i / 12 * Math.PI; return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`; }).join(" ");
    function pow(x, y, text, big) {
      const size = text.length > 5 ? 17 : 21;
      const el = h("span.pow" + (big ? ".big" : ""), { lang: "en", "aria-hidden": "true", style: { left: clamp(x, 70, innerWidth - 70) + "px", top: Math.max(y, 120) + "px", "--turn": Math.random() * 20 - 10 + "deg" }, html: `<svg viewBox="0 0 100 100"><polygon points="${burst}" fill="#E8353F"/><polygon points="${burst}" fill="#FFD533" transform="translate(50 50) scale(.84) translate(-50 -50)"/><text x="50" y="${50 + size * .36}" text-anchor="middle" font-size="${size}">${text}</text></svg>` });
      ctx.root.append(el); wait(big ? 1000 : 700).then(() => el.remove());
    }
    function star(x, y, r, t) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = t + i * Math.PI / 5; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
    function frame(now) {
      if (!ctx.alive) return;
      requestAnimationFrame(frame);
      const dt = Math.min((now - (last || now)) / 1000, .05);
      last = now;
      if (canvas.clientWidth !== W || canvas.clientHeight !== H) { const r = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * r; canvas.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); }
      if (tick && !ctx.teaching && !document.hidden) tick(dt);
      g.clearRect(0, 0, W, H);
      if (beam > 0 && foe) {
        beam -= dt;
        const a = box(me), b = box(foe), x = a.x + a.w * .42, y = a.y + a.h * .1, thick = a.h * (.2 + Math.sin(now / 30) * .03) * Math.min(1, beam * 5);
        for (const [c, k] of [[SUITS[suit], 1], ["#ffd533", .68], ["#fff", .36]]) { g.strokeStyle = c; g.lineCap = "round"; g.lineWidth = Math.max(thick * k, 1); g.beginPath(); g.moveTo(x, y); g.lineTo(b.x, b.y); g.stroke(); }
        spark(b.x, b.y, 2, [SUITS[suit], "#ffd533", "#fff"], 1.1);
      }
      for (const b of bits) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 800 * dt; b.a -= dt * 1.5; b.t += dt * 6;
        if (b.a <= 0) continue;
        g.globalAlpha = Math.min(b.a * 1.6, 1); g.fillStyle = b.c;
        if (b.s) star(b.x, b.y, b.r * 1.3, b.t); else { g.beginPath(); g.arc(b.x, b.y, b.r * .7, 0, 7); g.fill(); }
      }
      g.globalAlpha = 1;
      bits = bits.filter(b => b.a > 0);
    }
    const shake = big => flash(arena, big ? "quake" : "thud", big ? 700 : 260);
    const mood = m => { foe.className = "foe" + (F.boss ? " boss" : "") + (m ? " " + m : ""); };
    function lives(n, all) { hearts.replaceChildren(...Array.from({ length: all }, (_, i) => h("i" + (i < n ? "" : ".gone"), {}, pic("ui-heart")))); }

    /* ----- Bô và đồng đội mặc áo siêu nhân ----- */
    function wearSuit(name) {
      suit = app.state.suit = name; app.save();
      const next = fighter("bo", SUITS[name]);
      me.replaceWith(next); me = next;
      const rest = Object.keys(SUITS).filter(c => c !== name);
      crew.replaceChildren(...team.map((k, i) => h("div", { style: { "--i": i } }, fighter(k, SUITS[rest[i]]))));
    }
    async function dressUp() {
      phase = "suit";
      ctx.root.classList.add("morphing");
      const chosen = new Promise(go => deck.replaceChildren(...dress.map(c => [c, SUITS[c]]).map(([c, hex]) => h("button.suit", { "aria-label": c, style: { "--c": hex }, onclick: () => go(c) }, h("i")))));
      talk(200, "line-hero");
      root.Guide.first(app, ctx, "herosuit", () => phase === "suit" ? [{ vi: "herosuit", el: deck }] : [], () => talk("line-hero"));
      const c = await ok(chosen);
      phase = ""; deck.replaceChildren();
      wearSuit(c);
      fx("morph"); flash(meSpot, "morph", 900); me.classList.add("win");
      const b = box(me);
      spark(b.x, b.y, 46, [SUITS[c], "#fff", "#ffd533"], 1.2);
      await ok(talk(100, "power-" + c)); await ok(wait(250));
      me.classList.remove("win"); ctx.root.classList.remove("morphing");
      await ok(wait(450));
    }

    /* ----- Từng lượt trong trận ----- */
    async function enter(i) {
      const boss = i === LIVES.length - 1;
      F = { ...kinds[i], boss };
      foe = h("button.foe", { "aria-label": boss ? "Quái vật trùm" : "Quái vật", onclick: e => { if (e.detail === 0 && onHit) { const b = box(foe); onHit(b.x, b.y); } }, html: foeSvg(F, boss) });
      mood("");
      foeSpot.className = "foe-spot"; foeSpot.replaceChildren(foe, hearts);
      lives(LIVES[i], LIVES[i]);
      rehit(foeSpot, "arrive"); fx("whoosh");
      wait(420).then(() => { if (ctx.alive) { fx("plop"); shake(); } });
      await ok(talk(300, boss ? "line-boss" : i ? "line-another" : "line-monster"));
    }

    // Một câu hỏi: w là từ trả lời (Bô hô lên lúc ra đòn), cue: câu đọc, face: hiện trên bảng, opts và draw: các quả cầu để chọn.
    let lately = "";
    function quest(w) {
      if (math) {
        const thing = pick(pool).id, top = Math.min(NUMS.filter(x => app.knows(x.id)).length, little && level < 3 ? 5 : 10), draw = x => digit(NUMS.indexOf(x) + 1);
        if (little) { let n; do n = 1 + Math.floor(Math.random() * top); while (String(n) === lately); lately = String(n); return { w: NUMS[n - 1], opts: around(app, n, CHOICES), cue: "line-howmany", face: [few(n, thing)], draw, key: "count" }; }
        const s = sum(app, level, lately); lately = s.id;
        return { w: NUMS[s.n - 1], opts: around(app, s.n, CHOICES), cue: s.id, face: s.board(level < 3 && thing), draw, key: "sums" };
      }
      const near = x => app.topicOf[x.id] === app.topicOf[w.id], others = shuffle(pool.filter(x => x.en !== w.en));
      if (full) others.sort((a, b) => near(b) - near(a));
      return { w, opts: shuffle([w, ...others.slice(0, CHOICES - 1)]), cue: full ? w.id + "-ask" : w.id, face: [full ? w.ask : w.en], draw: x => pic(x.id), key: "hero" };
    }
    async function ask(from) {
      const { w, opts, cue, face, draw, key } = quest(from);
      phase = "ask"; target = w;
      let slips = 0;
      word.lastChild.replaceChildren(...face); word.hidden = false;
      call = () => talk(cue);
      const orb = await ok(new Promise(yes => {
        const orbs = opts.map(x => {
          const b = h("button.orb", { "aria-label": x.en, onclick: () => {
            if (phase !== "ask") return;
            if (x === w) return yes(b);
            slips++; combo = 0;
            if (slips === 1) app.heard(w.id, false);
            fx("wrong"); rehit(b, "shake"); flash(foe, "laugh", 700);
            if (slips >= 2) orbs.find(o => o.word === w).classList.add("hint");
            talk(x.id, 250, ...root.Guide.again(slips), cue);
          } }, draw(x));
          b.word = x; return b;
        });
        deck.replaceChildren(...orbs);
        talk(...root.Guide.open(ctx, key), cue);
        root.Guide.first(app, ctx, key, () => phase === "ask" && target === w ? [{ vi: key, then: [cue], el: orbs.find(o => o.word === w), act: () => yes(orbs.find(o => o.word === w)) }] : []);
        (async () => { while (ctx.alive && phase === "ask" && target === w) { await wait(9000); if (ctx.alive && phase === "ask" && target === w && !ctx.teaching) call(); } })(); // bé để yên thì nhắc lại
      }));
      phase = ""; call = null; word.hidden = true;
      if (!slips) { clean++; combo++; app.heard(w.id, true); }
      top.earn(slips ? 1 : combo >= 3 ? 3 : 2);
      // Hình bay vào tay Bô thành sức mạnh.
      const a = box(orb), b = box(me), ghost = h("span.fly", { style: { left: a.x + "px", top: a.y + "px" } }, draw(w));
      ctx.root.append(ghost); deck.replaceChildren();
      if (ghost.animate) ghost.animate([{ transform: "translate(-50%, -50%)" }, { transform: `translate(calc(-50% + ${b.x + b.w * .2 - a.x}px), calc(-50% + ${b.y - a.y}px)) scale(.35)`, offset: 1 }], { duration: 380, easing: "cubic-bezier(.5, -.3, .8, .6)", fill: "forwards" });
      fx("right");
      await ok(wait(380)); ghost.remove();
      spark(b.x + b.w * .2, b.y, 12, [SUITS[suit], "#ffd533"], .6);
    }

    // Bô lao tới tung chiêu. Miệng đọc từ vừa nghe rồi tên chiêu.
    async function strike(left, all) {
      const [move, text] = MOVES[done % MOVES.length], a = box(me), b = box(foe);
      const said = talk(target.id, 120, "line-" + move);
      meSpot.style.setProperty("--dash", Math.max(b.left - a.right + a.w * .34, a.w * .2) + "px");
      meSpot.style.setProperty("--rise", -b.h * .75 + "px");
      fx("whoosh"); meSpot.classList.add("m-" + move);
      await ok(wait(430));
      fx("punch"); shake(); mood("hurt"); rehit(foeSpot, "knock");
      spark(b.x - b.w * .2, b.y, 22, [F.c, "#ffd533", "#fff"]);
      pow(b.x - b.w * .15, b.y - b.h * .3, text);
      lives(left, all);
      done++; top.steps(done, ALL);
      await ok(wait(480)); meSpot.classList.remove("m-" + move);
      await ok(said);
      mood("");
    }

    // Quái vật choáng: bé chạm càng nhanh Bô đánh càng nhiều. Đếm số cú bằng tiếng Anh.
    async function mash() {
      phase = "mash"; mood("dizzy"); tally.hidden = false; tally.textContent = "0";
      let n = 0, left = MASH, began = false;
      talk("line-taptap");
      const over = new Promise(end => {
        onHit = (x, y) => {
          if (n >= TAPS) return;
          n++; began = true;
          const b = box(foe);
          if (!(x > b.left && x < b.right && y > b.top && y < b.bottom)) { x = b.x + (Math.random() - .5) * b.w * .5; y = b.y + (Math.random() - .5) * b.h * .4; }
          fx("jab"); flash(me, n % 2 ? "jab-r" : "jab-l", 160); rehit(foe, "bump");
          spark(x, y, 7, [F.c, "#ffd533", "#fff"], .7);
          tally.textContent = n; rehit(tally, "bump");
          if (n >= TAPS) end();
        };
        tick = dt => { left -= dt * 1000 * (began ? 1 : .55); if (left <= 0) end(); };
        root.Guide.first(app, ctx, "heromash", () => phase === "mash" ? [{ vi: "heromash", el: foe, act: () => { const b = box(foe); if (onHit) onHit(b.x, b.y); } }] : []);
      });
      await ok(over);
      phase = ""; onHit = tick = null;
      const b = box(foe);
      if (n) { top.earn(n >= 6 ? 2 : 1); fx("punch"); shake(); pow(b.x, b.y - b.h * .25, n >= TAPS ? "WOW!" : "POW!"); await ok(talk(app.knows("numbers-" + NUMBERS[n - 1]) ? "numbers-" + NUMBERS[n - 1] : praise())); } // số nào chưa học thì chỉ khen
      tally.hidden = true; mood("");
    }

    // Quái vật ném bùn: chạm vào cục bùn (hoặc vào Bô) thì khiên bật nó lại.
    async function block(count) {
      phase = "block"; ctx.balls = 0;
      let saved = 0;
      for (let i = 0; i < count; i++) {
        mood("throw"); if (!i) talk("line-block");
        await ok(wait(i ? 350 : 650)); mood(""); fx("whoosh");
        const time = Math.max(1.8, 3.9 - level * .25) + (little ? 1 : 0), a = box(foe), z = box(me), ball = h("button.mudball", { "aria-label": "Cục bùn" }, h("i")), from = [a.left + a.w * .1, a.y], to = [z.x + z.w * .1, z.y];
        let k = 0, x = 0, y = 0;
        const move = () => { x = from[0] + (to[0] - from[0]) * k; y = from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * z.h * .32; ball.style.left = x + "px"; ball.style.top = y + "px"; };
        move(); ctx.root.append(ball); ctx.balls = 1;
        const hit = await ok(new Promise(end => {
          onHit = (tx, ty) => { const m = box(me); if (Math.hypot(tx - x, ty - y) < Math.max(95, ball.offsetWidth) || (tx > m.left && tx < m.right && ty > m.top && ty < m.bottom)) end(true); };
          ball.addEventListener("click", e => { if (e.detail === 0) end(true); });
          tick = dt => { k += dt / time; move(); if (k >= 1) end(false); };
          root.Guide.first(app, ctx, "heroblock", () => phase === "block" && ball.isConnected ? [{ vi: "heroblock", el: ball, act: () => end(true) }] : []);
        }));
        onHit = tick = null; ctx.balls = 0;
        if (hit) {
          saved++; fx("shield"); flash(me, "guard", 520); spark(x, y, 14, ["#7fe3ff", "#fff", SUITS[suit]], .8); top.earn(1);
          const b = box(foe);
          if (ball.animate) ball.animate([{ transform: "translate(-50%, -50%)" }, { transform: `translate(calc(-50% + ${b.x - x}px), calc(-50% + ${b.y - y}px)) rotate(-500deg)` }], { duration: 300, easing: "ease-in", fill: "forwards" });
          await ok(wait(300)); ball.remove();
          fx("jab"); mood("hurt"); rehit(foeSpot, "knock"); spark(b.x, b.y, 16, ["#8a5a33", "#ffd533"], .8); pow(b.x, b.y - b.h * .3, "BLOCK!");
        } else { ball.remove(); fx("plop"); spark(x, y, 20, ["#8a5a33", "#6f4524"], .8); flash(me, "ouch", 800); talk("line-ouch"); }
        await ok(wait(650)); mood("");
      }
      phase = "";
      if (saved) await ok(talk(praise()));
    }

    // Trùm phình to, bé nạp siêu năng lượng rồi cả đội cùng bắn.
    async function power() {
      foeSpot.classList.add("giant"); fx("boom"); shake(true);
      await ok(wait(700));
      phase = "charge"; me.classList.add("charging");
      const btn = h("button.charge", { "aria-label": "Nạp siêu năng lượng" }, pic("nature-star"));
      deck.replaceChildren(btn);
      let n = 0;
      talk("line-charge");
      await ok(new Promise(end => {
        onHit = () => {
          n++; fx("pop"); rehit(btn, "bump"); btn.style.setProperty("--p", n / POWER * 100 + "%"); me.style.setProperty("--glow", n / POWER);
          const b = box(me); spark(b.x, b.y, 6, [SUITS[suit], "#fff"], .7);
          if (n >= POWER) end();
        };
        btn.addEventListener("click", e => { if (e.detail === 0 && onHit) onHit(); });
        root.Guide.first(app, ctx, "herosuper", () => phase === "charge" ? [{ vi: "herosuper", el: btn, act: () => onHit && onHit() }] : []);
      }));
      phase = ""; onHit = null; deck.replaceChildren();
      me.classList.remove("charging"); me.classList.add("shoot"); crew.classList.add("shoot");
      fx("zap"); beam = 1.2; mood("hurt"); foeSpot.classList.add("tremble"); talk("power-" + suit);
      await ok(wait(1200));
      foeSpot.classList.remove("tremble"); me.classList.remove("shoot"); crew.classList.remove("shoot"); beam = 0;
    }

    // Nổ tung sao, quái vật bé lại, hiền ra và chào.
    async function beaten() {
      const b = box(foe);
      fx("boom"); shake(true); spark(b.x, b.y, F.boss ? 110 : 60, [F.c, "#ffd533", "#fff", "#ff93bc"], F.boss ? 1.7 : 1.3); pow(b.x, b.y - b.h * .1, "BOOM!", true);
      hearts.replaceChildren(); mood("glad"); foeSpot.classList.remove("giant"); foeSpot.classList.add("small"); me.classList.add("win");
      await ok(talk(500, F.boss ? "line-friends" : praise()));
      foeSpot.classList.add("leave"); me.classList.remove("win");
      await ok(wait(550));
    }

    ctx.probe = () => ({ phase: ctx.teaching ? "teach" : phase, want: phase === "ask" ? target.en : null, balls: ctx.balls, done, clean, all: ALL });
    ctx.root.addEventListener("pointerdown", e => { if (onHit && !ctx.teaching && !e.target.closest(".head")) onHit(e.clientX, e.clientY); });
    top.steps(0, ALL);
    requestAnimationFrame(frame);
    const first = (level - 1) * 3 + (math ? 4 : 0), kinds = [0, 1, 2].map(i => FOES[(first + i) % FOES.length]);
    try {
      await dressUp();
      for (let i = 0; i < LIVES.length; i++) {
        await enter(i);
        for (let hp = LIVES[i]; hp > 0; hp--) {
          const last = hp === 1;
          await ask(line[done]);
          if (last && F.boss) await power(); // cú cuối của trùm là siêu năng lượng
          if (last && F.boss) { done++; top.steps(done, ALL); lives(0, LIVES[i]); } else await strike(hp - 1, LIVES[i]);
          if (!last) await ((LIVES[i] - hp + i) % 2 ? block(little || level < 3 ? 1 : level < 6 ? 2 : 3) : mash());
        }
        await beaten();
      }
      me.classList.add("win"); crew.classList.add("win"); fx("star");
      const b = box(me); spark(b.x, b.y, 60, Object.values(SUITS), 1.4);
      await ok(talk(200, "line-saved")); await ok(wait(300));
    } catch (e) { if (e !== GONE) throw e; return; }
    app.win({ game: math ? "sums" : "hero", rice: top.total(), up: clean >= ALL - (little ? 1 : 2), again: () => hero(app, math), color: world.ground });
  }
  const NUMBERS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

  root.Games.hero = app => hero(app);
  root.Games.sums = app => hero(app, true);
  root.Hero = { FOES, foeSvg };
})(window);
