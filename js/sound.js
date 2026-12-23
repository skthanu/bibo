// Tiếng đọc (file mp3) và hiệu ứng nhỏ (tạo bằng Web Audio, không cần file).
(function (root) {
  const voice = new Audio(); // dùng lại một loa duy nhất, iPhone/iPad mới cho tự phát tiếng tiếp theo
  let turn = 0, release = null, ctx = null, rate = 1;

  const wait = ms => new Promise(r => setTimeout(r, ms));

  function playUrl(url, speed) {
    return new Promise(done => {
      let guard;
      const end = () => {
        clearTimeout(guard);
        voice.onended = voice.onerror = null;
        document.body.classList.remove("talking");
        release = null;
        done();
      };
      release = end;
      voice.onended = voice.onerror = end;
      voice.src = url;
      voice.playbackRate = speed;
      guard = setTimeout(end, 9000);
      document.body.classList.add("talking");
      voice.play().catch(end);
    });
  }

  // Giọng đọc có sẵn trong máy, dùng cho chuyện AI soạn (không có tiếng thu trước).
  function englishVoice() {
    const list = root.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : [];
    const liked = /natural|premium|enhanced|samantha|ava|google us|aria|jenny|zira/i;
    return list.sort((a, b) => (liked.test(b.name) - liked.test(a.name)) || (/US/i.test(b.lang) - /US/i.test(a.lang)))[0] || null;
  }
  if (root.speechSynthesis) speechSynthesis.getVoices(); // gọi sớm để trình duyệt nạp danh sách giọng

  function speak(text) {
    return new Promise(done => {
      if (!root.speechSynthesis) return wait(1200 + text.length * 45).then(done);
      const u = new SpeechSynthesisUtterance(text), v = englishVoice();
      const end = () => { clearTimeout(guard); u.onend = u.onerror = null; document.body.classList.remove("talking"); release = null; done(); };
      const guard = setTimeout(end, 3000 + text.length * 130);
      release = end;
      u.lang = "en-US"; if (v) u.voice = v;
      u.rate = rate * .85; u.pitch = 1.1;
      u.onend = u.onerror = end;
      document.body.classList.add("talking");
      speechSynthesis.speak(u);
    });
  }

  function stop() {
    turn++;
    voice.pause();
    if (root.speechSynthesis) speechSynthesis.cancel();
    if (release) release();
  }

  // talk("animals-cat", 300, "animals-cat-say"): đọc lần lượt, số là khoảng nghỉ (ms).
  // Trả về false nếu bị câu khác chen ngang.
  async function talk(...parts) {
    stop();
    const mine = turn;
    for (const p of parts) {
      if (typeof p === "number") await wait(p);
      else if (p.say) await speak(p.say);
      else await playUrl(p.startsWith("blob:") ? p : `audio/${p}.mp3`, p.startsWith("blob:") ? 1 : rate);
      if (mine !== turn) return false;
    }
    return true;
  }

  function tone(freq, at, len, type = "sine", vol = .16, to) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + len + .02);
  }

  const FX = {
    tap: () => tone(420, 0, .08, "sine", .12, 620),
    right: () => { tone(784, 0, .22, "triangle"); tone(1175, .1, .34, "triangle"); },
    wrong: () => tone(260, 0, .22, "sine", .12, 190),
    pop: () => tone(320, 0, .11, "sine", .22, 1150),
    flip: () => tone(520, 0, .07, "triangle", .1, 760),
    star: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .4, "triangle", .15)),
  };

  function fx(name) {
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    FX[name]();
  }

  // Gọi trong lần chạm đầu tiên: trình duyệt chỉ cho phát tiếng sau khi người dùng chạm.
  function unlock() {
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!ctx && AC) ctx = new AC();
    if (ctx && ctx.state === "suspended") ctx.resume();
  }

  // Thu giọng bé rồi trả về địa chỉ tạm trong bộ nhớ. Không lưu, không gửi đi đâu.
  async function record(ms) {
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    try {
      const rec = new MediaRecorder(mic), bits = [];
      rec.ondataavailable = e => bits.push(e.data);
      const stopped = new Promise(r => { rec.onstop = r; });
      rec.start();
      await wait(ms);
      rec.stop();
      await stopped;
      return URL.createObjectURL(new Blob(bits, { type: rec.mimeType }));
    } finally { mic.getTracks().forEach(t => t.stop()); }
  }

  const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && root.MediaRecorder);

  root.Sound = { talk, stop, fx, unlock, record, canRecord, wait, englishVoice, setSlow: on => { rate = on ? .8 : 1; } };
})(window);
