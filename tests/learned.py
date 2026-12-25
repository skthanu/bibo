"""Học trước, chơi sau: ở mỗi độ tuổi, ngay khi một trò chơi, một việc chăm Bô hay một chuyện vừa mở, máy chơi hết màn đó
rồi soát mọi tiếng đã đọc và mọi hình bé được chọn. Có một từ chưa học là hỏng.
Chạy:  python tests/learned.py [3 | 5]    (chạy 3 và 5 ở hai cửa sổ cùng lúc cho nhanh; cần playwright và Google Chrome)
"""
import asyncio, sys
from playwright.async_api import async_playwright
from play_games import BAR, BOT, CARE, ROOT, bad, check, fresh

NEED = {"food": "hungry", "drink": "thirsty", "clean": "dirty", "potty": "potty", "sleep": "sleepy", "fun": "bored", "bake": "bake"}
GAMES = ["run", "trace", "shop", "maze", "night", "hero", "paint", "sky", "match", "sums"]
SIZES = [(390, 844), (1180, 820), (820, 1180), (844, 390)]
# Ghi lại mọi câu được đọc và mọi hình nằm trong chỗ bé phải chọn.
SPY = """window.SAID = new Set(); window.SHOWN = new Set(); window.MOST = 0;
Object.defineProperty(window, 'Sound', { configurable: true, get: () => undefined, set(v) { const t = v.talk; v.talk = (...a) => { a.forEach(x => typeof x === 'string' && SAID.add(x)); return t(...a); };
  Object.defineProperty(window, 'Sound', { value: v, writable: true, configurable: true }); } });
setInterval(() => {
  for (const i of document.querySelectorAll('.plate img, .good img, .orb img, .hider img, .maze-item img, .jump-cloud img, .tie-low img, .few img, .fridge img, .choice img, .actor img, .prize-pic img, .seat ~ .counter img')) SHOWN.add(i.src.split('/').pop().replace('.webp', ''));
  for (const b of document.querySelectorAll('.suit, .pot, .throw')) SHOWN.add('colors-' + b.getAttribute('aria-label'));
  for (const g of document.querySelectorAll('.thing:not(.backdrop)')) SHOWN.add(g.dataset.id);
  MOST = Math.max(MOST, document.querySelectorAll('.orb').length, document.querySelectorAll('.tie-low').length, document.querySelectorAll('.jump-cloud:not(.perch):not(.poof)').length, document.querySelectorAll('.plates .plate').length);
}, 25);"""
# Đổi mã tiếng ra mã từ ("paint-toys-ball" → toys-ball, "ball-red" → colors-red) rồi giữ lại những từ bé chưa học.
STRANGE = """() => { const letters = Object.fromEntries(BIBO_EXTRA.letters.map(l => ['letter-' + l.ch.toLowerCase(), l.pic])), out = new Set();
  const word = c => { c = c.replace(/^line-wash(ear|nose|hand|foot)$/, 'body-$1').replace(/-(say|ask|want)$/, ''); if (c in letters) return letters[c]; const m = /^(paint|put|ball|power)-(.+)$/.exec(c); return m ? (m[1] === 'ball' || m[1] === 'power' ? 'colors-' + m[2] : m[2]) : c; };
  for (const id of [...[...SAID].map(word), ...SHOWN]) if (id in Path.lessonOf && !G.knows(id)) out.add(id);
  return [...out]; }"""


async def play(browser, url, age, key, n, road, gate, size):
    """Mở màn `key` khi bé mới học n bài đầu của lộ trình, chơi tới cuối."""
    async with gate:
        extra = {"years": age, "road": road[:n], "told": {k: 1 for k in "house run shop night trace paint maze song whole find pairs bubbles shadows pets petgoal hero herosuit heromash heroblock herosuper yard pace sky match matchnum sums count".split()}}
        care = NEED.get(key)
        if care:
            extra |= {"need": care, "needs": 1, "pet": {**{b: 90 for b in BAR.values()}, BAR[care]: 45}}
        pg = await fresh(browser, url, extra, size, SPY)
        name = f"{age} tuổi, {n} bài: {key}"
        try:
            if key.startswith("story-"):
                await pg.evaluate("""id => { const s = BIBO_STORIES.find(s => 'story-' + s.id === id); Stories.play(G, s); window.T = setInterval(() => { const $ = s => document.querySelector(s);
                    if ($('.page-box .go:not([hidden])')) $('.page-box .go').click(); else if ($('.choice')) $('.choice').click();
                    else if ($('.ask')) { const a = s.scenes.map(c => c.act).find(a => a && a.text === $('.ask').textContent); if (a.target) [...document.querySelectorAll('.actor')].find(b => b.word === a.target).click(); } }, 50); }""", key)
                await pg.wait_for_selector(".finish", timeout=25000)
            elif care:
                await pg.evaluate("k => { G.state.petAt = Date.now(); if (['hungry', 'thirsty'].includes(k)) G.state.wish = 'numbers-ten'; G.house(); }", care)  # món cũ Bô đòi mà bé chưa học: phải tự đổi
                await pg.evaluate(CARE)
                if care not in ("hungry", "thirsty"):
                    await pg.evaluate("document.querySelector('.room-panel .do-it').click()")
                else:
                    await pg.evaluate("""() => { window.U = setInterval(() => { const w = G.state.need && G.wordOf[G.state.wish], b = w && document.querySelector(`.fridge .ware[aria-label="${w.en}"]`); if (b) b.click(); }, 80); }""")
                await pg.wait_for_function("JSON.parse(localStorage.bibo).need === null", timeout=25000)
            else:
                await pg.evaluate("n => { G.play(n); }", key)
                await pg.evaluate(BOT, key)
                await pg.wait_for_selector(".finish", timeout=50000)
        except Exception as e:
            check(name, False, "kẹt: " + str(e)[:160] + str(pg.errs))
            return await pg.context.close()
        strange, count, most = await pg.evaluate(STRANGE), await pg.evaluate("SAID.size + SHOWN.size"), await pg.evaluate("MOST")
        missing = [f for f in await pg.evaluate("[...PLAYED]") if f.endswith(".mp3") and not (ROOT / "audio" / f).exists()]
        check(name, not strange and not pg.errs and not missing and count > 2 and (age > 3 or most <= 3), f"{count} tiếng và hình" + "".join(f" {x}" for x in (strange, missing, pg.errs) if x))
        await pg.context.close()


