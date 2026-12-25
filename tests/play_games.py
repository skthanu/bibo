"""Cho máy tự chơi ba trò (nhiều cấp), đọc hết các chuyện, đi chợ, chăm Bô, đổi hồ sơ bé và thử phần AI với máy chủ giả.
Chạy:  python tests/play_games.py [phần/tổng]    (cần playwright và Google Chrome, như play_all.py)
Ví dụ chạy 1/3, 2/3, 3/3 ở ba cửa sổ cùng lúc cho nhanh. Chỉ chạy vài mục:  python tests/play_games.py yard stories
"""
import asyncio, functools, http.server, json, re, sys, threading
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from playwright.async_api import async_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
FAST = re.search(r'FAST = """(.*?)"""', (ROOT / "tests/play_all.py").read_text("utf-8"), re.S)[1] + """
const raf = window.requestAnimationFrame; let c0 = performance.now(), fake = c0;
window.requestAnimationFrame = f => raf(() => { const n = performance.now(); fake += Math.min((n - c0) * 5, 50); c0 = n; f(fake); });
"""
SEED = """(extra) => { const s = Progress.fresh(), d = Progress.dayOf(new Date());
 // Bé 5–6 tuổi đã học bài đầu của mọi chủ đề và đủ từ để chăm Bô, làm bánh.
 for (const k of extra.road || [...BIBO_DATA.topics.map(t => t.id + '-0'), 'care-1', 'care-2', 'body-1', 'food-1']) { s.lessons[k] = d - 1; Path.LESSONS[k].words.forEach(w => Progress.learn(s, w.id, d - 1)); }
 if (!localStorage['bibo-kids']) localStorage['bibo-kids'] = JSON.stringify({ kids: [{ id: 1, name: 'Bé 1', pic: 'animals-cat', age: extra.years || 5 }], last: 1, fixed: null });
 s.rice = 200; s.settings.limit = 0; s.told = Object.fromEntries('house run shop night trace paint maze song whole find pairs bubbles shadows pets petgoal hero herosuit heromash heroblock herosuper yard pace sky match matchnum sums count'.split(' ').map(k => [k, 1])); Object.assign(s, extra); localStorage.bibo = JSON.stringify(s); }"""
bad = []


def check(name, ok, note=""):
    print("  đạt" if ok else "  LỖI", name, note)
    if not ok:
        bad.append(name)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


async def fresh(browser, url, extra=None, size=(1180, 820), script=None):
    ctx = await browser.new_context(viewport=dict(width=size[0], height=size[1]), service_workers="block")
    pg = await ctx.new_page()
    pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    await pg.add_init_script(FAST)
    if script:
        await pg.add_init_script(script)
    # Giữ lại màn đang chạy để máy hỏi được "đáp án" qua probe().
    await pg.add_init_script("document.addEventListener('DOMContentLoaded', () => { const v = Village.open; Village.open = g => { window.G = g; const show = g.show; g.show = (...a) => (window.CTX = show(...a)); Village.open = v; return v(g); }; }, true)")
    await pg.goto(url)
    await pg.evaluate(SEED, extra or {})
    await pg.reload()
    await pg.evaluate("document.querySelector('.welcome').click()")
    return pg


# Máy tự chơi: 60 ms nhìn một lần, hỏi "đáp án" của màn đang chạy rồi chạm đúng chỗ.
BOT = """name => { window.T = setInterval(() => {
        const p = CTX.probe && CTX.probe(); if (!p) return;
        if (name === 'run' && p.want != null) p.steer(p.want);
        if (name === 'shop' && p.need.length) { const b = [...document.querySelectorAll('.good')].find(b => b.word.en === p.need[0]); if (b) b.click(); }
        if (name === 'night' && p.want) { const b = [...document.querySelectorAll('.hider')].find(b => b.word.en === p.want), r = b.getBoundingClientRect();
          const o = { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }; b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); }
        const at = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y }));
        if (name === 'trace' && p.path) { const s = p.path.ownerSVGElement, m = s.getScreenCTM(), to = l => { const q = p.path.getPointAtLength(l); return [q.x * m.a + m.e, q.y * m.d + m.f]; };
          at(s, 'pointerdown', ...to(0)); for (let l = 0; l <= p.len + 6; l += 6) at(s, 'pointermove', ...to(Math.min(l, p.len))); at(s, 'pointerup', 0, 0); }
        if (name === 'paint') { const go = document.querySelector('.game-go'); if (!go) return; if (p.free) go.click(); else if (p.want) { document.querySelector(`.pot[aria-label=${p.want.color}]`).click(); document.querySelector(`.thing[data-id=${p.want.id}] .f`).dispatchEvent(new MouseEvent('click', { bubbles: true })); } }
        if (name === 'sky' && p.want) { const b = [...document.querySelectorAll('.jump-cloud:not(.perch)')].find(b => b.word && b.word.en === p.want); if (b) b.click(); }
        if (name === 'match' && p.want) document.querySelector(`.tie-low[aria-label="${p.want}"]`).click();
        if (name === 'hero' || name === 'sums') { const el = p.phase === 'suit' ? document.querySelector('.suit') : p.want ? document.querySelector(`.orb[aria-label="${p.want}"]`) : null; if (el) el.click();
          const q = { mash: '.foe', charge: '.charge', block: '.mudball' }[p.phase], b = q && document.querySelector(q); if (b) { const r = b.getBoundingClientRect(); at(b, 'pointerdown', r.x + r.width / 2, r.y + r.height / 2); } }
        if (name === 'maze' && p.step != null) CTX.go(p.step);
        if (name === 'song' && p.next != null) at(document.querySelectorAll('.bar-key')[p.next], 'pointerdown', 0, 0);
      }, 60) }"""


async def games(browser, url, name, levels, size):
    pg = await fresh(browser, url, {"levels": {name: levels}}, size)
    before = await pg.evaluate("JSON.parse(localStorage.bibo).rice")
    await pg.evaluate("n => G.play(n)", name)
    await pg.evaluate(BOT, name)
    try:
        await pg.wait_for_selector(".finish", timeout=50000)
    except Exception:
        check(f"{name} cấp {levels}", False, "không tới đích")
        return
    s = await pg.evaluate("JSON.parse(localStorage.bibo)")
    check(f"{name} cấp {levels}: thắng, có lúa, lên cấp", s["rice"] > before and s["levels"][name] == levels + 1 and not pg.errs, f"+{s['rice'] - before} lúa {pg.errs}")
    await pg.context.close()


async def hero_slow(browser, url):
    """Bé chạm sai và để yên: không bao giờ thua, sai hai lần thì hình đúng sáng lên; rời giữa trận thì trận dừng hẳn."""
    pg = await fresh(browser, url, {"pets": [{"kind": k, "love": 0, "pet": None, "petAt": 0, "need": None, "wish": None, "needAt": 0, "needs": 0} for k in ("puppy", "panda")]}, (390, 844))
    await pg.evaluate("void G.play('hero')")
    await pg.wait_for_function("CTX.probe().phase === 'suit'")
    await pg.evaluate("document.querySelector('.suit[aria-label=green]').click()")
    await pg.wait_for_function("CTX.probe().want")
    wrong = "() => { const p = CTX.probe(); if (!p.want) return; const o = [...document.querySelectorAll('.orb')].find(b => b.word.en !== p.want); if (o) { o.click(); o.click(); } }"
    await pg.evaluate(wrong)
    hint = await pg.evaluate("document.querySelector('.orb.hint').word.en === CTX.probe().want")
    crew = await pg.locator(".crew .fighter").count()
    seen = await pg.evaluate("""() => new Promise(end => { const seen = new Set(); const t = setInterval(() => {
        if (document.querySelector('.finish')) { clearInterval(t); return end([...seen]); }
        const p = CTX.probe && CTX.probe(); if (!p) return; if (document.querySelector('.fighter.ouch')) seen.add('ouch'); if (p.phase) seen.add(p.phase);
        if (p.want) { [...document.querySelectorAll('.orb')].filter(b => b.word.en !== p.want).forEach(b => b.click()); document.querySelector(`.orb[aria-label="${p.want}"]`).click(); }
        if (p.phase === 'charge') document.querySelector('.charge').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 1, clientY: 1 }));
      }, 60); })""")
    s = await pg.evaluate("JSON.parse(localStorage.bibo)")
    check("siêu nhân: sai và không đỡ bùn vẫn tới cuối, có lúa, chưa lên cấp, nhớ màu áo, thú cưng vào đội", hint and crew == 2 and "ouch" in seen and "charge" in seen and s["rice"] > 200 and "hero" not in s["levels"] and s["suit"] == "green" and not pg.errs, f"{seen} {crew} {s['levels']} {pg.errs}")
    for when in ("CTX.probe().phase === 'suit'", "CTX.probe().want", "document.querySelector('.me-spot[class*=m-]')"):
        await pg.evaluate("void G.play('hero')"); await pg.wait_for_function("CTX.probe().phase === 'suit'")
        if "suit" not in when:
            await pg.evaluate("document.querySelector('.suit').click()"); await pg.wait_for_function("CTX.probe().want")
        if "me-spot" in when:
            await pg.evaluate("document.querySelector(`.orb[aria-label=\"${CTX.probe().want}\"]`).click()")
        await pg.wait_for_function(when); await pg.evaluate("document.querySelector('.back-btn').click()"); await pg.wait_for_timeout(900)
    check("siêu nhân: quay lại giữa trận thì dừng hẳn, không lỗi", await pg.locator(".hero-game, .finish").count() == 0 and not pg.errs, str(pg.errs))
    await pg.context.close()


