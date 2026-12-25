// Tập thuyết trình: bốn bước đi từ dễ tới khó, đúng cách bé chuẩn bị bài ở lớp.
// 1 nghe Bô nói mẫu, 2 nói theo từng câu, 3 điền từ còn thiếu, 4 đứng trên sân khấu tự nói, chỉ còn hình gợi ý.
// Không chấm giọng bé. Nếu bố mẹ bật thu giọng thì cả bài được thu để nghe lại ngay, không lưu và không gửi đi đâu.
(function (root) {
  const { h, pic, icon, tint, shuffle, calf, mate } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const { head, praise, rehit } = root.Games.tools;
  const C = root.Class, GONE = {};
  const STEPS = [["ui-ear", "Nghe Bô nói"], ["ui-speech", "Nói theo Bô"], ["ui-missing", "Điền từ"], ["ui-stage", "Lên sân khấu"]];

  // "Bé Na" thì giới thiệu là "Na"; chưa đặt tên riêng thì để trống cho bé tự nói.
  function myName(app) {
    const name = root.Kids.all().find(k => k.id === app.kid).name.trim(), own = name.replace(/^bé\s+/i, "");
    return /^bé$/i.test(name) || /^\d*$/.test(own) ? "" : own;
  }

  async function open(app, u, i) {
    const t = u.talks[i], key = "talk" + i, rec = C.log(app, u)[key] || { step: 0 }, clip = k => t.lines[k].me ? "line-yourname" : `talk-${u.id}-${i}-${k}`, name = myName(app);
    const top = head(app, 1), tabs = STEPS.map(([p, label], k) => h("button.step-tab", { "aria-label": label, onclick: () => { fx("tap"); run(k); } }, pic(p)));
    top.bar.querySelector(".level").replaceWith(h("div.step-tabs", {}, tabs));
    const cue = h("div.cue"), words = h("p.speech-text", { lang: "en" }), picks = h("div.chips"), dots = h("div.line-dots", { "aria-hidden": "true" });
    const go = h("button.go.game-go", { "aria-label": "Câu tiếp theo", hidden: true }, icon("next")), hear = h("button.tool.big", { "aria-label": "Nghe câu này", onclick: () => { fx("tap"); talk(clip(at)); } }, pic("ui-ear")), eye = h("button.tool.big", { "aria-label": "Xem chữ", hidden: true, onclick: () => peek() }, pic("ui-eye"));
    const crowd = h("div.crowd", { "aria-hidden": "true" }, calf("happy"), app.state.pets.slice(0, 3).map(p => mate(p.kind, "", root.Pet.age(p))));
    const ctx = app.show(h("div.game.speech-game", { style: tint(u.color) }, h("div.curtain", { "aria-hidden": "true" }), h("div.spot-light", { "aria-hidden": "true" }), top.bar,
      h("main.show-stage", {}, cue, words, picks, dots), crowd, h("div.show-tools", {}, hear, eye), go), { play: true, tune: null });
    let turn = 0, at = 0, step = 0, peek = () => {}, press = () => {}, mic = null;
    go.addEventListener("click", () => { fx("tap"); press(); });
    ctx.want = () => step === 2 && picks.childElementCount ? [...picks.children].find(b => b.ok && !b.disabled) || (go.hidden ? null : go) : go.hidden ? null : go;

    const textOf = l => l.me ? [`Hello! I'm ${name ? name + "." : "…"}`] : [l.t];
    const dim = l => { const w = (l.me ? "Hello! I'm" : l.t).split(" "); return w.slice(0, Math.min(2, w.length - 1)).join(" ") + " …"; }; // chỉ để lại vài chữ đầu cho bé nhớ
    function show(k, mode) {
      const l = t.lines[k];
      at = k; picks.replaceChildren(); go.hidden = true;
      cue.replaceChildren(...l.p.map(p => pic(p))); rehit(cue, "swap");
      if (mode === "gap" && l.k) { const a = l.t.search(new RegExp(`\\b${l.k}\\b`)); words.replaceChildren(l.t.slice(0, a), h("span.blank", {}, " "), l.t.slice(a + l.k.length)); }
      else words.replaceChildren(...(mode === "hidden" ? [dim(l)] : textOf(l)));
      words.classList.toggle("faint", mode === "hidden");
      dots.replaceChildren(...t.lines.map((_, j) => h("i" + (j < k ? ".on" : j === k ? ".now" : ""))));
    }
    const pressed = () => new Promise(r => { go.hidden = false; press = r; });
    const listening = on => ctx.root.classList.toggle("hearing", on);

    async function run(k) {
      const mine = ++turn, ok = async p => { const r = await p; if (!ctx.alive || mine !== turn) throw GONE; return r; };
      if (mic) { mic.stop(); mic = null; }
      step = k; listening(false); picks.replaceChildren(); go.hidden = true;
      tabs.forEach((b, j) => { b.classList.toggle("on", j === k); b.classList.toggle("done", j < rec.step); });
      ctx.root.classList.toggle("on-stage", k === 3); eye.hidden = k !== 3; hear.hidden = k === 3;
      try { await [listen, repeat, fill, stage][k](ok); await ok(0); } catch (e) { if (e === GONE) return; throw e; }
      rec.step = Math.max(rec.step, k + 1); C.log(app, u)[key] = rec; C.graduate(app);
      if (k < 3) { top.earn(3); fx("star"); await wait(900); if (ctx.alive && mine === turn) run(k + 1); }
      else { top.earn(12); app.win({ rice: top.total(), stars: 3, color: u.color, again: () => open(app, u, i) }); }
    }

    async function listen(ok) {
      show(0); await ok(talk(200, "line-listenme", 300));
      for (let k = 0; k < t.lines.length; k++) { show(k); await ok(talk(k ? 250 : 0, clip(k), 550)); }
    }
    async function repeat(ok) {
      show(0); await ok(talk(200, "line-repeat", 200));
      for (let k = 0; k < t.lines.length; k++) {
        show(k); await ok(talk(clip(k), 200, ...(k < 2 && !t.lines[k].me ? ["line-yourturn"] : [])));
        await mumble(ok);
      }
    }
    // Tới lượt bé nói: thu nếu bố mẹ cho phép, chờ bé bấm nút đỏ.
    async function mumble(ok) {
      const rolling = await ok(tape());
      listening(true); await ok(wait(900)); await ok(pressed()); listening(false); go.hidden = true;
      const { url, blob } = rolling && await rolling.stop() || {}; mic = null;
      const l = t.lines[at], said = textOf(l)[0];
      app.spoke({ key: `talk-${u.id}-${i}-${at}`, kind: "word", en: said, vi: u.vi, pic: l.p[0], model: clip(at) }, blob && { blob });
      if (url) { try { await ok(talk(url, 200)); } finally { URL.revokeObjectURL(url); } }
    }
    async function tape() {
      if (!app.state.settings.record || !root.Sound.canRecord()) return null;
      try { return mic = await root.Sound.recorder(); } catch (e) { return null; }
    }
    async function fill(ok) {
      show(0, "gap"); await ok(talk(200, "line-fillin", 200));
      for (let k = 0; k < t.lines.length; k++) {
        const l = t.lines[k];
        show(k, "gap");
        if (!l.k) { await ok(talk(clip(k), 200)); await ok(pressed()); continue; }
        let slips = 0;
        await ok(new Promise(done => {
          const btns = shuffle([l.k, ...l.x]).map(text => { const b = h("button.chip", { "aria-label": text, onclick: () => {
            if (b.disabled) return;
            if (!b.ok) { slips++; b.disabled = true; fx("wrong"); rehit(b, "shake"); talk(clip(k)); return; } // nghe lại cả câu để tìm ra từ đúng
            for (const x of btns) x.disabled = true;
            fx("right"); const blank = words.querySelector(".blank"); blank.textContent = l.k; blank.classList.add("full"); top.earn(slips ? 0 : 1);
            talk(150, clip(k), 250).then(done);
          } }, h("span", { lang: "en" }, text)); b.ok = text === l.k; return b; });
          picks.replaceChildren(...btns);
        }));
      }
    }
    async function stage(ok) {
      let seen = 0;
      peek = () => { fx("flip"); words.replaceChildren(...textOf(t.lines[at])); words.classList.remove("faint"); if (seen++) talk(clip(at)); }; // chạm lần đầu hiện chữ, lần nữa thì Bô đọc giúp
      show(0, "hidden"); fx("morph");
      await ok(talk(400, "line-stage", 200));
      if (!app.state.told["c-talkgo"]) { go.hidden = false; await ok(root.Guide.first(app, ctx, "c-talkgo", () => [{ vi: "talkgo", el: eye, act: () => peek() }])); go.hidden = true; }
      const rolling = await ok(tape());
      listening(true);
      for (let k = 0; k < t.lines.length; k++) { seen = 0; show(k, "hidden"); await ok(wait(700)); await ok(pressed()); }
      listening(false); go.hidden = true; eye.hidden = true;
      const { url, blob } = rolling && await rolling.stop() || {}; mic = null;
      app.spoke({ key: `stage-${u.id}-${i}`, kind: "talk", en: t.title, vi: u.vi, pic: t.p, model: null }, blob && { blob });
      crowd.classList.add("cheer"); fx("clap"); ctx.root.append(h("div.confetti", { "aria-hidden": "true" }, app.confetti()));
      cue.replaceChildren(pic("ui-clap")); words.classList.remove("faint"); words.replaceChildren(root.BIBO_EXTRA.lines.bravo);
      await ok(talk(1300, "line-bravo", 300));
      if (url) {
        const replay = h("button.chip.replay", { onclick: () => { fx("tap"); talk(url); } }, pic("ui-replay"), "Nghe lại bài của bé");
        picks.replaceChildren(replay);
        try { talk(url); await ok(pressed()); } finally { URL.revokeObjectURL(url); }
      }
    }
    ctx.help = () => root.Guide.coach(ctx, [{ vi: step === 3 ? "talkgo" : "talk", el: step === 3 ? eye : top.bar.querySelector(".step-tabs") }]);
    if (!app.state.told["c-talk"]) { show(0); await root.Guide.first(app, ctx, "c-talk", () => [{ vi: "talk", el: top.bar.querySelector(".step-tabs") }]); if (!ctx.alive) return; ctx.help = () => root.Guide.coach(ctx, [{ vi: step === 3 ? "talkgo" : "talk", el: step === 3 ? eye : top.bar.querySelector(".step-tabs") }]); }
    run(Math.min(rec.step, 3));
  }

  root.ClassTalk = { open };
})(window);
