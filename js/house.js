// Nuôi Bô: lúc nào Bô cũng có thể đói, buồn ngủ, mắc vệ sinh, lấm bẩn hay thèm làm bánh. Nét mặt và lời nói cho bé biết Bô cần gì.
(function (root) {
  const { h, pic, calf, icon, nav, shuffle } = root.UI;
  const { talk, fx, wait, note, stop } = root.Sound;
  const EXTRA = root.BIBO_EXTRA, FOOD = 5, CAKE = 10, REST = 75000; // chăm xong thì hơn một phút sau Bô mới cần việc khác
  const NEEDS = {
    hungry: { face: "hungry", room: "kitchen", icon: "pet-pan", line: "line-hungry" },
    sleepy: { face: "sleepy", room: "bedroom", icon: "pet-bed", line: "line-sleepynow" },
    potty: { face: "potty", room: "bathroom", icon: "pet-toilet", line: "line-potty" },
    dirty: { face: "dirty", room: "bathroom", icon: "pet-bath", line: "line-dirty" },
    bake: { face: "", room: "kitchen", icon: "food-cake", line: "line-bake" },
  };
  const ROUND = ["hungry", "potty", "dirty", "bake", "hungry", "sleepy"];
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  /* ----- Bô đang cần gì ----- */
  function need(app) {
    const s = app.state;
    if (!s.need && Date.now() >= s.needAt) {
      s.need = ROUND[s.needs % ROUND.length]; s.needs++;
      if (new Date().getHours() >= 19 && s.needs % 2 === 0) s.need = "sleepy"; // tối thì hay buồn ngủ
      if (s.need === "hungry") s.wish = pick(foods(app)).id;
      app.save();
    }
    return NEEDS[s.need] ? { kind: s.need, ...NEEDS[s.need] } : null;
  }
  const foods = app => app.pool(6, ["food", "fruits"]).slice(0, 6);
  const order = (app, id) => app.wordOf[id].want ? id + "-want" : id + "-say";
  const sayNeed = (app, n) => n.kind === "hungry" ? talk(n.line, 250, order(app, app.state.wish)) : talk(n.line);

  const ROOMS = { kitchen: "pet-pan", bathroom: "pet-bath", bedroom: "pet-bed" };
  const NAMES = { kitchen: "Bếp", bathroom: "Phòng tắm", bedroom: "Phòng ngủ" };

  function open(app, room) {
    const s = app.state, n0 = need(app);
    room = room || (n0 ? n0.room : "bedroom");
    let busy = false, face = "";
    const hero = h("button.pet.hero", { "aria-label": "Nghé Bô", onclick: () => tickle() });
    const stage = h("div.room-stage"), panel = h("div.room-panel"), purse = h("b", {}, s.rice), hearts = h("span.hearts", { "aria-label": "Tình bạn với Bô" });
    const micOk = s.settings.record && root.Sound.canRecord();
    const mic = micOk && h("button.tool.mic", { "aria-label": "Nói cho Bô nhại lại", onclick: () => parrot() }, pic("ui-mic"));
    const tabs = Object.keys(ROOMS).map(r => h("button.room-tab" + (r === room ? ".on" : ""), { "aria-label": NAMES[r], onclick: () => { if (r !== room) { fx("tap"); open(app, r); } } }, pic(ROOMS[r]), n0 && n0.room === r && r !== room && h("i")));
    const el = h("div.house." + room, {}, furniture(room), h("header.head.game-head", {}, nav(app), hearts, h("span.gap"), mic, h("span.purse", {}, pic("ui-rice"), purse)), stage, panel, h("nav.room-tabs", {}, tabs));
    const ctx = app.show(el, { play: true, place: { id: "house", open: () => open(app, room) } });
    stage.append(hero);
    ctx.probe = () => ctx.ask || {};
    mood(n0 ? n0.face : "");
    drawHearts();

    function mood(m) { face = m; hero.replaceChildren(calf(m)); }
    function drawHearts() { hearts.replaceChildren(...[0, 1, 2, 3, 4].map(i => h("i" + (i < s.love % 5 ? ".on" : ""), {}, pic("ui-heart")))); }
    function pay(n) { s.rice -= n; purse.textContent = s.rice; again(purse.parentNode, "bounce"); app.save(); }
    function afford(n, b) { if (s.rice >= n) return true; fx("wrong"); if (b) again(b, "shake"); talk("line-norice"); return false; }
    function rain() { for (let i = 0; i < 6; i++) hero.append(h("span.love", { style: { "--x": Math.random() * 140 - 70 + "%", "--d": i * .12 + "s" } }, pic("ui-heart"))); }

    // Chăm xong một việc: nếu đúng việc Bô đang cần thì tình bạn tăng, đủ 5 tim Bô tặng quà.
    async function done(kind, ...say) {
      mood("happy"); rain(); fx("star");
      let present = false;
      if (s.need === kind) {
        s.need = null; s.needAt = Date.now() + REST; s.wish = null; s.love++;
        present = s.love % 5 === 0;
        app.save();
      }
      drawHearts();
      if (present) hearts.replaceChildren(...[0, 1, 2, 3, 4].map(() => h("i.on.beat", {}, pic("ui-heart"))));
      await talk(...say);
      if (!ctx.alive) return;
      if (present) {
        const gift = h("div.bo-gift", {}, h("div.confetti", { "aria-hidden": "true" }, app.confetti()), pic("ui-gift"), h("b", {}, "+25"));
        stage.append(gift); fx("star"); pay(-25);
        await talk("line-love", 900);
        if (!ctx.alive) return;
        gift.remove(); drawHearts();
      }
      busy = false; mood(""); home();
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

    function home() { ({ kitchen, bathroom, bedroom })[room](); }

    /* ----- Bếp ----- */
    function kitchen() {
      const n = need(app), list = foods(app);
      if (n && n.kind === "hungry" && !list.some(w => w.id === s.wish)) list[0] = app.wordOf[s.wish] || list[0];
      if (n && n.kind === "hungry" && !list.some(w => w.id === s.wish)) s.wish = list[0].id;
      const cake = h("button.do-it" + (n && n.kind === "bake" ? ".beckon" : ""), { "aria-label": "Làm bánh", onclick: () => { if (!busy && afford(CAKE, cake)) bake(); } }, pic("pet-bowl"), h("span", {}, pic("ui-rice"), CAKE));
      panel.replaceChildren(cake, h("div.fridge", {}, shuffle(list).map(w => { const b = h("button.ware", { "aria-label": w.en, onclick: () => feed(w, b) }, pic(w.id), h("span", {}, pic("ui-rice"), FOOD)); return b; })));
      if (n && n.room === "kitchen") sayNeed(app, n);
    }
    async function feed(w, b) {
      if (busy || !afford(FOOD, b)) return;
      if (s.need === "hungry" && s.wish !== w.id) { app.heard(s.wish, false); fx("wrong"); again(b, "shake"); again(hero, "no"); talk(w.id, 200, "line-notthat", 200, order(app, s.wish)); return; }
      busy = true;
      if (s.need === "hungry") app.heard(w.id, true);
      pay(FOOD);
      mood("happy");
      hero.append(h("span.bite", {}, pic(w.id)));
      fx("right");
      await wait(500);
      if (ctx.alive) done("hungry", w.id, 200, "line-yummy");
    }
    async function bake() {
      busy = true;
      pay(CAKE);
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
      done("bake", "line-yummy");
    }

    /* ----- Phòng tắm ----- */
    function bathroom() {
      const n = need(app), k = n && n.kind;
      panel.replaceChildren(
        h("button.do-it" + (k === "potty" ? ".beckon" : ""), { "aria-label": "Đi vệ sinh", onclick: () => { if (!busy) toilet(); } }, pic("pet-toilet")),
        h("button.do-it" + (k === "dirty" ? ".beckon" : ""), { "aria-label": "Tắm", onclick: () => { if (!busy) bath(); } }, pic("pet-bath")));
      if (n && n.room === "bathroom") sayNeed(app, n);
    }
    async function toilet() {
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
      if (ctx.alive) done("potty", 200, "line-clean");
    }
    function foam(x, y) { for (let i = 0; i < 4; i++) hero.append(h("span.foam", { style: { left: x + Math.random() * 18 - 9 + "%", top: y + Math.random() * 14 - 7 + "%", "--d": i * .07 + "s" } }, pic("pet-bubbles"))); }

    // Tắm: Bô bảo cọ chỗ nào thì bé cọ chỗ đó.
    const SPOTS = { ear: [13, 35], nose: [50, 52], hand: [31, 78], foot: [69, 81] };
    async function bath() {
      busy = true; fx("tap");
      panel.replaceChildren();
      el.classList.add("in-bath"); mood("");
      const spots = Object.entries(SPOTS).map(([k, [x, y]]) => { const b = h("span.mud", { "data-part": k, style: { left: x + "%", top: y + "%" } }); b.spot = k; return b; }); // không đặt tên là part: trình duyệt đã dùng tên đó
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
        if (rubs % 3 === 0) { foam(...SPOTS[b.spot]); fx("pop"); }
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
      done("dirty", 200, "line-clean");
    }

    /* ----- Phòng ngủ ----- */
    function bedroom() {
      const n = need(app), tired = n && n.kind === "sleepy";
      panel.replaceChildren(h("button.do-it" + (tired ? ".beckon" : ""), { "aria-label": "Cho Bô đi ngủ", onclick: () => { if (!busy) sleep(); } }, pic("pet-bed")));
      if (tired) sayNeed(app, n);
    }
    async function sleep() {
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
      done("sleepy", "line-morning");
    }

    if (n0 && n0.room !== room || !n0) talk("line-house");
    home();
    return ctx;
  }

  // Đồ đạc trong từng phòng, chỉ để ngắm.
  function furniture(room) {
    const set = { kitchen: [["pet-window", "win"], ["pet-plant", "plant"]], bathroom: [["pet-mirror", "win"], ["pet-paper", "plant"], ["pet-toilet", "seat"], ["pet-bath", "tub"]], bedroom: [["pet-window", "win"], ["toys-teddy", "plant"], ["pet-bed", "cot"]] }[room];
    return h("div.decor", { "aria-hidden": "true" }, h("div.floor"), set.map(([id, c]) => pic(id, "." + c)));
  }

  root.House = { open, need, sayNeed, NEEDS };
})(window);
