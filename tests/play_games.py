"""Cho máy tự chơi ba trò (nhiều cấp), đọc hết các chuyện, xây làng và thử phần AI với máy chủ giả.
Chạy:  python tests/play_games.py     (cần playwright và Google Chrome, như play_all.py)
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
 for (const t of BIBO_DATA.topics) { s.lessons[t.id + '-0'] = d - 1; t.lessons[0].forEach(w => Progress.learn(s, w.id, d - 1)); }
 s.rice = 200; s.settings.limit = 0; Object.assign(s, extra); localStorage.bibo = JSON.stringify(s); }"""
bad = []


def check(name, ok, note=""):
    print("  đạt" if ok else "  LỖI", name, note)
    if not ok:
        bad.append(name)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


async def fresh(browser, url, extra=None, size=(1180, 820)):
    ctx = await browser.new_context(viewport=dict(width=size[0], height=size[1]), service_workers="block")
    pg = await ctx.new_page()
    pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    await pg.add_init_script(FAST)
    # Giữ lại màn đang chạy để máy hỏi được "đáp án" qua probe().
    await pg.add_init_script("document.addEventListener('DOMContentLoaded', () => { const v = Village.open; Village.open = g => { window.G = g; const show = g.show; g.show = (...a) => (window.CTX = show(...a)); Village.open = v; return v(g); }; }, true)")
    await pg.goto(url)
    await pg.evaluate(SEED, extra or {})
    await pg.reload()
    await pg.evaluate("document.querySelector('.welcome').click()")
    return pg


async def games(browser, url, name, levels, size):
    pg = await fresh(browser, url, {"levels": {name: levels}}, size)
    before = await pg.evaluate("JSON.parse(localStorage.bibo).rice")
    await pg.evaluate("n => G.play(n)", name)
    await pg.evaluate("""name => { window.T = setInterval(() => {
        const p = CTX.probe && CTX.probe(); if (!p) return;
        if (name === 'run' && p.want != null) p.steer(p.want);
        if (name === 'shop' && p.need.length) { const b = [...document.querySelectorAll('.good')].find(b => b.word.en === p.need[0]); if (b) b.click(); }
        if (name === 'night' && p.want) { const b = [...document.querySelectorAll('.hider')].find(b => b.word.en === p.want), r = b.getBoundingClientRect();
          const o = { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }; b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); }
      }, 60) }""", name)
    try:
        await pg.wait_for_selector(".finish", timeout=50000)
    except Exception:
        check(f"{name} cấp {levels}", False, "không tới đích")
        return
    s = await pg.evaluate("JSON.parse(localStorage.bibo)")
    check(f"{name} cấp {levels}: thắng, có lúa, lên cấp", s["rice"] > before and s["levels"][name] == levels + 1 and not pg.errs, f"+{s['rice'] - before} lúa {pg.errs}")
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
    await pg.context.close()


async def village(browser, url):
    pg = await fresh(browser, url, {"items": [{"w": "toys-ball", "x": 20, "y": 78}]})
    st = lambda: pg.evaluate("JSON.parse(localStorage.bibo)")
    async def buy(word):
        await pg.evaluate("document.querySelector('.drawer').hidden && [...document.querySelectorAll('.dock-btn')].pop().click()")
        await pg.evaluate("w => document.querySelector(`.ware[aria-label='${w}']`).click()", word)
        await pg.wait_for_timeout(120)
    wish = (await st())["wish"]
    foods = await pg.evaluate("G.knownWords().filter(w => Village.useOf(w.id, G.topicOf) === 'feed').map(w => [w.id, w.en])")
    r0 = (await st())["rice"]
    await buy(next(en for i, en in foods if i != wish))
    check("làng: đưa sai món thì Bô không ăn, không mất lúa", (await st())["rice"] == r0 and (await st())["wish"] == wish)
    await buy(next(en for i, en in foods if i == wish))
    check("làng: đúng món Bô xin thì được thêm lúa, Bô xin món khác", (await st())["rice"] == r0 + 10 and (await st())["wish"] != wish)
    await buy("blue"); await buy("hat"); await buy("cat")
    s = await st()
    check("làng: mua khăn, mũ, con mèo", s["scarf"] == "blue" and s["worn"].get("hat") and [i["w"] for i in s["items"]] == ["toys-ball", "animals-cat"] and s["rice"] == r0 + 10 - 65, f"còn {s['rice']}")
    await pg.wait_for_timeout(900)
    async def drag(sel, x, y):
        b = await pg.locator(sel).bounding_box()
        await pg.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2); await pg.mouse.down(); await pg.mouse.move(x, y, steps=6); await pg.mouse.up()
    await drag(".prop[aria-label='ball']", 900, 560)
    s = await st()
    check("làng: kéo quả bóng sang chỗ khác, có nhớ", 70 < s["items"][0]["x"] < 82, str(s["items"][0]))
    await drag(".prop[aria-label='ball']", 600, 800)
    s2 = await st()
    check("làng: kéo xuống thanh dưới để cất, trả lại lúa", [i["w"] for i in s2["items"]] == ["animals-cat"] and s2["rice"] == s["rice"] + 20)
    await pg.evaluate("G.state.rice = 3; G.save()"); await buy("dog")
    check("làng: không đủ lúa thì không mua được", len((await st())["items"]) == 1 and (await st())["rice"] == 3 and not pg.errs, str(pg.errs))
    await pg.context.close()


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
                "stories": stories(b, file), "village": village(b, file), "ai": ai(b, base)}
        for name, r in zip(jobs, await asyncio.gather(*jobs.values(), return_exceptions=True)):
            if isinstance(r, Exception):
                check(name, False, str(r)[:300])
        await b.close()
    srv.shutdown()
    print("HỎNG" if bad else "TẤT CẢ ĐẠT")
    sys.exit(bool(bad))

asyncio.run(main())
