// Ngôi làng của bé: xây bằng chính những từ đã học. Đây là lý do để bé quay lại mỗi ngày.
(function (root) {
  const { h, pic, calf, icon } = root.UI;
  const { talk, fx } = root.Sound;
  const PRICE = { feed: 5, scarf: 15, wear: 30, place: 20 };
  const SCARF = { red: "#e8353f", blue: "#2f6bff", yellow: "#ffc61a", green: "#1fa35b", orange: "#ff7a2f", purple: "#8a3ffc", black: "#2b3350", white: "#ffffff" };
  const WALKERS = ["animals", "family", "vehicles"];

  // Mỗi từ dùng để làm gì trong làng.
  function useOf(id, topicOf) {
    const t = topicOf[id].id;
    if (t === "food" || t === "fruits") return "feed";
    if (t === "colors") return "scarf";
    if (id === "clothes-hat" || id === "clothes-glasses") return "wear";
    if (t === "numbers" || t === "body") return null;
    return "place";
  }

  const isTreasure = id => id.startsWith("treasure-");

  function lookOf(state) {
    return { scarf: SCARF[state.scarf] || SCARF.red, hat: !!state.worn.hat, glasses: !!state.worn.glasses };
  }

  function open(app) {
    const s = app.state, hour = new Date().getHours();
    const time = hour >= 18 || hour < 5 ? "late" : hour >= 16 ? "dusk" : "day";
    const land = h("div.land"), purse = h("b", {}, s.rice);
    const due = app.dueCount();
    const known = app.knownWords();
    const hero = h("button.hero", { "aria-label": "Nghé Bô", onclick: greet }, calf());
    const wishBtn = h("button.wish", { "aria-label": "Nghe Bô muốn ăn gì", onclick: () => sayWish() }, icon("speaker"));
    const dockBtn = (id, label, go, extra) => h("button.dock-btn", { onclick: () => { fx("tap"); go(); } }, h("span", {}, pic(id), extra), h("small", {}, label));
    const learn = dockBtn("ui-learn", "Học", () => app.map(), due > 0 && h("b", {}, due));
    const bagBtn = dockBtn("clothes-bag", "Túi đồ", () => drawer.hidden ? openBag() : closeBag());
    // Nút lớn ở giữa: bé chỉ cần bấm nút này, app tự dẫn qua các chặng của ngày.
    const trip = root.Journey.plan(s, app.today()), goBtn = h("button.dock-go" + (trip.done < trip.stops.length ? ".beckon" : ""), { "aria-label": "Hành trình hôm nay", onclick: () => { fx("tap"); app.trip(); } },
      h("span.dock-ball", {}, icon("next")), h("span.dock-pips", { "aria-hidden": "true" }, trip.stops.map((_, i) => h("i" + (i < trip.done ? ".on" : "")))));
    const dock = h("nav.dock", { "aria-label": "Chơi gì" }, learn, dockBtn("ui-games", "Trò chơi", () => app.arcade()), goBtn, dockBtn("ui-story", "Chuyện", () => app.stories()), bagBtn);
    const drawer = h("div.drawer", { hidden: true });
    const ctx = app.show(h("div.village." + time, {},
      h("div.heaven", { "aria-hidden": "true" }, pic(time === "late" ? "nature-moon" : "nature-sun", ".orb"), pic("nature-cloud", ".c1"), pic("nature-cloud", ".c2")),
      h("div.hill.h1"), h("div.hill.h2"), h("div.hill.h3"), pic("ui-home", ".cottage"), land, hero,
      h("header.bar", {}, h("span.brand", {}, "Bi Bô"), h("span.purse", { "aria-label": "Số lúa" }, pic("ui-rice"), purse),
        h("button.tool", { onclick: () => { fx("tap"); app.book(); }, "aria-label": "Sổ sticker" }, pic("ui-book")),
        h("button.adult", { onclick: () => root.Parents.gate(() => app.parents()) }, "Bố mẹ")),
      drawer, dock), { play: true, place: { id: "village", open: () => app.village() } });

    /* ----- đồ vật trong làng ----- */
    const put = (el, it) => {
      el.style.left = it.x + "%"; el.style.top = it.y + "%";
      el.style.setProperty("--k", (.55 + (it.y - 42) / 60).toFixed(2));
      el.style.zIndex = Math.round(it.y);
    };
    function draw(it, fresh) {
      const w = app.wordOf[it.w];
      if (!w) return;
      const el = h("button.prop" + (fresh ? ".fresh" : ""), { "aria-label": w.en }, pic(it.w));
      put(el, it);
      let from = null, moved = false;
      el.addEventListener("pointerdown", e => { from = [e.clientX, e.clientY]; moved = false; el.setPointerCapture(e.pointerId); });
      el.addEventListener("pointermove", e => {
        if (!from) return;
        if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) moved = true;
        if (!moved) return;
        const r = land.getBoundingClientRect();
        it.x = Math.max(3, Math.min(97, (e.clientX - r.left) / r.width * 100));
        it.y = Math.max(44, Math.min(100, (e.clientY - r.top) / r.height * 100));
        el.classList.add("held"); put(el, it);
        dock.classList.toggle("take", e.clientY > dock.getBoundingClientRect().top);
      });
      const up = e => {
        if (!from) return;
        from = null; el.classList.remove("held"); dock.classList.remove("take");
        if (moved && e.clientY > dock.getBoundingClientRect().top) { // thả vào túi: cất đi, trả lại lúa
          s.items.splice(s.items.indexOf(it), 1); views.delete(it); el.remove(); pay(isTreasure(it.w) ? 0 : -PRICE.place); fx("pop"); // kho báu thì nằm trong túi, lấy ra lại được
        } else if (moved) { it.y = Math.min(it.y, 82); put(el, it); }
        if (moved) app.save();
      };
      el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
      el.addEventListener("click", () => { if (moved) { moved = false; return; } bounce(el); fx("tap"); talk(it.w, 250, it.w + "-say"); });
      land.append(el);
      views.set(it, el);
    }
    const views = new Map();
    for (const it of s.items) draw(it);

    function bounce(el) { el.classList.remove("bounce"); void el.offsetWidth; el.classList.add("bounce"); }
    function pay(n) { s.rice -= n; purse.textContent = s.rice; bounce(purse.parentNode); app.save(); if (!drawer.hidden) openBag(); }

    // Con vật, người và xe thỉnh thoảng đi dạo.
    const stroll = setInterval(() => {
      if (!ctx.alive) return clearInterval(stroll);
      if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const can = [...views].filter(([it, el]) => el.isConnected && (WALKERS.includes(app.topicOf[it.w].id) || app.wordOf[it.w].walk) && !el.classList.contains("held"));
      if (!can.length) return;
      const [it, el] = can[Math.floor(Math.random() * can.length)], nx = Math.max(6, Math.min(94, it.x + (Math.random() - .5) * 30));
      el.style.setProperty("--flip", nx > it.x ? -1 : 1);
      it.x = nx;
      el.classList.add("walking"); put(el, it);
      setTimeout(() => el.classList.remove("walking"), 2600);
    }, 2400);

    /* ----- Bô đói bụng: nghe hiểu rồi cho ăn đúng món ----- */
    const foods = known.filter(w => useOf(w.id, app.topicOf) === "feed");
    if (foods.length && (!s.wish || !app.wordOf[s.wish])) s.wish = foods[Math.floor(Math.random() * foods.length)].id;
    if (!foods.length) s.wish = null;
    app.save();
    if (s.wish) ctx.root.append(wishBtn);
    const order = id => app.wordOf[id].want ? id + "-want" : id + "-say";
    function sayWish() { if (s.wish) { fx("tap"); talk("line-hungry", 250, order(s.wish)); } }
    function greet() { bounce(hero); if (s.wish) sayWish(); else talk("line-hello"); }

    function redress() { root.UI.look = lookOf(s); hero.replaceChildren(calf("happy")); bounce(hero); setTimeout(() => { if (ctx.alive) hero.replaceChildren(calf()); }, 1800); }

    function use(w, b) {
      const kind = useOf(w.id, app.topicOf), owned = (kind === "wear" && s.own[w.id]) || (kind === "scarf" && s.own[w.id]);
      const price = owned || isTreasure(w.id) ? 0 : PRICE[kind];
      if (s.rice < price) { fx("wrong"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); talk("line-norice"); return; }
      if (kind === "place" && s.items.length >= 40) { fx("wrong"); return; }
      if (kind === "feed") {
        if (s.wish === w.id) {
          app.heard(w.id, true);
          s.wish = foods.length > 1 ? foods.filter(f => f.id !== w.id)[Math.floor(Math.random() * (foods.length - 1))].id : null;
          closeBag(); pay(price - 15); // ăn đúng món Bô xin thì được tặng lại lúa
          eat(w); return;
        }
        if (s.wish) { app.heard(s.wish, false); fx("wrong"); talk(w.id, 200, "line-notthat", 200, order(s.wish)); return; }
        closeBag(); pay(price); eat(w); return;
      }
      fx("star");
      if (kind === "scarf" || kind === "wear") {
        s.own[w.id] = 1;
        if (kind === "scarf") s.scarf = w.en; else { const k = w.en; s.worn[k] = !s.worn[k]; }
        closeBag(); redress(); pay(price); talk(w.id, 250, "line-pretty"); return;
      }
      closeBag();
      draw(app.place(w.id), true);
      pay(price);
      talk(w.id, 250, w.id + "-say");
    }
    function eat(w) {
      const bite = h("span.bite", {}, pic(w.id));
      hero.replaceChildren(calf("happy")); hero.append(bite);
      fx("right");
      talk(w.id, 200, "line-yummy").then(() => { if (ctx.alive) { hero.replaceChildren(calf()); if (!s.wish) wishBtn.remove(); } });
      for (let i = 0; i < 5; i++) hero.append(h("span.love", { style: { "--x": Math.random() * 120 - 60 + "%", "--d": i * .12 + "s" } }, pic("ui-heart")));
    }

    function openBag() {
      const list = [...s.won.filter(id => !s.items.some(it => it.w === id)).map(id => app.wordOf[id]), ...known.filter(w => useOf(w.id, app.topicOf))];
      drawer.replaceChildren(list.length
        ? h("div.wares", {}, list.map(w => {
          const kind = useOf(w.id, app.topicOf), free = s.own[w.id] || isTreasure(w.id);
          const b = h("button.ware" + (s.rice < PRICE[kind] && !free ? ".poor" : ""), { "aria-label": w.en, onclick: () => use(w, b) }, pic(w.id), h("span", {}, free ? "" : [pic("ui-rice"), PRICE[kind]]));
          return b;
        }))
        : h("p", {}, "Học xong bài đầu tiên, bé sẽ có đồ để xây làng."));
      drawer.hidden = false;
      bagBtn.classList.add("on");
    }
    function closeBag() { drawer.hidden = true; bagBtn.classList.remove("on"); }

    return ctx;
  }

  root.Village = { open, useOf, lookOf, SCARF };
})(window);
