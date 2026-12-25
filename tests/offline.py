"""Tải ứng dụng về máy rồi ngắt mạng: mở lại vẫn vào được Lớp học và trò chơi, đủ hình đủ tiếng.
Chạy:  python tests/offline.py [địa chỉ trang]    (không có địa chỉ thì tự mở máy chủ tạm trên máy này)
"""
import asyncio, functools, http.server, sys, threading
from pathlib import Path
from playwright.async_api import async_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


async def main():
    url = sys.argv[1] if len(sys.argv) > 1 else None
    if not url:
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{srv.server_port}/"
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        c = await b.new_context(viewport=dict(width=1180, height=820))
        pg = await c.new_page()
        await pg.goto(url)
        for i in range(90):
            sw = await pg.evaluate("navigator.serviceWorker.getRegistration().then(g => g && g.active ? g.active.state : '')")
            if sw == "activated":
                break
            await pg.wait_for_timeout(1000)
        else:
            print("  LỖI không cài được bản chơi khi mất mạng\nHỎNG")
            sys.exit(1)
        n = await pg.evaluate("caches.keys().then(async ks => (await (await caches.open(ks[0])).keys()).length)")
        bad = []
        await c.set_offline(True)
        pg.on("requestfailed", lambda r: "ERR_ABORTED" in (r.failure or "") or bad.append(r.url))
        pg.on("pageerror", lambda e: bad.append(str(e)))
        await pg.evaluate("""() => { const s = Progress.fresh(); s.cls.beach = { quiz: { s: 1, n: 1 } }; localStorage.bibo = JSON.stringify(s); localStorage['bibo-kids'] = JSON.stringify({ kids: [{ id: 1, name: 'Bé 1', pic: 'animals-cat', age: 5 }], last: 1, fixed: null }); }""")
        await pg.reload()
        await pg.evaluate("document.querySelector('.welcome').click()")
        await pg.wait_for_timeout(800)
        blank = 0
        for step in (".cottage.school", ".unit:nth-child(2)", ".station:nth-child(2)"):
            await pg.evaluate("s => document.querySelector(s).click()", step)
            await pg.wait_for_timeout(1500)
            blank += await pg.evaluate("[...document.images].filter(i => i.complete && !i.naturalWidth).length")
        for f in ("audio/beach-crab.mp3", "audio/talk-beach-0-1.mp3", "audio/line-hero.mp3"):
            if not await pg.evaluate("f => fetch(f).then(r => r.arrayBuffer()).then(b => b.byteLength > 2000, () => false)", f):
                bad.append("thiếu " + f)
        ok = n > 1500 and not blank and not bad and await pg.locator(".opt").count() > 0
        print("  đạt" if ok else "  LỖI", f"mất mạng vẫn chơi được: {n} file đã lưu, {blank} hình hỏng", bad[:5])
        await b.close()
    print("TẤT CẢ ĐẠT" if ok else "HỎNG")
    sys.exit(not ok)

asyncio.run(main())
