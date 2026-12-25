// Chợ: chỗ tiêu lúa. Đồ xây làng là những từ bé đã học, còn mũ nón, nhà mới, vùng đất mới thì để dành mà mua.
(function (root) {
  const { h, pic, calf, nav } = root.UI;
  const { talk, fx } = root.Sound;
  const EXTRA = root.BIBO_EXTRA, SHOP = Object.fromEntries([...EXTRA.market, ...EXTRA.cast.map(x => ({ ...x, kind: "cast" })), ...EXTRA.pets.map(x => ({ ...x, kind: "pet" }))].map(x => [x.id, x]));
  const PRICE = { place: 20, scarf: 15, wear: 30 };
  const TABS = [["cast", "cast-chief", "Nhân vật"], ["decor", "nature-tree", "Đồ cho làng"], ["pets", "mate-puppy", "Thú cưng"], ["wear", "clothes-hat", "Bô mặc"], ["home", "ui-home", "Nhà"], ["land", "ui-meadow", "Vùng đất"]];

  // Nhân vật đầu tiên là quà, bé thích ai cũng được.
  const freeCast = s => !EXTRA.cast.some(x => s.own[x.id]);

  // { price, kind, on: đang dùng, own: đã mua }
  function info(app, id) {
    const s = app.state, x = SHOP[id];
    if (id === "ui-home") return { kind: "home", price: 0, own: true, on: !s.home, say: "line-house" };
    if (id === "ui-meadow") return { kind: "land", price: 0, own: true, on: !s.land, say: "line-village" };
    if (x && x.kind === "cast") { const own = !x.price || !!s.own[id]; return { kind: "cast", price: own || freeCast(s) ? 0 : x.price, own, on: (s.who || "bo") === id.slice(5), say: id }; }
    if (x) return { kind: x.kind, price: x.price, own: !!s.own[id], on: [s.worn.head, s.worn.eyes, s.home, s.land].includes(id), say: id };
    const use = root.Village.useOf(id, app.topicOf);
    if (id.startsWith("treasure-")) return { kind: "decor", price: 0, own: true, on: false, say: id + "-say" };
    if (use === "scarf") return { kind: "scarf", price: PRICE.scarf, own: !!s.own[id], on: s.scarf === app.wordOf[id].en, say: id };
    if (use === "wear") return { kind: id === "clothes-hat" ? "head" : "eyes", price: PRICE.wear, own: !!s.own[id], on: [s.worn.head, s.worn.eyes].includes(id), say: id };
    return { kind: "decor", price: PRICE.place, own: false, on: false, say: id + "-say" };
  }
  const name = (app, id) => (SHOP[id] || app.wordOf[id] || { en: id === "ui-home" ? "house" : "village" }).en;

  // Thanh để dành: món bé đang mơ và còn thiếu bao nhiêu.
  function goalBar(app, from) {
    const s = app.state;
    if (!s.goal || !(SHOP[s.goal] || app.wordOf[s.goal]) || (SHOP[s.goal] && s.own[s.goal])) return null;
    const price = info(app, s.goal).price, p = v => Math.min(v / price, 1), bar = h("span.goal-way", {}, h("i", { style: { "--p": p(from == null ? s.rice : from) } }));
    if (from != null) setTimeout(() => bar.firstChild.style.setProperty("--p", p(s.rice)), 500);
    return h("div.goal" + (s.rice >= price ? ".full" : ""), { "aria-label": `Để dành mua: ${Math.min(s.rice, price)} trên ${price} lúa` }, pic("ui-rice"), bar, pic(s.goal));
  }
  const goalReady = app => { const s = app.state; return !!s.goal && !!(SHOP[s.goal] || app.wordOf[s.goal]) && !(SHOP[s.goal] && s.own[s.goal]) && s.rice >= info(app, s.goal).price; };

  function open(app, tab = "decor", quiet, morph) {
    const s = app.state, known = app.knownWords();
    const lists = {
      cast: () => EXTRA.cast.map(x => x.id),
      decor: () => [...s.won.filter(id => !s.items.some(it => it.w === id)), ...known.map(w => w.id).filter(id => root.Village.useOf(id, app.topicOf) === "place")],
      pets: () => EXTRA.pets.map(x => x.id),
      wear: () => [...EXTRA.market.filter(x => x.kind === "head" || x.kind === "eyes").map(x => x.id), ...known.map(w => w.id).filter(id => ["scarf", "wear"].includes(root.Village.useOf(id, app.topicOf)) && (!s.who || root.UI.CAST[s.who].scarf || root.Village.useOf(id, app.topicOf) === "wear"))],
      home: () => ["ui-home", ...EXTRA.market.filter(x => x.kind === "home").map(x => x.id)],
      land: () => ["ui-meadow", ...EXTRA.market.filter(x => x.kind === "land").map(x => x.id)],
    };
    const ids = lists[tab](), purse = h("b", {}, s.rice), model = h("div.model" + (morph ? ".morph" : ""), { "aria-hidden": "true" }, calf(morph ? "happy" : ""));
    const spot = h("div.goal-spot", {}, goalBar(app));

    function buy(id, b) {
      const it = info(app, id);
      if (it.kind === "pet" && it.own) { fx("tap"); app.house(undefined, id.slice(5)); return; }
      if (it.kind === "decor" && s.items.length >= 40) { fx("wrong"); b.classList.add("shake"); return; }
      if (!it.own && s.rice < it.price) { // chưa đủ: thành món để dành
        fx("wrong"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
        s.goal = id; app.save();
        spot.replaceChildren(goalBar(app));
        talk(id, 250, "line-save");
        return;
      }
      if (!it.own) { s.rice -= it.price; if (s.goal === id) s.goal = null; if (it.kind !== "decor") s.own[id] = 1; fx("star"); } else fx("tap");
      if (it.kind === "cast") { // Bô biến thành nhân vật này ở mọi màn
        s.who = id === "cast-bo" ? null : id.slice(5); app.save(); app.dress();
        fx("morph"); open(app, tab, true, true); scrollTo(0, 0); talk(350, "line-tada", 200, id);
        return;
      }
      if (it.kind === "pet") { s.pets.push(root.Pet.adopt(id.slice(5))); app.save(); app.house(undefined, id.slice(5)); return; }
      if (it.kind === "decor") { app.dropping = app.place(id); app.village(); talk(id, 250, it.say); return; }
      if (it.kind === "scarf") s.scarf = app.wordOf[id].en;
      if (it.kind === "head" || it.kind === "eyes") s.worn[it.kind] = it.on ? null : id;
      if (it.kind === "home") s.home = id === "ui-home" ? null : id;
      if (it.kind === "land") s.land = id === "ui-meadow" ? null : id;
      app.save(); app.dress();
      if (it.kind === "home" || it.kind === "land") { app.village(); talk(it.say); return; }
      open(app, tab, true);
      talk(it.say, 250, it.on ? "line-yes" : "line-pretty");
    }

    app.show(h("div.market", {},
      h("header.head", {}, nav(app, false), h("h1", { lang: "en" }, "Market"), h("span.gap"), h("button.purse", { "aria-label": "Lúa của bé. Xem cách kiếm thêm", onclick: () => { fx("tap"); app.rice(); } }, pic("ui-rice"), purse, h("i.plus", {}, "+"))),
      h("div.stall", { "aria-hidden": "true" }), spot,
      h("nav.market-tabs", {}, TABS.map(([k, p, label]) => h("button.market-tab" + (k === tab ? ".on" : ""), { "aria-label": label, onclick: () => { fx("tap"); open(app, k, true); } }, pic(p), h("small", {}, label)))),
      h("div.goods.for-" + tab, {}, (tab === "wear" || tab === "cast") && model,
        ids.length ? h("div.wares", {}, ids.map(id => { const it = info(app, id), mine = it.kind === "pet" && s.pets.find(p => p.kind === id.slice(5)), b = h("button.ware" + (it.on ? ".on" : "") + (!it.own && s.rice < it.price ? ".poor" : ""), { "aria-label": name(app, id), onclick: () => buy(id, b) }, pic(id, "", mine ? root.Pet.age(mine) : 0), h("span", {}, it.on || (it.own && it.kind === "pet") ? pic("ui-star") : it.own ? "" : !it.price ? pic("ui-gift") : [pic("ui-rice"), it.price])); return b; }))
          : h("p", {}, "Học xong bài đầu tiên, bé sẽ có đồ để xây làng."))),
    { play: true, place: { id: "market", open: () => open(app, tab, true) } });
    if (tab === "cast" && !quiet && freeCast(s)) talk(200, ...root.Guide.tell(app, "castgift"));
    else if (tab === "cast" && !quiet) talk(200, ...root.Guide.tell(app, "cast"));
    else if (tab === "pets" && !s.told.pets) { s.told.pets = 1; app.save(); talk(200, ...root.Guide.tell(app, "pets")); }
    else if (!quiet) talk("line-market");
  }

  root.Market = { open, freeCast, goalBar, goalReady, info };
})(window);
