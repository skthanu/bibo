"""Mở từng màn ở ba cỡ máy và đo: hình nào trong nút bị co mất, nút nào tràn khỏi màn hình, trang có bị cuộn ngang không.
Chạy:  python tests/look.py [thư mục lưu ảnh chụp] [safari] [lop | cu] [co=cỡ máy] [man=màn,màn]     (co=dt-nho: chỉ một cỡ máy; man=lang,chuyen: chỉ vài màn; lop: chỉ các màn Lớp học, cu: chỉ các màn còn lại, để chạy cùng lúc cho nhanh; safari: dùng WebKit, nhân của Safari trên iPad, iPhone; hai trình duyệt co hình khác nhau nên phải soi cả hai)
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
SAFARI = "safari" in sys.argv
ONLY = next((a[4:].split(",") for a in sys.argv[1:] if a.startswith("man=")), None)
PART = next((a for a in sys.argv[1:] if a in ("lop", "cu")), None)
OUT = next((Path(a) for a in sys.argv[1:] if a not in ("safari", "lop", "cu") and not a.startswith(("co=", "man="))), None)
SIZES = {"dt-doc": (390, 844), "dt-nho": (360, 640), "dt-ngang": (844, 390), "may-tinh-bang": (1180, 820)}
if SAFARI:
    SIZES = {"ipad-ngang": (1180, 820), "ipad-doc": (820, 1180), "iphone": (390, 844), "iphone-ngang": (844, 390)}
SIZES = {k: v for k, v in SIZES.items() if not any(a.startswith("co=") for a in sys.argv) or "co=" + k in sys.argv}
SEED = """() => { const s = Progress.fresh(), d = Progress.dayOf(new Date());
 for (const k of Path.road(5)) { if (k !== 'abc-1') s.lessons[k] = d - 1; Path.LESSONS[k].words.forEach(w => Progress.learn(s, w.id, d - 1)); }
 s.rice = 200; s.goal = 'shop-snow'; s.settings.limit = 0; s.told = Object.fromEntries('house run shop night trace paint maze song whole find pairs bubbles shadows pets petgoal hero herosuit heromash heroblock herosuper yard pace sky match matchnum sums count'.split(' ').concat(Object.keys(BIBO_EXTRA.guide).map(k => 'c-' + k)).map(k => [k, 1])); s.levels = { shop: 5, night: 4, paint: 4, maze: 5, song: 2 }; s.won = ['treasure-castle', 'treasure-lion']; s.items = ['animals-cow', 'toys-ball', 'nature-tree'].map((w, i) => ({ w, x: 20 + i * 25, y: 70 })); localStorage.bibo = JSON.stringify(s);
 localStorage['bibo-kids'] = JSON.stringify({ kids: ['animals-cat', 'treasure-lion', 'toys-robot', 'animals-dog'].map((pic, i) => ({ id: i + 1, name: 'Bé Bống ' + i, pic, age: i % 2 ? 3 : 5 })), last: 1, fixed: 1 }); }"""
SCREENS = {
    "lang": "G.village()", "cho-lang": "G.market()", "cho-nhan-vat": "G.market('cast')", "cua-be": "G.me()", "khen": "G.state.praise = ['animals-cat', 'fruits-apple', 'talk-beach-0-1']; G.village()", "cho-mac": "G.market('wear')", "cho-nha": "G.market('home')", "cho-dat": "G.market('land')",
    **{f"nha-{k}": f"G.state.need = '{k}'; G.state.wish = '{w}'; G.house()" for k, w in (("hungry", "fruits-banana"), ("thirsty", "drink-juice"), ("potty", ""), ("dirty", ""), ("sleepy", ""), ("bored", ""), ("bake", ""))}, "nha-tam": "G.state.need = 'dirty'; G.house(); document.querySelector('.do-it').click()", "nha-bong": "G.state.need = 'bored'; G.house(); document.querySelector('.do-it').click()", "nha-lon": "G.state.love = 130; G.dress(); G.state.need = 'potty'; G.house(); document.querySelector('.do-it').click()",
    "lan-dau": "G.state.love = 0; G.dress(); delete G.state.told.house; G.state.need = 'hungry'; G.state.wish = 'fruits-banana'; G.house()", "lang-het-lua": "G.state.told.house = 1; G.state.rice = 2; G.village()", "kiem-lua": "G.rice({ view: 'food' })", "nhan-lua-cham": "G.state.need = 'hungry'; G.win({ game: 'run', rice: 12, up: true, color: '#8FD14F', again() {} })", "thu-cung": "G.market('pets')", "lang-thu": "G.state.pets = ['puppy', 'kitten', 'bunny', 'piglet', 'panda', 'dragon'].map(Pet.adopt); G.state.pets[5].love = 80; G.village()", "nha-rong": "G.house('clean', 'dragon'); document.querySelector('.coach').remove()", "nha-tho": "G.state.pets[2].met = 1; G.house('food', 'bunny')", "chi-chay": "delete G.state.told.run; void G.play('run')", "het": "G.state.told.run = 1; G.state.pets = []; G.state.rice = 200; G.state.need = null; G.state.needAt = 9e15; G.village()", "nha-banh": "G.state.need = 'bake'; G.house(); document.querySelector('.do-it').click()",
    "bai-hat": "G.songs()", "ca-bai": "void Games.song(G, BIBO_EXTRA.songs[1], true)", "ai-choi": "G.who()", "bac-thang": "G.map()", "so-sticker": "G.book()",
    "chay": "void G.play('run')", "ban-hang": "void G.play('shop')", "tim-dem": "void G.play('night')", "to-chu": "void G.play('trace')", "to-mau": "void G.play('paint')", "me-cung": "void G.play('maze')", "dan-hat": "void G.play('song')",
    "nhay-may": "G.state.levels.sky = 3; void G.play('sky')", "nhay-may-3t": "Kids.all().find(k => k.id === 1).age = 3; void G.play('sky')", "noi-dung-3t": "void G.play('match')", "quai-vat-3t": "void G.play('sums'); document.querySelector('.suit').click()",
    "noi-dung": "Kids.all().find(k => k.id === 1).age = 5; G.state.levels.match = 3; void G.play('match')", "quai-vat-cong": "G.state.levels.sums = 2; void G.play('sums'); document.querySelector('.suit').click()", "quai-vat-tru": "G.state.levels.sums = 6; void G.play('sums'); document.querySelector('.suit').click()",
    "hat-nhanh": "void Games.song(G, BIBO_EXTRA.songs[3], true, 2)", "hat-xong": "G.win({ game: 'song', rice: 9, up: true, stars: 3, color: '#B3A6FF', again() {}, more: { pic: 'animals-rabbit', label: 'Hát nhanh hơn', beckon: true, go() {} } })",
    "lang-dong-vui": "G.state.need = null; G.state.needAt = 9e15; G.state.own = { 'cast-chief': 1, 'cast-hero': 1 }; G.state.pets = ['puppy', 'kitten', 'bunny'].map(k => Object.assign(Pet.adopt(k), { needAt: 9e15 })); G.village(); (y => y.begin('parade', ...y.all.filter(a => a.bo || a.plays)))(window.CTX.yard)",
    "sieu-nhan": "G.state.pets = ['puppy', 'kitten', 'dragon'].map(Pet.adopt); void G.play('hero')", "sieu-nhan-danh": "G.state.levels.hero = 3; void G.play('hero'); document.querySelector('.suit').click()",
    "lop-hoc": "G.classroom()", "lop-chu-de": "Class.unit(G, Class.UNITS[1])", "lop-xong-bai": "Class.done(G, Class.UNITS[0], Class.STATIONS[1], { wrong: 0, all: 9, rice: 18 })",
    **{f"lop-{k}{lv}": f"G.state.cls.{u} = {{ {k}: {{ s: 1, n: {lv} }} }}; void ClassGames.{k}(G, Class.UNITS.find(u => u.id === '{u}'), Class.STATIONS.find(s => s.id === '{k}'))" for k, u, lv in [(k, u, lv) for i, k in enumerate("cards quiz connect memory missing spell search mindmap fish sentence threerow guess million".split()) for u, lv in ((("christmas", "beach", "day")[i % 3], 0), (("beach", "day", "christmas")[i % 3], 2))]},
    "lop-co-hoi": "void ClassGames.threerow(G, Class.UNITS[1], Class.STATIONS[10]); document.querySelector('.ttt').click()", **{f"thuyet-trinh{k}": f"G.state.cls.beach = {{ talk2: {{ step: {k} }} }}; void ClassTalk.open(G, Class.UNITS[1], 2)" for k in range(4)},
    "giong-be": "(async () => { for (const id of ['animals-cat', 'fruits-apple']) await Voice.keep(1, { key: id, kind: 'word', en: G.wordOf[id].en, vi: G.wordOf[id].vi, pic: id, model: id }, new Blob(['x'])); G.parents(); await new Promise(r => setTimeout(r, 300)); document.querySelector('.voices').scrollIntoView(); })()", "hanh-trinh": "G.trip()", "phong-choi": "G.arcade()", "bo-me": "G.parents()", "tu-sach": "G.stories()",
    "chuyen": "void Stories.play(G, BIBO_STORIES[3])", **{f"chuyen-{k}": f"void Stories.play(G, BIBO_STORIES[{k}])" for k in (0, 1, 7, 8)}, "nhan-lua": "G.win({ game: 'run', rice: 30, up: true, color: '#8FD14F', again() {} })", "bai-hoc": "G.map(); document.querySelector('.lesson.next').click()", 
    # Bé mới học 5 bài: phần lớn còn khóa. Các màn này sửa tiến độ nên phải nằm cuối.
    "khoa-bac-thang": "G.state.lessons = Object.fromEntries(Path.road(5).slice(0, 5).map(k => [k, 1])); G.state.cls = {}; G.state.need = null; G.state.trip = null; G.map()", "khoa-bac-thang-tren": "document.querySelector('.lesson.shut').scrollIntoView({ block: 'center' })",
    "khoa-phong-choi": "G.arcade()", "khoa-tu-sach": "G.stories()", "khoa-lang": "G.village()", "mac-nhan-vat": "G.state.who = 'sheriff'; G.state.worn = { head: null, eyes: 'shop-sunglasses' }; G.dress(); G.market('wear'); G.state.who = null; G.state.worn = {}; G.dress()", "khoa-nha": "G.house()", "khoa-hanh-trinh": "G.trip()", "khoa-bo-me": "G.parents(); document.querySelector('.path-box').open = true; document.querySelector('.path-box').scrollIntoView()",
    "lop-khoa": "G.state.lessons = Object.fromEntries(Path.road(5).slice(0, 7).map(k => [k, 1])); G.state.cls = {}; for (const w of Class.UNITS[1].words) delete G.state.words[w.id]; Class.unit(G, Class.UNITS[1])",
    "khoa-het-nha": "G.state.lessons = { 'animals-0': 1 }; G.state.need = null; G.house()",
    "doc-chu": "Play.meet = c => Play.read(c, G.wordOf['fruits-watermelon'], ['fruits-watermelon', 'fruits-apple', 'fruits-mango', 'fruits-grapes'].map(i => G.wordOf[i])); G.map(); document.querySelector('.lesson.next').click()",
    "mo-tro-moi": "for (const k of ['meet', 'find', 'read', 'pairs', 'shadows', 'bubbles', 'speak']) Play[k] = async () => {}; G.map(); document.querySelector('.lesson.next').click()",
    "hoi-tuoi": "delete Kids.all().find(k => k.id === 1).age; G.who(); document.querySelector('.kid').click()",
}
# Chỉ xét phần tử đang ở trong tầm nhìn; đồ vật bay, chạy hoặc cố ý giấu thì bỏ qua.
MEASURE = """() => { const out = [];
 for (const b of document.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (!r.width || b.closest('[hidden]')) continue;
   const name = b.className + '/' + (b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 20);
   if (b.matches('.pot, .good, .orb, .suit, .stop, .go, .do-it, .gauge, .kid-pic, .mate-btn, .help-btn, .back-btn, .home-btn') && (r.width / r.height > 1.15 || r.height / r.width > 1.15)) out.push('méo: ' + name + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
   const i = b.querySelector('img'); if (i) { const q = i.getBoundingClientRect(); if (q.width < 14 || q.height < 14 || !i.naturalWidth) out.push('hình mất: ' + name + ' ' + Math.round(q.width) + 'x' + Math.round(q.height)); else if (q.width < Math.min(r.width, r.height) * .3 && !b.matches('.cover, .praise, .call:has(.few)')) out.push('hình quá nhỏ: ' + name); }
   if (r.top < innerHeight && r.bottom > 0 && !b.matches('.prop, .hider, .bubble, .fish') && (r.left < -4 || r.right > innerWidth + 4)) out.push('tràn ngang: ' + name);
   if (b.matches('.good, .orb, .suit, .go, .dock-btn, .dock-go, .home-btn, .back-btn, .opt, .key, .chip, .plug, .card, .cell, .clue, .map-node, .ttt, .lifeline, .choice, .pot, .bar-key, .jump-cloud, .tie-top, .tie-low, .paces .pace-btn, .viet, .do-it, .gauge, .way-card, .fridge .ware, .tool') && r.bottom > innerHeight + 4) out.push('tràn dưới: ' + name);
   if ((r.width < 34 || r.height < 34) && !b.closest('.parents')) out.push('nút quá bé: ' + name + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
 for (const b of document.querySelectorAll('.foe-life, .ask-bar, .slots, .big-word, .sentence, .tower, .step-tabs, .speech-text, .map-heart, .fighter:not(.crew *), .purse, .level, .help-btn, .pad, .growth, .goal, .uses, .coach-words, .earn-say')) { const r = b.getBoundingClientRect(); if (r.width && (r.left < 0 || r.right > innerWidth)) out.push('tràn ngang: ' + b.className); }
 for (const b of document.querySelectorAll('.me-face, .me-pic, .tone, .kid span')) { const r = b.getBoundingClientRect(); if (r.width / r.height > 1.12 || r.height / r.width > 1.12) out.push('méo: ' + b.className + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
 if (document.documentElement.scrollWidth > innerWidth + 1) out.push('trang cuộn ngang'); return [...new Set(out)]; }"""


async def main():
    bad = 0
    async with async_playwright() as p:
        b = await (p.webkit.launch() if SAFARI else p.chromium.launch(channel="chrome"))

        async def one(tag, size):
            nonlocal bad
            pg = await b.new_page(viewport=dict(width=size[0], height=size[1]))
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.add_init_script("document.addEventListener('DOMContentLoaded', () => { const v = Village.open; Village.open = g => { window.G = g; if (!g.hooked) { g.hooked = 1; const s = g.show; g.show = (...a) => (window.CTX = s(...a)); } return v(g); }; }, true)")
            await pg.goto((ROOT / "index.html").as_uri())
            await pg.evaluate(SEED)
            await pg.reload()
            await pg.evaluate("document.querySelector('.welcome').click()")
            for name, js in SCREENS.items():
                if ONLY and name not in ONLY:
                    continue
                if PART and (PART == "lop") != name.startswith(("lop-", "thuyet-trinh")):
                    continue
                await pg.evaluate(js)
                await pg.wait_for_timeout(7000 if name in ("sieu-nhan-danh", "mo-tro-moi", "quai-vat-3t", "quai-vat-cong", "quai-vat-tru") else 2600 if name in ("ban-hang", "chay", "to-chu", "to-mau", "me-cung", "dan-hat", "nhay-may", "nhay-may-3t", "noi-dung", "noi-dung-3t", "hat-nhanh", "lang-dong-vui") else 900)
                if name in ("to-chu", "to-mau", "me-cung"):  # chờ Bô nói xong câu mở đầu
                    await pg.wait_for_selector(".game .call:not([hidden])", timeout=8000)
                    await pg.wait_for_timeout(300)
                if name == "mo-tro-moi":
                    await pg.evaluate("(() => { const g = document.querySelector('.gift'); g.click(); g.click(); g.click(); })()"); await pg.wait_for_timeout(1500)
                found = await pg.evaluate(MEASURE) + errs
                if name in ("to-mau", "me-cung", "dan-hat"):  # cuối ván câu hỏi được giấu đi, bố cục phải giữ nguyên
                    await pg.evaluate("document.querySelector('.call').hidden = true; const go = document.querySelector('.game-go'); if (go) go.hidden = false")
                    await pg.wait_for_timeout(350)  # chờ nút Tiếp hiện hẳn
                    found += ["cuối ván: " + x for x in await pg.evaluate(MEASURE)]
                    if OUT:
                        await pg.screenshot(path=str(OUT / f"{tag}-{name}-cuoi.png"))
                errs.clear()
                if OUT:
                    await pg.screenshot(path=str(OUT / f"{tag}-{name}.png"))
                if found:
                    bad += 1
                    print("  LỖI", tag, name, found)
            await pg.close()

        await asyncio.gather(*(one(t, s) for t, s in SIZES.items()))
        await b.close()
    print("HỎNG" if bad else "TẤT CẢ ĐẠT")
    sys.exit(bool(bad))

asyncio.run(main())
