// Chỉ cách chơi: lần đầu vào một trò thì màn hình tối lại, sáng một chỗ, bàn tay chỉ vào, vừa đọc vừa hiện chữ.
// Bước có "act" thì bé phải tự chạm đúng chỗ mới đi tiếp, để bé học bằng tay. Nút "?" ở đầu trò chơi chỉ lại từ đầu.
//
// Tiếng nào lúc nào:
//   Lời dặn nào cũng có một câu tiếng Anh ngắn đi cùng (mục "cue" của extra-data.js), dùng giống nhau ở mọi trò.
//   Bé 3–4 tuổi: lần đầu nghe tiếng Anh rồi tiếng Việt, các lần sau chỉ còn câu tiếng Anh ở đầu ván.
//   Bé 5–6 tuổi: tiếng Anh trước; để yên một lúc hoặc bấm "?" mới có tiếng Việt. Trò luật dài (LONG) thì lần đầu có cả hai.
//   Bài còn khóa, hết lúa… (ALWAYS): luôn nói tiếng Việt, vì bé cần hiểu ngay phải làm gì.
//   Bố mẹ tắt "Lời dặn tiếng Việt" thì tất cả chỉ còn tiếng Anh.
(function (root) {
  const { h, pic } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const { guide: TEXT, cue: CUE } = root.BIBO_EXTRA, LINES = { ...root.BIBO_DATA.lines, ...root.BIBO_EXTRA.lines };
  const LONG = new Set("care bars rice feed petnew pace whole spell search1 search2 fish guess mindmap sentence threerow million talk talkgo".split(" "));
  const ALWAYS = new Set("locked lockstory lockcare locklesson nocare cardsfirst talkfirst earn norice praised".split(" "));
  const IDLE = 5000, LOST = 12000; // để yên bấy lâu (ms) thì nói tiếng Việt: lúc đang chỉ, và sau khi chỉ xong mà bé chưa chạm gì
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const viet = settings => settings.guide !== false;

  // Mỗi bước: { vi: mã lời dặn, then: [...] đọc tiếp sau lời dặn (từ đang hỏi), el: phần tử, khung hoặc hàm trả về chúng,
  //   act: việc sẽ làm khi bé chạm đúng, track: giây => [x, y] nếu bàn tay phải rê }
  // asked: bé bấm "?" nên có tiếng Việt ngay. Trả về true nếu bước cuối đã nói tiếng Việt.
  async function coach(ctx, steps, asked) {
    const cue = h("b", { lang: "en" }), gist = h("span"), more = h("button.help-btn", { "aria-label": "Nghe tiếng Việt" }, "?");
    const hole = h("i.coach-hole"), hand = h("span.coach-hand", {}, pic("ui-point")), words = h("div.coach-words"), layer = h("div.coach", { role: "status" }, hole, hand, words);
    let step = null, done = () => {}, ready = false, began = 0, placed = "", box = null, tapped = 0, both = false, saying = null;
    const spot = s => { const v = typeof s.el === "function" ? s.el() : s.el; return !v ? null : v.getBoundingClientRect ? (v.isConnected ? v.getBoundingClientRect() : null) : v; };

    function place(r) {
      const x = clamp(r.left - 6, 4, innerWidth - 40), y = clamp(r.top - 6, 4, innerHeight - 40), right = clamp(r.right + 6, x + 36, innerWidth - 4), bottom = clamp(r.bottom + 6, y + 36, innerHeight - 4);
      const low = (y + bottom) / 2 > innerHeight / 2, tall = words.offsetHeight, reach = step.track ? 14 : hand.offsetHeight + 16;
      box = { left: x, top: y, right, bottom };
      for (const [k, v] of Object.entries({ left: x, top: y, width: right - x, height: bottom - y })) hole.style[k] = v + "px";
      hand.classList.toggle("down", low && !step.track);
      if (!step.track) { hand.style.left = clamp((x + right) / 2, 45, innerWidth - 45) + "px"; hand.style.top = (low ? y - 8 : bottom + 8) + "px"; }
      words.style.top = clamp(low ? y - reach - tall : bottom + reach, 8, innerHeight - tall - 8) + "px";
    }
    function frame(now) {
      if (!layer.isConnected) return;
      if (!ctx.alive) return done();
      if (step) {
        const r = spot(step);
        if (!r) done(); // chỗ cần chỉ không còn nữa
        else {
          const key = [r.left, r.top, r.right, r.bottom, words.offsetHeight, innerWidth, innerHeight].map(Math.round).join();
          if (key !== placed) { placed = key; place(r); }
          if (step.track) { began = began || now; const [x, y] = step.track((now - began) / 1000); hand.style.left = x + "px"; hand.style.top = y + "px"; }
        }
      }
      requestAnimationFrame(frame);
    }

    // Đọc lời dặn của bước này: câu tiếng Anh, tiếng Việt nếu đang cần, rồi từ đang hỏi.
    function say() {
      const s = step, line = CUE[s.vi];
      ctx.cued.add(line);
      if (both) ctx.told["cue-" + line] = 1;
      saying = talk(200, "line-" + line, 250, ...(both ? ["vi-" + s.vi, 200] : []), ...(s.then || []));
    }
    const quiet = async () => { let p; while (p !== saying) { p = saying; await p; } }; // chờ nói xong, kể cả khi bé bấm "?" giữa chừng
    function explain() { both = true; gist.hidden = false; more.hidden = true; }

    // Nghe cả pointerup lẫn click: bé hay miết tay lúc chạm, khi đó trình duyệt không báo click.
    const tap = e => {
      if (e.type === "click" && Date.now() - tapped < 600) return;
      tapped = Date.now();
      if (!step || !box) return;
      if (more.contains(e.target)) { fx("tap"); explain(); say(); return; }
      if (!ready) return;
      const inside = e.detail === 0 && e.type === "click" || (e.clientX > box.left - 16 && e.clientX < box.right + 16 && e.clientY > box.top - 16 && e.clientY < box.bottom + 16);
      if (step.act && !inside) { fx("flip"); hand.classList.remove("again"); void hand.offsetWidth; hand.classList.add("again"); return; }
      const act = step.act;
      step = null; fx("tap");
      if (act) act();
      done();
    };
    layer.addEventListener("pointerup", tap); layer.addEventListener("click", tap);

    ctx.teaching = true; ctx.root.classList.add("teaching");
    ctx.root.append(layer);
    requestAnimationFrame(frame);
    let last = null;
    for (const s of steps) {
      if (!ctx.alive || !spot(s)) continue;
      const over = new Promise(ok => { done = ok; }), can = viet(ctx.settings), mine = () => step === s && ctx.alive;
      both = can && (!!asked || ctx.little || LONG.has(s.vi));
      cue.textContent = LINES[CUE[s.vi]]; gist.textContent = TEXT[s.vi];
      gist.hidden = !both; more.hidden = both;
      words.replaceChildren(...(can ? [h("div", {}, cue, gist), more] : [cue]));
      layer.dataset.step = s.vi;
      layer.classList.toggle("act", !!s.act); layer.classList.toggle("free", !!s.track);
      began = 0; placed = ""; ready = false; step = last = s;
      wait(600).then(() => { if (step === s) ready = true; }); // chạm quá sớm là bé còn đang nghịch
      say();
      if (s.act) {
        (async () => {
          for (let i = 0; i < 4 && mine(); i++) {
            if (i) { if (can) explain(); say(); } // bé để yên: nói lại, lần này có tiếng Việt
            let p; while (p !== saying) { await quiet(); p = saying; await wait(IDLE); }
          }
        })();
        await over;
      } else await Promise.race([(async () => { await wait(s.track ? 4200 : 2200); await quiet(); await wait(600); })(), over]);
      step = null;
      if (!ctx.alive) break;
    }
    if (ctx.alive && !(last && last.act)) root.Sound.stop(); // bước cuối do bé làm thì để trò chơi nói tiếp
    await wait(60); // giữ lớp phủ thêm chút để cú chạm không lọt xuống dưới
    ctx.teaching = false; ctx.root.classList.remove("teaching");
    layer.remove();
    return both;
  }

  // steps: hàm trả về các bước theo tình huống lúc đó. then: việc làm sau khi chỉ xong (thường là hỏi lại câu đang hỏi).
  async function first(app, ctx, key, steps, then) {
    const run = async asked => {
      const list = ctx.alive && !ctx.teaching ? steps().filter(Boolean) : [];
      if (!list.length) return false;
      const heard = await coach(ctx, list, asked), shown = !!list[list.length - 1].track;
      if (!ctx.alive) return false;
      app.state.told[key] = 1; app.save(); // nhớ ngay, kẻo bé làm nhanh quá thì nét chữ sau lại chỉ thêm lần nữa
      if (shown && !heard && viet(ctx.settings)) watch(); // bàn tay làm mẫu xong mà bé vẫn ngồi yên thì chỉ lại, có tiếng Việt
      if (shown && !await talk("line-yourturn", 200)) return ctx.alive; // bé đã bắt tay vào làm, đừng nói chen
      if (ctx.alive && then) then();
      return ctx.alive;
    };
    const help = () => run(true);
    function watch() {
      let busy = false;
      ctx.root.addEventListener("pointerdown", () => { busy = true; }, { once: true });
      wait(LOST).then(() => { if (!busy && ctx.alive && !ctx.teaching && ctx.help === help) help(); });
    }
    ctx.help = help; ctx.coach = () => run();
    if (!app.state.told[key]) await run();
  }

  // Câu lệnh tiếng Anh ở đầu ván, khi bé đã được chỉ trò này rồi. Mỗi màn chỉ nói một lần.
  // Bé 3–4 tuổi chưa từng nghe câu lệnh đó kèm nghĩa thì lần này có tiếng Việt đi cùng.
  function open(ctx, key, vi = key) {
    const line = CUE[vi], new3 = ctx.little && viet(ctx.settings) && !ctx.told["cue-" + line];
    if (!ctx.told[key] || ctx.cued.has(line)) return [];
    ctx.cued.add(line);
    if (new3) ctx.told["cue-" + line] = 1;
    return ["line-" + line, 250, ...(new3 ? ["vi-" + vi, 250] : [])];
  }

  // Chọn sai lần đầu của mỗi câu hỏi thì có "Try again!"; sai tiếp thì chỉ đọc lại câu hỏi cho khỏi dài.
  const again = slips => slips === 1 ? ["line-tryagain", 250] : [];

  // Lời nhắn ngoài lúc chơi (chợ, làng, mở quà, bài còn khóa…). Trả về các phần để đưa vào talk().
  // Lời nhắn thường: lần đầu có cả hai thứ tiếng, sau đó chỉ còn tiếng Anh.
  function tell(app, key) {
    const { settings, told } = app.state, en = CUE[key] ? ["line-" + CUE[key]] : [];
    if (!viet(settings)) return en;
    if (ALWAYS.has(key)) return ["vi-" + key];
    if (told["say-" + key]) return en;
    told["say-" + key] = 1; app.save();
    return [...en, ...(en.length ? [250] : []), "vi-" + key];
  }
  // Chữ hiện trên màn hình của một lời nhắn. line: câu tiếng Anh dùng khi lời nhắn đó không có câu riêng.
  const text = (app, key, line) => viet(app.state.settings) ? TEXT[key] : LINES[CUE[key] || line];

  root.Guide = { coach, first, open, again, tell, text };
})(window);
