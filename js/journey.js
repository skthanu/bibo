// Hành trình hôm nay: một nút dẫn bé qua bài học, trò chơi, chuyện rồi tới kho báu. Và phòng trò chơi để bé tự chọn.
(function (root) {
  const { h, pic, calf, icon, nav, tint } = root.UI;
  const { talk, fx } = root.Sound;
  const GAMES = [
    { id: "sky", en: "Sky jump", vi: "Nhảy mây", pic: "nature-cloud", color: "#8FC9FF" },
    { id: "hero", en: "Superhero", vi: "Siêu nhân", pic: "hero-bo", color: "#FF8A7A" },
    { id: "sums", en: "Numbers", vi: "Quái vật số", pic: "ui-monster", color: "#C79BFF" },
    { id: "match", en: "Match", vi: "Nối đúng", pic: "ui-connect", color: "#FFB86B" },
    { id: "run", en: "Run", vi: "Nghé chạy", pic: "vehicles-bike", color: "#8FD14F" },
    { id: "maze", en: "Maze", vi: "Mê cung", pic: "ui-maze", color: "#52D3E6" },
    { id: "shop", en: "Shop", vi: "Bán hàng", pic: "ui-shop", color: "#FF93BC" },
    { id: "night", en: "Night", vi: "Tìm đêm", pic: "ui-torch", color: "#8FA0F0" },
    { id: "paint", en: "Paint", vi: "Tô màu", pic: "ui-paint", color: "#FF9A5C" },
    { id: "trace", en: "Letters", vi: "Tô chữ", pic: "ui-pencil", color: "#FFD533" },
    { id: "say", en: "Speak", vi: "Bé nói", pic: "ui-mic", color: "#7ED9C3" },
    { id: "song", en: "Songs", vi: "Đàn hát", pic: "ui-song", color: "#B3A6FF" },
  ];
  const BRAINY = ["sky", "run", "match", "hero", "maze", "sums", "shop", "night"], HANDY = ["paint", "song", "trace"];
  // Vị trí từng chặng, % màn hình: khi cầm ngang và khi cầm dọc.
  const WIDE = [[11, 70], [31, 46], [51, 70], [70, 44], [89, 66]], TALL = [[27, 85], [70, 70], [30, 54], [70, 38], [36, 21]];

  // Chặng đầu luôn là bài mới (hoặc ôn). Các chặng sau chỉ lấy trò và chuyện mà học xong bài đó là hiểu được hết.
  function plan(app) {
    const s = app.state, today = app.today(), hard = app.hard, more = !!app.nextLesson(); // hard: đã học nâng cao, có thêm bài của Lớp học
    const tale = s.aiStories.length > 0 || root.BIBO_STORIES.some(x => app.readySoon("story-" + x.id));
    const fits = stop => ["lesson", "class", "chest"].includes(stop) || (stop === "story" ? tale : app.readySoon(stop)), t = s.trip;
    if (t && t.day === today && t.stops.every(fits) && (t.done > 0 || (!!t.hard === hard && t.age === app.age))) return t;
    // Mỗi ngày: hai trò nghe hiểu khác nhau, rồi một món nhẹ nhàng (chuyện hai ngày một lần, xen với tô màu, hát, tô chữ).
    const turn = (list, day = today) => { const can = list.filter(fits); return can.length ? [can[day % can.length]] : []; };
    const brainy = BRAINY.filter(fits), two = [...new Set([...turn(brainy), ...turn(brainy, today + Math.ceil(brainy.length / 2))])];
    const easy = tale && today % 2 === 0 ? ["story"] : [...turn(HANDY, today >> 1), ...(tale ? ["story"] : [])].slice(0, 1);
    s.trip = { day: today, done: 0, seen: 0, hard, age: app.age, stops: [hard && !more ? "class" : "lesson", ...(hard ? [...two.slice(0, 1), "class"] : two), ...easy, "chest"] };
    return s.trip;
  }

  // Đường cong mềm đi qua các chặng, bắt đầu từ ngoài màn hình.
  function road(points, start) {
    const p = [start, ...points];
    let d = `M${p[0]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], e = p[Math.min(i + 2, p.length - 1)];
      d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`;
    }
    return `<path class="bank" d="${d}"/><path class="lane" d="${d}"/><path class="dash" d="${d}"/>`;
  }

  function open(app) {
    const trip = plan(app), all = trip.stops.length, spot = i => ({ "--wx": WIDE[i][0], "--wy": WIDE[i][1], "--tx": TALL[i][0], "--ty": TALL[i][1] });
    app.save();
    const face = s => s === "class" ? "ui-school" : s === "lesson" ? "ui-learn" : s === "story" ? "ui-story" : s === "chest" ? "ui-gift" : GAMES.find(g => g.id === s).pic;
    const label = s => s === "class" ? "Lớp học" : s === "lesson" ? "Bài học" : s === "story" ? "Chuyện" : s === "chest" ? "Kho báu" : GAMES.find(g => g.id === s).vi;
    const enter = k => {
      const s = trip.stops[k];
      if (k > trip.done) { fx("wrong"); talk("line-notyet"); return; }
      fx("tap");
      app.follow(k);
      if (s === "lesson") app.lesson();
      else if (s === "class") app.classNext();
      else if (s === "story") app.tale();
      else if (s === "chest") chest(app, trip.done >= all);
      else app.play(s);
    };
    const now = Math.min(trip.done, all - 1), walker = h("div.trip-walker", { style: spot(Math.min(trip.seen, all - 1)), "aria-hidden": "true" }, calf(trip.done >= all ? "happy" : ""));
    const ctx = app.show(h("div.trip.theme-" + app.today() % 4, {},
      h("div.trip-sky", { "aria-hidden": "true" }, pic("nature-sun"), pic("nature-cloud"), pic("nature-cloud")), h("div.trip-land"),
      h("div.road.wide", { "aria-hidden": "true", html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${road(WIDE.slice(0, all), [-8, 84])}</svg>` }),
      h("div.road.tall", { "aria-hidden": "true", html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${road(TALL.slice(0, all), [60, 104])}</svg>` }),
      trip.stops.map((s, k) => h("button.stop" + (k < trip.done ? ".done" : k === trip.done ? ".now" : ".later") + (s === "chest" ? ".chest" : ""),
        { style: spot(k), "aria-label": label(s) + (k < trip.done ? ", đã xong" : ""), onclick: () => enter(k) }, h("span", {}, pic(face(s))), k < trip.done && pic("ui-star", ".badge"))),
      walker, h("header.head.game-head", {}, nav(app), h("span.gap"), h("span.purse", {}, pic("ui-rice"), h("b", {}, app.state.rice)))),
    { play: true, place: { id: "trip", open: () => open(app) } });
    if (trip.seen !== now) setTimeout(() => { for (const [k, v] of Object.entries(spot(now))) walker.style.setProperty(k, v); walker.classList.add("going"); }, 350);
    trip.seen = now; app.save();
    talk(200, trip.done >= all ? "line-tomorrow" : "line-path");
    return ctx;
  }

  // Rương cuối đường: mỗi ngày một kho báu chưa có, đem về làng.
  function chest(app, again) {
    if (again) { talk("line-tomorrow"); return; }
    const s = app.state, left = root.BIBO_EXTRA.treasures.filter(t => !s.won.includes(t.id)), t = left[Math.floor(Math.random() * left.length)] || null;
    let taps = 0;
    const go = h("button.go", { "aria-label": "Về làng", hidden: true, onclick: () => { fx("tap"); app.village(); } }, icon("next"));
    const box = h("button.gift", { "aria-label": "Mở kho báu", onclick: () => {
      if (taps >= 3) return;
      taps++;
      fx("pop"); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      if (taps < 3) return;
      s.rice += t ? 30 : 60;
      if (t) { s.won.push(t.id); if (s.items.length < 40) app.place(t.id); }
      s.trips++;
      app.arrived(); // chỉ tính là xong khi rương đã mở
      fx("star");
      box.replaceChildren(pic(t ? t.id : "ui-rice")); box.classList.add("opened");
      name.textContent = t ? t.en : "";
      box.parentNode.append(h("div.confetti", { "aria-hidden": "true" }, app.confetti()));
      go.hidden = false;
      t ? talk(300, t.id + "-say", 250, "line-treasure") : talk(300, "line-finish");
    } }, pic("ui-gift"));
    const name = h("p.word", { lang: "en" });
    app.show(h("div.finish", { style: tint("#FFB43B") }, h("header.head.corner", {}, nav(app, false)), box, name, h("div.prize.small", {}, pic("ui-rice"), h("b", {}, "+" + (t ? 30 : 60))),
      h("div.ground", { "aria-hidden": "true" }), h("div.after", {}, go)), { play: true });
    talk(300, "line-gift");
  }

  function arcade(app) {
    app.show(h("div.arcade", {}, h("header.head", {}, nav(app, false), h("h1", { lang: "en" }, "Games"), h("span.gap"), h("span.purse", {}, pic("ui-rice"), h("b", {}, app.state.rice))),
      h("div.tiles", {}, GAMES.map(g => [g, app.ready(g.id)]).sort((a, b) => b[1] - a[1]).map(([g, ok]) => h("button.tile" + (ok ? "" : ".shut"), { style: tint(g.color), "aria-label": g.vi + (ok ? "" : ", chưa mở"), onclick: () => { if (!ok) return app.locked(g.id); fx("tap"); g.id === "song" ? app.songs() : app.play(g.id); } },
        pic(g.pic), h("b", { lang: "en" }, g.en), h("small", {}, g.vi), ok ? h("span.level", { "aria-label": `Cấp ${app.level(g.id)}` }, pic("ui-flag"), h("b", {}, app.level(g.id))) : app.lock(g.id))))),
    { play: true, place: { id: "arcade", open: () => arcade(app) } });
    talk("line-arcade");
  }

  root.Journey = { open, arcade, plan, GAMES };
})(window);