async def hero_teach(browser, url, game="hero"):
    """Lần đầu: năm lần chỉ tay (chọn áo, chạm hình, đánh liên hoàn, đỡ bùn, nạp sức mạnh), chạm thật vào chỗ sáng là qua; ván sau không chỉ nữa."""
    pg = await fresh(browser, url, {"told": {"house": 1}}, (820, 1180))
    await pg.evaluate("g => void G.play(g)", game)
    said = []
    for _ in range(900):
        if await pg.locator(".finish").count():
            break
        c = await pg.evaluate("(() => { const c = document.querySelector('.coach'), o = document.querySelector('.coach-hole'); if (!c || !c.querySelector('.coach-words').textContent) return null; const r = o.getBoundingClientRect(); return [c.querySelector('.coach-words').textContent, r.x + r.width / 2, r.y + r.height / 2]; })()")
        if c:
            said += [c[0]] if c[0] not in said else []
            await pg.mouse.click(c[1], c[2])
        else:
            await pg.evaluate("""() => { const p = CTX.probe && CTX.probe(); if (!p || document.querySelector('.coach')) return; const el = p.phase === 'suit' ? document.querySelector('.suit') : p.want ? document.querySelector(`.orb[aria-label="${p.want}"]`) : null; if (el) return el.click();
                const b = { mash: '.foe', charge: '.charge', block: '.mudball' }[p.phase], e = b && document.querySelector(b); if (e) { const r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })); } }""")
        await pg.wait_for_timeout(40)
    told = await pg.evaluate("Object.keys(JSON.parse(localStorage.bibo).told).filter(k => k.startsWith('hero') || k === 'sums').length")
    check(f"{game}: lần đầu chỉ đủ năm bước rồi thôi", len(said) == 5 and told == 5 and await pg.locator(".finish").count() == 1 and not pg.errs, f"{len(said)} {told} {pg.errs}")
    await pg.context.close()


async def real_sound(browser, url):
    """Tiếng thật, không giả lập: câu sau chen ngang lúc câu trước còn đang tải thì vẫn phải kết thúc đúng lúc."""
    ctx = await browser.new_context()
    pg = await ctx.new_page()
    await pg.goto(url)
    await pg.click(".welcome", force=True); await pg.click(".age-card >> nth=1")
    ms = await pg.evaluate("""async () => { const out = [];
        for (let i = 0; i < 4; i++) { Sound.talk('line-hello'); const t = performance.now(); await Sound.talk('line-yes'); out.push(Math.round(performance.now() - t)); }
        return out; }""")
    check("tiếng: chen ngang liên tục không bị treo", max(ms) < 4000, f"{ms} ms")
    await ctx.close()


async def two_orders(browser, url):
    """Khách gọi 2 món: đưa món đầu thật nhanh, khách phải nói rõ món còn lại."""
    pg = await fresh(browser, url, {"levels": {"shop": 4}}, (390, 844))
    await pg.evaluate("void G.play('shop')")
    give = "() => { const n = CTX.probe().need[0]; [...document.querySelectorAll('.good')].find(b => b.word.en === n).click(); }"
    await pg.wait_for_function("CTX.probe().need.length === 1"); await pg.evaluate(give)
    await pg.wait_for_function("CTX.probe().need.length === 2")
    plates = await pg.locator(".sold").count()
    rest = await pg.evaluate("(() => { const n = CTX.probe().need[1], w = [...document.querySelectorAll('.good')].find(b => b.word.en === n).word; return w.id + (w.want ? '-want' : '-say') + '.mp3'; })()")
    await pg.evaluate("PLAYED.clear()"); await pg.evaluate(give); await pg.wait_for_timeout(500)
    heard = rest in await pg.evaluate("[...PLAYED]")
    left = await pg.locator(".sold:not(.full)").count()
    check("bán hàng: đưa xong món đầu thì khách nói ngay món còn lại, quầy còn một đĩa trống", plates == 2 and left == 1 and heard and not pg.errs, f"đĩa {plates}, trống {left}, nghe {heard} {pg.errs}")
    await pg.context.close()


async def back(browser, url):
    """Nút quay lại trong app và nút Back của máy."""
    pg = await fresh(browser, url, size=(390, 844))
    where = lambda: pg.evaluate("document.querySelector('#app').firstElementChild.className.split(' ').slice(0, 2).join(' ')")
    async def tap():
        await pg.evaluate("document.querySelector('.back-btn').click()"); await pg.wait_for_timeout(60)
    got = []
    await pg.evaluate("G.arcade()"); await pg.evaluate("void G.play('maze')")
    await tap(); got.append(await where()); await tap(); got.append(await where())
    check("quay lại: trò chơi về phòng trò chơi, rồi về làng", got == ["arcade", "village dusk"] or (got[0] == "arcade" and got[1].startswith("village")), str(got))
    await pg.evaluate("G.trip()"); await pg.evaluate("document.querySelector('.stop.now').click()")
    await pg.wait_for_selector(".play .go:not([hidden])"); w1 = await pg.inner_text(".word"); await pg.click(".play .go")
    await pg.wait_for_function("w => document.querySelector('.word') && document.querySelector('.word').textContent !== w", arg=w1); await tap()
    await pg.wait_for_timeout(100); again = await pg.inner_text(".word"); await tap()
    check("quay lại: lùi một bước trong bài, ở bước đầu thì về hành trình", again == w1 and (await where()).startswith("trip"), f"{w1} {again} {await where()}")
    await pg.evaluate("void Stories.play((G.stories(), G), BIBO_STORIES[1])")
    await pg.wait_for_selector(".page-box .go:not([hidden])"); t1 = await pg.inner_text(".tale"); await pg.click(".page-box .go")
    await pg.wait_for_function("t => document.querySelector('.tale').textContent !== t", arg=t1); await tap(); await pg.wait_for_timeout(100)
    t2 = await pg.inner_text(".tale"); await pg.wait_for_selector(".page-box .go:not([hidden])"); await pg.click(".page-box .go"); await pg.wait_for_timeout(100); t3 = await pg.inner_text(".tale")
    check("quay lại: lật về trang chuyện trước rồi đọc tiếp được", t2 == t1 and t3 != t1)
    await tap(); await tap(); a = await where()
    await pg.evaluate("G.village()"); await pg.evaluate("document.querySelector('.dock-btn').click()"); await pg.evaluate("document.querySelector('.lesson.next').click()")
    seen = []
    for _ in range(2):
        await pg.go_back(); await pg.wait_for_timeout(80); seen.append(await where())
    check("nút Back của máy: bài học về bậc thang, rồi về làng, không thoát app", a == "library" and seen[0] == "home" and seen[1].startswith("village") and not pg.errs, f"{a} {seen} {pg.errs}")
    await pg.context.close()


async def journey(browser, url):
    pg = await fresh(browser, url)
    st = lambda: pg.evaluate("JSON.parse(localStorage.bibo)")
    await pg.evaluate("G.trip()"); await pg.evaluate("document.querySelector('.stop.later').click()")
    check("hành trình: chưa tới lượt thì chưa vào được", await pg.locator(".trip").count() == 1)
    for k in range(4):
        await pg.evaluate("k => { document.querySelectorAll('.stop')[k].click(); G.win({ rice: 1, color: '#8FD14F', again() {} }); document.querySelector('.finish .go').click(); }", k)
        if (await st())["trip"]["done"] != k + 1 or await pg.locator(".trip").count() != 1:
            return check("hành trình: xong chặng thì đi tiếp", False, f"chặng {k}")
    await pg.evaluate("document.querySelector('.stop.chest').click(); const g = document.querySelector('.gift'); g.click(); g.click();")
    half = await st()
    await pg.evaluate("document.querySelector('.gift').click()")
    s = await st()
    check("hành trình: mở rương mới được kho báu, đặt vào làng", half["trip"]["done"] == 4 and not half["won"] and s["trip"]["done"] == 5 and len(s["won"]) == 1 and s["items"][-1]["w"] == s["won"][0])
    await pg.click(".finish .go:not([hidden])")
    await pg.wait_for_selector(".village .prop")
    await pg.evaluate("G.trip()"); await pg.evaluate("document.querySelector('.stop.chest').click()")
    check("hành trình: không mở rương hai lần một ngày", len((await st())["won"]) == 1 and await pg.locator(".trip").count() == 1)
    await pg.evaluate("const t = G.today; G.today = () => t() + 1; G.trip()")
    check("hành trình: hôm sau có hành trình mới", (await st())["trip"]["done"] == 0 and not pg.errs, str(pg.errs))
    await pg.evaluate("G.state.items.length = 0; G.save(); G.village(); [...document.querySelectorAll('.dock-btn')].pop().click(); document.querySelector('.ware').click()")
    s2 = await st()
    check("làng: kho báu đã cất lấy ra lại không mất lúa", [i["w"] for i in s2["items"]] == s["won"] and s2["rice"] == s["rice"] and not pg.errs, str(pg.errs))
    await pg.context.close()


