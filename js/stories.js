// Đọc chuyện tương tác: bé nghe, chạm, chọn hướng đi, làm theo động tác.
(function (root) {
  const { h, pic, calf, icon, nav } = root.UI;
  const { talk, fx, wait, stop } = root.Sound;

  function shelf(app) {
    // Chuyện nào còn từ bé chưa học thì khóa lại, nằm cuối kệ. Chuyện bố mẹ nhờ AI soạn chỉ dùng từ đã học nên luôn mở.
    const ok = s => s.ai || app.ready("story-" + s.id), all = [...app.state.aiStories.slice().reverse(), ...root.BIBO_STORIES.filter(ok), ...root.BIBO_STORIES.filter(s => !ok(s))];
    app.show(h("div.library", {},
      h("header.head", {}, nav(app, false), h("h1", { lang: "en" }, "Stories")),
      h("div.covers", {}, all.map(s => h("button.cover." + s.bg + (ok(s) ? "" : ".shut"), { "aria-label": s.vi + (ok(s) ? "" : ", chưa mở"), onclick: () => { if (!ok(s)) return app.locked("story-" + s.id); fx("tap"); play(app, s); } },
        h("span.cover-art", {}, s.scenes[0].cast.slice(0, 2).map(id => pic(id))), ok(s) ? app.state.read[s.id] && pic("ui-star", ".badge") : app.lock("story-" + s.id),
        h("b", { lang: "en" }, s.title), h("small", {}, s.vi))))), { play: true, place: { id: "shelf", open: () => shelf(app) } });
    talk("line-storytime");
  }

  async function play(app, story, { preview } = {}) {
    if (!preview && app.tired()) return app.sleepy();
    const n = story.scenes.length, scene = h("div.scene"), text = h("p.tale", { lang: "en" }), gist = h("p.gist"), task = h("div.task");
    const dots = h("div.gate-dots"), next = h("button.go", { "aria-label": "Tiếp", hidden: true }, icon("next"));
    let again = null;
    const ctx = app.show(h("div.story." + story.bg, {},
      h("div.hill.h2"), h("div.hill.h3"),
      h("header.head.game-head", {}, nav(app, !preview), dots),
      scene, h("div.page-box", {}, h("button.narrator", { "aria-label": "Nghe lại", onclick: () => again && again() }, calf(), h("span.say", {}, icon("speaker"))), h("div.words", {}, text, gist, task), next)), { play: !preview });
    // Chuyện có sẵn dùng tiếng thu trước; chuyện AI soạn dùng giọng của máy.
    const voice = (i, part, words) => story.ai ? { say: words } : `story-${story.id}-${i}${part}`;
    const tap = el => new Promise(r => el.addEventListener("click", r, { once: true }));

    let i = 0, turnBack = null;
    ctx.back = () => { if (i === 0 || !turnBack) return false; turnBack("back"); return true; };
    while (i < n) {
      const live = { on: true };
      const how = await Promise.race([page(i, live), new Promise(r => { turnBack = r; })]);
      turnBack = null; live.on = false;
      if (!ctx.alive) return;
      stop();
      if (how === "back") i--; else i++;
    }

    if (preview) return preview();
    const first = app.state.read[story.id] !== app.today();
    app.state.read[story.id] = app.today();
    app.win({ rice: first ? 12 : 4, again: () => play(app, story), color: "#FFD533" });

    // Một trang chuyện. Khi bé lật ngược về trang trước, live.on tắt và trang này dừng hẳn.
    async function page(i, live) {
      const here = () => ctx.alive && live.on;
      const s = story.scenes[i], a = s.act;
      dots.replaceChildren(...story.scenes.map((_, k) => h("i" + (k < i ? ".on" : ""))));
      text.textContent = s.text;
      gist.textContent = app.state.settings.vi || preview ? s.vi : "";
      task.replaceChildren(); next.hidden = true;
      const cast = s.cast.map((id, k) => { const b = h("button.actor", { "aria-label": (app.wordOf[id] || {}).en || "", style: { "--i": k } }, pic(id)); b.word = id; return b; });
      scene.replaceChildren(...cast);
      let mode = "listen";
      for (const b of cast) b.addEventListener("click", () => { if (mode !== "listen") return; b.classList.remove("bounce"); void b.offsetWidth; b.classList.add("bounce"); fx("tap"); if (app.wordOf[b.word]) talk(b.word); });
      again = () => talk(voice(i, "", s.text));
      await talk(300, voice(i, "", s.text), 250);
      if (!here()) return;
      if (a) {
        mode = a.type;
        const ask = () => talk(voice(i, "-act", a.text));
        task.replaceChildren(h("p.ask", { lang: "en" }, a.text));
        again = ask;
        if (a.type === "tap") {
          ask();
          let slips = 0;
          await new Promise(done => cast.forEach(b => b.addEventListener("click", () => {
            if (mode !== "tap") return;
            if (b.word === a.target) { mode = "done"; fx("right"); b.classList.add("star-actor"); done(); return; }
            fx("wrong"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
            if (++slips >= 2) cast.find(x => x.word === a.target).classList.add("hint");
            talk(b.word, 250, voice(i, "-act", a.text));
          })));
          await talk(a.target, 200, "line-yes");
        } else if (a.type === "choose") {
          ask();
          const k = await new Promise(done => scene.replaceChildren(...a.options.map((o, k) => h("button.actor.choice", { "aria-label": app.wordOf[o.word].en, onclick: () => done(k) }, pic(o.word)))));
          if (!here()) return;
          const o = a.options[k];
          fx("star");
          scene.replaceChildren(...cast.slice(0, 1), h("span.actor.bounce", {}, pic(o.word)));
          text.textContent = o.reply; gist.textContent = ""; task.replaceChildren();
          again = () => talk(voice(i, "-r" + k, o.reply));
          await talk(200, voice(i, "-r" + k, o.reply));
        } else {
          await ask();
          if (!here()) return;
          cast.forEach(b => b.classList.add("party")); // cả nhóm cùng nhún nhảy với bé
          await wait(2600);
          if (!here()) return;
          cast.forEach(b => b.classList.remove("party"));
          await ask();
        }
        if (!here()) return;
      }
      next.hidden = false;
      await tap(next);
      if (!here()) return;
      fx("tap");
    }
  }

  root.Stories = { shelf, play };
})(window);
