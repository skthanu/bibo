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

  function page({ state, data, today, topicOf, wordOf, back, changed, reset }) {
    const P = root.Progress, all = Object.keys(wordOf), known = all.filter(id => id in state.words);
    const minutes = Math.round((state.days[today] || 0) / 60);
    const week = Array.from({ length: 7 }, (_, i) => Math.round((state.days[today - 6 + i] || 0) / 60));
    const sum = week.reduce((x, y) => x + y, 0);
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
      h("input.switch", { type: "checkbox", role: "switch", checked: state.settings[key], disabled: !!off, onchange: e => flip(key, e.target) }));

    async function flip(key, box) {
      if (key === "record" && box.checked) {
        try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(t => t.stop()); }
        catch (e) {
          box.checked = false;
          box.closest("label").querySelector("small").textContent = "Trình duyệt chưa cho dùng micro. Bấm biểu tượng ổ khóa cạnh địa chỉ trang, cho phép micro rồi bật lại.";
          return;
        }
      }
      state.settings[key] = box.checked;
      changed();
    }

    const limit = h("select", { onchange: e => { state.settings.limit = +e.target.value; changed(); } },
      [[10, "10 phút"], [15, "15 phút"], [20, "20 phút"], [30, "30 phút"], [0, "Không giới hạn"]]
        .map(([v, text]) => h("option", { value: v, selected: v === state.settings.limit }, text)));

    const wipe = h("button.plain.danger", {
      onclick: () => {
        if (wipe.dataset.sure) return reset();
        wipe.dataset.sure = 1;
        wipe.textContent = "Bấm lần nữa để xóa hết sticker và tiến độ";
      },
    }, "Xóa tiến độ, học lại từ đầu");

    return h("div.parents", {},
      h("header", {}, h("button.plain", { onclick: back }, "Về màn hình của bé"), h("h1", {}, "Góc bố mẹ")),
      h("p.lead", {}, known.length
        ? `Bé đã gặp ${known.length} trên ${all.length} từ. Hôm nay chơi ${minutes} phút, 7 ngày qua ${sum} phút.`
        : `Bé chưa học bài nào. Mỗi bài có 4–5 từ và dài vài phút, bắt đầu ở bậc thang dưới cùng.`),

      latest && h("section", {}, h("h2", {}, "Nói với bé hôm nay"),
        h("p", {}, "Nghe tiếng Anh từ người thân, trong lúc sinh hoạt, giúp bé nhớ lâu hơn bất kỳ ứng dụng nào. Thử những câu của bài gần nhất:"),
        h("ul.phrases", {}, latest.map(w => h("li", {}, pic(w.id), h("span", {}, h("b", { lang: "en" }, w.say), h("small", {}, w.vi)), listen(w.id + "-say", w.say))))),

      hard.length > 0 && h("section", {}, h("h2", {}, "Từ bé hay nhầm"),
        h("ul.phrases", {}, hard.map(id => h("li", {}, pic(id), h("span", {}, h("b", { lang: "en" }, wordOf[id].en), h("small", {}, `${wordOf[id].vi}, nhầm ${state.words[id].miss} lần`)), listen(id, wordOf[id].en))))),

      h("section", {}, h("h2", {}, "Theo chủ đề"),
        h("ul.topics", {}, data.topics.map(t => {
          const ws = t.lessons.flat(), met = ws.filter(w => w.id in state.words).length, firm = ws.filter(w => (state.words[w.id] || {}).box >= 4).length;
          return h("li", { style: { ...tint(t.color), "--met": met / ws.length, "--firm": firm / ws.length } },
            h("span", {}, t.vi), h("span.meter", { "aria-hidden": "true" }), h("span", {}, `${met}/${ws.length} từ` + (firm ? `, nhớ chắc ${firm}` : "")));
        }))),

      h("section", {}, h("h2", {}, "Cài đặt"),
        h("label.setting", {}, h("span", {}, h("b", {}, "Thời gian chơi mỗi ngày"), h("small", {}, "Hết giờ, nghé Bô đi ngủ. Bài đang học dở vẫn được học xong.")), limit),
        toggle("record", "Thu giọng bé rồi phát lại", "Bé nghe lại chính giọng mình ở phần nói theo. Giọng thu không được lưu hay gửi đi đâu.",
          !root.Sound.canRecord() && "Trình duyệt này không thu được giọng. Bé vẫn nói theo bình thường."),
        toggle("vi", "Hiện nghĩa tiếng Việt", "Chữ nhỏ dưới từ mới, để người lớn đi cùng bé."),
        toggle("slow", "Đọc chậm hơn", "Dành cho bé mới làm quen."),
        wipe),

      h("section", {}, h("h2", {}, "Bé học thế nào"),
        h("p", {}, "Mỗi từ mới được hỏi lại ngay trong bài, rồi sau 1, 2, 4, 8, 16 và 30 ngày. Khi có từ tới hạn, chiếc giỏ hiện ở góc trên màn hình của bé. Bé chọn sai thì được nghe tên hình vừa chọn và thử lại, không bị trừ điểm."),
        h("p", {}, "Mỗi ngày một bài và một lần mở giỏ là đủ. Tiến độ chỉ lưu trên máy này, trong trình duyệt này.")));
  }

  root.Parents = { gate, page };
})(window);