TEACH = {"run": 3, "shop": 2, "night": 2, "trace": 1, "paint": 2, "maze": 1, "song": 1, "sky": 1, "match": 1}


async def teach(browser, url, name, size):
    """Lần đầu chơi: bàn tay chỉ, bé chạm sai chỗ thì chưa qua, chạm đúng thì đi tiếp; lần sau không chỉ nữa, nút ? thì chỉ lại."""
    pg = await fresh(browser, url, {"told": {"petgoal": 1}}, size)
    await pg.evaluate("n => { void G.play(n === 'song' ? 'maze' : n); if (n === 'song') void Games.song(G, BIBO_EXTRA.songs[1]); }", name)
    said, stuck = [], True
    for _ in range(TEACH[name]):
        await pg.wait_for_function("t => { const c = document.querySelector('.coach'); return c && c.dataset.step && !t.includes(c.dataset.step); }", arg=said, timeout=15000)
        said.append(await pg.evaluate("document.querySelector('.coach').dataset.step"))
        if not await pg.locator(".coach.act").count():
            continue  # bước chỉ để xem thì tự qua
        await pg.wait_for_timeout(500)  # chờ khung sáng trượt tới nơi
        r = await pg.evaluate("(() => { const h = document.querySelector('.coach-hole').getBoundingClientRect(); return [h.x, h.y, h.right, h.bottom]; })()")
        # chạm ra ngoài khung sáng thì vẫn ở bước đó
        await pg.mouse.click(3 if r[0] > 40 else size[0] - 3, 3); await pg.wait_for_timeout(120)
        stuck = stuck and await pg.evaluate("t => !!document.querySelector('.coach') && document.querySelector('.coach').dataset.step === t", said[-1])
        await pg.mouse.click((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
    try:
        await pg.wait_for_function("k => !document.querySelector('.coach') && G.state.told[k]", arg=name, timeout=6000)
    except Exception:
        return check(f"chỉ cách chơi {name}", False, f"{await pg.evaluate('JSON.stringify([CTX.teaching, CTX.alive, CTX.probe && CTX.probe(), G.state.told])')} không đóng lại {said} {pg.errs}")
    missing = [f for f in await pg.evaluate("[...PLAYED]") if f.endswith(".mp3") and not (ROOT / "audio" / f).exists()]
    if name == "run":
        await pg.wait_for_function("CTX.probe().want != null", timeout=15000)
    else:
        await pg.wait_for_timeout(900)
    await pg.wait_for_function("(document.querySelector('.help-btn').click(), !!document.querySelector('.coach'))", timeout=15000, polling=200)
    await pg.evaluate("n => { void G.play(n === 'song' ? 'maze' : n); }", name); await pg.wait_for_timeout(900)
    once = name == "song" or await pg.locator(".coach").count() == 0
    check(f"chỉ cách chơi {name}: {TEACH[name]} bước, chạm sai chưa qua, lần sau không lặp, nút ? chỉ lại", stuck and once and not missing and not pg.errs, f"{stuck} {once} {missing} {pg.errs}")
    await pg.context.close()


async def words(browser, url):
    """Lời dặn nói tiếng nào: 3–4 tuổi lần đầu Anh rồi Việt, sau chỉ còn Anh; 5–6 tuổi Anh trước, để yên hoặc bấm ? mới có Việt; trò luật dài và bài khóa có Việt; bố mẹ tắt thì không còn tiếng Việt."""
    heard = lambda pg: pg.evaluate("[...PLAYED].map(f => f.replace('.mp3', ''))")
    vi = lambda fs: [f for f in fs if f.startswith("vi-")]
    none = {"petgoal": 1, "house": 1, "yard": 1}
    seen = "(() => { const w = document.querySelector('.coach-words'); return w ? w.innerText : ''; })()"

    async def start(pg, js):
        await pg.evaluate("PLAYED.clear()"); await pg.evaluate("void " + js)

    async def little():
        pg = await fresh(browser, url, {"years": 3, "told": none})
        await start(pg, "G.play('sky')"); await pg.wait_for_selector(".coach.act"); await pg.wait_for_timeout(250)
        a, text = await heard(pg), await pg.evaluate(seen)
        ok = "line-listentap" in a and "vi-sky" in a and a.index("line-listentap") < a.index("vi-sky") and "Listen and tap!" in text and "Bé nghe từ" in text and not await pg.locator(".coach .help-btn:visible").count()
        await pg.evaluate("document.querySelector('.coach').click()"); await pg.wait_for_function("!document.querySelector('.coach')")
        await start(pg, "G.play('sky')"); await pg.wait_for_function("CTX.probe().want"); await pg.wait_for_timeout(250); b = await heard(pg)
        await pg.evaluate("[...document.querySelectorAll('.jump-cloud:not(.perch)')].find(b => b.word.en !== CTX.probe().want).click()"); await pg.wait_for_timeout(250); c = await heard(pg)
        check("lời dặn 3–4 tuổi: lần đầu Anh rồi Việt, lần sau chỉ còn câu tiếng Anh, chọn sai có Try again", ok and "line-listentap" in b and not vi(b) and "line-tryagain" not in b and "line-tryagain" in c and not pg.errs, f"{a} | {b} | {pg.errs}")
        # Bé đã được chỉ trò này từ bản cũ: câu lệnh lạ thì kèm nghĩa đúng một lần, trò khác dùng lại câu đó thì thôi.
        await pg.evaluate("G.state.told = { petgoal: 1, house: 1, yard: 1, sky: 1, run: 1 }; G.save()"); await start(pg, "G.play('sky')"); await pg.wait_for_function("CTX.probe().want"); d = await heard(pg)
        await start(pg, "G.play('run')"); await pg.wait_for_function("CTX.probe().want != null"); e = await heard(pg)
        check("lời dặn 3–4 tuổi: câu lệnh lạ kèm nghĩa một lần rồi thôi", vi(d) == ["vi-sky"] and "line-listentap" in e and not vi(e) and not pg.errs, f"{d} | {e}")
        await pg.context.close()

    async def big():
        pg = await fresh(browser, url, {"told": none})
        await start(pg, "G.play('sky')"); await pg.wait_for_selector(".coach.act"); await pg.wait_for_timeout(120)
        a, text = await heard(pg), await pg.evaluate(seen)
        r = await pg.evaluate("(() => { const r = document.querySelector('.coach .help-btn').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()")
        await pg.mouse.click(*r); await pg.wait_for_timeout(250); b, more = await heard(pg), await pg.evaluate(seen)
        check("lời dặn 5–6 tuổi: tiếng Anh trước, bấm ? mới có tiếng Việt, vẫn ở bước đó", "line-listentap" in a and not vi(a) and "Bé" not in text and "vi-sky" in b and "Bé nghe từ" in more and await pg.locator(".coach.act").count() == 1 and not pg.errs, f"{a} | {b} | {text!r} {pg.errs}")
        await pg.evaluate("G.state.told = { petgoal: 1, house: 1, yard: 1 }; G.save()"); await start(pg, "G.play('sky')"); await pg.wait_for_selector(".coach.act")
        try:
            await pg.wait_for_function("PLAYED.has('vi-sky.mp3')", timeout=8000); idle = True
        except Exception:
            idle = False
        check("lời dặn 5–6 tuổi: để yên thì tự nói tiếng Việt", idle and "Bé nghe từ" in await pg.evaluate(seen))
        await start(pg, "ClassGames.search(G, Class.UNITS[1], Class.STATIONS.find(s => s.id === 'search'))"); await pg.wait_for_selector(".coach"); await pg.wait_for_timeout(250); c = await heard(pg)
        check("lời dặn 5–6 tuổi: trò luật dài lần đầu có cả hai thứ tiếng", "vi-search1" in c and not pg.errs, str(c))
        await pg.context.close()

    async def demo():
        """Trò chỉ làm mẫu (tô chữ): xem xong có Your turn; ngồi yên 12 giây thì chỉ lại kèm tiếng Việt."""
        pg = await fresh(browser, url, {"told": none})
        await start(pg, "G.play('trace')"); await pg.wait_for_selector(".coach"); await pg.wait_for_function("!document.querySelector('.coach')"); await pg.wait_for_timeout(300); a = await heard(pg)
        try:
            await pg.wait_for_function("PLAYED.has('vi-trace.mp3')", timeout=16000); late = True
        except Exception:
            late = False
        check("lời dặn: làm mẫu xong nói Your turn, bé ngồi yên thì chỉ lại bằng tiếng Việt", "line-movefinger" in a and "line-yourturn" in a and not vi(a) and late and not pg.errs, f"{a} {late} {pg.errs}")
        await pg.context.close()

    async def off():
        pg = await fresh(browser, url, {"years": 3, "told": {"petgoal": 1}, "rice": 2})
        # Bài còn khóa: mặc định luôn nói tiếng Việt, kể cả khi đã nghe nhiều lần.
        await pg.evaluate("G.state.lessons = { 'animals-0': 1 }"); lock = []
        for _ in range(2):
            await start(pg, "G.play('hero')"); await pg.wait_for_timeout(200); lock.append(await heard(pg))
        await pg.evaluate("G.parents(); document.querySelector('.switch[data-key=guide]').click()"); saved = await pg.evaluate("JSON.parse(localStorage.bibo).settings.guide")
        await start(pg, "G.play('hero')"); await pg.wait_for_timeout(200); a = await heard(pg)
        await pg.evaluate("for (const k of Path.road(3)) G.state.lessons[k] = 1")
        await start(pg, "G.play('sky')"); await pg.wait_for_selector(".coach.act"); await pg.wait_for_timeout(1500); b, text = await heard(pg), await pg.evaluate(seen)
        await pg.evaluate("document.querySelector('.coach').click()"); await start(pg, "G.house()"); await pg.wait_for_selector(".coach"); await pg.wait_for_timeout(2500); c = await heard(pg)
        await start(pg, "G.rice({ view: 'food' })"); await pg.wait_for_timeout(200); d, rice = await heard(pg), await pg.inner_text(".earn-say")
        for js in ("G.market('cast')", "G.market('pets')", "G.me()", "G.songs()"):
            await pg.evaluate("void " + js); await pg.wait_for_timeout(200)
        every = a + b + c + d + await heard(pg)
        check("lời dặn: bài khóa luôn nói tiếng Việt; bố mẹ tắt thì không còn câu tiếng Việt nào", all(vi(x) == ["vi-locked"] for x in lock) and saved is False and "line-learnfirst" in a and "line-listentap" in b and text.strip() == "Listen and tap!" and "line-baby" in c and "rice" in rice and not vi(every) and not pg.errs, f"{lock} {saved} {vi(every)} {text!r} {rice!r} {pg.errs}")
        await pg.context.close()

    lost = [k for k in (await table(browser, url)) if not (ROOT / "audio" / f"line-{k}.mp3").exists()]
    check("lời dặn: câu lệnh nào cũng có tiếng", not lost, str(lost))
    await asyncio.gather(little(), big(), demo(), off())


async def table(browser, url):
    pg = await browser.new_page(); await pg.goto(url)
    keys = await pg.evaluate("[...new Set([...Object.values(BIBO_EXTRA.cue), 'needrice', 'yourturn', 'tryagain'])]"); await pg.close()
    return keys


async def lanes(browser, url):
    """Trò chạy: bấm ô tròn, chạm thẳng vào hình ở xa, và vuốt đều đổi đúng làn; sai liền mấy lần thì bàn tay hiện ra chỉ giúp."""
    for size in ((820, 1180), (390, 844), (844, 390)):
        pg = await fresh(browser, url, {}, size)
        await pg.evaluate("void G.play('run')"); await pg.wait_for_timeout(300)
        lane = lambda: pg.evaluate("CTX.probe().lane")
        got = []
        for i in (2, 0, 1, 2):
            b = await pg.locator(".pad").nth(i).bounding_box(); await pg.mouse.click(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2); got.append(await lane())
        boxes = [await pg.locator(".pad").nth(i).bounding_box() for i in range(3)]
        apart = all(a["x"] + a["width"] <= b["x"] for a, b in zip(boxes, boxes[1:])) and boxes[0]["x"] >= 0 and boxes[2]["x"] + boxes[2]["width"] <= size[0]
        async def swipe(dx, slow):
            x, y = size[0] / 2, size[1] * .55
            await pg.mouse.move(x, y); await pg.mouse.down()
            if slow: await pg.wait_for_timeout(60)
            await pg.mouse.move(x + dx, y + 8, steps=4); await pg.mouse.up(); await pg.wait_for_timeout(40)
            return await lane()
        sw = [await swipe(-45, False), await swipe(-45, False), await swipe(45, True), await swipe(45, True)]
        far = []
        for _ in range(4):  # hình ở giữa đường: chỗ mà trước đây chạm vào hình bên phải lại thành làn giữa
            await pg.wait_for_function("CTX.probe().pics.some(p => p.z < .55 && p.z > .2)", timeout=15000)
            r = await pg.evaluate("i => { const ps = CTX.probe().pics, p = ps[i % ps.length]; const c = document.querySelector('.track-view'); for (const t of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 9, clientX: p.x, clientY: p.y })); return [p.lane, CTX.probe().lane]; }", _)
            far.append(r[0] == r[1]); await pg.wait_for_function("!CTX.probe().pics.length", timeout=15000)
        check(f"chạy {size[0]}x{size[1]}: ô tròn, vuốt, chạm hình ở xa đều đúng làn", got == [1, -1, 0, 1] and sw == [0, -1, 0, 1] and all(far) and apart and not pg.errs, f"{got} {sw} {far} {apart} {pg.errs}")
        await pg.context.close()
    pg = await fresh(browser, url, {})
    await pg.evaluate("void G.play('run'); window.T = setInterval(() => { const p = CTX.probe && CTX.probe(); if (p && p.want != null) p.steer(p.want === 0 ? 1 : 0); }, 60)")
    try:
        await pg.wait_for_selector(".pad-hand:not([hidden])", timeout=30000)
        x, want = await pg.evaluate("[document.querySelector('.pad-hand').style.left, CTX.probe().want]")
        check("chạy: bé sai liền mấy lần thì có bàn tay chỉ đúng ô", x == await pg.evaluate("w => document.querySelectorAll('.pad')[w + 1].style.left", want))
    except Exception as e:
        check("chạy: bé sai liền mấy lần thì có bàn tay chỉ đúng ô", False, str(e)[:120])
    await pg.context.close()


async def pets(browser, url):
    """Mua thú cưng, chăm, lên cấp, không lẫn với Bô; hết lúa thì kiếm xong được về đúng con đang chăm."""
    pg = await fresh(browser, url, {"rice": 70, "told": {**{k: 1 for k in ("house", "pets")}}, "needAt": 9e15}, (820, 1180))
    st = lambda: pg.evaluate("JSON.parse(localStorage.bibo)")
    goal = (await st())["goal"]
    tap = "w => document.querySelector(`.ware[aria-label=${w}]`).click()"
    await pg.evaluate("G.market('pets')"); await pg.evaluate(tap, "dragon"); s = await st()
    check("thú cưng: cún con là mục tiêu để dành đầu tiên; chưa đủ lúa mua rồng thì thành món để dành", goal == "mate-puppy" and s["goal"] == "mate-dragon" and s["rice"] == 70 and not s["pets"], str(goal))
    await pg.evaluate(tap, "puppy"); await pg.wait_for_selector(".coach"); await pg.wait_for_timeout(200)
    s = await st(); bo = s["love"], s["pet"]
    a = s["rice"] == 10 and s["pets"][0]["kind"] == "puppy" and await pg.locator(".house .hero .mate").count() == 1 and await pg.locator(".mate-btn").count() == 2
    await pg.evaluate("document.querySelector('.coach')?.click()"); await pg.wait_for_function("!document.querySelector('.coach')")
    check("thú cưng: mua xong về nhà ngay, có lời chào, trừ đúng lúa", a and not pg.errs, str(pg.errs))
    # Cho ăn hết lúa giữa bữa, đi kiếm, quay về đúng cún con.
    feed = "() => { const w = G.wordOf[G.state.pets[0].wish]; const b = w && document.querySelector(`.fridge .ware[aria-label=\"${w.en}\"]`); if (b) b.click(); }"
    await pg.evaluate("G.state.pets[0].pet.food = 5; G.state.pets[0].love = 4; G.state.pets[0].need = 'hungry'; G.state.pets[0].wish = 'fruits-apple'; G.house('food', 'puppy')")
    await pg.evaluate(feed); await pg.wait_for_function("G.state.pets[0].wish !== 'fruits-apple'"); await pg.wait_for_timeout(500); await pg.evaluate(feed)
    await pg.wait_for_selector(".earn .hero .mate", timeout=8000)
    await pg.evaluate("G.win({ rice: 60, color: '#8FD14F', again() {} }); document.querySelector('.finish .go').click()")
    back = await pg.evaluate("!!document.querySelector('.house.kitchen .hero .mate')")
    for _ in range(12):
        if (await st())["pets"][0]["love"] >= 5: break
        await pg.evaluate(feed); await pg.wait_for_timeout(300)
    await pg.wait_for_selector(".grow-up"); await pg.wait_for_function("!document.querySelector('.grow-up')", timeout=8000)
    s = await st()
    check("thú cưng: hết lúa thì đi kiếm rồi về đúng con đang chăm; đủ 5 lần chăm lên cấp 2, tặng 30 lúa", back and s["pets"][0]["love"] == 5 and s["love"] == bo[0] and await pg.inner_text(".growth .lv") == "2" and 30 < s["rice"] < 80, f"{back} {s['pets'][0]['love']} lúa {s['rice']}")
    await pg.evaluate("G.state.pets[0].pet.clean = 30; G.house('clean', 'puppy')"); await pg.evaluate(CARE); await pg.evaluate("document.querySelector('.room-panel .do-it').click()")
    await pg.wait_for_function("G.state.pets[0].pet.clean > 95", timeout=25000); await pg.evaluate("clearInterval(window.T)")
    s = await st()
    check("thú cưng: tắm được, sạch cún con chứ không phải Bô", s["love"] == bo[0] and s["pet"]["clean"] < 90 and s["pets"][0]["love"] == 6)
    await pg.evaluate("G.state.pets[0].need = 'thirsty'; G.state.pets[0].wish = 'drink-water'; G.save(); G.village()")
    v = await pg.locator(".village .pal .pal-wish").count(); await pg.evaluate("document.querySelector('.pal').click()")
    h1 = await pg.evaluate("!!document.querySelector('.fridge.drink') && !!document.querySelector('.house .hero .mate')"); await pg.evaluate("document.querySelector('.mate-btn').click()")
    h2 = await pg.locator(".house .hero .mate").count()
    await pg.evaluate("G.market('pets')"); r = (await st())["rice"]; await pg.evaluate(tap, "puppy")
    check("thú cưng: đi trong làng, cần gì hiện bong bóng, chạm vào là tới chỗ chăm; đổi qua lại với Bô; mua rồi thì không mua lần nữa", v == 1 and h1 and h2 == 0 and (await st())["rice"] == r and len((await st())["pets"]) == 1 and not pg.errs, f"{v} {h1} {h2} {pg.errs}")
    await pg.context.close()


async def lose(browser, url):
    pg = await fresh(browser, url)
    await pg.evaluate("G.play('run')")
    await pg.evaluate("setInterval(() => { const p = CTX.probe && CTX.probe(); if (p && p.want != null) p.steer(p.want === 0 ? 1 : 0); }, 60)")
    await pg.wait_for_selector(".finish", timeout=50000)
    s = await pg.evaluate("JSON.parse(localStorage.bibo)")
    check("run: chọn sai hết vẫn về đích, không lên cấp", "run" not in s["levels"] and not pg.errs, str(pg.errs))
    await pg.context.close()


async def stories(browser, url):
    pg = await fresh(browser, url, size=(390, 844))
    for i, sid in enumerate(await pg.evaluate("BIBO_STORIES.map(s => s.id)")):
        await pg.evaluate("i => { clearInterval(window.T); Stories.play(G, BIBO_STORIES[i]); window.T = setInterval(() => { const $ = s => document.querySelector(s);"
                          "if ($('.page-box .go:not([hidden])')) $('.page-box .go').click(); else if ($('.choice')) document.querySelectorAll('.choice')[i % 2].click();"
                          "else if ($('.ask')) { const a = BIBO_STORIES[i].scenes.map(s => s.act).find(a => a && a.text === $('.ask').textContent); if (a.target) [...document.querySelectorAll('.actor')].find(b => b.word === a.target).click(); } }, 50) }", i)
        try:
            await pg.wait_for_selector(".finish", timeout=20000)
            missing = [f for f in await pg.evaluate("[...PLAYED]") if f.endswith(".mp3") and not (ROOT / "audio" / f).exists()]
            check(f"chuyện {sid}", not missing and not pg.errs, f"{missing} {pg.errs}" if missing or pg.errs else "")
        except Exception:
            check(f"chuyện {sid}", False, "kẹt")
    # Lần đầu nghe thì kèm tiếng Việt, nghe lại thì chỉ còn tiếng Anh, bấm lá cờ mới nghe nghĩa.
    async def listen(flag):
        await pg.evaluate("clearInterval(window.T); PLAYED.clear(); void Stories.play(G, BIBO_STORIES[0])")
        await pg.wait_for_selector(".page-box .go:not([hidden])")
        first = await pg.evaluate("[...PLAYED].filter(f => f.includes('story-'))")
        if flag:
            await pg.click(".viet"); await pg.wait_for_timeout(300)
        return first, await pg.evaluate("[...PLAYED].filter(f => f.startsWith('vi-story-'))")
    two = await listen(True)
    await pg.evaluate("delete G.state.told['tale-moo']")
    one = await listen(False)
    check("chuyện: lần đầu kể kèm tiếng Việt, lần sau chỉ tiếng Anh, bấm lá cờ thì nghe nghĩa", one[0] == ["story-moo-0.mp3", "vi-story-moo-0.mp3"] and two[0] == ["story-moo-0.mp3"] and two[1] == ["vi-story-moo-0.mp3"] and not pg.errs, f"{one} {two} {pg.errs}")
    await pg.context.close()


async def yard(browser, url):
    """Bô tự đi lại và chơi với các bạn; bé chạm sân thì Bô chạy tới, chạm bạn nào thì chơi với bạn đó; không ai ra khỏi màn hình."""
    for size in ((1180, 820), (390, 844), (844, 390)):
        pg = await fresh(browser, url, {"needAt": 9e15, "own": {"cast-chief": 1, "cast-hero": 1}, "items": [{"w": "toys-ball", "x": 45, "y": 72}, {"w": "animals-cow", "x": 20, "y": 70}]}, size)
        await pg.evaluate("G.state.pets = ['puppy', 'kitten'].map(k => Object.assign(Pet.adopt(k), { needAt: 9e15 })); G.village()")
        seen = await pg.evaluate("""() => new Promise(end => { const y = CTX.yard, bo = y.all.find(a => a.bo), xs = [], out = new Set(); let plays = 0, n = 0; const t = setInterval(() => {
            xs.push(bo.x); if (bo.scene) plays++; for (const a of y.all) { const r = a.el.getBoundingClientRect(); if (r.left < -14 || r.right > innerWidth + 14) out.add(a.el.className + ' ' + Math.round(r.left) + '-' + Math.round(r.right)); }
            if (++n > 160) { clearInterval(t); end([Math.max(...xs) - Math.min(...xs), plays, [...out]]); } }, 40); })""")
        r = await pg.evaluate("(() => { const r = document.querySelector('.land').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()")
        await pg.evaluate("window.NEAR = 99; setInterval(() => { const b = CTX.yard.all.find(a => a.bo); NEAR = Math.min(NEAR, Math.abs(b.x - 30)); }, 10)")
        await pg.evaluate("([x, y]) => document.querySelector('.land').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y }))", [r[0] + r[2] * .3, r[1] + r[3] * .76])
        await pg.wait_for_timeout(900)
        near = await pg.evaluate("NEAR")
        friend = await pg.evaluate("(() => { const y = CTX.yard, g = y.all.find(a => a.el.matches('.visitor')), b = y.all.find(a => a.bo); g.el.click(); return !!g.scene && g.scene === b.scene; })()")
        await pg.evaluate("Object.assign(G.state, { need: 'hungry', wish: 'fruits-banana', needAt: 0 }); Object.assign(G.state.pet, { food: 30 }); G.village()"); await pg.wait_for_timeout(700)
        calm = await pg.evaluate("(() => { const b = CTX.yard.all.find(a => a.bo); return [CTX.yard.still, b.x, b.y, document.querySelector('.wish').hidden]; })()")
        check(f"làng {size[0]}x{size[1]}: Bô tự đi chơi, chạm đâu chạy tới đó, chạm bạn thì chơi cùng, đói thì đứng giữa sân", seen[0] > 15 and seen[1] > 10 and not seen[2] and near < 4 and friend and calm == [True, 50, 80, False] and not pg.errs, f"{seen} {near:.1f} {friend} {calm} {pg.errs}")
        await pg.context.close()
    pg = await fresh(browser, url, {"needAt": 9e15})
    await pg.emulate_media(reduced_motion="reduce"); await pg.evaluate("G.village()")
    a = await pg.evaluate("CTX.yard.all.map(a => a.x)"); await pg.wait_for_timeout(1500)
    check("làng: máy bật giảm chuyển động thì không ai tự đi", a == await pg.evaluate("CTX.yard.all.map(a => a.x)") and not pg.errs, str(pg.errs))
    await pg.context.close()


async def slips(browser, url):
    """Nhảy mây, nối đúng: chạm sai không thua, sai thì mây tan hoặc hình đúng sáng lên, vẫn tới đích nhưng ít sao hơn."""
    for name, cls in (("sky", ".jump-cloud:not(.perch):not(.poof)"), ("match", ".tie-low:not(.tied)")):
        pg = await fresh(browser, url, {}, (390, 844))
        await pg.evaluate("n => void G.play(n)", name)
        await pg.evaluate("""c => { let was = null, n = 0; window.HINTS = 0; window.T = setInterval(() => { const p = CTX.probe && CTX.probe(); if (!p || !p.want) return; const all = [...document.querySelectorAll(c)], en = b => b.getAttribute('aria-label');
            if (was !== p.want) { was = p.want; n = 0; } if (document.querySelector('.hint')) HINTS++;
            const b = n < 2 && all.find(b => en(b) !== p.want) || all.find(b => en(b) === p.want); n++; if (b) b.click(); }, 60); }""", cls)
        try:
            await pg.wait_for_selector(".finish", timeout=50000)
        except Exception:
            check(f"{name}: chạm sai", False, f"kẹt {pg.errs}"); continue
        s = await pg.evaluate("JSON.parse(localStorage.bibo)")
        check(f"{name}: chạm sai vẫn tới đích, được chỉ hình đúng, không lên cấp", await pg.evaluate("HINTS") > 0 and s["levels"].get(name, 1) == 1 and s["rice"] > 200 and not pg.errs, f"{s['levels']} {pg.errs}")
        await pg.context.close()


async def village(browser, url):
    pg = await fresh(browser, url, {"items": [{"w": "toys-ball", "x": 20, "y": 78}], "needAt": 9e15})
    st = lambda: pg.evaluate("JSON.parse(localStorage.bibo)")
    async def buy(tab, word):
        await pg.evaluate("t => G.market(t)", tab)
        await pg.evaluate("w => document.querySelector(`.ware[aria-label='${w}']`).click()", word)
        await pg.wait_for_timeout(80)
    await pg.evaluate("[...document.querySelectorAll('.dock-btn')].pop().click()")
    a = await pg.locator(".market").count(); await pg.evaluate("G.village(); document.querySelector('.purse').click()")
    check("chợ: vào được từ thanh dưới và từ ô đếm lúa", a == 1 and await pg.locator(".market").count() == 1)
    await buy("wear", "blue"); await buy("wear", "hat"); await buy("decor", "cat")
    s = await st()
    check("chợ: mua khăn, mũ, con mèo; mua đồ làng xong thì về làng", s["scarf"] == "blue" and s["worn"]["head"] == "clothes-hat" and [i["w"] for i in s["items"]] == ["toys-ball", "animals-cat"] and s["rice"] == 200 - 65 and await pg.locator(".village .prop:not(.pal)").count() == 2, f"còn {s['rice']}")
    await buy("wear", "hat"); s = await st()
    check("chợ: đồ đã mua thì cởi ra, mặc lại không mất lúa", s["worn"]["head"] is None and s["rice"] == 135)
    await buy("land", "beach"); s = await st()
    check("chợ: chưa đủ lúa thì không trừ, thành món để dành", s["land"] is None and s["rice"] == 135 and s["goal"] == "shop-beach" and await pg.locator(".market .goal").count() == 1)
    await pg.evaluate("G.win({ rice: 20, color: '#8FD14F', again() {} })")
    ready = await pg.locator(".finish .goal.full").count() + await pg.locator(".finish .tool.beckon").count()
    await buy("land", "beach"); s = await st()
    check("chợ: để dành đủ thì được báo, mua được vùng đất mới", ready == 2 and s["land"] == "shop-beach" and s["rice"] == 5 and s["goal"] is None and await pg.locator(".village.at-beach").count() == 1, str(s["rice"]))
    # Mèo được đặt ngẫu nhiên và hay đi dạo, có lúc nằm đè lên quả bóng: cho đứng yên ở góc khác.
    await pg.emulate_media(reduced_motion="reduce")
    await pg.evaluate("Object.assign(G.state.items[1], { x: 40, y: 56 }); G.save(); G.village()")
    await pg.wait_for_timeout(300)
    async def drag(sel, x, y):
        b = await pg.locator(sel).bounding_box()
        await pg.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2); await pg.mouse.down(); await pg.mouse.move(x, y, steps=6); await pg.mouse.up()
    await drag(".prop[aria-label='ball']", 900, 560)
    s = await st()
    check("làng: kéo quả bóng sang chỗ khác, có nhớ", 70 < s["items"][0]["x"] < 82, str(s["items"][0]))
    await drag(".prop[aria-label='ball']", 600, 800)
    s2 = await st()
    check("làng: kéo xuống thanh dưới để cất, trả lại lúa", [i["w"] for i in s2["items"]] == ["animals-cat"] and s2["rice"] == s["rice"] + 20)
    await pg.evaluate("G.state.rice = 3; G.save()"); await buy("decor", "dog")
    check("chợ: không đủ lúa thì không mua được", len((await st())["items"]) == 1 and (await st())["rice"] == 3 and not pg.errs, str(pg.errs))
    await pg.context.close()


BAR = {"hungry": "food", "thirsty": "drink", "potty": "potty", "dirty": "clean", "sleepy": "sleep", "bored": "fun", "bake": "food"}
COST = {"hungry": 8, "thirsty": 5, "dirty": 6, "bake": 15}
# Bé chăm Bô: nhìn xem Bô bảo gì rồi làm đúng.
CARE = """() => { window.T = setInterval(() => { const p = CTX.probe && CTX.probe(), $ = s => document.querySelector(s); if (!p) return;
  const at = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y }));
  if (p.want) { const w = G.wordOf[p.want], b = w ? $(`.fridge .ware[aria-label="${w.en}"]`) : $(`.throw[aria-label=${p.want}]`); if (b) b.click(); }
  if (p.mix) at($('.bowl'), 'pointerdown', 0, 0);
  if (p.eat) $('.cake-out').click();
  if (p.flush) $('.flush').click();
  if (p.soap || p.lamp) $('.room-panel .do-it').click();
  if (p.part) { const m = $(`.mud[data-part=${p.part}]`); if (m) { const r = m.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; at($('.room-stage'), 'pointerdown', x, y); at($('.room-stage'), 'pointermove', x + 2, y); at($('.room-stage'), 'pointerup', x, y); } }
}, 40); }"""


async def house(browser, url, kind, size):
    pet = dict(food=60, drink=60, potty=60, clean=60, sleep=60, fun=60)
    pet[BAR[kind]] = 45
    pg = await fresh(browser, url, {"need": kind, "wish": {"hungry": "fruits-banana", "thirsty": "drink-juice"}.get(kind), "love": 7, "pet": pet}, size)
    await pg.evaluate("G.state.petAt = Date.now()")
    cost, bar = COST.get(kind, 0), BAR[kind]
    st = lambda: pg.evaluate("JSON.parse(localStorage.bibo)")
    await pg.evaluate("G.village()")
    face = await pg.evaluate("document.querySelector('.village .hero .calf').className")
    await pg.evaluate("document.querySelector('.wish:not([hidden])').click()")
    r0 = (await st())["rice"]
    if kind in ("hungry", "thirsty"):
        want = {"hungry": "banana", "thirsty": "juice"}[kind]
        await pg.evaluate("w => [...document.querySelectorAll('.fridge .ware')].find(b => b.getAttribute('aria-label') !== w).click()", want)
        s = await st()
        check(f"nhà: {kind}: đưa sai món thì Bô không nhận, không mất lúa", s["rice"] == r0 and s["need"] == kind)
        await pg.evaluate("w => document.querySelector(`.fridge .ware[aria-label='${w}']`).click()", want)
    else:
        await pg.evaluate(CARE)
        await pg.evaluate("document.querySelector('.room-panel .do-it').click()")
    try:
        await pg.wait_for_function("JSON.parse(localStorage.bibo).need === null", timeout=25000)
        await pg.wait_for_function("G.state.rice === %d" % (r0 + 50 - cost), timeout=8000)
    except Exception:
        return check(f"nhà: {kind}", False, "kẹt " + await pg.evaluate("JSON.stringify(CTX.probe()) + document.querySelector('.room-panel').innerHTML.slice(0, 200)"))
    s = await st()
    missing = [f for f in await pg.evaluate("[...PLAYED]") if f.endswith(".mp3") and not (ROOT / "audio" / f).exists()]
    check(f"nhà: {kind}: mặt Bô đổi đúng, chăm xong thì vòng tròn đầy lại, đủ lần thì Bô lớn và tặng lúa", (kind in face or kind == "bake") and s["love"] == 8 and s["rice"] == r0 - cost + 50 and s["pet"][bar] > 68 and s["needAt"] > 0 and not missing and not pg.errs, f"{face} {s['rice'] - r0} {missing} {pg.errs}")
    await pg.evaluate("clearInterval(window.T); G.village()")
    check(f"nhà: {kind}: Bô trong làng to hơn trước", await pg.evaluate("UI.look.age === 1 && +document.querySelector('.village .hero').style.getPropertyValue('--grow') > .8"))
    check(f"nhà: {kind}: chăm xong Bô vui lại, chưa đòi gì ngay", await pg.evaluate("document.querySelector('.wish').hidden"))
    await pg.context.close()


async def earn(browser, url):
    """Lần đầu vào nhà có bàn tay chỉ dẫn; hết lúa giữa bữa thì được đưa đi kiếm lúa, kiếm xong về đúng chỗ, Bô ăn tiếp."""
    pg = await fresh(browser, url, {"told": {"petgoal": 1}, "rice": 9, "pet": dict(food=10, drink=60, potty=60, clean=60, sleep=60, fun=60)}, (390, 844))
    st = lambda: pg.evaluate("JSON.parse(localStorage.bibo)")
    await pg.evaluate("G.state.petAt = Date.now(); G.village()")
    hint = await pg.locator(".show-way").count()
    await pg.evaluate("document.querySelector('.wish').click()")
    texts = []
    while t := await pg.evaluate("(() => { const c = document.querySelector('.coach'); if (!c) return null; const t = c.querySelector('.coach-words').textContent; c.click(); return t || ' '; })()"):
        texts += [t] if t.strip() and t not in texts else []
        await pg.wait_for_timeout(40)
    await pg.evaluate("G.village()"); again = await pg.locator(".show-way").count(); await pg.evaluate("G.house()")
    check("chỉ dẫn: lần đầu có bàn tay và 4 lời dặn, lần sau thôi", hint == 1 and len(set(texts)) == 4 and again == 0 and await pg.locator(".coach").count() == 0, str(texts))
    feed = "() => document.querySelector(`.fridge .ware[aria-label=\"${G.wordOf[G.state.wish].en}\"]`).click()"
    w1 = (await st())["wish"]; await pg.evaluate(feed)
    await pg.wait_for_function("w => G.state.wish && G.state.wish !== w", arg=w1); s = await st()
    check("nuôi: Bô đói nhiều thì ăn một món chưa no, xin thêm món khác", s["need"] == "hungry" and s["rice"] == 1 and 30 < s["pet"]["food"] < 40, str(s["pet"]["food"]))
    await pg.wait_for_timeout(700); await pg.evaluate(feed)
    await pg.wait_for_selector(".earn"); heard = await pg.evaluate("[...PLAYED]")
    check("lúa: hết lúa thì hiện màn kiếm lúa, dặn bằng tiếng Việt, không trừ lúa", await pg.locator(".way-card").count() == 4 and "vi-norice.mp3" in " ".join(heard) or await pg.locator(".earn-say").inner_text() != "" and (await st())["rice"] == 1, "")
    await pg.evaluate("document.querySelectorAll('.way-card')[1].click()"); a = await pg.locator(".arcade").count()
    await pg.evaluate("G.win({ rice: 20, color: '#8FD14F', again() {} }); document.querySelector('.finish .go').click()")
    b = await pg.evaluate("!!document.querySelector('.house.kitchen .fridge.food')")
    for _ in range(2):
        await pg.wait_for_timeout(300); await pg.evaluate(feed); await pg.wait_for_timeout(900)
    s = await st()
    check("lúa: chơi xong được đưa về đúng bữa ăn dở, ăn no thì tính một lần chăm", a == 1 and b and s["need"] != "hungry" and s["love"] == 1 and s["rice"] == 5 and not pg.errs, f"{a} {b} {s['need']} {s['love']} {s['rice']} {pg.errs}")
    # Vắng nhà ba ngày: Bô đói nhưng không cạn sạch, không có gì bị mất.
    gone = await pg.evaluate("(() => { const s = Progress.fresh(), all = Object.keys(Pet.RATE); Pet.tick(s, all, 1e12, false); s.love = 30; Pet.tick(s, all, 1e12 + 3 * 864e5, false); return [Math.min(...Object.values(s.pet)), Pet.age(s)]; })()")
    check("nuôi: nghỉ mấy hôm thì Bô chỉ đói, không bé lại, không cạn sạch", 19 <= gone[0] <= 20 and gone[1] == 2, str(gone))
    await pg.context.close()


async def kids(browser, url):
    """Hai bé một máy: tiến độ không dính nhau, mở app thì hỏi ai chơi, gắn máy cho một bé."""
    pg = await fresh(browser, url)
    first = await pg.evaluate("localStorage.bibo")
    where = lambda: pg.evaluate("document.querySelector('#app').firstElementChild.className.split(' ')[0]")
    await pg.evaluate("G.parents()"); await pg.click("text=Thêm bé")
    await pg.keyboard.type("Tôm"); await pg.keyboard.press("Tab")
    await pg.click("text=Mở hồ sơ")
    await pg.click("text=Quay lại làng của bé"); asked = await pg.locator(".ask-age .age-card").count(); await pg.click(".age-card >> nth=0"); young = await pg.evaluate("[G.age, G.nextLesson(), document.querySelectorAll('.cottage.school').length]")
    check("hồ sơ: bé mới được hỏi tuổi một lần; bé 3–4 tuổi không có Lớp học", asked == 2 and young == [3, "animals-0", 0], str(young))
    await pg.evaluate("G.parents()"); lead = await pg.inner_text(".lead")
    await pg.select_option("[data-kid='2'] .age-pick", "5"); old = await pg.evaluate("(G.village(), [G.age, document.querySelectorAll('.cottage.school').length, JSON.parse(localStorage['bibo-kids']).kids.map(k => k.age)])")
    check("hồ sơ: đổi tuổi trong góc Bố mẹ", old == [5, 1, [5, 5]], str(old))
    await pg.evaluate("G.parents(); document.querySelector('.path-box').open = true; document.querySelector('.path-list .now .plain').click()")
    knew = await pg.evaluate("[Object.keys(G.state.lessons), Object.keys(G.state.words).length, G.nextLesson(), document.querySelectorAll('.path-list .done').length]")
    check("hồ sơ: bấm Bé đã biết thì qua bài, mở bài sau", knew[0] == ["animals-0"] and knew[1] >= 4 and knew[2] == "fruits-0" and knew[3] == 1, str(knew))
    await pg.evaluate("G.state.lessons = {}; G.state.words = {}")
    await pg.evaluate("G.village(); G.state.rice = 777; G.state.settings.limit = 10; G.heard('x', true); Progress.learn(G.state, 'animals-cat', 1); G.save()")
    two, one = await pg.evaluate("JSON.parse(localStorage['bibo-2'])"), await pg.evaluate("JSON.parse(localStorage.bibo)")
    f = json.loads(first)
    check("hồ sơ: bé thứ hai bắt đầu từ đầu, bé thứ nhất không đổi gì", "Tôm chưa học" in lead and two["rice"] == 777 and list(two["words"]) == ["animals-cat"] and all(one[k] == f[k] for k in ("rice", "words", "lessons", "settings", "items", "levels")), lead)
    await pg.reload()
    a = await where(); names = await pg.locator(".kid").all_inner_texts()
    await pg.click(".kid >> nth=1"); r2 = await pg.evaluate("document.querySelector('.purse b').textContent")
    await pg.click(".brand.me"); await pg.click(".me-card >> nth=1"); b = await where()
    await pg.click(".kid >> nth=0"); r1 = await pg.evaluate("document.querySelector('.purse b').textContent")
    check("hồ sơ: mở app thì hỏi ai chơi, đổi bé ngay trong làng", a == b == "who" and names[1].strip() == "Tôm" and [r2, r1] == ["777", str(f["rice"])], f"{a} {b} {names} {r1} {r2}")
    await pg.evaluate("G.parents()"); await pg.select_option(".family ~ .setting select", label="Tôm"); await pg.reload()
    c = await where(); await pg.click(".welcome", force=True)
    check("hồ sơ: gắn máy cho một bé thì vào thẳng bé đó", c == "welcome" and await pg.evaluate("document.querySelector('.purse b').textContent") == "777")
    await pg.evaluate("G.parents()"); d = pg.locator(".family li >> nth=1 >> .danger")
    await d.click(); still = await pg.evaluate("'bibo-2' in localStorage"); await d.click()
    check("hồ sơ: xóa phải bấm hai lần, chỉ mất bé đó", still and not await pg.evaluate("'bibo-2' in localStorage") and await pg.evaluate("JSON.parse(localStorage.bibo).rice") == f["rice"] and await pg.locator(".family li").count() == 1 and not pg.errs, str(pg.errs))
    await pg.reload(); check("hồ sơ: còn một bé thì không hỏi nữa", await where() == "welcome")
    await pg.context.close()


async def whole_song(browser, url):
    """Tiếng thật: xong một câu thì có nút hát cả bài; phím sáng phải khớp với giọng hát; bấm theo được lúa."""
    ctx = await browser.new_context()
    pg = await ctx.new_page(); pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    await pg.add_init_script("window.AUDIOS = []; const A = Audio; window.Audio = function (...a) { const x = new A(...a); AUDIOS.push(x); return x; }; document.addEventListener('DOMContentLoaded', () => { const v = Village.open; Village.open = g => { window.G = g; const show = g.show; g.show = (...a) => (window.CTX = show(...a)); Village.open = v; return v(g); }; }, true)")
    await pg.goto(url); await pg.click(".welcome", force=True); await pg.click(".age-card >> nth=0")
    await pg.evaluate("""() => { const S = BIBO_EXTRA.songs.find(s => s.id === 'row'); window.LOG = []; window.SCORE = []; let t = 4 * S.beat;
        for (const l of S.lines) { l.notes.forEach((k, i) => { SCORE.push([t, k]); t += l.beats[i] * S.beat; }); t += (l.rest || 0) * S.beat; }
        void Games.song(G, S); let was = null;
        setInterval(() => { const n = CTX.probe && CTX.probe().next; if (n == null) { was = null; return; } const a = AUDIOS[0], sung = document.querySelector('.song.whole');
          if (!sung) { document.querySelectorAll('.bar-key')[n].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); const w = document.querySelector('.whole-btn:not([hidden])'); if (w) w.click(); return; }
          if (n !== was) { was = n; if (!a.paused) LOG.push([a.currentTime, n]); } const e = SCORE.find(x => x[1] === n && Math.abs(x[0] - a.currentTime) < .06); if (e) document.querySelectorAll('.bar-key')[n].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }, 20); }""")
    try:
        await pg.wait_for_selector(".finish", timeout=50000)
    except Exception:
        return check("hát cả bài: tiếng thật", False, "không xong " + str(pg.errs))
    r = await pg.evaluate("LOG.map(([t, n]) => { const e = SCORE.filter(x => x[1] === n).map(x => x[0] - t).sort((a, b) => Math.abs(a - .35) - Math.abs(b - .35))[0]; return e; })")
    rice = int((await pg.inner_text(".prize b")).strip("+"))
    check("hát cả bài: phím sáng trước tiếng hát khoảng 1/3 giây, khớp suốt bài, có lúa", len(r) >= 15 and min(r) > .1 and max(r) < .55 and rice >= 5 + 3 + 4 and not pg.errs, f"{len(r)} phím, lệch {min(r, default=0):.2f} tới {max(r, default=0):.2f} giây, +{rice} lúa {pg.errs}")
    # Tốc độ thật: đúng file nhanh, phím sáng vẫn khớp, bấm đúng thì ba sao; đang hát mà đổi tốc độ thì hát lại từ đầu bằng tốc độ mới.
    await pg.evaluate("""() => { const S = BIBO_EXTRA.songs.find(s => s.id === 'row'), beat = S.faster[1]; LOG.length = SCORE.length = 0; let t = 4 * beat;
        for (const l of S.lines) { l.notes.forEach((k, i) => { SCORE.push([t, k]); t += l.beats[i] * beat; }); t += (l.rest || 0) * beat; } void Games.song(G, S, true, 1); }""")
    try:
        await pg.wait_for_function("AUDIOS[0].src.includes('sing-row-2') && AUDIOS[0].currentTime > .3", timeout=15000)
        await pg.evaluate("document.querySelectorAll('.paces .pace-btn')[2].click(); LOG.length = 0")
        await pg.wait_for_function("AUDIOS[0].src.includes('sing-row-3') && AUDIOS[0].currentTime > .3", timeout=15000)
        await pg.wait_for_selector(".finish", timeout=40000)
    except Exception:
        return check("hát nhanh: tiếng thật", False, "không xong " + await pg.evaluate("AUDIOS[0].src") + str(pg.errs))
    r = await pg.evaluate("LOG.map(([t, n]) => SCORE.filter(x => x[1] === n).map(x => x[0] - t).sort((a, b) => Math.abs(a - .25) - Math.abs(b - .25))[0])")
    beats = await pg.evaluate("G.state.beats")
    check("hát nhanh: đổi tốc độ giữa bài, phím sáng khớp tiếng hát, ba sao", len(r) >= 12 and min(r) > .05 and max(r) < .55 and beats == {"row-0": 3, "row-2": 3} and not pg.errs, f"{len(r)} phím, lệch {min(r, default=0):.2f} tới {max(r, default=0):.2f} giây, {beats} {pg.errs}")
    await ctx.close()


async def ai(browser, base):
    url = base + "/index.html"
    pg = await fresh(browser, url)
    seen, mode = {}, {"v": "ok"}
    good = {"stories": [{"title": f"Story {k}", "title_vi": f"Chuyện {k}", "bg": "sea", "scenes": [
        dict(text="The cat sees a boat.", vi="Mèo thấy thuyền.", cast=["animals-cat", "vehicles-boat"], act_type=t, act_text=q, target=g, options=o)
        for t, q, g, o in [("tap", "Find the boat!", "vehicles-boat", []), ("do", "Clap your hands!", "", []), ("none", "", "", []),
                           ("choose", "What now?", "", [{"word": "toys-ball", "reply": "Bounce!"}, {"word": "food-egg", "reply": "Crack!"}])]]} for k in range(3)]}

    async def handle(route):
        r, u = route.request, urlparse(route.request.url)
        cors = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization,content-type"}
        if r.method == "OPTIONS":
            return await route.fulfill(status=204, headers=cors)
        if u.path == "/auth":
            seen["auth"] = {k: v[0] for k, v in parse_qs(u.query).items()}
            a = seen["auth"]
            return await route.fulfill(status=302, headers={"Location": f"{a['callback_url']}?code=C1&state={a['state']}"})
        if u.path.endswith("/auth/keys"):
            seen["exchange"] = json.loads(r.post_data)
            return await route.fulfill(status=200, headers=cors, json={"key": "sk-test"})
        seen["ask"], seen["bearer"] = json.loads(r.post_data), r.headers.get("authorization")
        if mode["v"] == "poor":
            return await route.fulfill(status=402, headers=cors, json={"error": {"code": 402}})
        text = "sorry" if mode["v"] == "junk" else json.dumps(good)
        await route.fulfill(status=200, headers=cors, json={"choices": [{"message": {"content": text}}]})

    await pg.route("https://openrouter.ai/**", handle)
    await pg.evaluate("G.parents()")
    await pg.fill("#idea", "chú mèo đi biển")
    await pg.click("text=Kết nối OpenRouter và soạn 3 chuyện")
    await pg.wait_for_selector(".draft", timeout=15000)
    a, body = seen["auth"], seen["ask"]
    check("AI: xin quyền có PKCE, trần 1 đô, hết hạn 1 giờ", a["code_challenge_method"] == "S256" and a["limit"] == "1" and a["expiration"] == "1-hour" and seen["exchange"]["code"] == "C1")
    check("AI: gửi đúng ý tưởng, cấm lưu dữ liệu", "chú mèo đi biển" in body["messages"][1]["content"] and body["provider"]["zdr"] and seen["bearer"] == "Bearer sk-test")
    stored = await pg.evaluate("JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + location.href")
    check("AI: khóa không nằm trong bộ nhớ trình duyệt hay địa chỉ trang", "sk-test" not in stored and "code=" not in stored)
    check("AI: chưa duyệt thì bé chưa thấy", await pg.evaluate("JSON.parse(localStorage.bibo).aiStories.length") == 0 and await pg.locator(".draft").count() == 3)
    await pg.click(".draft summary >> nth=0")
    await pg.click("text=Cho bé xem >> nth=0")
    check("AI: duyệt rồi mới vào tủ sách", await pg.evaluate("JSON.parse(localStorage.bibo).aiStories.length") == 1)
    for m, words in (("junk", "chưa đạt"), ("poor", "hết tiền")):
        mode["v"] = m
        await pg.click("text=Soạn 3 chuyện")
        await pg.wait_for_function("w => document.querySelector('.writer .note').textContent.includes(w)", arg=words, timeout=5000)
        check(f"AI: báo lỗi dễ hiểu khi {m}", True)
    await pg.goto(url + "?code=EVIL&state=x")
    await pg.wait_for_timeout(300)
    check("AI: link giả mạo có sẵn mã thì bỏ qua", await pg.locator(".welcome").count() == 1 and "code=" not in pg.url and not pg.errs, str(pg.errs))
    await pg.context.close()


async def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base, file = f"http://127.0.0.1:{srv.server_port}", (ROOT / "index.html").as_uri()
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        jobs = {"run1": games(b, file, "run", 1, (1180, 820)), "run4": games(b, file, "run", 4, (390, 844)), "lose": lose(b, file),
                "shop1": games(b, file, "shop", 1, (390, 844)), "shop6": games(b, file, "shop", 6, (1180, 820)),
                "night1": games(b, file, "night", 1, (390, 844)), "night7": games(b, file, "night", 7, (844, 390)),
                **{f"trace{l}": games(b, file, "trace", l, s) for l, s in ((1, (390, 844)), (2, (1180, 820)), (3, (844, 390)), (4, (390, 844)), (5, (390, 844)), (6, (1180, 820)), (7, (390, 844)), (8, (390, 844)), (9, (390, 844)), (10, (390, 844)))},
                **{f"paint{l}": games(b, file, "paint", l, (390, 844)) for l in range(1, 7)},
                "hero1": games(b, file, "hero", 1, (390, 844)), "hero3": games(b, file, "hero", 3, (844, 390)), "hero8": games(b, file, "hero", 8, (1180, 820)), "hero-slow": hero_slow(b, file), "hero-teach": hero_teach(b, file), "sums-teach": hero_teach(b, file, "sums"),
                **{f"{g}{l}": games(b, file, g, l, s) for g in ("sky", "match", "sums") for l, s in ((1, (390, 844)), (3, (1180, 820)), (6, (844, 390)))}, "slips": slips(b, file), "yard": yard(b, file),
                "maze1": games(b, file, "maze", 1, (390, 844)), "maze9": games(b, file, "maze", 9, (1180, 820)),
                **{f"song{l}": games(b, file, "song", l, (390, 844)) for l in range(1, 7)},
                **{f"house-{k}": house(b, file, k, s) for k, s in (("hungry", (390, 844)), ("thirsty", (390, 844)), ("bored", (1180, 820)), ("potty", (1180, 820)), ("dirty", (390, 844)), ("sleepy", (844, 390)), ("bake", (390, 844)))},
                **{f"teach-{k}": teach(b, file, k, s) for k, s in zip(TEACH, ((820, 1180), (390, 844), (844, 390), (820, 1180), (390, 844), (844, 390), (390, 844), (844, 390), (820, 1180)))},
                "words": words(b, file), "lanes": lanes(b, file), "pets": pets(b, file), "kids": kids(b, file), "earn": earn(b, file), "whole": whole_song(b, file),
                "back": back(b, file), "two": two_orders(b, file), "sound": real_sound(b, file), "journey": journey(b, file),
                "stories": stories(b, file), "village": village(b, file), "ai": ai(b, base)}
        if len(sys.argv) > 1 and "/" not in sys.argv[1]:
            jobs = {k: v for k, v in jobs.items() if k in sys.argv[1:] or v.close()}
        elif len(sys.argv) > 1:
            part, total = map(int, sys.argv[1].split("/"))
            jobs = {k: v for i, (k, v) in enumerate(jobs.items()) if i % total == part - 1 or v.close()}
        gate = asyncio.Semaphore(8 if len(sys.argv) < 2 else 5)  # mở quá nhiều tab cùng lúc thì trình duyệt chậm, kết quả sai

        async def one(job):
            async with gate:
                return await job
        for name, r in zip(jobs, await asyncio.gather(*map(one, jobs.values()), return_exceptions=True)):
            if isinstance(r, Exception):
                check(name, False, str(r)[:300])
        await b.close()
    srv.shutdown()
    print("HỎNG" if bad else "TẤT CẢ ĐẠT")
    sys.exit(bool(bad))

if __name__ == "__main__":
    asyncio.run(main())
