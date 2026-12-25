"""Thử thu giọng bé, mục Giọng của bé, tiến độ, đổi nhân vật và hình tài khoản, bằng micro giả của Chrome.
Chạy:  python tests/voice.py [thư mục lưu ảnh chụp]
"""
import asyncio, re, sys
from pathlib import Path
from playwright.async_api import async_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
FAST = re.search(r'FAST = """(.*?)"""', (ROOT / "tests/play_all.py").read_text("utf-8"), re.S)[1]
HOOK = "document.addEventListener('DOMContentLoaded', () => { const v = Village.open; Village.open = g => { window.G = g; return v(g); }; }, true)"
SEED = """([n, age]) => { const s = Progress.fresh(), d = Progress.dayOf(new Date()); s.settings.limit = 20; s.rice = 130;
 Path.road(age).slice(0, n).forEach((k, i) => { s.lessons[k] = d - (n - i); Path.LESSONS[k].words.forEach(w => Progress.learn(s, w.id, d - 1)); });
 [12, 0, 18, 22, 9, 0, 15, 14, 0, 21, 17, 0, 8, 6].forEach((m, i) => { if (m) { s.days[d - 13 + i] = m * 60; s.tally[d - 13 + i] = [m, i % 4]; } });
 localStorage.bibo = JSON.stringify(s); localStorage['bibo-kids'] = JSON.stringify({ kids: [{ id: 1, name: 'Bé 1', pic: 'animals-cat', age }, { id: 2, name: 'Bé 2', pic: 'toys-robot', age: 3 }], last: 1, fixed: 1 }); }"""
# Bản thu dựng sẵn: tiếng "bíp" (hoặc im lặng) dạng WAV, để kiểm phần đo âm lượng.
WAV = """(loud, secs = 1) => { const n = 16000 * secs, v = new DataView(new ArrayBuffer(44 + n * 2)), t = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
 t(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, n * 2, true);
 for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin(i / 6) * loud * 32767, true); return new Blob([v.buffer], { type: 'audio/wav' }); }"""
bad = []


def check(ok, what, more=""):
    print(("  đạt " if ok else "  LỖI ") + what, more if not ok else "")
    if not ok:
        bad.append(what)


async def start(browser, n, age, fast=True, size=(390, 844)):
    ctx = await browser.new_context(viewport=dict(width=size[0], height=size[1]), permissions=["microphone"])
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: bad.append(str(e)) or print("  LỖI trang:", e))
    if fast:
        await pg.add_init_script(FAST)
    await pg.add_init_script(HOOK)
    await pg.goto((ROOT / "index.html").as_uri())
    await pg.evaluate(SEED, [n, age])
    await pg.reload()
    await pg.click(".welcome", force=True)
    await pg.wait_for_selector(".village")
    return pg


async def shot(pg, name, full=False):
    if OUT:
        OUT.mkdir(parents=True, exist_ok=True)
        await pg.wait_for_timeout(700)
        await pg.screenshot(path=str(OUT / f"{name}.png"), full_page=full)


async def recording(browser):
    """Bật thu giọng, chơi Bé nói thật (không tua nhanh), bố mẹ nghe, chấm, bé được khen và phải luyện lại."""
    pg = await start(browser, 1, 3, fast=False)
    await pg.evaluate("G.parents()")
    await pg.wait_for_selector(".offer .solid", timeout=5000)
    check(True, "chưa bật thì mục Giọng của bé mời bật")
    await pg.click(".offer .solid")
    await pg.wait_for_function("G.state.settings.record && !document.querySelector('.offer') && document.querySelector('.switch[data-key=record]').checked")
    check(True, "bật thu giọng ngay tại mục đó")
    await pg.evaluate("G.play('say')")
    await pg.wait_for_function("G.state.takes >= 4 && document.querySelector('.finish')", timeout=75000)
    takes = await pg.evaluate("Voice.list(1).then(l => l.map(t => [t.key, t.kind, t.secs, t.loud > 0, t.heard]))")
    check(len(takes) == 4 and all(t[3] and not t[4] and 1 < (t[2] or 0) < 5 for t in takes), "trò Bé nói cất đủ 4 bản thu có tiếng", takes)
    await pg.evaluate("G.village()")
    check(await pg.locator(".adult.has-new").count() == 1, "nút Bố mẹ báo có bản thu mới")
    await pg.evaluate("G.parents()")
    await pg.wait_for_selector(".take")
    await pg.click(".take >> nth=0 >> .hear.mine")
    await pg.wait_for_selector(".take .hear.on")
    await pg.wait_for_function("!document.querySelector('.hear.on')", timeout=8000)
    check(await pg.locator(".take.new").count() == 3, "nghe xong thì hết chữ mới, dòng vẫn còn để chấm")
    keys = await pg.evaluate("[...document.querySelectorAll('.take')].map(x => x.dataset.key)")
    await pg.click(".take >> nth=0 >> .judge.is-good")
    await pg.click(".take >> nth=1 >> .judge.is-again")
    say = await pg.evaluate("[G.state.say, G.state.praise]")
    check(say[0][keys[0]][0] == "good" and say[0][keys[1]][0] == "again" and say[1] == [keys[0]], "lưu lời chấm của bố mẹ", say)
    rice = await pg.evaluate("G.state.rice")
    await pg.evaluate("G.village()")
    check(await pg.locator(".praise-words img").count() == 1 and await pg.evaluate("G.state.rice") == rice + 5, "về làng thì bé được khen và tặng lúa")
    await shot(pg, "khen")
    await pg.click(".praise")
    await pg.evaluate("G.village()")
    check(await pg.locator(".praise").count() == 0, "chỉ khen một lần")
    first = await pg.evaluate("(Play.speak = (c, w) => { (window.SAID ||= []).push(w.id); return new Promise(() => {}); }, G.play('say'), new Promise(r => setTimeout(() => r(SAID[0]), 4500)))")
    check(first == keys[1], "từ cần luyện được nói lại đầu tiên", [first, keys[1]])
    await pg.context.close()


