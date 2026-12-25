// Hồ sơ từng bé trên máy này: { id, name, pic, age, face, tone }. face, tone: hình và màu nền bé tự chọn (chưa chọn thì dùng pic). age là 3 (bé 3–4 tuổi) hoặc 5 (bé 5–6 tuổi), chưa có thì app hỏi một lần. Mỗi bé một ngăn lưu riêng: từ đã học, lúa, làng, cài đặt không dính tới nhau.
(function (root) {
  const LIST = "bibo-kids", MAX = 6;
  const PICS = ["animals-cat", "animals-rabbit", "treasure-lion", "treasure-unicorn", "treasure-dinosaur", "treasure-penguin", "animals-dog", "treasure-elephant", "treasure-monkey", "treasure-butterfly", "toys-robot", "toys-teddy"];
  const TONES = ["#E4F5FF", "#FFE169", "#FFC2D8", "#C9EFA6", "#D9D0FF", "#FFD0A8", "#9FE6EE", "#FF9A94"];
  const mem = {}; // trình duyệt ở chế độ riêng tư không cho lưu thì vẫn chơi được trong lượt này

  function get(k) { try { const v = localStorage.getItem(k); if (v !== null) return v; } catch (e) { /* xem mem */ } return k in mem ? mem[k] : null; }
  function put(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* xem mem */ } }
  function drop(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) { /* xem mem */ } }

  function load() {
    try {
      const d = JSON.parse(get(LIST));
      if (d && Array.isArray(d.kids) && d.kids.length && d.kids.every(k => Number.isInteger(k.id) && typeof k.name === "string" && PICS.includes(k.pic))) return d;
    } catch (e) { /* chưa có danh sách */ }
    return { kids: [{ id: 1, name: "Bé", pic: PICS[0] }], last: 1, fixed: null };
  }
  const data = load();
  const save = () => put(LIST, JSON.stringify(data));
  // Bé đầu tiên giữ ngăn "bibo" cũ, để tiến độ có từ trước không mất.
  const slot = id => id === 1 ? "bibo" : "bibo-" + id;
  const find = id => data.kids.find(k => k.id === id);

  root.Kids = {
    PICS, TONES, MAX, all: () => data.kids,
    current: () => find(data.fixed) || find(data.last) || data.kids[0],
    fixed: () => find(data.fixed) ? data.fixed : null,
    asks: () => data.kids.length > 1 && !find(data.fixed), // mở app có cần hỏi "Ai chơi đây" không
    use(id) { data.last = id; save(); },
    fix(id) { data.fixed = id; if (id) data.last = id; save(); },
    add(name, pic) { const id = Math.max(0, ...data.kids.map(k => k.id), data.top || 0) + 1; data.top = id; data.kids.push({ id, name, pic }); save(); return id; },
    edit(id, name, pic) { Object.assign(find(id), { name, pic }); save(); },
    // Hình có thể là nhân vật, thú cưng, kho báu nên phải kiểm lại kẻo hiện hình hỏng.
    face: k => /^(cast|mate|treasure|animals|toys)-[a-z]+$/.test(k.face || "") ? k.face : k.pic,
    tone: k => TONES.includes(k.tone) ? k.tone : TONES[0],
    dress(id, face, tone) { Object.assign(find(id), { face, tone }); save(); },
    setAge(id, age) { find(id).age = age; save(); },
    remove(id) { if (data.kids.length < 2) return; data.kids.splice(data.kids.indexOf(find(id)), 1); drop(slot(id)); root.Voice.wipe(id).catch(() => {}); if (data.fixed === id) data.fixed = null; if (data.last === id) data.last = data.kids[0].id; save(); },
    read: id => get(slot(id)), write: (id, text) => put(slot(id), text),
  };
})(window);
