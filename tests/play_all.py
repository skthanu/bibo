"""Cho máy tự chơi hết mọi bài (thời gian tua nhanh) để bắt lỗi kẹt bài, thiếu hình, thiếu tiếng.
Cần:  pip install playwright   và Google Chrome.   Chạy:  python tests/play_all.py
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
BOT = """(wrongFirst) => {
  const all = BIBO_DATA.topics.flatMap(t => t.lessons.flat()), log = new Set(); let seenAsk = null, last = null;
  window.LOG = log; window.DONE = false;
  const tick = setInterval(() => {
    if (document.querySelector('.finish')) { DONE = true; clearInterval(tick); return; }
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
    const cap = $('.caption') ? $('.caption').textContent : '';
    if ($('.play .go:not([hidden])')) { log.add('meet'); $('.play .go').click(); return; }
    if ($('.plates') && !$('.chosen')) {
      log.add('find'); const w = all.find(x => x.ask === cap), key = $('.plates');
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
        topics = await page.evaluate("BIBO_DATA.topics.map(t => [t.id, t.lessons.map(l => l.map(w => w.id))])")
        await page.close()
        gate = asyncio.Semaphore(6)

        async def lesson(k, i, topic, words):
            async with gate:
                ctx = await browser.new_context(viewport=[dict(width=1180, height=820), dict(width=390, height=844)][k % 2])
                pg = await ctx.new_page()
                errors = []
                pg.on("pageerror", lambda e: errors.append(str(e)))
                # ERR_ABORTED là câu mới chen ngang câu đang tải, không phải thiếu file.
                pg.on("requestfailed", lambda r: "ERR_ABORTED" in (r.failure or "") or errors.append(f"thiếu {r.url.split('/')[-1]} {r.failure}"))
                await pg.add_init_script(FAST)
                await pg.goto((ROOT / "index.html").as_uri())
                await pg.evaluate("document.querySelector('.welcome').click(); document.querySelector('.dock-btn').click()")
                await pg.evaluate("([t, i]) => document.querySelectorAll('.terrace')[BIBO_DATA.topics.length - 1 - t].querySelectorAll('.lesson')[i].click()", [k // 2, i])
                await pg.evaluate(BOT, k % 3 == 0)
                try:
                    await pg.wait_for_function("DONE", timeout=45000)
                except Exception:
                    errors.append("KẸT: " + await pg.evaluate("document.querySelector('.stage')?.className + ' ' + document.querySelector('.stage')?.innerText"))
                log = await pg.evaluate("[...LOG]")
                errors += [x for x in log if x.startswith("BAD")]
                state = await pg.evaluate("JSON.parse(localStorage.bibo)")
                if set(state["words"]) != set(words) or f"{topic}-{i}" not in state["lessons"]:
                    errors.append("không lưu đủ tiến độ")
                for f in await pg.evaluate("[...PLAYED]"):
                    if f.endswith(".mp3") and not (ROOT / "audio" / f).exists():
                        errors.append("thiếu tiếng " + f)
                print("  LỖI" if errors else "  đạt", f"{topic}-{i}", log, *errors)
                bad.extend(errors)
                await ctx.close()

        await asyncio.gather(*(lesson(t * 2 + i, i, tid, ws) for t, (tid, ls) in enumerate(topics) for i, ws in enumerate(ls)))
        await browser.close()
    print("HỎNG" if bad else "TẤT CẢ ĐẠT")
    sys.exit(bool(bad))

asyncio.run(main())