async def store(browser):
    """Giữ lần đầu và 3 lần mới nhất, mỗi bé một ngăn, đo được bản thu im lặng, xóa được."""
    pg = await start(browser, 4, 5)
    await pg.evaluate("""async wav => { const W = eval(wav); G.state.settings.record = true;
      const it = id => ({ key: id, kind: 'word', en: G.wordOf[id].en, vi: G.wordOf[id].vi, pic: id, model: id });
      for (let i = 0; i < 6; i++) await Voice.keep(1, it('animals-cat'), W(.3)); await Voice.keep(1, it('animals-dog'), W(0)); await Voice.keep(2, it('animals-pig'), W(.3));
      await Promise.all([Voice.keep(1, it('fruits-apple'), W(.3)), Voice.keep(1, it('animals-cow'), W(.3))]);
      const u = Class.UNITS[1]; await Voice.keep(1, { key: 'stage-beach-0', kind: 'talk', en: u.talks[0].title, vi: u.vi, pic: u.talks[0].p, model: null }, W(.3, 12)); }""", WAV)
    ids = await pg.evaluate("Voice.list(1).then(l => l.filter(t => t.key === 'animals-cat').map(t => t.id))")
    check(len(ids) == 4 and ids[-1] == min(ids) and ids[0] - ids[2] == 2, "giữ lần đầu và 3 lần mới nhất", ids)
    await pg.evaluate("G.parents()")
    await pg.wait_for_selector(".take")
    check(await pg.locator(".take").count() == 5, "bé nào chỉ thấy giọng bé đó", await pg.locator(".take").count())
    check("gần như không có tiếng" in await pg.inner_text("[data-key=animals-dog]") and "gần như" not in await pg.inner_text("[data-key=animals-cat]"), "báo đúng bản thu im lặng")
    check(await pg.locator("[data-key=animals-cat] .hear").count() == 3, "có nút nghe lần đầu để so")
    stats = await pg.locator(".stat b").all_inner_texts()
    check(stats[0] == "4/28" and stats[3] == "5/7" and stats[2].endswith("%"), "các con số tiến độ", stats)
    check(await pg.locator(".chart .day-col").count() == 14 and await pg.locator(".report tbody tr").count() == 14, "biểu đồ và bảng đủ 14 ngày")
    await pg.hover(".day-col >> nth=3")
    check("22 phút" in await pg.inner_text(".tip"), "chạm vào cột thì hiện số", await pg.inner_text(".tip"))
    await shot(pg, "bo-me", True)
    await pg.click("[data-key=animals-dog] .del")
    await pg.click("[data-key=animals-dog] .del")
    await pg.wait_for_function("!document.querySelector('[data-key=animals-dog]')")
    check(True, "xóa một bản thu")
    await pg.click(".voices > .takes > .danger")
    await pg.click(".voices > .takes > .danger")
    await pg.wait_for_function("!document.querySelector('.take')")
    left = await pg.evaluate("Promise.all([Voice.list(1), Voice.list(2)]).then(x => x.map(l => l.length))")
    check(left == [0, 1], "xóa hết của bé này không đụng bé kia", left)
    await pg.evaluate("Kids.remove(2)")
    await pg.wait_for_timeout(400)
    check(await pg.evaluate("Voice.list(2).then(l => l.length)") == 0, "xóa hồ sơ thì xóa luôn giọng của bé đó")
    await pg.context.close()


