// Nuôi Bô và các thú cưng mua ở chợ: no, khát, vệ sinh, sạch, ngủ, chơi đều vơi dần, phải dùng lúa để chăm. Chăm đủ thì lớn lên.
// m là con vật đang được chăm: chính state (Bô) hoặc một con trong state.pets. Lúa thì luôn là của bé (state.rice).
// Nét mặt và lời nói tiếng Anh cho bé biết Bô cần gì.
(function (root) {
  const { h, pic, mate, nav, shuffle } = root.UI;
  const { talk, fx, wait, note, stop } = root.Sound;
  const EXTRA = root.BIBO_EXTRA, Pet = root.Pet, Path = root.Path, PRICE = Pet.PRICE, REST = 15000; // chăm xong thì một lát sau Bô mới đòi việc khác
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
    food: { room: "kitchen", icon: "pet-pan", vi: "Cho ăn" }, drink: { room: "kitchen", icon: "drink-juice", vi: "Cho uống" },
    potty: { room: "bathroom", icon: "pet-toilet", vi: "Đi vệ sinh" }, clean: { room: "bathroom", icon: "pet-bath", vi: "Tắm" },
    sleep: { room: "bedroom", icon: "pet-bed", vi: "Đi ngủ" }, fun: { room: "yard", icon: "toys-ball", vi: "Chơi bóng" },
  };
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  const whose = (app, who) => app.state.pets.find(p => p.kind === who) || app.state;

  // Bô chỉ đòi những việc mà bé đã học từ để hiểu và làm (luật mở ở path.js); việc chưa học thì vòng tròn khóa lại, không vơi.
  const openBars = app => { const has = app.learned(); return Object.keys(VIEWS).filter(k => Path.ready(has, k)); };

  /* ----- Bô (hoặc thú cưng) đang cần gì ----- */
  function need(app, m = app.state) {
    const open = openBars(app);
    Pet.tick(m, open);
    if (m.need && !(NEEDS[m.need] && open.includes(NEEDS[m.need].bar) && (m.need !== "bake" || app.ready("bake")))) { m.need = m.wish = null; }
    if (picky(m.need) && !app.knows(m.wish)) wish(app, m); // món bản cũ đòi mà bé chưa học
    if (!m.need && Date.now() >= m.needAt) {
      const low = Pet.lowest(m);
      if (low) {
        m.need = Object.keys(NEEDS).find(k => NEEDS[k].bar === low); m.needs++;
        if (low === "food" && m.needs % 5 === 4 && app.state.rice >= PRICE.bake && app.ready("bake")) m.need = "bake"; // thỉnh thoảng thèm bánh
        wish(app, m);
        app.save();
      }
    }
    return NEEDS[m.need] ? { kind: m.need, ...NEEDS[m.need] } : null;
  }
  // Ai đang cần chăm trước: Bô, rồi tới các thú cưng.
  function needy(app) {
    for (const m of [app.state, ...app.state.pets]) { const n = need(app, m); if (n) return { who: m.kind, need: n }; }
    return null;
  }
  const foods = app => app.pool(["food", "fruits"]).filter(w => Path.FOODS.includes(w.id)).slice(0, app.little ? 4 : 6);
  const drinks = app => Path.DRINKS.filter(app.knows).map(id => app.wordOf[id]);
  function wish(app, m) {
    const list = m.need === "hungry" ? foods(app) : m.need === "thirsty" ? drinks(app) : null;
    m.wish = list ? pick(list.filter(w => w.id !== m.wish || list.length < 2)).id : null;
  }
  const order = (app, id) => app.wordOf[id].want ? id + "-want" : id + "-say";
  const picky = kind => kind === "hungry" || kind === "thirsty";
  const sayNeed = (app, n, m = app.state) => picky(n.kind) && m.wish ? talk(n.line, 250, order(app, m.wish)) : talk(n.line);

  function open(app, view, who) {
    const s = app.state, m = whose(app, who), kind = m.kind || "bo", label = m.kind ? app.petName(m.kind) : "Nghé Bô", n0 = need(app, m);
    const can = openBars(app);
    view = can.includes(view) ? view : n0 ? n0.bar : can[0] || null; // null: bé chưa học cách chăm việc nào
    const room = view ? VIEWS[view].room : "yard";
    let busy = false, face = "", shown = n0 && n0.kind;
    const hero = h("button.pet.hero", { "aria-label": label, onclick: () => tickle() });
    const stage = h("div.room-stage"), panel = h("div.room-panel"), purse = h("b", {}, s.rice), grown = h("span.growth");
    const micOk = s.settings.record && root.Sound.canRecord();
    const mic = micOk && h("button.tool.mic", { "aria-label": "Nói cho Bô nhại lại", onclick: () => parrot() }, pic("ui-mic"));
    // Sáu vòng tròn: vơi tới đâu thấy tới đó, chạm vào là đi tới chỗ chăm.
    const gauges = Object.keys(VIEWS).map(k => h("button.gauge" + (k === view ? ".on" : "") + (can.includes(k) ? "" : ".shut"), { "data-bar": k, "aria-label": VIEWS[k].vi + (can.includes(k) ? "" : ", chưa mở"), onclick: () => { if (busy || k === view) return; if (!can.includes(k)) return app.locked(k); fx("tap"); open(app, k, who); } }, h("span", {}, pic(VIEWS[k].icon)), !can.includes(k) && pic("ui-lock", ".gauge-lock")));
    const bars = h("nav.gauges", {}, gauges);
    const money = h("button.purse", { "aria-label": "Lúa của bé. Xem cách kiếm thêm", onclick: () => { fx("tap"); app.rice(); } }, pic("ui-rice"), purse, h("i.plus", {}, "+"));
    const el = h("div.house." + room, {}, furniture(room), h("header.head.game-head", {}, nav(app), grown, h("span.gap"), mic, money), stage, panel, bars);
    // Nhà có thú cưng thì có hàng ảnh nhỏ để đổi con đang chăm.
    const faces = s.pets.length ? [s, ...s.pets].map(p => h("button.mate-btn" + (p === m ? ".on" : ""), { "aria-label": p.kind ? app.petName(p.kind) : "Nghé Bô", onclick: () => { if (busy || p === m) return; fx("tap"); open(app, undefined, p.kind); } }, pic("mate-" + (p.kind || "bo"), "", Pet.age(p)))) : [];
    if (faces.length) { faces.forEach((b, i) => { b.mine = [s, ...s.pets][i]; }); stage.append(h("nav.mates", { "aria-label": "Chăm ai" }, faces)); }
    const ctx = app.show(el, { play: true, place: { id: "house", open: () => open(app, view, who) } });
    stage.append(hero);
    ctx.probe = () => ctx.ask || {};
    mood(n0 ? n0.face : "");
    draw();

    function mood(f) { face = f; hero.replaceChildren(mate(kind, f, Pet.age(m))); hero.style.setProperty("--grow", Pet.SIZE[Pet.age(m)]); }
    function draw() {
      for (const g of gauges) { const v = m.pet[g.dataset.bar]; if (v == null) continue; g.style.setProperty("--p", Math.round(v)); g.classList.toggle("low", v < Pet.LOW); g.classList.toggle("empty", v < 25); }
      for (const b of faces) b.classList.toggle("wants", b.mine !== m && !!need(app, b.mine));
      const a = Pet.age(m), p = Pet.growth(m);
      grown.setAttribute("aria-label", p == null ? `Cấp ${a + 1}, đã lớn hẳn` : `Cấp ${a + 1}. Chăm thêm ${Pet.agesOf(m)[a + 1] - m.love} lần nữa là lên cấp`);
      if (grown.dataset.age !== String(a)) { grown.dataset.age = a; grown.replaceChildren(h("b.lv", {}, a + 1), mate(kind, "", a), h("span.goal-way", {}, h("i")), p == null ? pic("ui-star") : mate(kind, "", a + 1)); }
      grown.querySelector("i").style.setProperty("--p", p == null ? 1 : Math.max(p, .04));
    }
    // Để ý Bô liên tục: các vòng vơi dần ngay trước mắt bé, cần việc mới thì Bô nói.
    const watch = setInterval(() => {
      if (!ctx.alive) return clearInterval(watch);
      if (document.hidden || busy || el.querySelector(".coach")) return;
      const n = need(app, m);
      draw();
      if ((n && n.kind) === shown) return;
      shown = n && n.kind;
      if (!n) return;
      mood(n.face);
      n.bar === view ? home() : sayNeed(app, n, m);
    }, 2000);

    function pay(n) { s.rice -= n; purse.textContent = s.rice; again(money, "bounce"); app.save(); }
    // Không đủ lúa: Bô buồn, rồi app chỉ cho bé các cách kiếm lúa.
    function afford(n, b) {
      if (s.rice >= n) return true;
      busy = true; fx("wrong"); if (b) again(b, "shake"); again(money, "bounce");
      setTimeout(() => { if (ctx.alive) app.rice({ view, who }); }, 800);
      return false;
    }
    function rain() { for (let i = 0; i < 6; i++) hero.append(h("span.love", { style: { "--x": Math.random() * 140 - 70 + "%", "--d": i * .12 + "s" } }, pic("ui-heart"))); }

    // Chăm xong một việc. bar đã vơi trước khi chăm thì được tính vào tuổi của Bô.
    async function done(kind, before, ...say) {
      const old = Pet.age(m);
      if (m.need && NEEDS[m.need].bar === NEEDS[kind].bar) { m.need = null; m.wish = null; m.needAt = Date.now() + REST; before = 0; }
      if (before < 75) m.love++;
      app.save();
      const bigger = Pet.age(m) > old;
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
      const now = Pet.age(m), size = a => ({ "--grow": Pet.SIZE[a] });
      const one = h("div.grown.pet", { style: size(old) }, mate(kind, "happy", old));
      const show = h("div.grow-up", {}, h("div.confetti", { "aria-hidden": "true" }, app.confetti()), one, h("b.grow-gift", {}, pic("ui-flag"), now + 1, h("i"), pic("ui-rice"), "+" + Pet.giftOf(m)));
      el.append(show); fx("pop");
      await wait(900);
      for (const a of [now, old, now]) { if (!ctx.alive) return; one.replaceChildren(mate(kind, "happy", a)); one.style.setProperty("--grow", Pet.SIZE[a]); fx("flip"); await wait(260); }
      show.classList.add("big"); fx("star");
      app.dress(); pay(-Pet.giftOf(m)); draw(); mood("happy");
      await talk(200, "line-grow", 250, m.kind ? "vi-petgrow" : "vi-grow", 500);
      show.remove();
    }

    function tickle() {
      if (busy) return;
      const n = need(app, m);
      again(hero, "giggle"); fx("pop");
      if (n) { mood(n.face); sayNeed(app, n, m); return; }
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
      try { url = (await root.Sound.record(3000)).url; } catch (e) { /* không có micro */ }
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

    function home() { ({ food: () => kitchen(foods(app), "hungry"), drink: () => kitchen(drinks(app), "thirsty"), potty: bathroom, clean: bathroom, sleep: bedroom, fun: yard, null: school })[view](); }
    // Chưa chăm được việc nào: Bô đang vui, một nút dẫn bé đi học.
    function school() { panel.replaceChildren(h("button.do-it.beckon", { "aria-label": "Học bài mới", onclick: () => { fx("tap"); app.map(); } }, pic("ui-learn"))); }
    const cost = n => h("span", {}, pic("ui-rice"), n);

    /* ----- Bếp: đồ ăn hoặc đồ uống ----- */
    function kitchen(list, kind) {
      const n = need(app, m), mine = n && n.kind === kind, price = PRICE[view];
      list = [...list];
      if (mine && !list.some(w => w.id === m.wish)) { if (app.wordOf[m.wish]) list[0] = app.wordOf[m.wish]; else m.wish = list[0].id; }
      const cake = view === "food" && app.ready("bake") && h("button.do-it" + (n && n.kind === "bake" ? ".beckon" : ""), { "aria-label": "Làm bánh", onclick: () => { if (!busy && afford(PRICE.bake, cake)) bake(); } }, pic("pet-bowl"), cost(PRICE.bake));
      panel.replaceChildren(...[cake, h("div.fridge." + view, {}, shuffle(list).map(w => { const b = h("button.ware", { "aria-label": w.en, onclick: () => feed(w, b, kind, price) }, pic(w.id), cost(price)); return b; }))].filter(Boolean));
      if (n && n.bar === view && !el.querySelector(".coach")) sayNeed(app, n, m);
    }
    async function feed(w, b, kind, price) {
      if (busy) return;
      const mine = m.need === kind, before = m.pet[view];
      if (!mine && before >= Pet.FULL) { again(hero, "no"); talk("line-full"); return; }
      if (mine && m.wish !== w.id) { app.heard(m.wish, false); fx("wrong"); again(b, "shake"); again(hero, "no"); talk(w.id, 200, "line-notthat", 200, order(app, m.wish)); return; }
      if (!afford(price, b)) return;
      busy = true;
      if (mine) app.heard(w.id, true);
      Pet.give(m, view, Pet.GIVES[view]); if (view === "drink") Pet.give(m, "potty", -6);
      pay(price); draw();
      mood("happy");
      hero.append(h("span.bite", {}, pic(w.id)));
      fx("right");
      await wait(500);
      if (!ctx.alive) return;
      if (mine && m.pet[view] < 70) { // vẫn còn đói: xin thêm món khác
        wish(app, m); app.save();
        await talk(w.id, 200, "line-yummy", 200, "line-more");
        if (!ctx.alive) return;
        busy = false; mood(NEEDS[kind].face); home();
        return;
      }
      done(kind, before, w.id, 200, "line-yummy");
    }
    async function bake() {
      const before = m.pet.food;
      busy = true;
      pay(PRICE.bake);
      const bowl = h("button.bowl", { "aria-label": "Cái bát" }, pic("pet-bowl")), pantry = h("div.fridge");
      mood("happy"); el.classList.add("cooking"); stage.append(bowl);
      const all = shuffle(EXTRA.bake.filter(app.knows));
      const jars = all.slice(0, 6).map(id => { const b = h("button.ware", { "aria-label": app.wordOf[id].en, onclick: () => { if (!ctx.choose) return; const wrong = ctx.choose(id, b); if (wrong) talk(id, 250, "put-" + ctx.ask.want); } }, pic(id)); return b; });
      pantry.append(...jars); panel.replaceChildren(pantry);
      await talk("line-bake", 200);
      for (const id of shuffle(all.slice(0, 6)).slice(0, app.little ? 2 : 3)) {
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
      Pet.give(m, "food", Pet.GIVES.bake); Pet.give(m, "fun", 15);
      done("bake", before, "line-yummy");
    }

    /* ----- Phòng tắm ----- */
    function bathroom() {
      const n = need(app, m), wash = view === "clean", mine = n && n.bar === view;
      const b = h("button.do-it" + (mine ? ".beckon" : ""), { "aria-label": VIEWS[view].vi, onclick: () => { if (!busy && (!wash || afford(PRICE.clean, b))) wash ? bath() : toilet(); } }, pic(VIEWS[view].icon), wash && cost(PRICE.clean));
      panel.replaceChildren(b);
      if (mine) sayNeed(app, n, m);
    }
    async function toilet() {
      const before = m.pet.potty;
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
      Pet.give(m, "potty", 100);
      done("potty", before, 200, "line-clean");
    }
    function foam(x, y) { for (let i = 0; i < 4; i++) hero.append(h("span.foam", { style: { left: x + Math.random() * 18 - 9 + "%", top: y + Math.random() * 14 - 7 + "%", "--d": i * .07 + "s" } }, pic("pet-bubbles"))); }

    // Tắm: Bô bảo cọ chỗ nào thì bé cọ chỗ đó.
    const SPOTS = { ear: [13, 35], nose: [50, 52], hand: [31, 78], foot: [69, 81] };
    async function bath() {
      const before = m.pet.clean, g = Pet.SIZE[Pet.age(m)];
      busy = true; fx("tap"); pay(PRICE.clean);
      panel.replaceChildren();
      el.classList.add("in-bath"); mood("");
      const who = root.UI.CAST[s.who];
      if (m.kind || who) SPOTS.ear = (m.kind ? root.UI.MATES[kind] : who).ear;
      const parts = Object.keys(SPOTS).filter(k => app.knows("body-" + k)), spots = Object.entries(SPOTS).filter(([k]) => parts.includes(k)).map(([k, [x, y]]) => { const b = h("span.mud", { "data-part": k, style: { left: 50 + (x - 50) * g + "%", top: 100 - (100 - y) * g + "%" } }); b.spot = k; return b; }); // không đặt tên là part: trình duyệt đã dùng tên đó
      hero.append(...spots);
      const sponge = h("span.sponge", {}, pic("pet-sponge")); stage.append(sponge);
      let cur = null, down = false, rubs = 0, slip = 0;
      const rub = e => {
        const r = stage.getBoundingClientRect();
        sponge.style.left = e.clientX - r.left + "px"; sponge.style.top = e.clientY - r.top + "px";
        if (!down || !cur) return;
        const b = spots.find(q => { const z = q.getBoundingClientRect(), m = z.width * .45; return !q.gone && e.clientX > z.left - m && e.clientX < z.right + m && e.clientY > z.top - m && e.clientY < z.bottom + m; });
        if (!b) return;
        if (b.spot !== cur.part) { if (Date.now() - slip > 1800) { slip = Date.now(); fx("wrong"); again(b, "shake"); talk("body-" + b.spot, 250, "line-wash" + cur.part); } return; }
        rubs++;
        b.style.opacity = Math.max(.15, 1 - rubs / 9);
        if (rubs % 3 === 0) { foam(50 + (SPOTS[b.spot][0] - 50) * g, 100 - (100 - SPOTS[b.spot][1]) * g); fx("pop"); }
        if (rubs >= 9) { b.gone = true; b.remove(); cur.ok(); cur = null; }
      };
      stage.onpointermove = rub;
      stage.onpointerdown = e => { down = true; rub(e); };
      stage.onpointerup = stage.onpointercancel = () => { down = false; };
      for (const k of shuffle(parts)) {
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
      Pet.give(m, "clean", 100);
      done("dirty", before, 200, "line-clean");
    }

    /* ----- Phòng ngủ ----- */
    function bedroom() {
      const n = need(app, m), tired = n && n.kind === "sleepy";
      panel.replaceChildren(h("button.do-it" + (tired ? ".beckon" : ""), { "aria-label": "Cho Bô đi ngủ", onclick: () => { if (!busy) sleep(); } }, pic("pet-bed")));
      if (tired) sayNeed(app, n, m);
    }
    async function sleep() {
      const before = m.pet.sleep;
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
      Pet.give(m, "sleep", 100);
      done("sleepy", before, "line-morning");
    }

    /* ----- Sân: ném đúng quả bóng Bô gọi ----- */
    const ball = c => h("span.ball-pic", { html: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="${EXTRA.balls[c]}"/><path d="M8 40C34 58 66 58 92 40M8 60C34 78 66 78 92 60" fill="none" stroke="#fff" stroke-width="7"/><ellipse cx="34" cy="22" rx="12" ry="6" fill="#fff" opacity=".7" transform="rotate(-28 34 22)"/></svg>` });
    function yard() {
      const n = need(app, m), mine = n && n.kind === "bored";
      panel.replaceChildren(h("button.do-it" + (mine ? ".beckon" : ""), { "aria-label": "Chơi bóng", onclick: () => { if (!busy) play(); } }, pic("toys-ball")));
      if (mine) sayNeed(app, n, m);
    }
    async function play() {
      const before = m.pet.fun, colors = shuffle(Object.keys(EXTRA.balls).filter(c => app.knows("colors-" + c))).slice(0, app.little ? 3 : 4);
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
      Pet.give(m, "fun", 60); Pet.give(m, "clean", -8);
      done("bored", before, "line-fun");
    }

    // Lần đầu vào nhà: chỉ cho bé cách nuôi Bô và lúa để làm gì. Thú cưng mới về thì chào bé.
    const hello = m.kind ? !m.met && [{ el: hero, say: ["line-newpet", 250, "vi-petnew"], vi: "petnew" }]
      : view && !s.told.house && [{ el: grown, say: ["line-baby", 250, "vi-care"], vi: "care" }, { el: bars, vi: "bars" }, { el: money, vi: "rice" }, room === "kitchen" && { el: panel, vi: "feed" }];
    if (!n0) talk("line-house", ...(view ? [] : [250, "vi-nocare"]));
    home();
    if (hello) {
      busy = true;
      root.Guide.coach(ctx, hello.filter(Boolean)).then(() => {
        if (!ctx.alive) return;
        busy = false; m.kind ? m.met = 1 : s.told.house = 1; app.save();
        const n = need(app, m); if (n) sayNeed(app, n, m);
      });
    }
    return ctx;
  }

  // Đồ đạc trong từng phòng, chỉ để ngắm.
  function furniture(room) {
    const set = { kitchen: [["pet-window", "win"], ["pet-plant", "plant"]], bathroom: [["pet-mirror", "win"], ["pet-paper", "plant"], ["pet-toilet", "seat"], ["pet-bath", "tub"]], bedroom: [["pet-window", "win"], ["toys-teddy", "plant"], ["pet-bed", "cot"]], yard: [["nature-sun", "win"], ["nature-tree", "plant"]] }[room];
    return h("div.decor", { "aria-hidden": "true" }, h("div.floor"), set.map(([id, c]) => pic(id, "." + c)));
  }

  root.House = { open, need, needy, openBars, whose, sayNeed, NEEDS, VIEWS };
})(window);
