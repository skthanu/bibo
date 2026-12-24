// Sức khỏe và tuổi của Bô, như nuôi một con thú: sáu mức no, khát, vệ sinh, sạch, tỉnh ngủ, vui đều vơi dần.
// Chỉ có tính toán, không đụng tới màn hình. Bô không bao giờ ốm hay biến mất: bé nghỉ mấy hôm thì Bô chỉ nhớ và đói.
(function (root) {
  const RATE = { food: 10, drink: 10, potty: 5, clean: 4, sleep: 3.5, fun: 6 }; // mỗi phút đang chơi vơi đi bao nhiêu phần trăm
  const START = { food: 42, drink: 47, potty: 80, clean: 72, sleep: 88, fun: 62 };
  const LOW = 50, FULL = 92, ACTIVE = 8, AWAY = 15, SLACK = 20; // dưới LOW thì Bô đòi; tối đa ACTIVE phút tính là đang chơi; quá AWAY phút là bé vắng nhà: vơi chậm, không quá SLACK
  const PRICE = { food: 8, drink: 5, clean: 6, bake: 15 };
  const GIVES = { food: 26, drink: 35, bake: 45 };
  const AGES = [0, 8, 25, 60, 120]; // chăm đủ bấy nhiêu lần thì lớn thêm một nấc
  const SIZE = [.74, .83, .91, 1, 1.08];

  function tick(s, now = Date.now(), night = new Date(now).getHours() >= 19) {
    if (!s.pet) { s.pet = { ...START }; s.petAt = now; }
    const min = Math.max(0, (now - (s.petAt || now)) / 60000), on = min > AWAY ? 0 : Math.min(min, ACTIVE), off = min - on;
    s.petAt = now;
    for (const k of Object.keys(RATE)) {
      const r = RATE[k] * (k === "sleep" && night ? 2 : 1);
      let v = Math.max(4, s.pet[k] - r * on);
      if (off) v = Math.min(v, Math.max(SLACK, v - r * off / 60));
      s.pet[k] = v;
    }
    return s.pet;
  }
  const give = (s, k, n) => { s.pet[k] = Math.min(100, s.pet[k] + n); };
  const lowest = s => Object.keys(RATE).filter(k => s.pet[k] < LOW).sort((a, b) => s.pet[a] - s.pet[b])[0] || null;

  const age = s => AGES.filter(n => s.love >= n).length - 1;
  // Đã đi được bao nhiêu phần đường tới lần lớn kế tiếp; null là đã lớn hết cỡ.
  const growth = s => { const a = age(s); return a === AGES.length - 1 ? null : (s.love - AGES[a]) / (AGES[a + 1] - AGES[a]); };

  root.Pet = { tick, give, lowest, age, growth, RATE, LOW, FULL, PRICE, GIVES, AGES, SIZE };
})(window);
