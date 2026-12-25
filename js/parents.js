// Góc bố mẹ: cổng hỏi phép nhân, tiến độ, gợi ý nói chuyện, cài đặt.
(function (root) {
  const { h, pic, tint, icon } = root.UI;
  const { talk } = root.Sound;

  function gate(open) {
    const a = 6 + Math.floor(Math.random() * 4), b = 3 + Math.floor(Math.random() * 6);
    const input = h("input", { type: "text", inputmode: "numeric", autocomplete: "off", maxlength: 2, "aria-labelledby": "gate-q" });
    const note = h("p.note", { role: "status" });
    const box = h("dialog.gate", {},
      h("form", {
        onsubmit: e => {
          e.preventDefault();
          if (+input.value === a * b) { box.close(); open(); }
          else { note.textContent = "Chưa đúng. Nhập lại kết quả nhé."; input.value = ""; input.focus(); }
        },
      },
        h("h2", {}, "Dành cho bố mẹ"),
        h("label", { id: "gate-q" }, `${a} × ${b} bằng mấy?`), input, note,
        h("div.row", {}, h("button.plain", { onclick: () => box.close() }, "Đóng"), h("button.solid", { type: "submit" }, "Mở"))));
    box.addEventListener("close", () => box.remove());
    document.body.append(box);
    if (box.showModal) box.showModal(); else box.setAttribute("open", "");
    input.focus();
  }

  function page({ age, state, data, today, topicOf, wordOf, back, changed, reset, game, idea, kid, open }) {
    const name = root.Kids.all().find(k => k.id === kid).name, many = root.Kids.all().length > 1;
    const P = root.Progress, all = data.topics.flatMap(t => t.lessons.flat()).map(w => w.id), known = all.filter(id => id in state.words && root.Path.lessonOf[id] in state.lessons);
    const minutes = Math.round((state.days[today] || 0) / 60);
    const listen = (id, text) => h("button.listen", { "aria-label": `Nghe: ${text}`, onclick: () => talk(id) }, icon("speaker"));

    const doneKeys = Object.keys(state.lessons).sort((x, y) => state.lessons[y] - state.lessons[x]);
    let latest = null;
    if (doneKeys.length) {
      const newest = state.lessons[doneKeys[0]], k = doneKeys.filter(x => state.lessons[x] === newest).pop().split("-");
      const t = data.topics.find(x => x.id === k[0]);
      if (t) latest = t.lessons[+k[1]];
    }
    const hard = P.hardWords(state).filter(id => wordOf[id]).slice(0, 6);

    const toggle = (key, title, about, off) => h("label.setting", {}, h("span", {}, h("b", {}, title), h("small", {}, off || about)),
      h("input.switch", { "data-key": key, type: "checkbox", role: "switch", checked: state.settings[key], disabled: !!off, onchange: e => flip(key, e.target) }));

    async function flip(key, box) {
      if (key === "record" && box.checked) {
        const why = await turnOn();
        if (why) { box.checked = false; box.closest("label").querySelector("small").textContent = why; }
        return;
      }
      state.settings[key] = box.checked;
      changed();
    }
    // Bật thu giọng: xin dùng micro ngay lúc bố mẹ đang cầm máy, để bé không phải gặp câu hỏi. Trả về lý do nếu không được.
    async function turnOn() {
      try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(t => t.stop()); }
      catch (e) { return "Trình duyệt chưa cho dùng micro. Bấm biểu tượng ổ khóa cạnh địa chỉ trang, cho phép micro rồi bật lại."; }
      state.settings.record = true; root.Voice.settle(); changed();
      const box = document.querySelector('.switch[data-key="record"]'); if (box) box.checked = true;
      return "";
    }

    const limit = h("select", { onchange: e => { state.settings.limit = +e.target.value; changed(); } },
      [[10, "10 phút"], [15, "15 phút"], [20, "20 phút"], [30, "30 phút"], [0, "Không giới hạn"]]
        .map(([v, text]) => h("option", { value: v, selected: v === state.settings.limit }, text)));

    const wipe = h("button.plain.danger", {
      onclick: () => {
        if (wipe.dataset.sure) return reset();
        wipe.dataset.sure = 1;
        wipe.textContent = `Bấm lần nữa để xóa hết sticker, lúa và làng của ${name}`;
      },
    }, `Xóa tiến độ của ${name}, học lại từ đầu`);

    return h("div.parents", {},
      h("header", {}, h("button.plain", { onclick: back }, "Quay lại làng của bé"), h("h1", {}, "Góc bố mẹ")),
      h("p.lead", {}, known.length
        ? `Hôm nay ${name} chơi ${minutes} phút.`
        : `${name} chưa học bài nào. Mỗi bài có vài từ và dài vài phút, bắt đầu ở bậc thang dưới cùng.`),

      known.length > 0 && root.Report.progress({ age, state, today, name }),

      root.Report.voices({ state, name, kid, changed, turnOn }),

      family({ kid, open }),

      latest && h("section", {}, h("h2", {}, "Nói với bé hôm nay"),
        h("p", {}, "Nghe tiếng Anh từ người thân, trong lúc sinh hoạt, giúp bé nhớ lâu hơn bất kỳ ứng dụng nào. Thử những câu của bài gần nhất:"),
        h("ul.phrases", {}, latest.map(w => h("li", {}, pic(w.id), h("span", {}, h("b", { lang: "en" }, w.say), h("small", {}, w.vi)), listen(w.id + "-say", w.say))))),

      writer({ state, data, wordOf, topicOf, changed, game, idea, today }),

      hard.length > 0 && h("section", {}, h("h2", {}, "Từ bé hay nhầm"),
        h("ul.phrases", {}, hard.map(id => h("li", {}, pic(id), h("span", {}, h("b", { lang: "en" }, wordOf[id].en), h("small", {}, `${wordOf[id].vi}, nhầm ${state.words[id].miss} lần`)), listen(id, wordOf[id].en))))),

      age > 3 && h("section", {}, h("h2", {}, "Lớp học nâng cao"),
        h("p", {}, `Mở sau ${root.Path.CLASS_AFTER} bài đầu của lộ trình. Trong mỗi chủ đề, bé học thẻ từ trước, nghe Bô thuyết trình rồi mới làm các bài hỏi cả câu.`),
        h("p", {}, "Bảy chủ đề cho bé đã đọc được từ và nói được câu. Mỗi chủ đề có 13 dạng bài và 2 đến 4 bài thuyết trình. Giáng sinh và Bãi biển theo sát bài bé học ở lớp."),
        h("ul.topics", {}, root.Class.UNITS.map(u => {
          const log = state.cls[u.id] || {}, all = root.Class.STATIONS.length, done = root.Class.doneIn({ state }, u), spoke = u.talks.filter((_, i) => (log["talk" + i] || {}).step >= 4).length;
          return h("li", { style: { ...tint(u.color), "--met": done / all, "--firm": root.Class.starsIn({ state }, u) / all / 3 } },
            h("span", {}, u.vi), h("span.meter", { "aria-hidden": "true" }), h("span", {}, `${done}/${all} bài` + (spoke ? `, ${spoke} thuyết trình` : "")));
        }))),

      lessons({ age, state, today, changed, game }),

      h("section", {}, h("h2", {}, "Theo chủ đề"),
        h("ul.topics", {}, data.topics.map(t => {
          const ws = t.lessons.flat(), met = ws.filter(w => w.id in state.words).length, firm = ws.filter(w => (state.words[w.id] || {}).box >= 4).length;
          return h("li", { style: { ...tint(t.color), "--met": met / ws.length, "--firm": firm / ws.length } },
            h("span", {}, t.vi), h("span.meter", { "aria-hidden": "true" }), h("span", {}, `${met}/${ws.length} từ` + (firm ? `, nhớ chắc ${firm}` : "")));
        }))),

      h("section", {}, h("h2", {}, many ? `Cài đặt cho ${name}` : "Cài đặt"),
        h("label.setting", {}, h("span", {}, h("b", {}, "Thời gian chơi mỗi ngày"), h("small", {}, "Hết giờ, nghé Bô đi ngủ. Bài đang học dở vẫn được học xong.")), limit),
        toggle("record", "Thu giọng bé", "Bé nói xong được nghe lại giọng mình, bản thu cất trên máy này để bố mẹ nghe ở mục \"Giọng của bé\". Trong nhà Bô có thêm micro để Bô nhại lại lời bé, phần đó không cất lại. Không có gì gửi đi đâu.",
          !root.Sound.canRecord() && "Trình duyệt này không thu được giọng. Bé vẫn nói theo bình thường."),
        age > 3 && toggle("hard", "Bài nâng cao trong hành trình", "Hành trình mỗi ngày dùng bài của Lớp học, các trò chơi hỏi từ khó trước. Tự bật khi bé làm xong bài đầu tiên ở Lớp học."),
        toggle("vi", "Hiện nghĩa tiếng Việt", "Chữ nhỏ dưới từ mới, và lời kể tiếng Việt khi nghe chuyện lần đầu."),
        toggle("guide", "Lời dặn tiếng Việt", "Bô dặn cách chơi bằng tiếng Việt khi bé cần. Tắt thì Bô chỉ dặn bằng tiếng Anh. Muốn bé nghe 100% tiếng Anh thì tắt cả hai mục này."),
        toggle("music", "Nhạc nền", "Nhạc nhẹ ở làng và trong trò chơi, tự nhỏ lại khi có tiếng đọc."),
        toggle("slow", "Đọc chậm hơn", "Dành cho bé mới làm quen."),
        wipe),

      h("section", {}, h("h2", {}, "Bé học thế nào"),
        h("p", {}, "Mỗi từ mới được hỏi lại ngay trong bài, rồi sau 1, 2, 4, 8, 16 và 30 ngày. Khi có từ tới hạn, chiếc giỏ hiện ở góc trên ruộng bậc thang. Bé chọn sai thì được nghe tên hình vừa chọn và thử lại, không bị trừ điểm."),
        h("p", {}, "Nút đỏ ở giữa màn hình làng dẫn bé đi hết hành trình của ngày: một bài học, hai trò chơi, một chuyện hoặc trò tô màu, ca hát, đều dùng từ bé đã học, cuối cùng là mở kho báu. Đi hết khoảng 15 phút, mai có hành trình mới."),
        h("p", {}, "Các trò chơi cũng hỏi lại từ tới hạn. Lúa kiếm được tiêu ở chợ (nhân vật cho Bô biến thành, đồ cho làng, đồ cho Bô mặc, nhà mới, vùng đất mới) và trong nhà Bô (cho ăn, làm bánh). Lúa không mua được bằng tiền thật."),
        h("p", {}, "Nghé Bô lúc thì đói, lúc buồn ngủ, mắc vệ sinh hay lấm bẩn. Bé nhìn mặt, nghe Bô nói rồi chăm Bô, nhờ đó quen với câu tiếng Anh sinh hoạt hằng ngày. Bé học từ nào rồi thì Bô mới đòi món đó, việc đó. Bô không ốm, không giận khi bé vắng nhà."),
        h("p", {}, age > 3 ? "Vào trò mới, Bô dặn bằng một câu tiếng Anh ngắn kèm bàn tay chỉ. Bé để yên một lúc hoặc bấm nút ? thì mới có tiếng Việt. Trò luật dài thì lần đầu vẫn dặn cả hai thứ tiếng." : "Vào trò mới, Bô dặn bằng một câu tiếng Anh ngắn rồi tới tiếng Việt, kèm bàn tay chỉ. Các lần sau chỉ còn câu tiếng Anh; bé quên thì bấm nút ? để nghe lại tiếng Việt."),
        h("p", {}, "Bô dùng đi dùng lại khoảng mười câu lệnh, bố mẹ nói với bé hằng ngày thì bé càng mau thuộc: Listen! Tap here! Listen and tap! Find it! Choose one! Count and tap! Move your finger! Your turn! Try again!"),
        h("p", {}, "Chuyện nghe lần đầu có kèm tiếng Việt, nghe lại thì chỉ còn tiếng Anh; bé quên thì bấm lá cờ để nghe nghĩa. Bài hát có ba tốc độ: rùa, thỏ, tên lửa. Bé được hai sao trở lên thì nên thử tốc độ kế tiếp."),
        h("p", {}, "Mỗi ngày một bài mới rồi chơi tùy thích trong giờ cho phép là đủ. Tiến độ chỉ lưu trên máy này, trong trình duyệt này.")));
  }

  /* ----- Lộ trình bài học: bé đã biết sẵn bài nào thì bố mẹ đánh dấu cho qua ----- */
  function lessons({ age, state, today, changed, game }) {
    const Path = root.Path, gifts = Path.rewards(age), list = h("ol.path-list");
    function draw() {
      const next = game.nextLesson();
      list.replaceChildren(...Path.road(age).map((key, i) => {
        const { t, words } = Path.LESSONS[key], done = key in state.lessons, opens = gifts[key].map(id => game.feature(id).vi);
        return h("li" + (done ? ".done" : key === next ? ".now" : ""), { "data-key": key, style: tint(t.color) }, h("b", {}, `Bài ${i + 1}`),
          h("span", {}, h("span", { lang: "en" }, words.map(w => w.en).join(", ")), h("small", {}, t.vi + (opens.length ? `. Mở: ${opens.join(", ")}` : ""))),
          done ? h("small", {}, "Đã học " + root.Report.dateOf(state.lessons[key]).text) : h("button.plain", { onclick: () => { for (const w of words) root.Progress.learn(state, w.id, today); state.lessons[key] = today; changed(); draw(); } }, "Bé đã biết"));
      }));
    }
    draw();
    return h("section", {}, h("h2", {}, "Lộ trình học"),
      h("p", {}, "Học trước, chơi sau: trò chơi, chuyện và việc chăm Bô chỉ mở khi bé đã học hết các từ dùng tới, và không bao giờ hỏi từ bé chưa học. Bé biết sẵn bài nào rồi thì bấm \"Bé đã biết\" để khỏi học lại; mai Bô vẫn hỏi ôn những từ đó."),
      h("details.path-box", {}, h("summary", {}, `Xem ${Path.road(age).length} bài`), list));
  }

  /* ----- Hồ sơ các bé trên máy này ----- */
  function family({ kid, open }) {
    const K = root.Kids, list = h("ul.family");
    const add = h("button.solid", { onclick: () => {
      const used = K.all().map(k => k.pic), id = K.add(`Bé ${K.all().length + 1}`, K.PICS.find(p => !used.includes(p)));
      draw(); const box = list.querySelector(`[data-kid="${id}"] input`); box.focus(); box.select();
    } }, "Thêm bé");
    const owner = h("select", { onchange: e => K.fix(+e.target.value || null) }), device = h("label.setting", {}, h("span", {}, h("b", {}, "Máy này dành cho"), h("small", {}, "Chọn một bé thì mở app là vào thẳng hồ sơ của bé đó.")), owner);
    function row(k) {
      const s = root.Progress.restore(K.read(k.id)), here = k.id === kid;
      const pics = h("div.pic-row", { hidden: true }, K.PICS.map(p => h("button" + (p === K.face(k) ? ".on" : ""), { "aria-label": "Chọn hình này", onclick: () => { K.edit(k.id, k.name, p); K.dress(k.id, p, K.tone(k)); draw(); } }, pic(p))));
      const box = h("input", { type: "text", maxlength: 12, value: k.name, autocomplete: "off", "aria-label": "Tên gọi ở nhà", onchange: () => { K.edit(k.id, box.value.trim() || k.name, k.pic); draw(); } });
      const del = K.all().length > 1 && h("button.plain.danger", { onclick: () => {
        if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = `Bấm lần nữa để xóa hẳn ${k.name}`; return; }
        K.remove(k.id);
        here ? open(K.current().id) : draw();
      } }, "Xóa");
      const ages = h("select.age-pick", { "aria-label": `Tuổi của ${k.name}`, onchange: e => { K.setAge(k.id, +e.target.value); here ? open(k.id) : draw(); } }, !k.age && h("option", { value: 0, selected: true, disabled: true }, "Chọn tuổi"), root.Path.AGES.map(a => h("option", { value: a.age, selected: a.age === k.age }, a.name)));
      return h("li", { "data-kid": k.id }, h("div.kid-row", {}, h("button.kid-pic", { "aria-label": "Đổi hình", style: { "--tone": K.tone(k) }, onclick: () => { pics.hidden = !pics.hidden; } }, pic(K.face(k))),
        h("span", {}, box, h("small", {}, `${Object.keys(s.words).length} từ, ${s.rice} lúa` + (here ? ". Đang mở" : ""))),
        ages, !here && h("button.plain", { onclick: () => open(k.id) }, "Mở hồ sơ"), del), pics);
    }
    function draw() {
      list.replaceChildren(...K.all().map(row));
      add.hidden = K.all().length >= K.MAX;
      device.hidden = K.all().length < 2;
      owner.replaceChildren(h("option", { value: 0 }, "Hỏi mỗi lần mở"), ...K.all().map(k => h("option", { value: k.id, selected: K.fixed() === k.id }, k.name)));
    }
    draw();
    return h("section", {}, h("h2", {}, "Hồ sơ các bé"),
      h("p", {}, `Mỗi bé có sticker, lúa, làng, giờ chơi và cài đặt riêng, không dính tới nhau. Tuổi quyết định thứ tự bài, số từ và độ khó: bé 3–4 tuổi học ${root.Path.road(3).length} bài ngắn, bé 5–6 tuổi học ${root.Path.road(5).length} bài và có thêm Lớp học. Đổi tuổi không mất những gì bé đã học. Hồ sơ chỉ nằm trên máy này, máy khác không thấy.`),
      list, add, device);
  }

  /* ----- Nhờ AI soạn chuyện ----- */
  let drafts = []; // chuyện vừa soạn, chờ bố mẹ duyệt; tắt trang là mất
  function writer({ state, data, wordOf, topicOf, changed, game, idea, today }) {
    const P = root.Progress, AI = root.AI;
    const box = h("textarea", { id: "idea", rows: 2, maxlength: 80, placeholder: "Ví dụ: đi biển, xe cứu hỏa, chú mèo lười" });
    if (typeof idea === "string") box.value = idea;
    const note = h("p.note", { role: "status" }), list = h("div.drafts"), go = h("button.solid", { onclick: start });
    const label = () => { go.textContent = AI.ready() ? "Soạn 3 chuyện" : "Kết nối OpenRouter và soạn 3 chuyện"; };

    function start() {
      if (!AI.canConnect()) { note.textContent = "Phần này chỉ chạy ở bản trên web: skthanu.github.io/bibo"; return; }
      AI.ready() ? write() : AI.connect(box.value).catch(() => { note.textContent = "Trình duyệt này không mở được trang kết nối. Thử Chrome hoặc Safari bản mới."; });
    }
    async function write() {
      if (game.knownWords().filter(w => !["numbers", "care"].includes(topicOf[w.id].id)).length < 8) { note.textContent = "Bé học thêm vài bài nữa rồi quay lại, để chuyện chỉ dùng những từ bé đã biết."; return; }
      go.disabled = true;
      note.textContent = "AI đang soạn, đợi khoảng một phút nhé.";
      try {
        const words = game.knownWords().filter(w => !["numbers", "care"].includes(topicOf[w.id].id));
        const focus = [...new Set([...P.hardWords(state), ...P.dueWords(state, today), ...words.map(w => w.id)])].filter(id => words.includes(wordOf[id])).slice(0, 12).map(id => wordOf[id]);
        drafts = [...await AI.write(box.value, words, focus, wordOf), ...drafts];
        note.textContent = "Xong. Bố mẹ đọc qua rồi chọn chuyện cho bé.";
      } catch (e) { note.textContent = e.message; }
      go.disabled = false;
      label(); draw();
    }
    const said = a => !a ? "" : a.type === "choose" ? `${a.text} ${a.options.map(o => `[${wordOf[o.word].en}] ${o.reply}`).join(" ")}` : a.text;
    function card(s, kept) {
      const drop = () => { if (kept) state.aiStories.splice(state.aiStories.indexOf(s), 1); else drafts.splice(drafts.indexOf(s), 1); changed(); draw(); };
      return h("details.draft", {}, h("summary", {}, h("b", { lang: "en" }, s.title), h("small", {}, s.vi)),
        h("ol", {}, s.scenes.map(c => h("li", {}, h("span", { lang: "en" }, c.text), h("small", {}, c.vi), c.act && h("small", { lang: "en" }, said(c.act))))),
        h("div.row", {},
          h("button.plain", { onclick: () => root.Stories.play(game, s, { preview: () => game.parents() }) }, "Xem thử"),
          !kept && h("button.solid", { onclick: () => { drafts.splice(drafts.indexOf(s), 1); state.aiStories.push(s); state.aiStories.splice(0, Math.max(0, state.aiStories.length - 30)); changed(); draw(); } }, "Cho bé xem"),
          h("button.plain.danger", { onclick: drop }, kept ? "Xóa chuyện" : "Bỏ")));
    }
    function draw() {
      list.replaceChildren(
        ...(drafts.length ? [h("h3", {}, "Chờ bố mẹ duyệt"), ...drafts.map(s => card(s, false))] : []),
        ...(state.aiStories.length ? [h("h3", {}, "Bé đang xem được"), ...state.aiStories.slice().reverse().map(s => card(s, true))] : []));
    }
    label(); draw();
    if (idea && idea.error) note.textContent = idea.error;
    else if (typeof idea === "string" && AI.ready()) setTimeout(write, 0);
    return h("section.writer", {}, h("h2", {}, "Nhờ AI soạn chuyện mới"),
      h("p", {}, "Gõ thứ bé đang thích. AI viết 3 chuyện tương tác bằng những từ bé cần ôn, bố mẹ đọc duyệt rồi bé mới thấy."),
      h("label", { for: "idea" }, h("b", {}, "Ý tưởng")), box,
      h("p", {}, h("small", {}, "Đừng gõ tên thật hay thông tin riêng của bé. Chỉ ý tưởng này và danh sách từ vựng được gửi đi, không gửi giọng nói. Cần tài khoản OpenRouter của người lớn có sẵn ít tiền, mỗi lần soạn tốn chưa tới 100 đồng. Quyền truy cập tự hết sau 1 giờ và không lưu trên máy.")),
      go, note, list,
      !root.Sound.englishVoice() && root.speechSynthesis && h("p", {}, h("small", {}, "Chuyện AI dùng giọng đọc của máy. Nếu bấm Xem thử mà không nghe tiếng, máy chưa có giọng tiếng Anh: vào cài đặt của máy, mục giọng đọc, tải thêm giọng English (US).")));
  }

  root.Parents = { gate, page };
})(window);
