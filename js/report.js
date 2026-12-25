// Hai mục cho bố mẹ: tiến độ của bé và nghe lại giọng bé.
(function (root) {
  const { h, pic, icon } = root.UI;
  const { talk, stop } = root.Sound;
  const DAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"], SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const dateOf = day => { const d = new Date(day * 86400000); return { week: d.getUTCDay(), text: `${d.getUTCDate()}/${d.getUTCMonth() + 1}` }; };
  const mins = secs => Math.round((secs || 0) / 60);

  /* ----- Tiến độ ----- */
  function progress({ age, state, today, name }) {
    const Path = root.Path, road = Path.road(age), words = road.flatMap(k => Path.LESSONS[k].words.map(w => w.id));
    const lessons = road.filter(k => k in state.lessons), known = words.filter(id => id in state.words && Path.lessonOf[id] in state.lessons), firm = known.filter(id => state.words[id].box >= 4);
    const span = (from, n) => Array.from({ length: n }, (_, i) => from + i), week = span(today - 6, 7), before = span(today - 13, 7);
    const total = days => days.reduce((x, d) => x + mins(state.days[d]), 0), tally = days => days.reduce((x, d) => { const [ok, miss] = state.tally[d] || [0, 0]; return [x[0] + ok, x[1] + miss]; }, [0, 0]);
    const [ok, miss] = tally(week), played = week.filter(d => mins(state.days[d]) > 0).length, now = total(week), old = total(before), fresh = road.filter(k => state.lessons[k] > today - 7).length;
    const tile = (label, value, note) => h("div.stat", {}, h("small", {}, label), h("b", {}, value), h("small", {}, note));

    // 14 ngày gần nhất, mỗi cột một ngày.
    const days = span(today - 13, 14), values = days.map(d => mins(state.days[d])), limit = state.settings.limit, top = Math.max(...values, limit && limit <= Math.max(...values) * 1.6 ? limit : 0, 10);
    const stepOf = top <= 12 ? 5 : top <= 30 ? 10 : top <= 60 ? 20 : 30, max = Math.ceil(top / stepOf) * stepOf, best = values.indexOf(Math.max(...values));
    const line = d => { const [a, b] = state.tally[d] || [0, 0]; return `${DAYS[dateOf(d).week]} ${dateOf(d).text}: ${mins(state.days[d])} phút` + (a + b ? `, đúng ${a}/${a + b} câu` : ""); };
    const tip = h("div.tip", { role: "status", hidden: true });
    const cols = days.map((d, i) => {
      const col = h("button.day-col", { "aria-label": line(d), style: { "--v": values[i] / max } }, h("span.pole", {}, values[i] > 0 && (i === best || i === 13) && h("em", {}, values[i]), h("i")), h("small", {}, SHORT[dateOf(d).week]));
      const show = () => { tip.textContent = line(d); tip.hidden = false; tip.style.setProperty("--x", (i + .5) / 14); };
      for (const e of ["pointerenter", "focus", "click"]) col.addEventListener(e, show);
      for (const e of ["pointerleave", "blur"]) col.addEventListener(e, () => { tip.hidden = true; });
      return col;
    });
    return h("section.report", {}, h("h2", {}, `Tiến độ của ${name}`),
      h("p", {}, now || fresh ? `7 ngày qua ${name} học thêm ${fresh} bài, chơi ${now} phút` + (old ? now === old ? ", bằng tuần trước." : `, ${now > old ? "nhiều" : "ít"} hơn tuần trước ${Math.abs(now - old)} phút.` : ".") : `7 ngày qua ${name} chưa học.`),
      h("div.stats", {},
        tile("Bài đã học", `${lessons.length}/${road.length}`, "theo lộ trình"),
        tile("Từ đã học", `${known.length}/${words.length}`, `nhớ chắc ${firm.length} từ`),
        tile("Trả lời đúng", ok + miss ? Math.round(ok / (ok + miss) * 100) + "%" : "–", ok + miss ? `${ok}/${ok + miss} câu, 7 ngày` : "chưa có câu nào"),
        tile("Ngày có chơi", `${played}/7`, "7 ngày qua")),
      h("h3", {}, "Số phút chơi mỗi ngày, 14 ngày qua"),
      h("div.chart", { role: "group", "aria-label": "Số phút chơi mỗi ngày" },
        h("div.scale", { "aria-hidden": "true" }, span(0, max / stepOf + 1).map(i => h("span", { style: { "--y": i * stepOf / max } }, i * stepOf)), limit > 0 && limit <= max && h("span.limit", { style: { "--y": limit / max } }, h("em", {}, `Giới hạn ${limit} phút`))),
        h("div.cols", {}, cols), tip),
      h("details", {}, h("summary", {}, "Xem bảng số"), h("table", {}, h("thead", {}, h("tr", {}, ["Ngày", "Phút", "Đúng", "Sai"].map(t => h("th", {}, t)))),
        h("tbody", {}, days.slice().reverse().map(d => h("tr", {}, [`${SHORT[dateOf(d).week]} ${dateOf(d).text}`, mins(state.days[d]), ...(state.tally[d] || [0, 0])].map(v => h("td", {}, v))))))),
      h("p", {}, h("small", {}, "\"Nhớ chắc\" là trả lời đúng ở nhiều lần ôn cách nhau nhiều ngày.")));
  }

  /* ----- Nghe lại giọng bé ----- */
  let filter = "new", size = 12;
  function voices({ state, name, kid, changed, turnOn }) {
    const Voice = root.Voice, body = h("div.takes"), box = h("section.voices", {}, h("h2", {}, `Giọng của ${name}`), body);
    let takes = [], playing = null;
    state.takes = 0; changed();

    const when = at => { const d = new Date(at), days = root.Progress.dayOf(new Date()) - root.Progress.dayOf(d); return days === 0 ? `Hôm nay ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` : days === 1 ? "Hôm qua" : `${d.getDate()}/${d.getMonth() + 1}`; };
    // Bấm lần nữa vào nút đang phát thì dừng.
    async function play(b, get, after) {
      const same = playing === b;
      if (playing) { playing.classList.remove("on"); playing = null; stop(); }
      if (same) return;
      playing = b; b.classList.add("on");
      const id = await get();
      if (playing !== b) return;
      if (id) await talk(id);
      if (id && id.startsWith("blob:")) URL.revokeObjectURL(id);
      if (playing === b) { b.classList.remove("on"); playing = null; }
      if (after) after();
    }
    const sound = (cls, label, get, after) => { const b = h("button.hear" + cls, { onclick: () => play(b, get, after) }, icon("speaker"), label); return b; };

    // Gom các lần thu của cùng một từ; group[0] là lần mới nhất.
    function groups() {
      const by = new Map();
      for (const t of takes) by.has(t.key) ? by.get(t.key).push(t) : by.set(t.key, [t]);
      return [...by.values()];
    }
    const sorts = { new: g => !g[0].heard, again: g => (state.say[g[0].key] || [])[0] === "again", all: () => true };

    function row(g) {
      const t = g[0], first = g[g.length - 1], [past, take] = state.say[t.key] || [], verdict = take === t.id ? past : null; // lời chấm gắn với đúng lần thu đã nghe
      const judge = (v, label, mark) => h("button.judge.is-" + v + (verdict === v ? ".on" : ""), { "aria-pressed": verdict === v ? "true" : "false", onclick: () => {
        if (verdict === v) delete state.say[t.key];
        else { state.say[t.key] = [v, t.id]; if (v === "good" && !state.praise.includes(t.key)) state.praise.push(t.key); }
        if (!state.say[t.key] || v !== "good") state.praise = state.praise.filter(k => k !== t.key);
        changed(); mark_(g); draw();
      } }, h("span", { "aria-hidden": "true" }, mark), label);
      const del = h("button.del", { "aria-label": `Xóa bản thu ${t.en}`, onclick: async () => {
        if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = "Bấm lần nữa để xóa"; return; }
        await Voice.drop(g.map(x => x.id)); delete state.say[t.key]; state.praise = state.praise.filter(k => k !== t.key); changed(); load();
      } }, "Xóa");
      return h("li.take" + (t.heard ? "" : ".new"), { "data-key": t.key }, pic(t.pic),
        h("div.take-text", {}, h("b", { lang: "en" }, t.en), h("small", {}, [t.kind === "talk" ? "Cả bài thuyết trình" : t.vi, when(t.at), t.loud !== null && t.loud < Voice.QUIET && "gần như không có tiếng", !verdict && past === "again" && "lần trước cần luyện"].filter(Boolean).join(" · "))),
        h("div.take-play", {}, sound(".mine", "Bé nói", () => Voice.url(t.id), () => mark_(g)), t.model && sound("", "Giọng mẫu", async () => t.model), first !== t && sound("", `Lần đầu (${when(first.at)})`, () => Voice.url(first.id))),
        h("div.take-judge", {}, judge("good", "Đúng rồi", "✓"), judge("again", "Cần luyện", "↻"), del));
    }
    // Đã nghe hoặc đã chấm thì không còn là "chưa nghe"; dòng vẫn nằm yên tới lần vẽ sau để bố mẹ kịp chấm.
    function mark_(g) { const ids = g.filter(t => !t.heard).map(t => t.id); g.forEach(t => { t.heard = true; }); if (ids.length) Voice.heard(ids).catch(() => {}); const li = [...body.querySelectorAll(".take")].find(x => x.dataset.key === g[0].key); if (li) li.classList.remove("new"); }

    let held = []; // các dòng đang hiện, để không biến mất ngay khi vừa nghe xong
    function draw(reset) {
      const list = groups(), count = k => list.filter(sorts[k]).length;
      if (reset) held = list.filter(sorts[filter]).map(g => g[0].key);
      const shown = held.map(k => list.find(g => g[0].key === k)).filter(Boolean);
      const tab = (k, label) => h("button.filter" + (filter === k ? ".on" : ""), { "aria-pressed": filter === k ? "true" : "false", onclick: () => { filter = k; size = 12; draw(true); } }, `${label} (${count(k)})`);
      const empty = { new: "Đã nghe hết bản thu mới.", again: "Chưa có từ nào bố mẹ đánh dấu cần luyện.", all: "" }[filter];
      const wipe = h("button.plain.danger", { onclick: async () => {
        if (!wipe.dataset.sure) { wipe.dataset.sure = 1; wipe.textContent = `Bấm lần nữa để xóa hết giọng đã thu của ${name}`; return; }
        await Voice.wipe(kid); state.say = {}; state.praise = []; changed(); load();
      } }, "Xóa hết bản thu");
      body.replaceChildren(...[
        !state.settings.record && offer(),
        h("p", {}, "App không tự chấm phát âm. Bố mẹ nghe bé nói, so với giọng mẫu rồi bấm chọn: từ \"Cần luyện\" sẽ được Bô cho bé nói lại ở bài sau, từ \"Đúng rồi\" thì bé được Bô khen và tặng lúa."),
        list.length ? h("div.filters", {}, tab("new", "Chưa nghe"), tab("again", "Cần luyện"), tab("all", "Tất cả")) : h("p.note", {}, `Chưa có bản thu nào. ${name} học xong một bài, hoặc chơi trò "Bé nói", là có.`),
        list.length > 0 && (shown.length ? h("ul", {}, shown.slice(0, size).map(row)) : h("p.note", {}, empty)),
        shown.length > size && h("button.plain", { onclick: () => { size += 20; draw(); } }, `Xem thêm ${shown.length - size}`),
        list.length > 0 && wipe,
        h("p", {}, h("small", {}, "Bản thu chỉ nằm trên máy này, không gửi đi đâu. Mỗi từ giữ lần nói đầu tiên và 3 lần mới nhất."))].filter(Boolean));
    }
    const note = h("p.note", { role: "status" });
    const offer = () => h("div.offer", {}, h("p", {}, "Bật thu giọng thì mỗi lần Bô bảo \"Your turn!\", app thu lại lời bé để bố mẹ nghe. Trình duyệt sẽ hỏi xin dùng micro một lần."),
      h("button.solid", { onclick: async () => { const why = await turnOn(); if (why) note.textContent = why; else draw(); } }, "Bật thu giọng bé"), note);

    async function load() {
      try { takes = await Voice.list(kid); } catch (e) { body.replaceChildren(h("p", {}, "Trình duyệt này không cho lưu bản thu (có thể đang ở chế độ ẩn danh).")); return; }
      draw(true);
      if (filter === "new" && !held.length && takes.length) { filter = "all"; draw(true); }
    }
    if (!Voice.usable()) body.replaceChildren(h("p", {}, "Trình duyệt này không thu được giọng. Mở app bằng Chrome hoặc Safari bản mới, ở địa chỉ skthanu.github.io/bibo."));
    else { filter = "new"; size = 12; load(); }
    return box;
  }

  root.Report = { progress, voices, dateOf };
})(window);
