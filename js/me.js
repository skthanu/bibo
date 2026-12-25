// Trang "Của bé": bé tự chọn hình tài khoản, màu nền, đổi nhân vật, đổi bé.
(function (root) {
  const { h, pic, calf, nav } = root.UI;
  const { talk, fx } = root.Sound;
  const EXTRA = root.BIBO_EXTRA;

  // Hình được chọn thoải mái: con vật có sẵn, nhân vật và thú cưng bé đã có, kho báu bé đã tìm được.
  function faces(s) {
    const cast = EXTRA.cast.map(x => x.id), mine = cast.filter(id => id === "cast-bo" || s.own[id]);
    return { open: [...mine, ...s.pets.map(p => "mate-" + p.kind), ...root.Kids.PICS, ...s.won.filter(id => !root.Kids.PICS.includes(id))], shut: cast.filter(id => !mine.includes(id)) };
  }

  function open(app, quiet) {
    const s = app.state, me = root.Kids.all().find(k => k.id === app.kid), { open: free, shut } = faces(s), again = () => open(app, true);
    const now = root.Kids.face(me), choose = (face, tone) => { root.Kids.dress(me.id, face, tone); fx("star"); again(); };
    app.show(h("div.me-page", { style: { "--tone": root.Kids.tone(me) } },
      h("header.head", {}, nav(app, false), h("h1", {}, me.name), h("span.gap"), h("button.purse", { "aria-label": "Lúa của bé. Đi chợ", onclick: () => { fx("tap"); app.market("cast"); } }, pic("ui-rice"), h("b", {}, s.rice))),
      h("div.me-top", {},
        h("div.me-face", { "aria-hidden": "true" }, pic(now)),
        h("button.me-card", { "aria-label": "Đổi nhân vật", onclick: () => { fx("tap"); app.market("cast"); } }, h("span.me-calf", {}, calf()), h("b", {}, "Nhân vật")),
        root.Kids.all().length > 1 && h("button.me-card", { "aria-label": "Đổi bé khác chơi", onclick: () => { fx("tap"); app.who(); } }, pic("ui-kids"), h("b", {}, "Đổi bé"))),
      h("div.tones", {}, root.Kids.TONES.map((c, i) => h("button.tone" + (c === root.Kids.tone(me) ? ".on" : ""), { "aria-label": `Màu nền ${i + 1}`, style: { "--tone": c }, onclick: () => choose(now, c) }))),
      h("div.me-pics", {},
        free.map(id => h("button.me-pic" + (id === now ? ".on" : ""), { "aria-label": "Chọn hình này", "data-face": id, onclick: () => { choose(id, root.Kids.tone(me)); } }, pic(id))),
        shut.map(id => h("button.me-pic.shut", { "aria-label": "Nhân vật chưa có. Xem ở chợ", "data-face": id, onclick: () => { fx("tap"); app.market("cast"); } }, pic(id), pic("ui-lock", ".me-lock"))))),
    { play: true, place: { id: "me", open: again } });
    if (!quiet) talk(200, ...root.Guide.tell(app, "myface"));
  }

  root.Me = { open };
})(window);