async def walk(browser, url, age, road, gate):
    """Đi từng bài một: kho từ, việc Bô đòi, hành trình, phòng chơi và kệ sách phải khớp với những gì đã học."""
    async with gate:
        pg = await fresh(browser, url, {"years": age, "road": []}, (390, 844), SPY)
        wrong = await pg.evaluate("""() => { const road = Path.road(G.age), out = [], say = (n, x) => out.push(`${n} bài: ${x}`), s = G.state;
            for (let n = 0; n <= road.length; n++) {
              if (n) { s.lessons[road[n - 1]] = 1; Path.LESSONS[road[n - 1]].words.forEach(w => Progress.learn(s, w.id, 1)); }
              const has = new Set(road.slice(0, n).flatMap(k => Path.LESSONS[k].words.map(w => w.id))), lost = l => l.filter(id => id in Path.lessonOf && !has.has(id));
              for (const a of [[], [['food', 'fruits']], [null, ['numbers', 'colors']]]) { const x = lost(G.pool(...a).map(w => w.id)); if (x.length) say(n, 'kho từ có ' + x); }
              for (let i = 0; i < 12; i++) { // Bô đòi đủ thứ
                Object.assign(s, { need: null, wish: null, needAt: 0, needs: i }); House.need(G); for (const k in s.pet) if (s.pet[k] !== null) s.pet[k] = 20 + Math.random() * 20;
                s.needAt = 0; const d = House.need(G); if (!d) { if (House.openBars(G).length) say(n, 'Bô không đòi gì'); continue; }
                if (!Path.ready(has, d.kind === 'bake' ? 'bake' : d.bar)) say(n, 'Bô đòi ' + d.kind); if (s.wish && !has.has(s.wish)) say(n, 'Bô thèm ' + s.wish);
              }
              G.village(); if (!House.openBars(G).length && document.querySelector('.wish:not([hidden])')) say(n, 'làng: Bô đòi khi bé chưa học cách chăm');
              for (let d = 0; d < 6; d++) { const t = G.today; G.today = () => t() + d; s.trip = null; const p = Journey.plan(G), next = new Set([...has, ...(road[n] ? Path.LESSONS[road[n]].words.map(w => w.id) : [])]); G.today = t;
                for (const x of p.stops) if (x in Path.RULES && !Path.ready(next, x)) say(n, 'hành trình có ' + x);
                if (p.stops.includes('story') && !BIBO_STORIES.some(t => Path.ready(next, 'story-' + t.id))) say(n, 'hành trình có chuyện chưa mở'); }
              G.arcade(); const open = document.querySelectorAll('.tile:not(.shut)').length, due = Journey.GAMES.filter(g => Path.ready(has, g.id)).length; if (open !== due) say(n, `phòng chơi mở ${open}, đúng ra ${due}`);
              G.stories(); const c = document.querySelectorAll('.cover:not(.shut)').length, tales = BIBO_STORIES.filter(t => Path.ready(has, 'story-' + t.id)).length; if (c !== tales) say(n, `kệ sách mở ${c}, đúng ra ${tales}`);
              for (const g of Journey.GAMES) if (!Path.ready(has, g.id)) { const said = SAID.size; G.play(g.id); if (document.querySelector('.game')) say(n, 'vào được trò còn khóa ' + g.id); }
              G.map(); if (document.querySelectorAll('.lesson:not(.shut)').length !== Math.min(n + 1, road.length)) say(n, 'số bài mở sai');
            } return out; }""")
        check(f"{age} tuổi: từng bài một, Bô chỉ đòi, trò chỉ hỏi, hành trình chỉ xếp những gì bé đã học", not wrong and not pg.errs, str(wrong[:6]) + str(pg.errs) if wrong or pg.errs else f"{len(road)} bài")
        await pg.context.close()


async def main():
    ages = [int(a) for a in sys.argv[1:]] or [3, 5]
    url = (ROOT / "index.html").as_uri()
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        pg = await b.new_page()
        await pg.goto(url)
        gate, jobs = asyncio.Semaphore(5), []
        for age in ages:
            road, gifts = await pg.evaluate("a => [Path.road(a), Path.rewards(a)]", age)
            jobs.append(walk(b, url, age, road, gate))
            opens = {k: i + 1 for i, key in enumerate(road) for k in gifts[key]}
            for i, (key, n) in enumerate(opens.items()):
                jobs.append(play(b, url, age, key, n, road, gate, SIZES[i % 4]))
        for r in await asyncio.gather(*jobs, return_exceptions=True):
            if isinstance(r, Exception):
                check("lỗi máy thử", False, str(r)[:300])
        await b.close()
    print("HỎNG" if bad else "TẤT CẢ ĐẠT")
    sys.exit(bool(bad))

if __name__ == "__main__":
    asyncio.run(main())
