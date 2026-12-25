"""Cho máy tự chơi hết mọi bài trong lộ trình của từng độ tuổi (thời gian tua nhanh) để bắt lỗi kẹt bài, thiếu hình, thiếu tiếng,
và bắt lỗi hỏi hay cho chọn từ bé chưa học.
Cần:  pip install playwright   và Google Chrome.   Chạy:  python tests/play_all.py [3 | 5]    (3, 5: chỉ một nhóm tuổi, để chạy cùng lúc cho nhanh)
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
FAST = """
const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, ms > 8000 ? ms : ms / 12, ...a);
window.PLAYED = new Set();
Audio.prototype.play = HTMLMediaElement.prototype.play = function () { PLAYED.add(this.src.split('/').pop()); st(() => this.onended && this.onended(), 15); return Promise.resolve(); };
"""
# Bé chơi thử: cứ 40 ms nhìn màn hình một lần và làm bước tiếp theo.
BOT = """([wrongFirst, allowed]) => {
  const all = BIBO_DATA.topics.flatMap(t => t.lessons.flat()), log = new Set(); let seenAsk = null, last = null;
  window.LOG = log; window.DONE = false;
  const tick = setInterval(() => {
    if (document.querySelector('.finish')) { DONE = true; clearInterval(tick); return; }
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
    const cap = $('.caption') ? $('.caption').textContent : '';
    if ($('.play .go:not([hidden])')) { log.add('meet'); $('.play .go').click(); return; }
    if ($('.plates') && !$('.chosen')) {
      const key = $('.plates'), reading = key.matches('.reading'), text = $('.word') ? $('.word').textContent : '', w = reading ? $$('.plates .plate').map(b => b.word).find(x => x.en === text) : all.find(x => x.ask === cap || x.want === cap);
      log.add(reading ? 'read' : w && w.want === cap ? 'want' : 'find'); $$('.plates .plate').forEach(b => { if (!allowed.includes(b.word.id)) log.add('BAD-chưa học: ' + b.word.id); });
      const right = $$('.plates .plate').filter(b => b.word === w);
      if (right.length !== 1) { log.add('BAD-options:' + cap); return; }
      const labels = $$('.plates .plate').map(b => b.word.en); if (new Set(labels).size !== labels.length) log.add('BAD-dup:' + cap);
      if (wrongFirst && seenAsk !== key) { seenAsk = key; $$('.plates .plate').find(b => b.word !== w).click(); return; }
      right[0].click(); return; }
    if ($('.cards')) { log.add('pairs'); const open = $('.card.open:not(.matched)');
      const c = open ? $$('.card:not(.open)').find(x => x.word === open.word) : $('.card:not(.open)'); if (c) c.click(); return; }
    if ($('.holes')) { log.add('shadows'); const p = $('.piece:not(.placed)');
      if (p) { p.click(); $$('.hole').find(x => x.word === p.word).click(); } return; }
    if ($('.sky')) { log.add('bubbles'); const b = $$('.bubble:not(.popped)').find(x => x.getAttribute('aria-label') === cap);
      if (b && b !== last) { last = b; b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } return; }
    if ($('.ring')) log.add('speak');
  }, 40);
}"""


async def main():
    bad = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome")
        page = await browser.new_page()
        await page.goto((ROOT / "tests/progress.html").as_uri())
        for r in await page.evaluate("RESULTS"):
            print("  LỖI" if r["err"] else "  đạt", r["name"], r["err"])
            if r["err"]:
                bad.append(r["name"])
        ages = [int(a) for a in sys.argv[1:]] or [3, 5]
        await page.goto((ROOT / "index.html").as_uri())
        roads = {a: await page.evaluate("a => Path.road(a).map(k => [k, Path.LESSONS[k].words.map(w => w.id)])", a) for a in ages}
        await page.close()
        gate = asyncio.Semaphore(6)

        async def lesson(age, n, road):
            key, words = road[n]
            before = [w for _, ws in road[:n] for w in ws]
            async with gate:
                ctx = await browser.new_context(viewport=[dict(width=1180, height=820), dict(width=390, height=844)][n % 2])
                pg = await ctx.new_page()
                errors = []
                pg.on("pageerror", lambda e: errors.append(str(e)))
                # ERR_ABORTED là câu mới chen ngang câu đang tải, không phải thiếu file.
                pg.on("requestfailed", lambda r: "ERR_ABORTED" in (r.failure or "") or errors.append(f"thiếu {r.url.split('/')[-1]} {r.failure}"))
                await pg.add_init_script(FAST)
                await pg.goto((ROOT / "index.html").as_uri())
                await pg.evaluate("""([age, done]) => { const s = Progress.fresh(), d = Progress.dayOf(new Date()); s.settings.limit = 0;
                    for (const k of done) { s.lessons[k] = d - 1; Path.LESSONS[k].words.forEach(w => Progress.learn(s, w.id, d - 1)); }
                    localStorage.bibo = JSON.stringify(s); localStorage['bibo-kids'] = JSON.stringify({ kids: [{ id: 1, name: 'Bé 1', pic: 'animals-cat', age }], last: 1, fixed: null }); }""", [age, [k for k, _ in road[:n]]])
                await pg.reload()
                await pg.evaluate("document.querySelector('.welcome').click(); document.querySelector('.dock-btn').click()")
                if n + 1 < len(road):  # bài sau còn khóa: chạm vào vẫn ở ruộng bậc thang
                    await pg.evaluate("k => document.querySelector(`.lesson[data-key=\"${k}\"]`).click()", road[n + 1][0])
                    if await pg.locator(".play").count():
                        errors.append("mở được bài còn khóa")
                await pg.evaluate("k => document.querySelector(`.lesson[data-key=\"${k}\"]`).click()", key)
                await pg.evaluate(BOT, [n % 3 == 0, before + words])
                try:
                    await pg.wait_for_function("DONE", timeout=45000)
                except Exception:
                    errors.append("KẸT: " + await pg.evaluate("document.querySelector('.stage')?.className + ' ' + document.querySelector('.stage')?.innerText"))
                log = await pg.evaluate("[...LOG]")
                errors += [x for x in log if x.startswith("BAD")]
                state = await pg.evaluate("JSON.parse(localStorage.bibo)")
                if set(state["words"]) != set(before + words) or key not in state["lessons"]:
                    errors.append("không lưu đủ tiến độ")
                for f in await pg.evaluate("[...PLAYED]"):
                    if f.endswith(".mp3") and not (ROOT / "audio" / f).exists():
                        errors.append("thiếu tiếng " + f)
                await pg.evaluate("(() => { const g = document.querySelector('.gift'); if (g) { g.click(); g.click(); g.click(); } })()")
                gifts = await pg.locator(".new-card").count()
                if gifts != min(3, await pg.evaluate("([a, k]) => Path.rewards(a)[k].length + (a > 3 && Path.road(5).indexOf(k) === Path.CLASS_AFTER - 1 ? 1 : 0)", [age, key])):
                    errors.append(f"báo mở {gifts} món mới, không khớp lộ trình")
                if ("read" in log) != (age > 3):
                    errors.append("phần đọc chữ chỉ dành cho bé 5–6 tuổi")
                print("  LỖI" if errors else "  đạt", f"{age} tuổi, bài {n + 1} ({key})", log, *errors)
                bad.extend(errors)
                await ctx.close()

        await asyncio.gather(*(lesson(a, n, road) for a, road in roads.items() for n in range(len(road))))
        await browser.close()
    print("HỎNG" if bad else "TẤT CẢ ĐẠT")
    sys.exit(bool(bad))

asyncio.run(main())
