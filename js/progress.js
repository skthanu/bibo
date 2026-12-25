// Bi Bô nhớ bé đã biết gì. Chỉ có tính toán, không đụng tới màn hình, để dễ kiểm thử.
//
// Mỗi từ nằm ở một "bậc" từ 1 đến 6. Trả lời đúng khi tới hạn thì lên bậc và lâu hơn mới hỏi lại;
// trả lời sai thì lùi bậc và mai hỏi lại. Đây là cách ôn ngắt quãng, giúp nhớ lâu.
(function (root) {
  const GAPS = [0, 1, 2, 4, 8, 16, 30]; // số ngày chờ ở mỗi bậc
  const DEFAULTS = { limit: 20, vi: true, guide: true, record: false, slow: false, music: true, hard: null };

  const dayOf = d => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

  const fresh = () => ({ v: 1, words: {}, lessons: {}, days: {}, extra: {}, settings: { ...DEFAULTS },
    rice: 20, items: [], own: {}, worn: {}, scarf: "red", home: null, land: null, goal: null, suit: null, levels: {}, cls: {}, read: {}, sung: {}, beats: {}, traced: {}, aiStories: [],
    need: null, wish: null, needAt: 0, needs: 0, love: 0, // Bô đang cần gì, thèm món gì, lúc nào lại cần, đã cần mấy lần, đã được chăm mấy lần
    pets: [], pet: null, petAt: 0, told: {}, // các mức no, khát… của Bô (xem pet.js), tính lúc nào, đã dặn bé những gì
    who: null, said: {}, say: {}, praise: [], takes: 0, // nhân vật Bô đang biến thành; từ nào nói gần nhất hôm nào; bố mẹ chấm phát âm; từ được khen chưa báo cho bé; số bản thu bố mẹ chưa xem
    tally: {}, // mỗi ngày trả lời đúng, sai mấy câu
    trip: null, trips: 0, won: [] }); // hành trình hôm nay, số hành trình đã xong, kho báu đã có

  function restore(raw) {
    try {
      const s = JSON.parse(raw);
      if (!s || s.v !== 1) return fresh();
      const f = fresh();
      if (s.worn && (s.worn.hat || s.worn.glasses)) s.worn = { head: s.worn.hat ? "clothes-hat" : null, eyes: s.worn.glasses ? "clothes-glasses" : null }; // bản cũ
      return { ...f, ...s, settings: { ...f.settings, ...s.settings } };
    } catch (e) { return fresh(); }
  }

  // Bé vừa học từ này trong một bài.
  function learn(s, id, today) {
    if (!s.words[id]) s.words[id] = { box: 1, due: today + GAPS[1], ok: 0, miss: 0 };
  }

  // Bé vừa trả lời câu hỏi về một từ (chỉ tính lần chạm đầu tiên).
  function answer(s, id, right, today) {
    learn(s, id, today);
    const w = s.words[id], day = s.tally[today] || (s.tally[today] = [0, 0]);
    day[right ? 0 : 1]++;
    if (right) {
      w.ok++;
      if (w.due <= today) { w.box = Math.min(w.box + 1, GAPS.length - 1); w.due = today + GAPS[w.box]; }
    } else {
      w.miss++;
      w.box = Math.max(1, w.box - 1);
      w.due = today + 1;
    }
  }

  const dueWords = (s, today) => Object.keys(s.words)
    .filter(id => s.words[id].due <= today)
    .sort((a, b) => s.words[a].box - s.words[b].box || s.words[a].due - s.words[b].due);

  // Những từ bé hay nhầm: sai từ 2 lần trở lên và chưa lên bậc cao.
  const hardWords = s => Object.keys(s.words)
    .filter(id => s.words[id].miss >= 2 && s.words[id].box <= 3)
    .sort((a, b) => s.words[b].miss - s.words[a].miss);

  // road: thứ tự bài của độ tuổi (xem path.js)
  const nextLesson = (s, road) => road.find(key => !(key in s.lessons)) || null;

  function addSeconds(s, n, today) {
    s.days[today] = (s.days[today] || 0) + n;
    for (const map of [s.days, s.extra, s.tally]) for (const d of Object.keys(map)) if (d < today - 60) delete map[d];
  }

  const isTired = (s, today) => s.settings.limit > 0 &&
    (s.days[today] || 0) >= (s.settings.limit + (s.extra[today] || 0)) * 60;

  // Cho thêm n phút tính từ bây giờ.
  function giveMore(s, n, today) {
    s.extra[today] = Math.max(0, Math.ceil((s.days[today] || 0) / 60) - s.settings.limit) + n;
  }

  root.Progress = { GAPS, dayOf, fresh, restore, learn, answer, dueWords, hardWords, nextLesson, addSeconds, isTired, giveMore };
})(window);
