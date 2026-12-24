// Nuôi Bô như nuôi một con thú: no, khát, vệ sinh, sạch, ngủ, chơi đều vơi dần, phải dùng lúa để chăm. Chăm đủ thì Bô lớn lên.
// Nét mặt và lời nói tiếng Anh cho bé biết Bô cần gì.
(function (root) {
  const { h, pic, calf, icon, nav, shuffle } = root.UI;
  const { talk, fx, wait, note, stop } = root.Sound;
  const EXTRA = root.BIBO_EXTRA, Pet = root.Pet, PRICE = Pet.PRICE, REST = 15000; // chăm xong thì một lát sau Bô mới đòi việc khác
  // bar: mức nào trong pet.js; mỗi mức có một góc riêng trong nhà.
  const NEEDS = {
    hungry: { bar: "food", face: "hungry", icon: "pet-pan", line: "line-hungry" },
    thirsty: { bar: "drink", face: "thirsty", icon: "drink-juice", line: "line-thirsty" },
    sleepy: { bar: "sleep", face: "sleepy", icon: "pet-bed", line: "line-sleepynow" },
    potty: { bar: "potty", face: "potty", icon: "pet-toilet", line: "line-potty" },
    dirty: { bar: "clean", face: "dirty", icon: "pet-bath", line: "line-dirty" },
    bored: { bar: "fun", face: "bored", icon: "toys-ball", line: "line-bored" },
    bake: { bar: "food", face: "", icon: "food-cake", line: "line-bake" },
  };
  const VIEWS = {
    food: { room: "kitchen", icon: "pet-pan", vi: "Cho Bô ăn" }, drink: { room: "kitchen", icon: "drink-juice", vi: "Cho Bô uống" },
    potty: { room: "bathroom", icon: "pet-toilet", vi: "Đi vệ sinh" }, clean: { room: "bathroom", icon: "pet-bath", vi: "Tắm" },
    sleep: { room: "bedroom", icon: "pet-bed", vi: "Đi ngủ" }, fun: { room: "yard", icon: "toys-ball", vi: "Chơi bóng" },
  };
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  /* ----- Bô đang cần gì ----- */
  function need(app) {
    const s = app.state;
    Pet.tick(s);
    if (!s.need && Date.now() >= s.needAt) {
      const low = Pet.lowest(s);
      if (low) {
        s.need = Object.keys(NEEDS).find(k => NEEDS[k].bar === low); s.needs++;
        if (low === "food" && s.needs % 5 === 4 && s.rice >= PRICE.bake) s.need = "bake"; // thỉnh thoảng thèm bánh
        wish(app);
        app.save();
      }
    }
    return NEEDS[s.need] ? { kind: s.need, ...NEEDS[s.need] } : null;
  }
  const foods = app => app.pool(6, ["food", "fruits"]).filter(w => w.id !== "food-milk").slice(0, 6);
  function wish(app) {
    const s = app.state, list = s.need === "hungry" ? foods(app) : s.need === "thirsty" ? EXTRA.drinks : null;
    s.wish = list ? pick(list.filter(w => w.id !== s.wish)).id : null;
  }
  const order = (app, id) => app.wordOf[id].want ? id + "-want" : id + "-say";
  const picky = kind => kind === "hungry" || kind === "thirsty";
  const sayNeed = (app, n) => picky(n.kind) && app.state.wish ? talk(n.line, 250, order(app, app.state.wish)) : talk(n.line);

  function open(app, view) {
    const s = app.state, n0 = need(app);
    view = VIEWS[view] ? view : n0 ? n0.bar : "food";
    const room = VIEWS[view].room;
    let busy = false, face = "", shown = n0 && n0.kind;
    const hero = h("button.pet.hero", { "aria-label": "Nghé Bô", onclick: () => tickle() });
    const stage = h("div.room-stage"), panel = h("div.room-panel"), purse = h("b", {}, s.rice), grown = h("span.growth");
    const micOk = s.settings.record && root.Sound.canRecord();
    const mic = micOk && h("button.tool.mic", { "aria-label": "Nói cho Bô nhại lại", onclick: () => parrot() }, pic("ui-mic"));
    // Sáu vòng tròn: vơi tới đâu thấy tới đó, chạm vào là đi tới chỗ chăm.
    const gauges = Object.keys(VIEWS).map(k => h("button.gauge" + (k === view ? ".on" : ""), { "data-bar": k, "aria-label": VIEWS[k].vi, onclick: () => { if (busy || k === view) return; fx("tap"); open(app, k); } }, h("span", {}, pic(VIEWS[k].icon))));
    const bars = h("nav.gauges", {}, gauges);
    const money = h("button.purse", { "aria-label": "Lúa của bé. Xem cách kiếm thêm", onclick: () => { fx("tap"); app.rice(); } }, pic("ui-rice"), purse, h("i.plus", {}, "+"));
    const el = h("div.house." + room, {}, furniture(room), h("header.head.game-head", {}, nav(app), grown, h("span.gap"), mic, money), stage, panel, bars);
    const ctx = app.show(el, { play: true, place: { id: "house", open: () => open(app, view) } });
    stage.append(hero);
    ctx.probe = () => ctx.ask || {};
    mood(n0 ? n0.face : "");
    draw();

    function mood(m) { face = m; hero.replaceChildren(calf(m)); hero.style.setProperty("--grow", Pet.SIZE[root.UI.look.age]); }
    function draw() {
      for (const g of gauges) { const v = s.pet[g.dataset.bar]; g.style.setProperty("--p", Math.round(v)); g.classList.toggle("low", v < Pet.LOW); g.classList.toggle("empty", v < 25); }
      const a = Pet.age(s), p = Pet.growth(s);
      grown.setAttribute("aria-label", p == null ? "Bô đã lớn hẳn" : `Chăm thêm ${Pet.AGES[a + 1] - s.love} lần nữa là Bô lớn thêm`);
      if (grown.dataset.age !== String(a)) { grown.dataset.age = a; grown.replaceChildren(calf("", a), h("span.goal-way", {}, h("i")), p == null ? pic("ui-star") : calf("", a + 1)); }
      grown.querySelector("i").style.setProperty("--p", p == null ? 1 : Math.max(p, .04));
    }
    // Để ý Bô liên tục: các vòng vơi dần ngay trước mắt bé, cần việc mới thì Bô nói.
    const watch = setInterval(() => {
      if (!ctx.alive) return clearInterval(watch);
      if (document.hidden || busy || el.querySelector(".coach")) return;
      const n = need(app);
      draw();
      if ((n && n.kind) === shown) return;
      shown = n && n.kind;
      if (!n) return;
      mood(n.face);
      n.bar === view ? home() : sayNeed(app, n);
    }, 2000);

    function pay(n) { s.rice -= n; purse.textContent = s.rice; again(money, "bounce"); app.save(); }
    // Không đủ lúa: Bô buồn, rồi app chỉ cho bé các cách kiếm lúa.
    function afford(n, b) {
      if (s.rice >= n) return true;
      busy = true; fx("wrong"); if (b) again(b, "shake"); again(money, "bounce");
      setTimeout(() => { if (ctx.alive) app.rice(view); }, 800);
      return false;
    }
    function rain() { for (let i = 0; i < 6; i++) hero.append(h("span.love", { style: { "--x": Math.random() * 140 - 70 + "%", "--d": i * .12 + "s" } }, pic("ui-heart"))); }

    // Chăm xong một việc. bar đã vơi trước khi chăm thì được tính vào tuổi của Bô.
    async function done(kind, before, ...say) {
      const old = Pet.age(s);
      if (s.need && NEEDS[s.need].bar === NEEDS[kind].bar) { s.need = null; s.wish = null; s.needAt = Date.now() + REST; before = 0; }
      if (before < 75) s.love++;
      app.save();
      const bigger = Pet.age(s) > old;
      mood("happy"); rain(); fx("star"); draw();
      shown = null;
      await talk(...say);
      if (!ctx.alive) return;
      if (bigger) await grow(old);
      if (!ctx.alive) return;
      busy = false; mood(""); home();
    }

    // Bô lớn thêm một nấc: cho bé thấy trước và sau, tặng lúa.
    async function grow(old) {
      const now = Pet.age(s), size = a => ({ "--grow": Pet.SIZE[a] });
      const who = h("div.grown.pet", { style: size(old) }, calf("happy", old));
      const show = h("div.grow-up", {}, h("div.confetti", { "aria-hidden": "true" }, app.confetti()), who, h("b.grow-gift", {}, pic("ui-rice"), "+50"));
      el.append(show); fx("pop");
      await wait(900);
      for (const a of [now, old, now]) { if (!ctx.alive) return; who.replaceChildren(calf("happy", a)); who.style.setProperty("--grow", Pet.SIZE[a]); fx("flip"); await wait(260); }
      show.classList.add("big"); fx("star");
      app.dress(); pay(-50); draw(); mood("happy");
      await talk(200, "line-grow", 250, "vi-grow", 500);
      show.remove();
    }

    function tickle() {
      if (busy) return;
      const n = need(app);
      again(hero, "giggle"); fx("pop");
      if (n) { mood(n.face); sayNeed(app, n); return; }
      mood("happy"); talk("line-tickle").then(() => { if (ctx.alive && !busy) mood(""); });
    }

    // Bô nhại lại lời bé bằng giọng cao, như mèo Tom. Tiếng thu chỉ nằm trong bộ nhớ, phát xong là xóa.
    async function parrot() {
      if (busy) return;
      busy = true;
      await talk("line-talktome", 100);
      if (!ctx.alive) return;
      el.classList.add("hearing"); mic.classList.add("live");
      let url = null;
      try { url = await root.Sound.record(3000); } catch (e) { /* không có micro */ }
      el.classList.remove("hearing"); mic.classList.remove("live");
      if (!ctx.alive) { if (url) URL.revokeObjectURL(url); return; }
      if (url) { await root.Sound.squeak(url); URL.revokeObjectURL(url); }
      busy = false;
      if (ctx.alive) mood(face);
    }

    // Nghe rồi chọn đúng: dùng cho bếp và phòng tắm.
    function listenFor(right, ask) {
      ctx.ask = { want: right };
      ask();
      return new Promise(ok => { ctx.choose = (id, b) => { if (id === right) { ctx.choose = null; ctx.ask = null; ok(b); return; } fx("wrong"); if (b) again(b, "shake"); return id; }; });
    }

    function home() { ({ food: () => kitchen(foods(app), "hungry"), drink: () => kitchen(EXTRA.drinks, "thirsty"), potty: bathroom, clean: bathroom, sleep: bedroom, fun: yard })[view](); }
    const cost = n => h("span", {}, pic("ui-rice"), n);

    /* ----- Bếp: đồ ăn hoặc đồ uống ----- */
    function kitchen(list, kind) {
      const n = need(app), mine = n && n.kind === kind, price = PRICE[view];
      list = [...list];
      if (mine && !list.some(w => w.id === s.wish)) { if (app.wordOf[s.wish]) list[0] = app.wordOf[s.wish]; else s.wish = list[0].id; }
      const cake = view === "food" && h("button.do-it" + (n && n.kind === "bake" ? ".beckon" : ""), { "aria-label": "Làm bánh", onclick: () => { if (!busy && afford(PRICE.bake, cake)) bake(); } }, pic("pet-bowl"), cost(PRICE.bake));
      panel.replaceChildren(...[cake, h("div.fridge." + view, {}, shuffle(list).map(w => { const b = h("button.ware", { "aria-label": w.en, onclick: () => feed(w, b, kind, price) }, pic(w.id), cost(price)); return b; }))].filter(Boolean));
      if (n && n.bar === view && !el.querySelector(".coach")) sayNeed(app, n);
    }
    async function feed(w, b, kind, price) {
      if (busy) return;
      const mine = s.need === kind, before = s.pet[view];
      if (!mine && before >= Pet.FULL) { again(hero, "no"); talk("line-full"); return; }
      if (mine && s.wish !== w.id) { app.heard(s.wish, false); fx("wrong"); again(b, "shake"); again(hero, "no"); talk(w.id, 200, "line-notthat", 200, order(app, s.wish)); return; }
      if (!afford(price, b)) return;
      busy = true;
      if (mine) app.heard(w.id, true);
      Pet.give(s, view, Pet.GIVES[view]); if (view === "drink") Pet.give(s, "potty", -6);
      pay(price); draw();
      mood("happy");
      hero.append(h("span.bite", {}, pic(w.id)));
      fx("right");
      await wait(500);
      if (!ctx.alive) return;
      if (mine && s.pet[view] < 70) { // vẫn còn đói: xin thêm món khác
        wish(app); app.save();
        await talk(w.id, 200, "line-yummy", 200, "line-more");
        if (!ctx.alive) return;
        busy = false; mood(NEEDS[kind].face); home();
        return;
      }
      done(kind, before, w.id, 200, "line-yummy");
    }
    async function bake() {
      const before = s.pet.food;
      busy = true;
      pay(PRICE.bake);
      const bowl = h("button.bowl", { "aria-label": "Cái bát" }, pic("pet-bowl")), pantry = h("div.fridge");
      mood("happy"); el.classList.add("cooking"); stage.append(bowl);
      const all = shuffle(EXTRA.bake);
      const jars = all.slice(0, 6).map(id => { const b = h("button.ware", { "aria-label": app.wordOf[id].en, onclick: () => { if (!ctx.choose) return; const wrong = ctx.choose(id, b); if (wrong) talk(id, 250, "put-" + ctx.ask.want); } }, pic(id)); return b; });
      pantry.append(...jars); panel.replaceChildren(pantry);
      await talk("line-bake", 200);
      for (const id of shuffle(all.slice(0, 6)).slice(0, 3)) {
        if (!ctx.alive) return;
        const b = await listenFor(id, () => talk("put-" + id));
        if (!ctx.alive) return;
        b.classList.add("used"); fx("pop");
        bowl.append(h("span.falling", {}, pic(id))); again(bowl, "bounce");
        await wait(650);
      }
      if (!ctx.alive) return;
      // Khuấy: rê tròn trên bát, hoặc chạm nhiều lần.
      const bar = h("span.mix-bar"); panel.replaceChildren(h("div.mix", {}, bar));
      talk("line-mix");
      ctx.ask = { mix: true };
      await new Promise(ok => {
        let sum = 0, last = null;
        const add = n => { sum += n; bar.style.setProperty("--p", Math.min(sum / 1500, 1)); bowl.style.setProperty("--turn", sum * .25 + "deg"); if (sum >= 1500) ok(); };
        bowl.onpointerdown = e => { last = [e.clientX, e.clientY]; try { bowl.setPointerCapture(e.pointerId); } catch (x) { /* chuột ảo */ } add(110); fx("flip"); };
        bowl.onpointermove = e => { if (last) { add(Math.min(Math.hypot(e.clientX - last[0], e.clientY - last[1]), 60)); last = [e.clientX, e.clientY]; } };
        bowl.onpointerup = bowl.onpointercancel = () => { last = null; };
        bowl.onclick = e => { if (e.detail === 0) add(200); };
      });
      ctx.ask = null;
      if (!ctx.alive) return;
      const oven = h("div.oven", {}, h("i"), h("span.window", {}, pic("food-cake")));
      bowl.replaceWith(oven); panel.replaceChildren();
      await talk("line-oven", 300);
      for (let i = 0; i < 4 && ctx.alive; i++) { fx("tick"); await wait(450); }
      if (!ctx.alive) return;
      fx("ding"); oven.classList.add("ready");
      const eat = h("button.cake-out", { "aria-label": "Cho Bô ăn bánh" }, pic("food-cake"));
      talk("line-cakeready");
      await wait(500);
      oven.replaceWith(eat);
      ctx.ask = { eat: true };
      await new Promise(ok => { eat.onclick = ok; });
      ctx.ask = null;
      if (!ctx.alive) return;
      eat.remove(); el.classList.remove("cooking");
      hero.append(h("span.bite", {}, pic("food-cake")));
      Pet.give(s, "food", Pet.GIVES.bake); Pet.give(s, "fun", 15);
      done("bake", before, "line-yummy");
    }

    /* ----- Phòng tắm ----- */
    function bathroom() {
      const n = need(app), wash = view === "clean", mine = n && n.bar === view;
      const b = h("button.do-it" + (mine ? ".beckon" : ""), { "aria-label": VIEWS[view].vi, onclick: () => { if (!busy && (!wash || afford(PRICE.clean, b))) wash ? bath() : toilet(); } }, pic(VIEWS[view].icon), wash && cost(PRICE.clean));
      panel.replaceChildren(b);
      if (mine) sayNeed(app, n);
    }
    async function toilet() {
      const before = s.pet.potty;
      busy = true; fx("tap"); stop();
      panel.replaceChildren();
      el.classList.add("on-toilet"); mood("push");
      await wait(2300);
      if (!ctx.alive) return;
      fx("plop"); mood("happy");
      const flush = h("button.flush", { "aria-label": "Xả nước" });
      panel.replaceChildren(flush);
      talk(400, "line-flush");
      ctx.ask = { flush: true };
      await new Promise(ok => { flush.onclick = ok; });
      ctx.ask = null;
      if (!ctx.alive) return;
      fx("flush"); panel.replaceChildren();
      await wait(1300);
      if (!ctx.alive) return;
      el.classList.remove("on-toilet"); mood("");
      const soap = h("button.do-it.beckon", { "aria-label": "Rửa tay" }, pic("pet-soap"));
      panel.replaceChildren(soap);
      talk("line-washhands");
      let rubs = 0;
      ctx.ask = { soap: true };
      await new Promise(ok => { soap.onclick = () => { rubs++; fx("pop"); foam(50 + (rubs % 2 ? -22 : 22), 78); if (rubs >= 4) ok(); }; });
      ctx.ask = null;
      if (!ctx.alive) return;
      Pet.give(s, "potty", 100);
      done("potty", before, 200, "line-clean");
    }
    function foam(x, y) { for (let i = 0; i < 4; i++) hero.append(h("span.foam", { style: { left: x + Math.random() * 18 - 9 + "%", top: y + Math.random() * 14 - 7 + "%", "--d": i * .07 + "s" } }, pic("pet-bubbles"))); }

    // Tắm: Bô bảo cọ chỗ nào thì bé cọ chỗ đó.
    const SPOTS = { ear: [13, 35], nose: [50, 52], hand: [31, 78], foot: [69, 81] };
    async function bath() {
      const before = s.pet.clean, g = Pet.SIZE[root.UI.look.age];
      busy = true; fx("tap"); pay(PRICE.clean);
      panel.replaceChildren();
      el.classList.add("in-bath"); mood("");
      const spots = Object.entries(SPOTS).map(([k, [x, y]]) => { const b = h("span.mud", { "data-part": k, style: { left: 50 + (x - 50) * g + "%", top: 100 - (100 - y) * g + "%" } }); b.spot = k; return b; }); // không đặt tên là part: trình duyệt đã dùng tên đó
      hero.append(...spots);
      const sponge = h("span.sponge", {}, pic("pet-sponge")); stage.append(sponge);
      let cur = null, down = false, rubs = 0, slip = 0;
      const rub = e => {
        const r = stage.getBoundingClientRect();
        sponge.style.left = e.clientX - r.left + "px"; sponge.style.top = e.clientY - r.top + "px";
        if (!down || !cur) return;
        const b = spots.find(q => { const z = q.getBoundingClientRect(), m = z.width * .45; return !q.gone && e.clientX > z.left - m && e.clientX < z.right + m && e.clientY > z.top - m && e.clientY < z.bottom + m; });
        if (!b) return;
        if (b.spot !== cur.part) { if (Date.now() - slip > 1800) { slip = Date.now(); fx("wrong"); again(b, "shake"); talk({ ear: "body-ear", nose: "body-nose", hand: "body-hand", foot: "body-foot" }[b.spot], 250, "line-wash" + cur.part); } return; }
        rubs++;
        b.style.opacity = Math.max(.15, 1 - rubs / 9);
        if (rubs % 3 === 0) { foam(50 + (SPOTS[b.spot][0] - 50) * g, 100 - (100 - SPOTS[b.spot][1]) * g); fx("pop"); }
        if (rubs >= 9) { b.gone = true; b.remove(); cur.ok(); cur = null; }
      };
      stage.onpointermove = rub;
      stage.onpointerdown = e => { down = true; rub(e); };
      stage.onpointerup = stage.onpointercancel = () => { down = false; };
      for (const k of shuffle(Object.keys(SPOTS))) {
        rubs = 0;
        ctx.ask = { part: k };
        await new Promise(ok => { cur = { part: k, ok }; talk("line-wash" + k); });
        ctx.ask = null;
        if (!ctx.alive) return;
        fx("right");
        await wait(500);
        if (!ctx.alive) return;
      }
      stage.onpointermove = stage.onpointerdown = stage.onpointerup = stage.onpointercancel = null;
      sponge.remove(); el.classList.remove("in-bath");
      Pet.give(s, "clean", 100);
      done("dirty", before, 200, "line-clean");
    }

    /* ----- Phòng ngủ ----- */
    function bedroom() {
      const n = need(app), tired = n && n.kind === "sleepy";
      panel.replaceChildren(h("button.do-it" + (tired ? ".beckon" : ""), { "aria-label": "Cho Bô đi ngủ", onclick: () => { if (!busy) sleep(); } }, pic("pet-bed")));
      if (tired) sayNeed(app, n);
    }
    async function sleep() {
      const before = s.pet.sleep;
      busy = true; fx("tap");
      panel.replaceChildren();
      el.classList.add("in-bed"); mood("sleepy");
      const lamp = h("button.do-it.beckon", { "aria-label": "Tắt đèn" }, pic("pet-lamp"));
      panel.replaceChildren(lamp);
      talk("line-lamp");
      ctx.ask = { lamp: true };
      await new Promise(ok => { lamp.onclick = ok; });
      ctx.ask = null;
      if (!ctx.alive) return;
      fx("flip"); panel.replaceChildren(); el.classList.add("lights-off"); mood("sleep");
      root.Sound.music(null);
      const z = [0, 1, 2].map(i => h("span.zzz", { style: { "--d": i * 1.1 + "s" } }, pic("pet-zzz"))); stage.append(...z);
      await talk("line-goodnight", 300);
      for (const m of [72, 72, 79, 79, 81, 81, 79, 0, 77, 77, 76, 76, 74, 74, 72, 0]) { if (!ctx.alive) return; if (m) note(m, 0, 1); await wait(430); }
      if (!ctx.alive) return;
      z.forEach(q => q.remove());
      el.classList.remove("lights-off", "in-bed"); fx("star"); root.Sound.music("village");
      Pet.give(s, "sleep", 100);
      done("sleepy", before, "line-morning");
    }

    /* ----- Sân: ném đúng quả bóng Bô gọi ----- */
    const ball = c => h("span.ball-pic", { html: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="${EXTRA.balls[c]}"/><path d="M8 40C34 58 66 58 92 40M8 60C34 78 66 78 92 60" fill="none" stroke="#fff" stroke-width="7"/><ellipse cx="34" cy="22" rx="12" ry="6" fill="#fff" opacity=".7" transform="rotate(-28 34 22)"/></svg>` });
    function yard() {
      const n = need(app), mine = n && n.kind === "bored";
      panel.replaceChildren(h("button.do-it" + (mine ? ".beckon" : ""), { "aria-label": "Chơi bóng", onclick: () => { if (!busy) play(); } }, pic("toys-ball")));
      if (mine) sayNeed(app, n);
    }
    async function play() {
      const before = s.pet.fun, colors = shuffle(Object.keys(EXTRA.balls)).slice(0, 4);
      busy = true; fx("tap"); mood("happy");
      const row = colors.map(c => { const b = h("button.do-it.throw", { "aria-label": c, onclick: () => { if (!ctx.choose) return; const want = ctx.ask.want; if (ctx.choose(c, b)) { app.heard("colors-" + want, false); again(hero, "no"); talk("colors-" + c, 250, "ball-" + want); } } }, ball(c)); return b; });
      panel.replaceChildren(...row);
      for (const c of shuffle(colors).slice(0, 3)) {
        const b = await listenFor(c, () => talk("ball-" + c));
        if (!ctx.alive) return;
        app.heard("colors-" + c, true);
        const from = b.getBoundingClientRect(), to = hero.getBoundingClientRect(), fly = h("span.flying", { style: { left: from.left + "px", top: from.top + "px", width: from.width + "px", "--x": to.left + to.width / 2 - from.left - from.width / 2 + "px", "--y": to.top + to.height * .3 - from.top + "px" } }, ball(c));
        el.append(fly); fx("flip");
        await wait(620);
        if (!ctx.alive) return;
        fx("pop"); again(hero, "header");
        await wait(700);
        fly.remove();
        if (!ctx.alive) return;
      }
      Pet.give(s, "fun", 60); Pet.give(s, "clean", -8);
      done("bored", before, "line-fun");
    }

    if (!n0) talk("line-house");
    if (s.told.house) home();
    else { // lần đầu vào nhà: chỉ cho bé cách nuôi Bô và lúa để làm gì
      s.told.house = 1; app.save(); busy = true;
      home(); stop();
      root.Rice.coach(ctx, [{ el: grown, say: ["line-baby", 250, "vi-care"], vi: "care" }, { el: bars, say: ["vi-bars"], vi: "bars" }, { el: money, say: ["vi-rice"], vi: "rice" }, room === "kitchen" && { el: panel, say: ["vi-feed"], vi: "feed" }].filter(Boolean))
        .then(() => { if (!ctx.alive) return; busy = false; const n = need(app); if (n) sayNeed(app, n); });
    }
    return ctx;
  }

  // Đồ đạc trong từng phòng, chỉ để ngắm.
  function furniture(room) {
    const set = { kitchen: [["pet-window", "win"], ["pet-plant", "plant"]], bathroom: [["pet-mirror", "win"], ["pet-paper", "plant"], ["pet-toilet", "seat"], ["pet-bath", "tub"]], bedroom: [["pet-window", "win"], ["toys-teddy", "plant"], ["pet-bed", "cot"]], yard: [["nature-sun", "win"], ["nature-tree", "plant"]] }[room];
    return h("div.decor", { "aria-hidden": "true" }, h("div.floor"), set.map(([id, c]) => pic(id, "." + c)));
  }

  root.House = { open, need, sayNeed, NEEDS, VIEWS };
})(window);
