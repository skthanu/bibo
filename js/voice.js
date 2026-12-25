// Giọng bé: cất các bản thu ngay trên máy này (IndexedDB) để bố mẹ nghe lại. Không gửi đi đâu.
// Mỗi từ, mỗi câu giữ lần thu đầu tiên và vài lần mới nhất, để nghe ra bé tiến bộ thế nào mà không đầy máy.
(function (root) {
  const LAST = { word: 3, talk: 2 }; // số lần mới nhất được giữ
  const QUIET = .012; // nhỏ hơn mức này thì gần như bé chưa nói gì
  let opening = null, line = Promise.resolve();
  const ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

  function db() {
    return opening || (opening = new Promise((ok, no) => {
      const r = indexedDB.open("bibo-voice", 1);
      r.onupgradeneeded = () => { r.result.createObjectStore("takes", { keyPath: "id", autoIncrement: true }).createIndex("kid", "kid"); r.result.createObjectStore("sounds"); };
      r.onsuccess = () => ok(r.result);
      r.onerror = r.onblocked = () => { opening = null; no(r.error); };
    }));
  }
  // work(bản ghi, tiếng) chạy trong một lượt ghi; chỉ coi là xong khi máy đã ghi hẳn.
  async function change(work) {
    const t = (await db()).transaction(["takes", "sounds"], "readwrite"), over = new Promise((ok, no) => { t.oncomplete = ok; t.onabort = t.onerror = () => no(t.error); });
    const [out] = await Promise.all([work(t.objectStore("takes"), t.objectStore("sounds")), over]);
    return out;
  }
  const all = async kid => ask((await db()).transaction("takes").objectStore("takes").index("kid").getAll(kid));

  // Đoạn to nhất trong bản thu, để báo bố mẹ những lần bé im lặng. null: không đo được.
  async function loudness(bytes) {
    try {
      const Off = root.OfflineAudioContext || root.webkitOfflineAudioContext, sound = await new Promise((ok, no) => { const p = new Off(1, 1, 44100).decodeAudioData(bytes.slice(0), ok, no); if (p) p.then(ok, no); });
      const x = sound.getChannelData(0), n = Math.round(sound.sampleRate * .06);
      let top = 0;
      for (let i = 0; i + n <= x.length; i += n) { let sum = 0; for (let k = i; k < i + n; k++) sum += x[k] * x[k]; top = Math.max(top, Math.sqrt(sum / n)); }
      return { loud: top, secs: Math.round(sound.duration * 10) / 10 };
    } catch (e) { return { loud: null, secs: null }; }
  }

  // item: { key, kind: "word" | "talk", en, vi, pic, model: mã tiếng mẫu }
  function keep(kid, item, blob) {
    const job = async () => {
      const bytes = await blob.arrayBuffer(), size = await loudness(bytes); // cất dạng byte: Safari đời cũ làm hỏng Blob
      await change(async (takes, sounds) => {
        const id = await ask(takes.add({ ...item, ...size, kid, at: Date.now(), heard: false }));
        await ask(sounds.put({ bytes, type: blob.type }, id));
        const same = (await ask(takes.index("kid").getAll(kid))).filter(t => t.key === item.key).sort((a, b) => a.id - b.id);
        for (const t of same.slice(1, -(LAST[item.kind] || 3))) { takes.delete(t.id); sounds.delete(t.id); }
      });
    };
    return line = line.then(job, job);
  }

  root.Voice = {
    QUIET, keep, list: async kid => (await all(kid)).sort((a, b) => b.id - a.id),
    async url(id) { const s = await ask((await db()).transaction("sounds").objectStore("sounds").get(id)); return s ? URL.createObjectURL(new Blob([s.bytes], { type: s.type })) : null; },
    heard: ids => change(async takes => { for (const id of ids) { const t = await ask(takes.get(id)); if (t) takes.put({ ...t, heard: true }); } }),
    drop: ids => change(async (takes, sounds) => { for (const id of ids) { takes.delete(id); sounds.delete(id); } }),
    wipe: async kid => { const ids = (await all(kid)).map(t => t.id); await root.Voice.drop(ids); },
    usable: () => !!root.indexedDB && root.Sound.canRecord(),
    // Nhờ trình duyệt đừng tự dọn dữ liệu khi máy đầy.
    settle() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* không có thì thôi */ } },
  };
})(window);
