"""Tô hết 52 chữ bằng WebKit (nhân của Safari trên iPad), tay viết liền không nhấc, run và quẹt nhanh như trẻ con.
Chạy:  python tests/letters.py     (lần đầu cần: python -m playwright install webkit)
"""
import asyncio, random, sys
from pathlib import Path
from playwright.async_api import async_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
# Bỏ qua tiếng và giảm thời gian chờ, phần tô vẫn dùng chuột thật.
INIT = """window.Audio = class { play() { setTimeout(() => this.onended && this.onended(), 5); return Promise.resolve(); } pause() {} addEventListener() {} };
const st = setTimeout; window.setTimeout = (f, ms, ...a) => st(f, ms > 3000 ? ms : (ms || 0) / 20, ...a);
document.addEventListener('DOMContentLoaded', () => { const v = Village.open; Village.open = g => { window.G = g; const show = g.show; g.show = (...a) => (window.CTX = show(...a)); Village.open = v; return v(g); }; }, true)"""
STROKE = """step => { const p = CTX.probe && CTX.probe(); if (!p) return null; const m = p.path.ownerSVGElement.getScreenCTM(), out = [];
 for (let l = 0; l <= p.len + step; l += step) { const q = p.path.getPointAtLength(Math.min(l, p.len)); out.push([q.x * m.a + m.e, q.y * m.d + m.f]); }
 return { key: document.querySelector('.game .call').textContent + p.path.getAttribute('d'), out, k: m.a }; }"""
bad, done = [], set()


async def level(b, n, size, lift):
    ctx = await b.new_context(viewport=dict(width=size[0], height=size[1]), has_touch=True)
    pg = await ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.add_init_script(INIT)
    await pg.goto((ROOT / "index.html").as_uri())
    # Bé đã học hết từ; mọi chữ khác đã tô nhiều lần nên ván này ra đúng năm chữ cần thử.
    await pg.evaluate("""n => { const s = Progress.fresh(), all = [...BIBO_EXTRA.letters.map(l => l.ch), ...BIBO_EXTRA.letters.map(l => l.ch.toLowerCase())]; s.told.trace = 1;
        for (const k of Path.road(5)) { s.lessons[k] = 1; Path.LESSONS[k].words.forEach(w => Progress.learn(s, w.id, 1)); }
        s.traced = Object.fromEntries(all.map((ch, i) => [ch, Math.floor(i / 5) === n - 1 ? 1 : 9])); localStorage.bibo = JSON.stringify(s); localStorage['bibo-kids'] = JSON.stringify({ kids: [{ id: 1, name: 'Bé 1', pic: 'animals-cat', age: 5 }], last: 1, fixed: null }); }""", n)
    await pg.reload()
    await pg.evaluate("document.querySelector('.welcome').click()")
    await pg.evaluate("void G.play('trace')")
    was, letters, rnd = None, set(), random.Random(n)
    while True:
        for _ in range(100):
            if await pg.locator(".finish").count():
                await ctx.close()
                done.update(letters)
                print(f"  đạt cấp {n}", "".join(sorted(letters)), errs or "")
                return errs and bad.append(n)
            q = await pg.evaluate(STROKE, 9)
            if q and q["key"] != was:
                break
            await pg.wait_for_timeout(50)
        else:
            print("  LỖI cấp", n, "kẹt ở nét", was, errs)
            return bad.append(n)
        if was is None or was[0] != q["key"][0]:  # chữ mới: nhấc tay rồi đặt lại
            await pg.mouse.up()
            await pg.mouse.move(*q["out"][0])
            await pg.mouse.down()
        elif lift:
            await pg.mouse.up(); await pg.mouse.move(*q["out"][0]); await pg.mouse.down()
        was = q["key"]
        letters.add(was[0])
        for x, y in q["out"]:
            await pg.mouse.move(x + rnd.uniform(-9, 9) * q["k"], y + rnd.uniform(-9, 9) * q["k"])
        await pg.mouse.move(*q["out"][-1])


async def main():
    async with async_playwright() as p:
        b = await p.webkit.launch()
        await asyncio.gather(*(level(b, n, [(820, 1180), (1180, 820), (1366, 1024)][n % 3], n % 2 == 0) for n in range(1, 12)))
        await b.close()
    if len(done) != 52:
        bad.append("thiếu chữ")
        print("  LỖI mới tô được", len(done), "chữ")
    print("HỎNG" if bad else "TẤT CẢ ĐẠT")
    sys.exit(bool(bad))

asyncio.run(main())
