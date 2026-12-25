"""Cho máy tự chơi hết Lớp học: 13 dạng bài ở cả 7 chủ đề và 3 cấp, 18 bài thuyết trình đủ 4 bước, bàn tay chỉ lần đầu, và chỗ nối với Hành trình.
Chạy:  python tests/play_class.py [phần/tổng]    (cần playwright và Google Chrome, như play_all.py)
"""
import asyncio, re, sys
from pathlib import Path
from playwright.async_api import async_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
FAST = re.search(r'FAST = """(.*?)"""', (ROOT / "tests/play_all.py").read_text("utf-8"), re.S)[1]
HOOK = "document.addEventListener('DOMContentLoaded', () => { const v = Village.open; Village.open = g => { window.G = g; const show = g.show; g.show = (...a) => (window.CTX = show(...a)); Village.open = v; return v(g); }; }, true)"
SEED = """([cls, told]) => { const s = Progress.fresh(); s.cls = cls; for (const k of Path.road(5).slice(0, Path.CLASS_AFTER)) { s.lessons[k] = 1; Path.LESSONS[k].words.forEach(w => Progress.learn(s, w.id, 1)); }
 localStorage['bibo-kids'] = JSON.stringify({ kids: [{ id: 1, name: 'Bé 1', pic: 'animals-cat', age: 5 }], last: 1, fixed: null }); s.settings.limit = 0; s.needAt = 9e15; s.pets = [Pet.adopt('puppy')];
 const t = 'house pets petgoal'.split(' '); if (told) t.push(...Object.keys(BIBO_EXTRA.guide).map(k => 'c-' + k)); s.told = Object.fromEntries(t.map(k => [k, 1])); localStorage.bibo = JSON.stringify(s); }"""
# clumsy: thỉnh thoảng chạm bừa một chỗ sai để thử đường "nhầm rồi làm lại".
BOT = """clumsy => { let n = 0; window.GUIDES = new Set(); window.SLIPS = 0;
 window.T = setInterval(() => { n++;
  const coach = document.querySelector('.coach'); if (coach) { GUIDES.add(document.querySelector('.coach-words').textContent); coach.click(); return; }
  const el = CTX.want && CTX.want(); if (!el || !el.isConnected || el.disabled) return;
  if (clumsy && n % 5 === 0) { const all = [...document.querySelectorAll('.opt, .key, .chip, .map-node, .cell, .fish')].filter(b => b !== el && !b.disabled && !b.ok && b.offsetParent && b.ch !== el.ch | !b.ch && b.text !== el.text | !b.text); const b = all[Math.floor(Math.random() * all.length)]; if (b) { SLIPS++; b.matches('.cell, .fish') ? CTX.tap(b) : b.click(); return; } }
  el.matches('.cell, .fish') ? CTX.tap(el) : el.click(); }, 45); }"""
SIZES = [(1180, 820), (390, 844), (844, 390), (820, 1180)]
bad = []


