// Sức khỏe và tuổi của Bô và các thú cưng (m là state của bé hoặc một con trong state.pets): sáu mức no, khát, vệ sinh, sạch, tỉnh ngủ, vui đều vơi dần.
// Chỉ có tính toán, không đụng tới màn hình. Bô không bao giờ ốm hay biến mất: bé nghỉ mấy hôm thì Bô chỉ nhớ và đói.
(function (root) {
  const RATE = { food: 10, drink: 10, potty: 5, clean: 4, sleep: 3.5, fun: 6 }; // mỗi phút đang chơi vơi đi bao nhiêu phần trăm
  const START = { food: 42, drink: 47, potty: 80, clean: 72, sleep: 88, fun: 62 }, NEW = { food: 42, drink: 47 }; // NEW: bé vừa học xong cách chăm thì Bô cần ngay để bé làm thử (việc khác: 45)
  const LOW = 50, FULL = 92, ACTIVE = 8, AWAY = 15, SLACK = 20; // dưới LOW thì Bô đòi; tối đa ACTIVE phút tính là đang chơi; quá AWAY phút là bé vắng nhà: vơi chậm, không quá SLACK
  const PRICE = { food: 8, drink: 5, clean: 6, bake: 15 };
  const GIVES = { food: 26, drink: 35, bake: 45 };
  const AGES = [0, 8, 25, 60, 120], MATE_AGES = [0, 5, 15, 35, 70]; // chăm đủ bấy nhiêu lần thì lớn thêm một cấp; thú cưng lớn nhanh hơn Bô
  const GIFT = 50, MATE_GIFT = 30, CALM = .5; // lúa tặng khi lớn; thú cưng vơi chậm bằng nửa Bô để bé nuôi được vài con
  const SIZE = [.74, .83, .91, 1, 1.08];

  // open: những mức bé đã học từ để chăm (xem path.js). Mức chưa mở để null: không vơi, Bô không đòi.
  function tick(s, open, now = Date.now(), night = new Date(now).getHours() >= 19) {
    if (!s.pet) { s.pet = { ...START }; s.petAt = now; }
    const min = Math.max(0, (now - (s.petAt || now)) / 60000), on = min > AWAY ? 0 : Math.min(min, ACTIVE), off = min - on;
    s.petAt = now;
    for (const k of Object.keys(RATE)) {
      if (!open.includes(k)) { s.pet[k] = null; continue; }
      if (s.pet[k] == null) { s.pet[k] = NEW[k] || 45; continue; }
      const r = RATE[k] * (s.kind ? CALM : 1) * (k === "sleep" && night ? 2 : 1);
      let v = Math.max(4, s.pet[k] - r * on);
      if (off) v = Math.min(v, Math.max(SLACK, v - r * off / 60));
      s.pet[k] = v;
    }
    return s.pet;
  }
  const give = (s, k, n) => { if (s.pet[k] != null) s.pet[k] = Math.min(100, s.pet[k] + n); };
  const lowest = s => Object.keys(RATE).filter(k => s.pet[k] != null && s.pet[k] < LOW).sort((a, b) => s.pet[a] - s.pet[b])[0] || null;

  const agesOf = s => s.kind ? MATE_AGES : AGES, giftOf = s => s.kind ? MATE_GIFT : GIFT;
  const age = s => agesOf(s).filter(n => s.love >= n).length - 1;
  // Đã đi được bao nhiêu phần đường tới lần lớn kế tiếp; null là đã lớn hết cỡ.
  const growth = s => { const a = age(s); const list = agesOf(s); return a === list.length - 1 ? null : (s.love - list[a]) / (list[a + 1] - list[a]); };
  // Thú cưng mới mua về.
  const adopt = kind => ({ kind, love: 0, pet: null, petAt: 0, need: null, wish: null, needAt: 0, needs: 0 });

  root.Pet = { tick, give, lowest, age, growth, agesOf, giftOf, adopt, RATE, LOW, FULL, PRICE, GIVES, AGES, MATE_AGES, SIZE };
})(window);