async def speech(browser):
    """Bài thuyết trình: nói theo từng câu thì cất từng câu, lên sân khấu thì cất cả bài."""
    pg = await start(browser, 7, 5)
    await pg.evaluate("G.state.settings.record = true")
    for step, want in ((1, "talk-beach-0-"), (3, "stage-beach-0")):
        await pg.evaluate("k => { Object.keys(BIBO_EXTRA.guide).forEach(g => { G.state.told['c-' + g] = 1; }); G.state.cls.beach = { talk0: { step: k } }; void ClassTalk.open(G, Class.UNITS[1], 0); }", step)
        lines = await pg.evaluate("Class.UNITS[1].talks[0].lines.length") if step == 1 else 1
        for _ in range(160):
            await pg.evaluate("(() => { const b = document.querySelector('.game-go:not([hidden])'); if (b) b.click(); })()")
            await pg.wait_for_timeout(120)
            got = await pg.evaluate("Voice.list(1).then(l => l.map(t => [t.key, t.kind, t.model]))")
            if len([g for g in got if g[0].startswith(want)]) >= lines:
                break
        mine = [g for g in got if g[0].startswith(want)]
        check(len(mine) == lines and all((g[1] == "talk") == (step == 3) for g in mine), "thuyết trình: " + ("cất từng câu bé nói" if step == 1 else "cất cả bài trên sân khấu"), got)
    await pg.evaluate("G.parents()")
    await pg.wait_for_selector("[data-key=stage-beach-0]")
    check(await pg.locator("[data-key=stage-beach-0] .hear").count() == 1, "cả bài thì không có giọng mẫu")
    await pg.context.close()


async def dressing(browser):
    """Nhân vật đầu tiên miễn phí, sau đó trả lúa; đổi là đổi ở mọi màn; hình tài khoản tự chọn."""
    pg = await start(browser, 4, 5)
    check(await pg.locator(".cast-gift").count() == 1, "làng có hộp quà nhân vật")
    await shot(pg, "lang-qua")
    await pg.click(".cast-gift", force=True)
    check(await pg.locator(".for-cast .ware").count() == 13, "chợ có 13 nhân vật")
    await shot(pg, "cho-nhan-vat")
    await pg.click(".ware[aria-label='police chief']")
    got = await pg.evaluate("[G.state.who, G.state.rice, UI.look.who]")
    check(got == ["chief", 130, "chief"], "nhân vật đầu tiên miễn phí", got)
    await shot(pg, "cho-canh-sat")
    await pg.click(".ware[aria-label='pirate']")
    got = await pg.evaluate("[G.state.who, G.state.rice]")
    check(got == ["pirate", 30], "nhân vật thứ hai trả 100 lúa", got)
    await pg.click(".ware[aria-label=princess]")
    got = await pg.evaluate("[G.state.who, G.state.rice, G.state.goal]")
    check(got == ["pirate", 30, "cast-princess"], "chưa đủ lúa thì thành món để dành", got)
    await pg.click(".ware[aria-label='police chief']")
    check(await pg.evaluate("[G.state.who, G.state.rice]") == ["chief", 30], "đổi lại nhân vật đã có thì không mất lúa")
    await pg.evaluate("G.village()")
    check(await pg.locator(".cast-gift").count() == 0, "nhận rồi thì hết hộp quà")
    await shot(pg, "lang-canh-sat")
    for name, go in {"hanh-trinh": "G.trip()", "bac-thang": "G.map()", "nha": "G.state.need = 'hungry'; G.house()", "chay": "void G.play('run')", "me-cung": "void G.play('maze')", "sieu-nhan": "G.state.told.herosuit = 1; void G.play('hero')", "bai-hoc": "G.map(); document.querySelector('.lesson.next').click()"}.items():
        await pg.evaluate(go)
        await shot(pg, "nv-" + name)
    await pg.evaluate("G.village()")
    await pg.click(".brand.me")
    check(await pg.locator(".me-pic.shut").count() == 10, "nhân vật chưa mua thì hình còn khóa", await pg.locator(".me-pic.shut").count())
    await pg.click("[data-face=cast-pirate]")
    await pg.click(".tone >> nth=2")
    me = await pg.evaluate("Kids.all()[0]")
    check(me["face"] == "cast-pirate" and me["pic"] == "animals-cat" and me["tone"] == "#FFC2D8", "bé tự chọn hình và màu nền", me)
    await shot(pg, "cua-be")
    await pg.reload()
    await pg.click(".welcome", force=True)
    check(await pg.evaluate("document.querySelector('.brand.me img').src === UI.pic('cast-pirate').src && G.state.who") == "chief", "mở lại vẫn giữ hình và nhân vật")
    await pg.click(".brand.me")
    await pg.click(".me-card >> nth=1")
    await shot(pg, "ai-choi")
    check(await pg.locator(".kid").count() == 2, "đổi bé từ trang Của bé")
    await pg.click(".kid >> nth=1")
    check(await pg.evaluate("[G.kid, G.state.who, UI.look.who]") == [2, None, None], "bé kia vẫn là nghé Bô")
    await pg.context.close()


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"])
        for r in await asyncio.gather(recording(b), store(b), speech(b), dressing(b), return_exceptions=True):
            if isinstance(r, Exception):
                bad.append(str(r)); print("  LỖI", str(r)[:600])
        await b.close()
    print("TẤT CẢ ĐẠT" if not bad else f"{len(bad)} LỖI")
    sys.exit(bool(bad))


asyncio.run(main())
