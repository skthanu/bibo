// Ngôi làng của bé: xây bằng chính những từ đã học. Đây là lý do để bé quay lại mỗi ngày.
(function (root) {
  const { h, pic, calf, mate, icon, visitor } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const PLACE = 20; // giá một món đồ đặt trong làng, cất đi thì được trả lại
  const SCARF = { red: "#e8353f", blue: "#2f6bff", yellow: "#ffc61a", green: "#1fa35b", orange: "#ff7a2f", purple: "#8a3ffc", black: "#2b3350", white: "#ffffff" };
  const WALKERS = ["animals", "family", "vehicles"];

  // Mỗi từ dùng để làm gì trong làng.
  function useOf(id, topicOf) {
    const t = topicOf[id].id;
    if (topicOf[id].isClass) return topicOf[id].words.some(w => w.id === id && w.prop) ? "place" : null; // việc làm, thời tiết thì không đặt vào làng được
    if (t === "food" || t === "fruits" || id.startsWith("drink-")) return "feed";
    if (id.startsWith("care-")) return null; // đói, khát, bẩn… là lời Bô nói, không phải đồ vật
    if (t === "colors") return "scarf";
    if (id === "clothes-hat" || id === "clothes-glasses") return "wear";
    if (t === "numbers" || t === "body") return null;
    return "place";
  }

  // Cảnh vật thêm vào khi bé mua vùng đất mới.
  const SCENERY = { beach: ["shop-beach", "animals-fish"], snow: ["shop-snow", "shop-snow"], sweets: ["shop-sweets", "food-candy", "shop-sweets"], space: ["shop-space", "nature-star", "nature-star"] };

  // Bạn tới chơi: những nhân vật bé đã có mà Bô đang không biến thành (mỗi ngày hai bạn); chưa có ai thì mỗi ngày một nhân vật ở chợ ghé thăm.
  function guests(s, today) {
    const others = root.BIBO_EXTRA.cast.filter(x => x.price && x.id !== "cast-" + s.who), mine = others.filter(x => s.own[x.id]);
    const from = mine.length ? mine : others, n = mine.length > 1 ? 2 : 1;
    return Array.from({ length: n }, (_, i) => from[(today + i) % from.length]);
  }

  const isTreasure = id => id.startsWith("treasure-");

  function lookOf(state) {
    return { scarf: SCARF[state.scarf] || SCARF.red, head: state.worn.head || null, eyes: state.worn.eyes || null, age: root.Pet.age(state), who: state.who };
  }

  function open(app) {
    const s = app.state, hour = new Date().getHours();
    // Bố mẹ vừa nghe và khen bé nói đúng: báo cho bé, tặng lúa.
    const praised = s.praise.splice(0), bonus = Math.min(praised.length, 6) * 5;
    if (bonus) { s.rice += bonus; app.save(); }
    const time = hour >= 18 || hour < 5 ? "late" : hour >= 16 ? "dusk" : "day";
    const land = h("div.land"), purse = h("b", {}, s.rice);
    const due = app.dueCount();
    const hero = h("button.hero", { "aria-label": "Nghé Bô", onclick: greet }, calf());
    const size = root.Pet.SIZE[root.UI.look.age];
    hero.style.setProperty("--grow", size);
    const seat = h("div.bo-spot", { style: { "--bo": size } }, hero); // Bô đi tới đâu thì bong bóng và bàn tay chỉ đi theo tới đó
    const bubble = h("button.wish", { "aria-label": "Xem Bô cần gì", hidden: true, onclick: () => { fx("tap"); app.house(); } });
    const place = s.land ? s.land.slice(5) : "", house = h("button.cottage", { "aria-label": "Vào nhà Bô", onclick: () => { fx("tap"); app.house(); } }, pic(s.home || "ui-home"), h("small", {}, "Nhà Bô"));
    // Lớp học dành cho bé 5–6 tuổi, mở sau vài bài đầu.
    const ready = app.ready("class"), school = !app.little && h("button.cottage.school" + (ready ? Object.keys(s.cls).length ? "" : ".beckon" : ".shut"), { "aria-label": ready ? "Vào lớp học" : "Lớp học, chưa mở", onclick: () => { if (!ready) return app.locked("class"); fx("tap"); app.classroom(); } }, pic("ui-school"), h("small", {}, "Lớp học"), !ready && app.lock("class"));
    const me = root.Kids.all().find(k => k.id === app.kid);
    const dockBtn = (id, label, go, extra) => h("button.dock-btn", { onclick: () => { fx("tap"); go(); } }, h("span", {}, pic(id), extra), h("small", {}, label));
    const poor = s.rice < root.Pet.PRICE.food, earn = h("b.earns", {}, "+", pic("ui-rice")); // hết lúa: chỉ cho bé chỗ kiếm lúa
    const learn = dockBtn("ui-learn", "Học", () => app.map(), poor ? earn : due > 0 && h("b", {}, due));
    const games = dockBtn("ui-games", "Trò chơi", () => app.arcade(), poor && earn.cloneNode(true));
    if (poor) { learn.classList.add("beckon"); games.classList.add("beckon"); }
    const market = dockBtn("ui-market", "Chợ", () => app.market());
    if (root.Market.goalReady(app)) market.classList.add("beckon");
    // Nút lớn ở giữa: bé chỉ cần bấm nút này, app tự dẫn qua các chặng của ngày.
    const trip = root.Journey.plan(app), goBtn = h("button.dock-go" + (trip.done < trip.stops.length ? ".beckon" : ""), { "aria-label": "Hành trình hôm nay", onclick: () => { fx("tap"); app.trip(); } },
      h("span.dock-ball", {}, icon("next")), h("span.dock-pips", { "aria-hidden": "true" }, trip.stops.map((_, i) => h("i" + (i < trip.done ? ".on" : "")))));
    const dock = h("nav.dock", { "aria-label": "Chơi gì" }, learn, games, goBtn, dockBtn("ui-story", "Chuyện", () => app.stories()), market);
    if (!s.told.petgoal) { s.told.petgoal = 1; if (!s.goal && !s.pets.length) s.goal = root.BIBO_EXTRA.pets[0].id; app.save(); } // để dành đón cún con là mục tiêu đầu tiên của bé
    const goal = root.Market.goalBar(app);
    const ctx = app.show(h("div.village." + time + (place ? ".at-" + place : ""), {},
      h("div.heaven", { "aria-hidden": "true" }, pic(time === "late" ? "nature-moon" : "nature-sun", ".orb"), pic("nature-cloud", ".c1"), pic("nature-cloud", ".c2")),
      h("div.hill.h1"), h("div.hill.h2"), h("div.hill.h3"),
      place && h("div.scenery", { "aria-hidden": "true" }, SCENERY[place].map(id => pic(id))), house, school, land, seat,
      h("header.bar", {}, h("button.brand.me", { "aria-label": `Của ${me.name}: chọn hình, đổi nhân vật`, style: { "--tone": root.Kids.tone(me) }, onclick: () => { fx("tap"); app.me(); } }, pic(root.Kids.face(me)), h("span", {}, me.name)),
        h("button.purse", { "aria-label": poor ? "Lúa của bé. Xem cách kiếm thêm" : "Lúa của bé. Đi chợ", onclick: () => { fx("tap"); poor ? app.rice() : app.market(); } }, pic("ui-rice"), purse, poor && h("i.plus", {}, "+")),
        h("button.tool", { onclick: () => { fx("tap"); app.book(); }, "aria-label": "Sổ sticker" }, pic("ui-book")),
        h("button.adult" + (s.takes ? ".has-new" : ""), { "aria-label": s.takes ? `Bố mẹ: có ${s.takes} bản thu mới` : null, onclick: () => root.Parents.gate(() => app.parents()) }, "Bố mẹ")),
      goal && h("button.goal-btn", { "aria-label": "Đi chợ", onclick: () => { fx("tap"); app.market(); } }, goal), dock), { play: true, place: { id: "village", open: () => app.village() } });

    if (root.Market.freeCast(s)) ctx.root.append(h("button.cast-gift", { "aria-label": "Quà: chọn một nhân vật", onclick: () => { fx("star"); app.market("cast"); } }, pic("ui-gift")));
    if (bonus) {
      const card = h("button.praise", { "aria-label": "Bố mẹ khen bé. Chạm để đóng", onclick: () => { fx("tap"); card.remove(); } }, h("span.praise-card", {}, pic("ui-heart"),
        h("span.praise-words", {}, praised.slice(-6).map(k => pic(app.wordOf[k] ? k : "ui-talk"))), h("span.prize.small", {}, pic("ui-rice"), h("b", {}, "+" + bonus))));
      ctx.root.append(card); fx("star");
      setTimeout(() => { if (ctx.alive) talk(...root.Guide.tell(app, "praised")); }, 400);
    }
    seat.append(bubble, ...(s.told.house ? [] : [h("span.show-way", { "aria-hidden": "true" }, pic("ui-point"))]));

    const yard = root.Yard.open(app, ctx, land), bo = yard.add(seat, 50, 80, { bo: true });
    ctx.yard = yard;

    /* ----- đồ vật trong làng ----- */
    function draw(it, fresh) {
      const w = app.wordOf[it.w];
      if (!w) return;
      const el = h("button.prop" + (fresh ? ".fresh" : ""), { "aria-label": w.en }, pic(it.w));
      const alive = WALKERS.includes(app.topicOf[it.w].id) || !!w.walk; // con vật, người, xe thì đi lại được
      const me = yard.add(el, it.x, it.y, { home: it, plays: alive, thing: !alive });
      let from = null, moved = false;
      el.addEventListener("pointerdown", e => { from = [e.clientX, e.clientY]; moved = false; me.held = true; el.setPointerCapture(e.pointerId); });
      el.addEventListener("pointermove", e => {
        if (!from) return;
        if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) moved = true;
        if (!moved) return;
        yard.leave(me);
        const r = land.getBoundingClientRect();
        it.x = Math.max(3, Math.min(97, (e.clientX - r.left) / r.width * 100));
        it.y = Math.max(44, Math.min(100, (e.clientY - r.top) / r.height * 100));
        me.x = it.x; me.y = it.y;
        el.classList.add("held"); yard.put(me);
        dock.classList.toggle("take", e.clientY > dock.getBoundingClientRect().top);
      });
      const up = e => {
        if (!from) return;
        from = null; me.held = false; el.classList.remove("held"); dock.classList.remove("take");
        if (moved && e.clientY > dock.getBoundingClientRect().top) { // thả vào túi: cất đi, trả lại lúa
          s.items.splice(s.items.indexOf(it), 1); yard.remove(me); pay(isTreasure(it.w) ? 0 : -PLACE); fx("pop"); // kho báu thì nằm trong túi, lấy ra lại được
        } else if (moved) { me.y = it.y = Math.min(it.y, 82); yard.put(me); }
        else if (!me.scene) yard.back(me);
        if (moved) app.save();
      };
      el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
      el.addEventListener("click", () => { if (moved) { moved = false; return; } fx("tap"); bounce(el); // đọc tên, và Bô chạy tới chơi cùng
        alive ? yard.playWith(me, it.w, 250, it.w + "-say", 250) : (yard.look(me), talk(it.w, 250, it.w + "-say")); });
      land.append(el);
    }
    for (const it of s.items) draw(it, it === app.dropping);
    app.dropping = null;

    /* ----- Thú cưng đi quanh làng, chạm vào là tới chỗ chăm ----- */
    const YARD = [[20, 82], [80, 82], [87, 70], [7, 75], [70, 65], [31, 65]], pals = new Map(), actors = new Map();
    s.pets.forEach((p, i) => {
      if (p.x == null) [p.x, p.y] = YARD[i % YARD.length];
      const el = h("button.prop.pal", { "aria-label": app.petName(p.kind), onclick: () => { fx("tap"); root.House.need(app, p) ? app.house(undefined, p.kind) : yard.playWith(me); } }); // đang cần gì thì vào nhà chăm, không thì Bô rủ chơi
      el.style.setProperty("--grow", root.Pet.SIZE[root.Pet.age(p)]);
      const me = yard.add(el, p.x, p.y, { plays: true, ready: () => !el.dataset.need });
      land.append(el); pals.set(p, el); actors.set(el, me);
    });
    /* ----- Nhân vật tới chơi ----- */
    guests(s, app.today()).forEach((x, i) => {
      let met = false;
      const el = h("button.prop.pal.visitor", { "aria-label": x.vi, onclick: () => {
        fx("tap");
        if (met) return yard.playWith(me);
        met = true; ctx.root.classList.add("visitor-talks"); setTimeout(() => ctx.root.classList.remove("visitor-talks"), 2200); // lần đầu bạn ấy tự giới thiệu
        yard.playWith(me, x.id, 300);
      } }, visitor(x.id.slice(5)));
      const me = yard.add(el, i ? 14 : 84, i ? 78 : 76, { plays: true });
      land.append(el);
    });
    function checkPals() {
      for (const [p, el] of pals) {
        const n = root.House.need(app, p), kind = n ? n.kind : "";
        if (el.dataset.need === kind) continue;
        el.dataset.need = kind;
        if (kind) yard.leave(actors.get(el));
        el.replaceChildren(...[mate(p.kind, n ? n.face : "", root.Pet.age(p)), n && h("span.pal-wish", {}, pic(n.icon))].filter(Boolean));
      }
    }

    function bounce(el) { el.classList.remove("bounce"); void el.offsetWidth; el.classList.add("bounce"); }
    function pay(n) { s.rice -= n; purse.textContent = s.rice; bounce(purse.parentNode); app.save(); }

    const watch = setInterval(() => { if (!ctx.alive) return clearInterval(watch); if (!document.hidden) check(true); }, 2400);

    /* ----- Bô cần gì thì hiện lên mặt, bong bóng cạnh đầu dẫn vào nhà ----- */
    let shown = "";
    function check(aloud) {
      checkPals();
      const n = root.House.need(app), kind = n ? n.kind : "";
      if (kind === shown) return;
      shown = kind;
      hero.replaceChildren(calf(n ? n.face : ""));
      bubble.hidden = !n; yard.rest(!!n);
      if (!n) return;
      bubble.replaceChildren(pic(n.icon));
      if (aloud && !document.body.classList.contains("talking")) root.House.sayNeed(app, n);
    }
    function greet() { yard.leave(bo); bounce(hero); const n = root.House.need(app); fx("pop"); n ? root.House.sayNeed(app, n) : talk("line-hello"); }
    check(false);
    // Lần đầu làng có Bô đi lại: đợi Bô chào xong rồi mách bé cách rủ Bô chơi.
    if (!s.told.yard && s.told.house) (async () => {
      do await wait(1500); while (ctx.alive && document.body.classList.contains("talking"));
      if (ctx.alive && !document.hidden && !s.told.yard) { s.told.yard = 1; app.save(); talk(...root.Guide.tell(app, "yard")); }
    })();

    return ctx;
  }

  root.Village = { open, useOf, lookOf, SCARF };
})(window);
