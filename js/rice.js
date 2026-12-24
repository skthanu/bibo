// Lúa ở đâu ra và để làm gì: màn "Kiếm lúa" (hiện khi hết lúa hoặc chạm vào ô lúa có dấu +) và bàn tay chỉ dẫn lần đầu.
(function (root) {
  const { h, pic, calf, nav } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const TEXT = root.BIBO_EXTRA.guide;
  const WAYS = [["ui-learn", "Học bài", 20, app => app.map()], ["ui-games", "Trò chơi", 15, app => app.arcade()], ["ui-story", "Kể chuyện", 12, app => app.stories()], ["ui-gift", "Hành trình", 30, app => app.trip()]];

  // Dặn bé bằng tiếng Việt: tối màn hình, chỉ sáng một chỗ, bàn tay chỉ vào, vừa đọc vừa hiện chữ. Chạm là qua bước sau.
  async function coach(ctx, steps) {
    const hole = h("i.coach-hole"), hand = h("span.coach-hand", {}, pic("ui-point")), words = h("p.coach-words"), layer = h("div.coach", { role: "status" }, hole, hand, words);
    let skip = () => {};
    layer.addEventListener("click", () => { fx("tap"); skip(); });
    ctx.root.append(layer);
    for (const s of steps) {
      const r = s.el.getBoundingClientRect(), x = Math.max(4, r.left - 6), y = Math.max(4, r.top - 6), low = r.top + r.height / 2 > innerHeight / 2;
      for (const [k, v] of Object.entries({ left: x, top: y, width: Math.min(r.right + 6, innerWidth - 4) - x, height: Math.min(r.bottom + 6, innerHeight - 4) - y })) hole.style[k] = v + "px";
      hand.className = "coach-hand" + (low ? " down" : ""); hand.style.left = Math.min(Math.max(r.left + r.width / 2, 45), innerWidth - 45) + "px"; hand.style.top = (low ? y : y + r.height + 12) + "px";
      words.className = "coach-words" + (low ? " up" : ""); words.style.top = (low ? y : y + r.height + 12) + "px"; words.textContent = TEXT[s.vi];
      await Promise.race([talk(200, ...s.say).then(() => wait(700)), new Promise(ok => { skip = ok; })]);
      if (!ctx.alive) return;
    }
    root.Sound.stop();
    layer.remove();
  }

  // owing: góc nhà mà bé đang chăm dở vì hết lúa, kiếm đủ thì đưa bé về đúng chỗ đó.
  function open(app, owing) {
    const s = app.state, n = root.House.need(app), poor = !!owing;
    if (owing) app.owing = owing;
    const ways = WAYS.map(([p, label, gain, go], i) => h("button.way-card", { style: { "--i": i }, "aria-label": `${label}, được khoảng ${gain} lúa`, onclick: () => { fx("tap"); go(app); } }, pic(p), h("b", {}, label), h("span", {}, "+" + gain, pic("ui-rice"))));
    const ctx = app.show(h("div.earn", {},
      h("header.head", {}, nav(app, false), h("h1", { lang: "en" }, "Rice"), h("span.gap"), h("span.purse", {}, pic("ui-rice"), h("b", {}, s.rice))),
      h("div.earn-top", {}, h("div.hero", {}, calf(n ? n.face : "")), h("p.earn-say", {}, TEXT[poor ? "norice" : "earn"])),
      h("div.ways", {}, ways),
      h("div.uses", { "aria-label": "Lúa dùng để làm gì" }, [["pet-pan", "Ăn", root.Pet.PRICE.food], ["drink-juice", "Uống", root.Pet.PRICE.drink], ["pet-bath", "Tắm", root.Pet.PRICE.clean], ["food-cake", "Làm bánh", root.Pet.PRICE.bake]].map(([p, label, price]) => h("span", {}, pic(p), h("small", {}, label), h("b", {}, pic("ui-rice"), price))))),
    { play: true, place: { id: "rice", open: () => open(app) } });
    poor ? talk(200, "line-needrice", 300, "vi-norice") : talk(200, "vi-earn");
    return ctx;
  }

  root.Rice = { open, coach };
})(window);
