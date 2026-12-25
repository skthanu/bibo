// Tiếng đọc (file mp3) và hiệu ứng nhỏ (tạo bằng Web Audio, không cần file).
(function (root) {
  const voice = new Audio(); // dùng lại một loa duy nhất, iPhone/iPad mới cho tự phát tiếng tiếp theo
  let turn = 0, release = null, ctx = null, rate = 1;
  const hush = on => { document.body.classList.toggle("talking", on); duck(on); };

  const wait = ms => new Promise(r => setTimeout(r, ms));

  function playUrl(url, speed, longest = 9000) {
    return new Promise(done => {
      let guard, over = false;
      const end = () => {
        // Câu bị chen ngang còn báo lỗi muộn (AbortError) sau khi câu mới đã bắt đầu: chỉ được dọn đúng một lần, kẻo xóa nhầm của câu mới.
        if (over) return;
        over = true;
        clearTimeout(guard);
        voice.onended = voice.onerror = null;
        hush(false);
        release = null;
        done();
      };
      release = end;
      voice.onended = voice.onerror = end;
      voice.src = url;
      voice.playbackRate = speed;
      guard = setTimeout(end, longest);
      hush(true);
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
      let over = false;
      const end = () => { if (over) return; over = true; clearTimeout(guard); u.onend = u.onerror = null; hush(false); release = null; done(); };
      const guard = setTimeout(end, 3000 + text.length * 130);
      release = end;
      u.lang = "en-US"; if (v) u.voice = v;
      u.rate = rate * .85; u.pitch = 1.1;
      u.onend = u.onerror = end;
      hush(true);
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
      else await playUrl(p.startsWith("blob:") ? p : `audio/${p}.mp3`, p.startsWith("blob:") ? 1 : rate, p.startsWith("blob:") ? 180000 : 9000);
      if (mine !== turn) return false;
    }
    return true;
  }

  // Hát trọn một bài. ready: đã bắt đầu có tiếng; time(): đang hát tới giây thứ mấy, null nếu không có tiếng.
  function sing(id, seconds) { // id: mã bài, thêm "-2", "-3" cho hai tốc độ nhanh hơn
    stop();
    const mine = turn, started = new Promise(r => voice.addEventListener("playing", r, { once: true }));
    const over = playUrl(`audio/sing-${id}.mp3`, 1, (seconds + 12) * 1000);
    return { ready: Promise.race([started, over, wait(7900)]), time: () => mine === turn && !voice.paused && !voice.ended && voice.currentTime > 0 ? voice.currentTime : null };
  }

  // Phát lại giọng bé với giọng cao, nhanh như thú bông.
  async function squeak(url) {
    stop();
    try {
      const buf = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf; s.playbackRate.value = 1.5; g.gain.value = 1.5;
      s.connect(g).connect(ctx.destination);
      hush(true);
      await new Promise(done => { release = () => { release = null; s.onended = null; try { s.stop(); } catch (e) { /* đã xong */ } done(); }; s.onended = release; s.start(); });
      hush(false);
    } catch (e) { hush(false); await talk(url); }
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
    tick: () => tone(900, 0, .05, "square", .05),
    ding: () => { tone(1568, 0, .7, "sine", .2); tone(3136, 0, .4, "sine", .06); },
    plop: () => { tone(700, 0, .1, "sine", .25, 180); tone(240, .12, .16, "sine", .2, 420); },
    flush: () => hiss(1.5),
    punch: () => { hiss(.16, 1500, 200, .5, .005); tone(190, 0, .16, "sine", .4, 55); },
    jab: () => { hiss(.08, 1900, 500, .3, .004); tone(260, 0, .09, "sine", .25, 90); },
    boom: () => { hiss(1.1, 1100, 60, .6, .01); tone(120, 0, .8, "sine", .45, 32); },
    whoosh: () => hiss(.3, 500, 2600, .16, .1),
    zap: () => { tone(220, 0, 1.1, "sawtooth", .08, 1400); tone(110, 0, 1.1, "square", .05, 700); hiss(1.1, 900, 3800, .16, .2); },
    clap: () => { for (let i = 0; i < 46; i++) clack(i * .045 + Math.random() * .05, .2 * Math.min(1, (46 - i) / 14)); },
    shield: () => { tone(988, 0, .35, "triangle", .2); tone(1480, .03, .4, "sine", .1); },
    morph: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .06, .3, "sawtooth", .05)),
    star: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .4, "triangle", .15)),
  };

  // Một tiếng vỗ tay.
  function clack(at, vol) {
    const n = Math.floor(ctx.sampleRate * .05), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = "bandpass"; f.frequency.value = 900 + Math.random() * 900; f.Q.value = .8; g.gain.value = vol;
    s.connect(f).connect(g).connect(ctx.destination); s.start(ctx.currentTime + at);
  }

  // Tiếng xì, trầm dần (nước xả, gió, tiếng đấm, tiếng nổ).
  function hiss(len, from = 2600, to = 260, vol = .22, rise = .15) {
    const n = Math.floor(ctx.sampleRate * len), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    s.buffer = buf; f.type = "lowpass"; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f).connect(g).connect(ctx.destination); s.start(t);
  }

  function fx(name) {
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    FX[name]();
  }

  /* ----- Nhạc nền: tự soạn, tạo bằng Web Audio. Nhỏ lại mỗi khi có tiếng đọc. ----- */
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  // Mỗi số là một móc đơn (nốt MIDI, 0 là nghỉ); hợp âm đổi mỗi 8 móc.
  const C = [48, 55, 64], Am = [45, 52, 60], F = [41, 53, 57], G = [43, 50, 59];
  const TUNES = {
    village: { bpm: 92, chords: [C, Am, F, G, C, Am, F, C], lead: [76, 0, 79, 0, 76, 0, 72, 0, 74, 0, 76, 74, 72, 0, 0, 0, 69, 0, 72, 0, 74, 0, 76, 0, 74, 0, 0, 0, 0, 0, 67, 0, 76, 0, 79, 0, 81, 0, 79, 0, 76, 0, 74, 76, 72, 0, 0, 0, 69, 0, 72, 0, 74, 0, 72, 0, 72, 0, 0, 0, 0, 0, 0, 0] },
    play: { bpm: 122, chords: [C, Am, F, G, C, Am, G, C], lead: [72, 76, 79, 0, 76, 79, 84, 0, 81, 0, 79, 0, 76, 0, 74, 0, 77, 81, 84, 0, 81, 0, 77, 0, 79, 0, 79, 76, 74, 0, 0, 0, 72, 76, 79, 0, 76, 79, 84, 0, 81, 0, 79, 0, 76, 0, 79, 0, 77, 0, 74, 0, 71, 0, 74, 0, 72, 0, 0, 72, 72, 0, 0, 0] },
    battle: { bpm: 140, drive: 1, chords: [Am, F, G, Am, Am, F, G, C], lead: [69, 0, 69, 72, 76, 0, 72, 0, 77, 0, 76, 74, 72, 0, 69, 0, 71, 0, 71, 74, 79, 0, 74, 0, 76, 0, 72, 0, 69, 0, 0, 0, 81, 0, 81, 79, 76, 0, 72, 0, 77, 0, 77, 76, 72, 0, 77, 0, 79, 0, 74, 0, 71, 74, 79, 0, 84, 0, 79, 76, 72, 0, 0, 0] },
  };
  let band = null, tune = null, allowed = true, step = 0, due = 0;
  function duck(on) { if (band) band.gain.setTargetAtTime(on ? .18 : 1, ctx.currentTime, on ? .04 : .35); }
  function pluck(midi, t, len, vol, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = hz(midi);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(band); o.start(t); o.stop(t + len + .02);
  }
  setInterval(() => {
    if (!ctx || !tune || !allowed || document.hidden || ctx.state !== "running") return;
    if (!band) { band = ctx.createGain(); band.connect(ctx.destination); }
    const T = TUNES[tune], len = 30 / T.bpm;
    if (due < ctx.currentTime) due = ctx.currentTime + .06; // vừa bật hoặc vừa quay lại trang
    while (due < ctx.currentTime + .5) {
      const i = step % T.lead.length, chord = T.chords[i >> 3], k = i % 8;
      if (T.lead[i]) pluck(T.lead[i], due, .55, .034, "triangle");
      if (k === 0) pluck(chord[0], due, .9, .05, "triangle");
      if (k === 4) pluck(chord[1], due, .6, .03, "triangle");
      if (k % 4 === 2) pluck(chord[2], due, .3, .018, "sine");
      if (T.drive && k % 2 === 0) pluck(chord[0], due, .16, .04, "square");
      due += len; step++;
    }
  }, 120);
  function music(name) { if (name === tune) return; tune = name || null; step = 0; due = 0; }

  // Một nốt đàn, dùng cho trò đàn hát.
  function note(midi, at = 0, len = .7) { if (ctx) { tone(hz(midi), at, len, "triangle", .24); tone(hz(midi) * 4, at, len * .3, "sine", .05); } }

  // Gọi trong lần chạm đầu tiên: trình duyệt chỉ cho phát tiếng sau khi người dùng chạm.
  function unlock() {
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!ctx && AC) ctx = new AC();
    if (ctx && ctx.state === "suspended") ctx.resume();
  }

  // Thu giọng bé, stop() trả về { url, blob }: địa chỉ tạm để phát lại và chính bản thu. Không gửi đi đâu.
  async function recorder() {
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true }), off = () => mic.getTracks().forEach(t => t.stop());
    try {
      const rec = new MediaRecorder(mic), bits = [];
      let over = null;
      rec.ondataavailable = e => bits.push(e.data);
      const stopped = new Promise(r => { rec.onstop = r; });
      rec.start();
      return { stop: () => over || (over = (async () => { try { if (rec.state !== "inactive") rec.stop(); await stopped; const blob = new Blob(bits, { type: rec.mimeType }); return { url: URL.createObjectURL(blob), blob }; } finally { off(); } })()) };
    } catch (e) { off(); throw e; }
  }
  async function record(ms) { const r = await recorder(); await wait(ms); return r.stop(); }

  const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && root.MediaRecorder);

  root.Sound = { talk, stop, sing, squeak, fx, unlock, record, recorder, canRecord, wait, englishVoice, music, note, setMusic: on => { allowed = on; }, setSlow: on => { rate = on ? .8 : 1; } };
})(window);