def check(name, ok, note=""):
    if not ok:
        bad.append(name)
    print("  đạt" if ok else "  LỖI", name, note)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        url = (ROOT / "index.html").as_uri()

        async def fresh(cls, told, size):
            pg = await b.new_page(viewport=dict(width=size[0], height=size[1]))
            pg.errs = []
            pg.on("pageerror", lambda e: pg.errs.append(str(e)))
            pg.on("requestfailed", lambda r: "ERR_ABORTED" in (r.failure or "") or pg.errs.append("thiếu " + r.url.split("/")[-1]))
            await pg.add_init_script(FAST)
            await pg.add_init_script(HOOK)
            await pg.goto(url)
            await pg.evaluate(SEED, [cls, told])
            await pg.reload()
            await pg.evaluate("document.querySelector('.welcome').click()")
            return pg

        async def finish(pg, name, extra=""):
            try:
                await pg.wait_for_selector(".finish", timeout=45000)
            except Exception:
                pg.errs.append("KẸT: " + await pg.evaluate("(document.querySelector('.game') || document.body).innerText.replace(/\\s+/g, ' ').slice(0, 160)"))
            pg.errs += [f"thiếu tiếng {f}" for f in await pg.evaluate("[...PLAYED]") if f.endswith(".mp3") and not (ROOT / "audio" / f).exists()]
            return await pg.evaluate("JSON.parse(localStorage.bibo)")

        async def station(sid, unit, lv, size, clumsy=False, told=True):
            name = f"{sid} {unit} cấp {lv + 1}" + (" vụng" if clumsy else "") + ("" if told else " lần đầu")
            pg = await fresh({unit: {sid: {"s": 1, "n": lv}}} if lv else {}, told, size)
            await pg.evaluate("([s, u]) => { ClassGames[s](G, Class.UNITS.find(x => x.id === u), Class.STATIONS.find(x => x.id === s)); }", [sid, unit])
            await pg.evaluate(BOT, clumsy)
            s = await finish(pg, name)
            rec = s["cls"].get(unit, {}).get(sid, {})
            if rec.get("n") != lv + 1 or not 1 <= rec.get("s", 0) <= 3 or s["rice"] <= 20 or s["settings"]["hard"] is not True:
                pg.errs.append(f"lưu sai {rec} lúa {s['rice']}")
            if not clumsy and rec.get("s") != 3:
                pg.errs.append(f"chơi đúng hết mà chỉ {rec.get('s')} sao")
            if not told and not await pg.evaluate("GUIDES.size"):
                pg.errs.append("không chỉ cách chơi")
            check(name, not pg.errs, f"{rec.get('s')} sao, +{s['rice'] - 20} lúa" + (f", nhầm {await pg.evaluate('SLIPS')}" if clumsy else "") + " " + "; ".join(pg.errs[:3]))
            await pg.close()

        async def speech(unit, i, size, told=True):
            pg = await fresh({}, told, size)
            await pg.evaluate("([u, i]) => { ClassTalk.open(G, Class.UNITS.find(x => x.id === u), i); }", [unit, i])
            await pg.evaluate(BOT, False)
            s = await finish(pg, unit)
            if s["cls"].get(unit, {}).get(f"talk{i}", {}).get("step") != 4:
                pg.errs.append("chưa lưu đủ 4 bước")
            if not told and await pg.evaluate("GUIDES.size") < 2:
                pg.errs.append("không chỉ cách chơi")
            check(f"thuyết trình {unit} {i}" + ("" if told else " lần đầu"), not pg.errs, f"+{s['rice'] - 20} lúa " + "; ".join(pg.errs[:3]))
            await pg.close()

        async def joined():
            pg = await fresh({"christmas": {"cards": {"s": 3, "n": 1}}}, True, SIZES[0])
            one = await pg.evaluate("() => { G.state.settings.hard = true; BIBO_CLASS.units[0].words.forEach(w => Progress.learn(G.state, w.id, 0)); G.trip(); return G.state.trip.stops; }")
            stops = await pg.evaluate("() => { G.state.trip = null; Path.road(5).forEach(k => { G.state.lessons[k] = 1; Path.LESSONS[k].words.forEach(w => Progress.learn(G.state, w.id, 1)); }); G.trip(); return G.state.trip.stops; }")
            check("hành trình nâng cao: còn bài cơ bản thì một bài và một chặng lớp học, học hết rồi thì hai chặng lớp học", one[0] == "lesson" and one.count("class") == 1 and stops.count("class") == 2 and stops[-1] == "chest", f"{one} {stops}")
            await pg.evaluate("document.querySelector('.stop.now').click()")
            await pg.wait_for_selector(".cls")
            await pg.evaluate(BOT, False)
            await finish(pg, "trip")
            await pg.evaluate("document.querySelector('.finish .go').click()")
            check("xong bài thì về lại hành trình và qua chặng", await pg.evaluate("!!document.querySelector('.trip') && G.state.trip.done === 1"))
            got = await pg.evaluate("() => { const hard = G.pool().slice(0, 10).every(w => Class.wordOf[w.id]); G.state.settings.hard = false; G.state.trip = null; G.trip(); const easy = G.state.trip.stops[0]; const pool = G.pool(['food', 'fruits']); return [hard, easy, pool.some(w => Class.wordOf[w.id])]; }")
            check("trò chơi hỏi từ khó trước; tắt đi thì về bài cơ bản; cửa hàng vẫn chỉ bán đồ ăn", got == [True, "lesson", False], str(got))
            uses = await pg.evaluate("['christmas-sleigh', 'beach-go-swimming', 'weather-rainy', 'zoo-lion'].map(id => Village.useOf(id, G.topicOf))")
            check("đồ vật đặt được vào làng, việc làm và thời tiết thì không", uses == ["place", None, None, "place"], str(uses))
            for js, sel in (("G.book()", ".page:last-child .sticker"), ("G.market()", ".ware"), ("G.parents()", ".parents .topics"), ("G.classroom()", ".unit"), ("Class.unit(G, Class.UNITS[0])", ".station")):
                await pg.evaluate(js)
                check("mở được " + js, await pg.locator(sel).count() > 0 and not pg.errs, str(pg.errs))
            await pg.close()

        async def gated():
            """Thẻ từ trước, nghe thuyết trình rồi mới tới bài hỏi cả câu; bài đã từng làm thì luôn mở."""
            pg = await fresh({}, True, SIZES[1])
            see = "() => { const u = Class.UNITS[0]; Class.unit(G, u); return [[...document.querySelectorAll('.station')].filter(b => !b.matches('.shut')).length, [...document.querySelectorAll('.speech')].filter(b => !b.matches('.shut')).length, JSON.stringify(Class.nextIn(G, u).talk ?? Class.nextIn(G, u).id)]; }"
            a = await pg.evaluate(see); await pg.evaluate("document.querySelector('.station:nth-child(3)').click(); document.querySelector('.speech').click()"); stay = await pg.locator(".unit-page").count()
            await pg.evaluate("() => { const u = Class.UNITS[0]; u.words.forEach(w => Progress.learn(G.state, w.id, 0)); G.state.cls[u.id] = { cards: { s: 3, n: 1 } }; }"); b1 = await pg.evaluate(see)
            await pg.evaluate("() => { const u = Class.UNITS[0]; for (const s of Class.STATIONS) if (!Class.waits(G, u, s.id)) G.state.cls[u.id][s.id] = { s: 1, n: 1 }; }"); c = await pg.evaluate(see)
            await pg.evaluate("() => { const u = Class.UNITS[0]; u.talks.forEach((_, i) => { G.state.cls[u.id]['talk' + i] = { step: 1 }; }); }"); d = await pg.evaluate(see)
            talks = await pg.evaluate("Class.UNITS[0].talks.length")
            check("lớp học: từng bước một, chưa học từ thì chưa hỏi, chưa nghe thuyết trình thì chưa hỏi câu", a[:2] == [1, 0] and stay == 1 and b1[:2] == [9, talks] and c[2] == "0" and d[0] == 13 and not pg.errs, f"{a} {stay} {b1} {c} {d} {pg.errs}")
            await pg.close()

        page = await fresh({}, True, SIZES[0])
        units, ids = await page.evaluate("[Class.UNITS.map(u => [u.id, u.talks.length]), Class.STATIONS.map(s => s.id)]")
        # Mỗi hình phải tải được, mỗi từ khóa phải nằm trong câu, đáp án không trùng nhau.
        odd = await page.evaluate("""async () => { const out = [], seen = new Set();
          for (const u of Class.UNITS) { for (const w of u.words) { seen.add(w.id); if (w.key && !w.en.includes(w.key)) out.push(w.id); if (!(w.g in u.groups)) out.push('nhóm ' + w.id); }
            for (const t of u.talks) for (const l of t.lines) { l.p.forEach(x => seen.add(x)); if (l.k && (!l.t.includes(l.k) || l.x.includes(l.k) || l.x.length !== 2)) out.push(l.t); }
            for (const q of u.quiz) if (new Set([q.a, ...q.x]).size !== 3) out.push(q.q); }
          for (const s of Class.STATIONS) seen.add('ui-' + s.id);
          await Promise.all([...seen].map(id => new Promise(ok => { const i = new Image(); i.onload = ok; i.onerror = () => { out.push('hình ' + id); ok(); }; i.src = 'img/' + id + '.webp'; }))); return out; }""")
        check("nội dung lớp học đầy đủ, đủ hình", not odd, str(odd))
        await page.close()
        jobs = [joined(), gated()]
        for a, sid in enumerate(ids):
            for c, (u, _) in enumerate(units):
                jobs.append(station(sid, u, 0, SIZES[(a + c) % 4], clumsy=c % 3 == 2))
            jobs += [station(sid, units[a % 7][0], 1, SIZES[a % 4]), station(sid, units[(a + 3) % 7][0], 2, SIZES[(a + 1) % 4], clumsy=a % 2 == 0), station(sid, units[(a + 1) % 7][0], 0, SIZES[(a + 2) % 4], told=False)]
        jobs += [speech(u, i, SIZES[(k + i) % 4]) for k, (u, n) in enumerate(units) for i in range(n)] + [speech("beach", 0, SIZES[3], told=False)]
        if len(sys.argv) > 1:
            k, n = map(int, sys.argv[1].split("/"))
            jobs = [j for i, j in enumerate(jobs) if i % n == k - 1 or j.close()]
        gate = asyncio.Semaphore(6)

        async def one(job):
            async with gate:
                await job
        for r in await asyncio.gather(*map(one, jobs), return_exceptions=True):
            if isinstance(r, Exception):
                check("chạy thử", False, str(r)[:300])
        await b.close()
    print("HỎNG" if bad else "TẤT CẢ ĐẠT")
    sys.exit(bool(bad))

asyncio.run(main())
