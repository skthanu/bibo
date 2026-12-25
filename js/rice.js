// Lúa ở đâu ra và để làm gì: màn "Kiếm lúa" (hiện khi hết lúa hoặc chạm vào ô lúa có dấu +).
(function (root) {
  const { h, pic, mate, nav } = root.UI;
  const { talk, fx } = root.Sound;
  const WAYS = [["ui-learn", "Học bài", 20, app => app.map()], ["ui-games", "Trò chơi", 15, app => app.arcade()], ["ui-story", "Kể chuyện", 12, app => app.stories()], ["ui-gift", "Hành trình", 30, app => app.trip()]];

  // owing: { view, who } là góc nhà và con vật bé đang chăm dở vì hết lúa, kiếm đủ thì đưa bé về đúng chỗ đó.
  function open(app, owing) {
    const s = app.state, m = root.House.whose(app, owing && owing.who), n = root.House.need(app, m), poor = !!owing;
    if (owing) app.owing = owing;
    const ways = WAYS.map(([p, label, gain, go], i) => h("button.way-card", { style: { "--i": i }, "aria-label": `${label}, được khoảng ${gain} lúa`, onclick: () => { fx("tap"); go(app); } }, pic(p), h("b", {}, label), h("span", {}, "+" + gain, pic("ui-rice"))));
    const ctx = app.show(h("div.earn", {},
      h("header.head", {}, nav(app, false), h("h1", { lang: "en" }, "Rice"), h("span.gap"), h("span.purse", {}, pic("ui-rice"), h("b", {}, s.rice))),
      h("div.earn-top", {}, h("div.hero", {}, mate(m.kind, n ? n.face : "", root.Pet.age(m))), h("p.earn-say", {}, root.Guide.text(app, poor ? "norice" : "earn", "needrice"))),
      h("div.ways", {}, ways),
      h("div.uses", { "aria-label": "Lúa dùng để làm gì" }, [["pet-pan", "Ăn", root.Pet.PRICE.food], ["drink-juice", "Uống", root.Pet.PRICE.drink], ["pet-bath", "Tắm", root.Pet.PRICE.clean], ["food-cake", "Làm bánh", root.Pet.PRICE.bake]].map(([p, label, price]) => h("span", {}, pic(p), h("small", {}, label), h("b", {}, pic("ui-rice"), price))))),
    { play: true, place: { id: "rice", open: () => open(app) } });
    poor ? talk(200, "line-needrice", 300, ...root.Guide.tell(app, "norice")) : talk(200, ...root.Guide.tell(app, "earn"));
    return ctx;
  }

  root.Rice = { open };
})(window);
