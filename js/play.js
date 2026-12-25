// Các hoạt động trong một bài. Mỗi hoạt động là hàm (khung, …) trả về Promise, xong thì sang hoạt động kế.
(function (root) {
  const { h, pic, shuffle, icon } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const { open, again } = root.Guide;
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const praise = () => pick(["line-yes", "line-great", "line-welldone", "line-wonderful"]);

  const plate = (w, props, cls = "") => h("button.plate" + cls, { "aria-label": w.en, ...props }, pic(w.id));

  function pulse(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth; // cho hiệu ứng chạy lại từ đầu
    el.classList.add(cls);
  }

  // Khung chung: chữ ở trên, hình ở giữa. Chạm nghé Bô để nghe lại câu vừa rồi.
  function stage(ctx, caption, ...kids) {
    ctx.main.replaceChildren(h("p.caption", { lang: "en" }, caption || ""), ...kids);
    ctx.next.hidden = true;
  }

  /* 1. Gặp từ mới: nhìn hình, nghe từ, nghe câu. Chạm hình để nghe thêm. */
  function meet(ctx, w) {
    return new Promise(done => {
      let sentence = true;
      const word = h("p.word", { lang: "en" }, w.en);
      const big = plate(w, {
        onclick: () => { pulse(big, "bounce"); fx("tap"); talk(sentence ? w.id + "-say" : w.id); sentence = !sentence; },
      }, ".huge.enter");
      stage(ctx, "", big, word, ctx.settings.vi && h("p.meaning", {}, w.vi));
      ctx.again = () => talk(w.id, 300, w.id + "-say");
      const showNext = () => { if (ctx.alive) { ctx.next.hidden = false; ctx.next.onclick = () => { fx("tap"); done(); }; } };
      setTimeout(showNext, 2600);
      talk(300, w.id, 700, w.id, 600, w.id + "-say");
    });
  }

  /* 2. Nghe rồi tìm. Sai thì được nghe tên hình vừa chạm, rồi hỏi lại. */
  // clip, text: hỏi bằng câu khác, ví dụ "I want an apple, please." count: có tính vào lịch ôn không.
  function find(ctx, w, options, { count = true, clip = w.id + "-ask", text = w.ask } = {}) {
    return new Promise(done => {
      let tries = 0, over = false, idle;
      const ask = (...before) => {
        clearTimeout(idle);
        talk(...before, clip).then(ok => {
          if (ok && !over && ctx.alive) idle = setTimeout(() => { if (ctx.alive && !over) ask(); }, 9000);
        });
      };
      const buttons = shuffle(options).map(o => {
        const b = plate(o, {
          onclick: async () => {
            if (over) return;
            tries++;
            if (tries === 1 && count) ctx.answered(w.id, o === w);
            if (o !== w) {
              fx("wrong"); pulse(b, "shake");
              if (tries >= 2) buttons.find(x => x.word === w).classList.add("hint");
              ask(o.id, 350, ...again(tries));
              return;
            }
            over = true;
            clearTimeout(idle);
            fx("right");
            for (const x of buttons) x.classList.add(x === b ? "chosen" : "gone");
            ctx.cheer();
            await talk(250, w.id, 250, praise());
            if (ctx.alive) done();
          },
        });
        b.word = o;
        return b;
      });
      stage(ctx, text, h("div.plates.n" + buttons.length, {}, buttons));
      ctx.again = () => { if (!over) ask(); };
      ask(300, ...open(ctx, "find"));
      const right = buttons.find(b => b.word === w);
      root.Guide.first(ctx.app, ctx, "find", () => over ? [] : [{ vi: "find", then: [clip], el: right, act: () => right.click() }]);
    });
  }

  /* 2b. Đọc rồi tìm (bé 5–6 tuổi): chỉ hiện chữ, bé tự đọc rồi chạm hình. Để yên một lúc hoặc chọn nhầm thì Bô đọc giúp. */
  function read(ctx, w, options) {
    return new Promise(done => {
      let tries = 0, over = false, idle;
      const nudge = () => { clearTimeout(idle); idle = setTimeout(() => { if (ctx.alive && !over) help(); }, 6000); };
      const help = (...before) => { nudge(); talk(...before, w.id); };
      const buttons = shuffle(options).map(o => {
        const b = plate(o, { onclick: async () => {
          if (over) return;
          tries++;
          if (o !== w) {
            fx("wrong"); pulse(b, "shake");
            if (tries >= 2) buttons.find(x => x.word === w).classList.add("hint");
            help(o.id, 350);
            return;
          }
          over = true; clearTimeout(idle); fx("right");
          for (const x of buttons) x.classList.add(x === b ? "chosen" : "gone");
          ctx.cheer();
          await talk(250, w.id, 250, praise());
          if (ctx.alive) done();
        } });
        b.word = o;
        return b;
      });
      stage(ctx, "", h("p.word", { lang: "en" }, w.en), h("div.plates.reading.n" + buttons.length, {}, buttons));
      ctx.again = () => { if (!over) help(); };
      nudge(); talk(200, "line-readit");
    });
  }

  /* 3a. Lật hình tìm cặp. */
  function pairs(ctx, words) {
    return new Promise(done => {
      let first = null, busy = false, left = words.length;
      const cards = shuffle([...words, ...words]).map(w => {
        const c = h("button.card", { "aria-label": "Thẻ úp" }, h("span.back"), h("span.front", {}, pic(w.id)));
        c.word = w;
        c.addEventListener("click", async () => {
          if (busy || c.classList.contains("open")) return;
          fx("flip");
          c.classList.add("open");
          c.setAttribute("aria-label", w.en);
          if (!first) { first = c; talk(w.id); return; }
          const a = first;
          first = null;
          if (a.word === w) {
            a.classList.add("matched"); c.classList.add("matched");
            left--;
            fx("right");
            if (left) { talk(200, w.id); return; }
            busy = true;
            ctx.cheer();
            await talk(200, w.id, 250, praise());
            if (ctx.alive) done();
          } else {
            busy = true;
            await Promise.all([talk(w.id), wait(1100)]);
            for (const x of [a, c]) { x.classList.remove("open"); x.setAttribute("aria-label", "Thẻ úp"); }
            busy = false;
          }
        });
        return c;
      });
      stage(ctx, ctx.lines.pairs, h("div.cards", {}, cards));
      ctx.again = () => talk("line-pairs");
      ctx.again();
      const two = cards.filter(c => c.word === cards[0].word);
      root.Guide.first(ctx.app, ctx, "pairs", () => two.map((c, i) => ({ vi: "pairs" + (i + 1), el: c, act: () => c.click() })));
    });
  }

  /* 3b. Chọc bong bóng: chỉ chọc hình đúng với từ nghe được. */
  function bubbles(ctx, words) {
    return new Promise(done => {
      const targets = shuffle(words).slice(0, ctx.app.little ? 2 : 3), sky = h("div.sky");
      const seeds = h("div.seeds");
      let round = 0, popped = 0, lane = 0, sinceTarget = 9, timer; // quả đầu tiên luôn là hình đúng
      const target = () => targets[round];
      const call = (...before) => { ctx.caption(target().en); talk(...before, target().id, 500, target().id); };
      const drawSeeds = () => seeds.replaceChildren(...[0, 1, 2].map(i => h("i" + (i < popped ? ".on" : ""))));

      function spawn() {
        if (!ctx.alive || !sky.isConnected) return clearInterval(timer);
        if (document.hidden || ctx.teaching || sky.childElementCount >= 7) return;
        const goal = sinceTarget >= 2 || Math.random() < .4;
        const w = goal ? target() : pick(words.filter(x => x !== target()));
        sinceTarget = w === target() ? 0 : sinceTarget + 1;
        lane = (lane + 1 + Math.floor(Math.random() * 2)) % 4;
        const b = h("button.bubble", {
          "aria-label": w.en, style: { "--x": lane, "--t": 6.5 + Math.random() * 2 + "s" },
          onanimationend: e => { if (e.target === b) b.remove(); },
          onpointerdown: hit, onclick: e => { if (e.detail === 0) hit(); }, // detail 0 = bấm bằng bàn phím
        }, h("span.skin", {}, pic(w.id)));
        async function hit() {
          if (b.dead) return;
          if (w !== target()) { fx("wrong"); pulse(b.firstChild, "shake"); talk(w.id, 350, target().id); return; }
          b.dead = true;
          fx("pop");
          b.classList.add("popped");
          setTimeout(() => b.remove(), 260);
          if (popped >= 3) return;
          popped++;
          drawSeeds();
          if (popped < 3) { talk(w.id); return; }
          ctx.cheer();
          fx("right");
          const last = round === targets.length - 1;
          if (last) clearInterval(timer);
          await talk(200, praise());
          if (!ctx.alive) return;
          if (last) { done(); return; }
          round++; popped = 0; sinceTarget = 0;
          drawSeeds();
          call(200);
        }
        b.word = w; b.hit = hit;
        sky.append(b);
      }
      stage(ctx, target().en, seeds, sky);
      drawSeeds();
      ctx.again = () => call();
      call("line-bubbles", 300);
      timer = setInterval(spawn, 950);
      spawn();
      // Chờ quả đầu tiên bay lên tới giữa màn hình rồi mới chỉ.
      if (!ctx.app.state.told.bubbles) wait(2300).then(() => {
        const b = [...sky.children].find(x => x.word === target() && !x.dead);
        if (ctx.alive && b) root.Guide.first(ctx.app, ctx, "bubbles", () => [{ vi: "bubbles", then: [target().id], el: b, act: () => b.hit() }]);
      });
    });
  }

  /* 3c. Kéo hình về đúng cái bóng. Bé chưa kéo được thì chạm hình rồi chạm bóng. */
  function shadows(ctx, words) {
    return new Promise(done => {
      let held = null, left = words.length;
      const holes = shuffle(words).map(w => {
        const s = h("button.hole", { "aria-label": "Bóng", onclick: () => { if (held) drop(held, s); } }, pic(w.id));
        s.word = w;
        return s;
      });
      const hold = p => { if (held) held.classList.remove("held"); held = p; if (p) p.classList.add("held"); };
      async function drop(p, s) {
        if (s.classList.contains("filled")) return;
        hold(null);
        if (p.word !== s.word) { fx("wrong"); pulse(s, "shake"); talk(p.word.id); return; }
        s.classList.add("filled");
        p.classList.add("placed");
        p.disabled = true;
        fx("right");
        if (--left) { talk(150, p.word.id); return; }
        ctx.cheer();
        await talk(150, p.word.id, 250, praise());
        if (ctx.alive) done();
      }
      const pieces = shuffle(words).map(w => {
        const p = plate(w, {}, ".piece");
        p.word = w;
        let from = null, moved = false;
        p.addEventListener("pointerdown", e => {
          if (p.disabled) return;
          from = [e.clientX, e.clientY]; moved = false;
          p.setPointerCapture(e.pointerId);
          talk(w.id); fx("tap");
        });
        p.addEventListener("pointermove", e => {
          if (!from) return;
          const dx = e.clientX - from[0], dy = e.clientY - from[1];
          if (Math.hypot(dx, dy) > 10) moved = true;
          if (moved) { p.classList.add("drag"); p.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`; }
        });
        const up = e => {
          if (!from) return;
          from = null;
          const r = p.getBoundingClientRect();
          p.classList.remove("drag");
          p.style.transform = "";
          if (!moved || e.type === "pointercancel") return;
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          const s = holes.find(o => { const q = o.getBoundingClientRect(), m = q.width * .25; return x > q.left - m && x < q.right + m && y > q.top - m && y < q.bottom + m; });
          if (s) drop(p, s);
        };
        p.addEventListener("pointerup", up);
        p.addEventListener("pointercancel", up);
        p.addEventListener("click", () => { if (!moved && !p.disabled) hold(p); });
        return p;
      });
      stage(ctx, ctx.lines.shadows, h("div.holes", {}, holes), h("div.pieces", {}, pieces));
      ctx.again = () => talk("line-shadows");
      ctx.again();
      const mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      root.Guide.first(ctx.app, ctx, "shadows", () => [{ vi: "shadows", el: ctx.main, track: t => {
        const p = pieces[0], a = mid(p), b = mid(holes.find(x => x.word === p.word)), f = Math.min(t % 2.6 / 1.8, 1);
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      } }]);
    });
  }

  /* 4. Nói theo. Không chấm điểm: máy chấm giọng trẻ nhỏ hay sai và làm bé nản. */
  async function speak(ctx, w) {
    const ring = h("div.ring", {}, pic(w.id));
    stage(ctx, "", ring, h("p.word", { lang: "en" }, w.en));
    ctx.again = null;
    const turn = async () => {
      if (!(await talk("line-yourturn", 100)) || !ctx.alive) return null;
      ring.classList.add("listening");
      ctx.root.classList.add("hearing");
      let clip = null;
      if (ctx.settings.record && root.Sound.canRecord()) {
        try { clip = await root.Sound.record(3000); } catch (e) { await wait(2600); }
      } else await wait(2600);
      ring.classList.remove("listening");
      ctx.root.classList.remove("hearing");
      return clip;
    };
    await talk(300, "line-sayit", 250, w.id, 450, w.id, 250);
    if (!ctx.alive) return;
    const clip = await turn();
    if (!ctx.alive) { if (clip) URL.revokeObjectURL(clip.url); return; }
    ctx.app.spoke({ key: w.id, kind: "word", en: w.en, vi: w.vi, pic: w.id, model: w.id }, clip); // để dành cho bố mẹ nghe
    if (clip) { await talk(clip.url, 200); URL.revokeObjectURL(clip.url); }
    if (!ctx.alive) return;
    ctx.cheer();
    fx("right");
    await talk(150, praise(), 250);
  }

  root.Play = { meet, find, read, pairs, bubbles, shadows, speak };
})(window);
