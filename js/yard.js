// Sân làng: Bô, thú cưng, nhân vật và con vật tự đi lại, rủ nhau chơi. Chạm vào sân thì Bô chạy tới đó, chạm vào bạn nào thì Bô chơi với bạn đó.
// Mỗi người trên sân là một "actor": { el, x, y (% của sân), home: chỗ bé đã đặt (nếu có), scene: màn đang chơi, goal: đang đi tới đâu }.
(function (root) {
  const { h, pic } = root.UI;
  const { talk, fx, wait } = root.Sound;
  const LOW = 82; // mép dưới của vùng cỏ, trên thanh nút
  const WALK = .95, RUN = 2.5; // mỗi giây đi được mấy thân mình
  const GONE = {}; // màn chơi bị bỏ dở
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pick = list => list[Math.floor(Math.random() * list.length)];
  const between = (a, b) => a + Math.random() * (b - a);

  function open(app, ctx, land) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, all = [];
    let W = 1, H = 1, last = 0, bo = null, still = false, lately = "";
    const size = () => { W = land.clientWidth || 1; H = land.clientHeight || 1; };
    const unit = () => Math.min(W * .19, H * .17); // một thân mình, tính bằng pixel
    const across = n => n * unit() / W * 100; // n thân mình là bao nhiêu % bề ngang
    const top = () => H > W ? 56 : 64; // cầm dọc thì bãi cỏ cao hơn; không đi lên che cửa nhà
    const inX = (x, a) => { const m = across(a.bo ? .95 : .62); return clamp(x, m, 100 - m); }, inY = y => clamp(y, top(), LOW); // đứng trọn trong màn hình

    function put(a) {
      a.el.style.left = a.x + "%"; a.el.style.top = a.y + "%";
      a.el.style.setProperty("--k", (.55 + (a.y - 42) / 60).toFixed(3));
      a.el.style.zIndex = Math.round(a.y);
    }
    const face = (a, dir) => a.el.style.setProperty("--flip", dir > 0 ? -1 : 1); // hình gốc nhìn sang trái

    function add(el, x, y, more = {}) {
      const a = { el, x, y, scene: null, goal: null, ...more };
      el.classList.add("roam"); all.push(a); put(a);
      if (a.bo) bo = a;
      return a;
    }
    function remove(a) { leave(a); all.splice(all.indexOf(a), 1); a.el.remove(); }
    function halt(a) { if (a.goal) a.goal.end(false); }
    function leave(a) { if (a.scene) a.scene.stop(); halt(a); } // bé cầm lên hoặc gọi đi chỗ khác

    // Đi tới (x, y); trả về false nếu bị gọi đi chỗ khác giữa chừng.
    function go(a, x, y, speed = WALK, exact = false) { // exact: đúng chỗ bé đã đặt, kể cả ngoài vùng cỏ
      halt(a);
      if (!exact) { x = inX(x, a); y = inY(y); }
      if (calm) { a.x = x; a.y = y; put(a); return Promise.resolve(true); }
      a.el.classList.add("walking"); a.el.classList.toggle("running", speed > 1.6);
      return new Promise(done => { a.goal = { x, y, speed, end(ok) { a.goal = null; a.el.classList.remove("walking", "running"); done(ok); } }; });
    }

    function frame(now) {
      if (!ctx.alive) return;
      const dt = Math.min((now - (last || now)) / 1000, .05);
      last = now;
      for (const a of all) {
        const g = a.goal;
        if (!g) continue;
        const dx = (g.x - a.x) / 100 * W, dy = (g.y - a.y) / 100 * H, far = Math.hypot(dx, dy), step = g.speed * unit() * dt;
        if (Math.abs(dx) > 3) face(a, dx);
        if (far <= step) { a.x = g.x; a.y = g.y; put(a); g.end(true); continue; }
        a.x += (g.x - a.x) * step / far; a.y += (g.y - a.y) * step / far;
        put(a);
      }
      requestAnimationFrame(frame);
    }

    /* ----- Các màn chơi ----- */
    // fn(s, ...người chơi) viết như một kịch bản; s.ok(việc) chờ xong việc, và dừng hẳn kịch bản nếu màn đã bị bỏ dở.
    function scene(team, fn) {
      team.forEach(leave);
      const s = { on: true, extra: [] };
      s.ok = async p => { const r = await p; if (!s.on || !ctx.alive) throw GONE; return r; };
      s.prop = el => { s.extra.push(el); land.append(el); return el; };
      const over = new Promise(r => { s.stop = () => { if (!s.on) return; s.on = false; for (const a of team) { a.scene = null; halt(a); a.el.classList.remove("joy", "dance", "kick"); } s.extra.forEach(e => e.remove()); r(); }; });
      team.forEach(a => { a.scene = s; });
      fn(s, ...team).catch(e => { if (e !== GONE) throw e; }).then(() => { s.stop(); team.forEach(back); });
      return over;
    }
    // Đồ vật bé đã đặt thì chơi xong tự về chỗ cũ.
    const back = a => { if (ctx.alive && a.home && !a.scene && !a.held && a.el.isConnected && (Math.abs(a.x - a.home.x) > 1 || Math.abs(a.y - a.home.y) > 1)) go(a, a.home.x, a.home.y, WALK, true); };

    async function meet(s, a, b, gap = 1.1) {
      const [l, r] = a.x <= b.x ? [a, b] : [b, a], from = inX(0, l), to = inX(100, r), half = Math.min(across(gap), to - from) / 2;
      const x = clamp((a.x + b.x) / 2, from + half, to - half), y = clamp((a.y + b.y) / 2, top() + 5, LOW - 1);
      await s.ok(Promise.all([go(l, x - half, y, RUN), go(r, x + half, y, RUN)]));
      face(l, 1); face(r, -1);
      return [l, r];
    }
    function hearts(s, x, y, what = "ui-heart") {
      for (let i = 0; i < 3; i++) s.prop(h("i.yard-puff", { "aria-hidden": "true", style: { left: x + "%", top: y - 13 + "%", "--x": (i - 1) * 1.9 + "rem", "--d": i * .16 + "s" } }, pic(what)));
    }
    const cheer = (s, team, ms = 1500) => { team.forEach(a => a.el.classList.add("joy")); return s.ok(wait(ms)); };

    const PLAYS = {
      async hug(s, a, b) {
        const [l] = await meet(s, a, b, .95);
        hearts(s, l.x + across(.47), l.y); await cheer(s, [a, b]);
      },
      async chase(s, a, b) {
        for (let i = 0; i < 3; i++) {
          const x = a.x < 50 ? between(68, 90) : between(10, 32), y = between(top() + 3, LOW), away = go(b, x, y, RUN);
          await s.ok(wait(260));
          const hunt = go(a, x + (x > 50 ? -1 : 1) * across(.95), y, RUN * 1.02);
          await s.ok(Promise.all([away, hunt]));
        }
        face(a, b.x - a.x); face(b, a.x - b.x);
        hearts(s, (a.x + b.x) / 2, a.y); await cheer(s, [a, b]);
      },
      async ball(s, a, b) {
        const [l, r] = await meet(s, a, b, 2.7), ball = s.prop(h("i.yard-ball", { "aria-hidden": "true" }, pic("toys-ball")));
        const near = across(.62), spots = [l.x + near, r.x - near], y = l.y;
        Object.assign(ball.style, { left: spots[0] + "%", top: y + "%", zIndex: Math.round(y) + 1 });
        await s.ok(wait(350));
        for (let i = 0; i < 5; i++) {
          const from = i % 2 ? r : l, to = spots[(i + 1) % 2], px = (to - spots[i % 2]) / 100 * W;
          from.el.classList.remove("kick"); void from.el.offsetWidth; from.el.classList.add("kick");
          await s.ok(wait(130));
          if (ball.animate) ball.animate([{ transform: "none", easing: "cubic-bezier(.2, .6, .5, 1)" }, { transform: `translate(${px / 2}px, ${-unit() * .95}px) rotate(${Math.sign(px) * 270}deg)`, easing: "cubic-bezier(.5, 0, .8, .4)" }, { transform: `translate(${px}px, 0) rotate(${Math.sign(px) * 540}deg)` }], { duration: 720 });
          await s.ok(wait(700));
          ball.style.left = to + "%";
        }
        await cheer(s, [a, b], 1200);
      },
      async dance(s, a, b) {
        let [l, r] = await meet(s, a, b, 1.15);
        const notes = ["#e8353f", "#2f6bff", "#ffc61a", "#8a3ffc"].map((c, i) => s.prop(h("i.yard-note", { "aria-hidden": "true", style: { left: l.x + across(.1 + i * .33) + "%", top: l.y - 15 + "%", color: c, "--d": i * .35 + "s" } }, "♪")));
        for (const beat of [1500, 1500]) {
          [l, r].forEach(x => x.el.classList.add("dance"));
          await s.ok(wait(beat));
          [l, r].forEach(x => x.el.classList.remove("dance"));
          const [x, y] = [l.x, r.x]; // đổi chỗ cho nhau
          await s.ok(Promise.all([go(l, y, l.y, RUN), go(r, x, r.y, RUN)]));
          [l, r] = [r, l]; face(l, 1); face(r, -1);
        }
        notes.forEach(n => n.remove());
        await cheer(s, [a, b], 1100);
      },
      async parade(s, ...team) { // cả đoàn rồng rắn
        const high = top() + 5, way = [[24, high + 2], [76, high], [80, 80], [22, 80]], first = team[0].x < 50 ? way : [way[1], way[0], way[3], way[2]];
        await s.ok(Promise.all(team.map(async (a, i) => { await wait(i * 420); for (const [x, y] of first) if (!s.on || !await go(a, x + (x < 50 ? 1 : -1) * across(.3), y, 1.7)) return; })));
        await cheer(s, team, 1500);
      },
    };
    // Bô tới xem một món đồ bé đã đặt trong làng.
    const look = (it) => scene([bo], async s => {
      const side = bo.x < it.x ? -1 : 1, x = it.x + side * across(.95), y = clamp(it.y + 1, top() + 3, 81);
      await s.ok(go(bo, x, y, still ? RUN : WALK));
      face(bo, -side); it.el.classList.remove("bounce"); void it.el.offsetWidth; it.el.classList.add("bounce");
      hearts(s, it.x, it.y, "nature-star"); await cheer(s, [bo], 1100);
    });

    const free = a => !a.scene && !a.goal && a.el.isConnected && !a.held && (!a.ready || a.ready());
    const mates = () => all.filter(a => a !== bo && a.plays && free(a));
    const quiet = () => document.hidden || calm || ctx.teaching || !!ctx.root.querySelector(".coach, .praise");
    function choose(team) { // không chơi lặp lại trò vừa rồi
      const can = ["hug", "chase", "ball", "dance"].filter(k => k !== lately);
      return lately = team > 2 && lately !== "parade" && Math.random() < .35 ? "parade" : pick(can);
    }
    const begin = (name, ...team) => scene(team, PLAYS[name]);

    /* ----- Tự chơi: Bô một nhịp, các bạn còn lại một nhịp ----- */
    async function liveBo() {
      let idle = 0; // vừa đi dạo một mình thì lượt sau tìm bạn chơi
      await wait(1800);
      while (ctx.alive) {
        if (!still && !quiet() && free(bo)) {
          const near = mates(), things = all.filter(a => a.thing && !a.held), dice = Math.random();
          if (near.length && (idle || dice < .62)) {
            idle = 0;
            const name = choose(near.length + 1), one = pick(near);
            await begin(name, bo, one, ...(name === "parade" ? near.filter(a => a !== one).slice(0, 4) : []));
          } else if (idle++, things.length && dice < .78) await look(pick(things));
          else await go(bo, between(8, 92), between(top() + 3, LOW));
        }
        await wait(between(900, 2400));
      }
    }
    async function liveOthers() {
      while (ctx.alive) {
        await wait(between(1300, 2600));
        if (quiet()) continue;
        const near = mates();
        if (!near.length) continue;
        const a = pick(near), b = pick(near);
        if (a !== b && !(a.home && b.home) && Math.random() < .3) begin(pick(["hug", "chase", "ball", "dance"]), a, b);
        else go(a, inX((a.home || a).x + between(-20, 20), a), a.home ? a.home.y : inY(a.y + between(-6, 6)), WALK, true);
      }
    }

    /* ----- Bé chạm ----- */
    // Bô bỏ dở việc đang làm, chạy tới chơi với bạn bé vừa chạm. aloud: nói lời rủ chơi bằng tiếng Anh.
    const SAY = { hug: "line-hifriend", chase: "line-catchme", ball: "line-bored", dance: "line-dance", parade: "line-followme" };
    function playWith(a, ...before) {
      const others = mates().filter(x => x !== a), name = choose(others.length + 2);
      begin(name, bo, a, ...(name === "parade" ? others.slice(0, 4) : []));
      talk(...before, SAY[name]);
    }
    land.addEventListener("click", e => {
      if (e.target !== land || !bo) return;
      const r = land.getBoundingClientRect(), x = inX((e.clientX - r.left) / r.width * 100, bo), y = (e.clientY - r.top) / r.height * 100;
      if (y < 48) return; // trời thì Bô không bay lên được
      leave(bo); fx("tap");
      const to = inY(y + 3), mark = h("i.yard-mark", { "aria-hidden": "true", style: { left: x + "%", top: to + "%" } });
      land.append(mark); setTimeout(() => mark.remove(), 700);
      go(bo, x, to, RUN).then(ok => { if (ok && ctx.alive && !bo.scene) { bo.el.classList.add("joy"); setTimeout(() => bo.el.classList.remove("joy"), 550); } });
    });

    // Bô đang cần gì thì thôi chơi, về đứng giữa sân cho bé dễ thấy; các bạn khác vẫn chơi tiếp.
    function rest(on) {
      if (on === still) return;
      still = on;
      if (on && bo) { leave(bo); go(bo, 50, 80); }
    }

    size(); addEventListener("resize", function fit() { ctx.alive ? size() : removeEventListener("resize", fit); });
    requestAnimationFrame(frame);
    if (!calm) { liveBo(); liveOthers(); }
    return { add, remove, put, leave, back, playWith, look, rest, begin, all, get still() { return still; } };
  }

  root.Yard = { open };
})(window);
