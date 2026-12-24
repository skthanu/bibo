"""Vẽ những hình Lớp học cần mà bộ Fluent Emoji không có (xe trượt tuyết, vòng lá, lâu đài cát…), lưu thành img/<mã>.webp.
Vài hình ghép thêm nét vẽ vào hình Fluent có sẵn.  Cần: pip install pillow playwright và Google Chrome.  Chạy: python tools/draw_pictures.py [mã ...]
"""
import base64, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
from get_pictures import ROOT, SIZE, fetch, fit

DEFS = "".join(f'<linearGradient id="{i}" x1="0" y1="0" x2="{x}" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>' for i, a, b, x in (
    ("red", "#ff5a5f", "#c3122f", .4), ("dark", "#c3122f", "#7d0b26", 0), ("gold", "#ffd95a", "#f08a1c", .4), ("bread", "#d98d4a", "#a4562a", .4), ("snow", "#ffffff", "#cfd8f2", 0),
    ("brick", "#d9694a", "#a43c34", .3), ("sand", "#ffe09a", "#eeab55", .3), ("sandy", "#f6c674", "#d98c3f", .2), ("sea", "#38c6ee", "#1c79dc", 0), ("sky", "#b9ecff", "#eafaff", 0),
    ("leaf", "#43c46a", "#14803f", .4), ("star", "#ffab4d", "#f0602a", .4), ("blue", "#58a8ff", "#2355d8", .4), ("steel", "#6fc3ff", "#2a6fe0", .3), ("wood", "#c98a5a", "#8a4b2b", .3), ("cloth", "#ffffff", "#dbe6ff", .2))) + \
    '<radialGradient id="ball" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".45" stop-color="#e8283f"/><stop offset="1" stop-color="#8f0c2c"/></radialGradient><radialGradient id="berry" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9a9a"/><stop offset="1" stop-color="#c9102f"/></radialGradient>'
bow = lambda x, y, k: f'<g transform="translate({x} {y}) scale({k})"><path d="M-6 6-34 62l20-8 10 18L4 10zM6 6l28 56-20-8-10 18L-4 10z" fill="url(#dark)"/><path d="M0 0C-20-34-66-38-64-6S-24 26 0 6zM0 0c20-34 66-38 64-6S24 26 0 6z" fill="url(#red)"/><path d="M-12-4C-28-20-46-20-50-8M12-4c16-16 34-16 38-4" fill="none" stroke="#8f0c2c" stroke-width="4" stroke-linecap="round" opacity=".5"/><ellipse cy="3" rx="13" ry="14" fill="url(#red)"/></g>'
flag = lambda x, y: f'<path d="M{x} {y}v-42" stroke="#8a4b2b" stroke-width="5" stroke-linecap="round"/><path d="M{x} {y - 42}l34 11-34 12z" fill="url(#red)"/>'
tower = lambda x, y, w, t: f'<path d="M{x} {y}h{w}V{t}h-{w * .22:.0f}v14h-{w * .17:.0f}v-14h-{w * .22:.0f}v14h-{w * .17:.0f}v-14H{x}z" fill="url(#sand)"/><path d="M{x} {y}V{t}h{w * .16:.0f}V{y}z" fill="#fff" opacity=".28"/>'
CASTLE = f'{flag(160, 66)}{tower(118, 210, 84, 66)}{flag(60, 122)}{flag(260, 122)}{tower(24, 280, 78, 122)}{tower(218, 280, 78, 122)}{tower(84, 284, 152, 164)}<path d="M136 284v-48a24 24 0 0 1 48 0v48z" fill="#a8652d"/><g fill="#c07a38"><rect x="150" y="106" width="20" height="30" rx="10"/><rect x="54" y="168" width="18" height="28" rx="9"/><rect x="248" y="168" width="18" height="28" rx="9"/></g><path d="M4 300q20-34 60-24 40-16 96-4 60-14 100 4 44-8 56 24-60 18-156 18T4 300z" fill="url(#sandy)"/>'
SPOTS = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffd08a"/>' for x, y, r in ((160, 72, 8), (160, 104, 10), (76, 134, 8), (108, 146, 9), (244, 134, 8), (212, 146, 9), (112, 246, 8), (130, 216, 9), (208, 246, 8), (190, 216, 9), (160, 164, 13)))
RING = "".join(f'<g transform="rotate({a} 160 172) translate(160 {58 + (i % 3) * 11}) rotate({(-35, 20, 60)[i % 3]})"><path d="M0-22q15 20 0 44-15-24 0-44z" fill="url(#leaf)" stroke="#0f6b34" stroke-width="2"/></g>' for i, a in enumerate(range(0, 360, 6)))
BERRIES = "".join(f'<g transform="rotate({a} 160 172) translate(160 70)"><circle cx="-8" r="11" fill="url(#berry)"/><circle cx="9" cy="7" r="11" fill="url(#berry)"/></g>' for a in (62, 118, 180, 242, 298))
BRICKS = "".join(f'<rect x="{x}" y="{y}" width="{w}" height="26" rx="4" fill="url(#brick)"/>' for y, row in ((112, ((70, 54), (130, 60), (196, 54))), (144, ((70, 28), (104, 56), (166, 56), (228, 22))), (176, ((70, 54), (130, 60), (196, 54))), (208, ((70, 28), (104, 56), (166, 56), (228, 22))), (240, ((70, 54), (130, 60), (196, 54)))) for x, w in row)
BEACHBALL = '<g transform="translate({0} {1}) scale({2})"><circle r="60" fill="#fff"/><path d="M0-60C-50-40-60 10-42 43-60 24-66-30 0-60zM0-60c-16 36-14 84 8 119 22-2 38-14 46-28C24 6 10-26 0-60z" fill="#e8353f"/><path d="M0-60C-50-40-60 10-42 43q18 16 50 16C-14 24-16-24 0-60z" fill="#ffd533"/><path d="M0-60c10 34 24 66 54 91 14-34 4-80-54-91z" fill="#2f8bff"/><circle cy="-58" r="8" fill="#fff"/><ellipse cx="-20" cy="-26" rx="14" ry="20" fill="#fff" opacity=".35"/></g>'
EMOJI = lambda n, x, y, s: f'<image href="{{{n}}}" x="{x}" y="{y}" width="{s}" height="{s}"/>'

ART = {
    "christmas-sleigh": '<path d="M40 262h206c44 0 62-30 50-54" fill="none" stroke="url(#gold)" stroke-width="13" stroke-linecap="round"/><path d="M98 224l-10 36M206 224l10 36" stroke="url(#gold)" stroke-width="11"/><path d="M26 92c-10-24 22-40 36-14 14 34 24 62 76 62 34 0 54-2 72-34 14-26 56-34 74-8 12 18-4 34-18 26 6 66-28 108-84 108H98c-56 0-60-70-72-140z" fill="url(#red)"/><path d="M56 112c10 32 34 50 82 50 40 0 64-8 84-40" fill="none" stroke="url(#gold)" stroke-width="10" stroke-linecap="round"/><path d="M26 92c-10-24 22-40 36-14" fill="none" stroke="url(#gold)" stroke-width="11" stroke-linecap="round"/><path d="M210 106c14-26 56-34 74-8 12 18-4 34-18 26" fill="none" stroke="url(#gold)" stroke-width="11" stroke-linecap="round"/><g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M150 178v40M133 188l34 20M167 188l-34 20"/></g>',
    "christmas-gingerbread-man": '<path d="M160 18c40 0 66 28 66 62 0 18-8 32-18 42 26-2 54-10 70-6 24 6 24 44 0 50-22 6-44 10-60 14 4 32 30 62 46 86 14 24-18 48-38 32-28-22-50-46-66-46s-38 24-66 46c-20 16-52-8-38-32 16-24 42-54 46-86-16-4-38-8-60-14-24-6-24-44 0-50 16-4 44 4 70 6-10-10-18-24-18-42 0-34 26-62 66-62z" fill="url(#bread)" stroke="#8a4524" stroke-width="5"/><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M46 124q10 8 2 18t4 18M274 124q-10 8-2 18t-4 18M74 268q12-2 14 8t14 10M246 268q-12-2-14 8t-14 10M136 92q24 22 48 0"/></g><circle cx="138" cy="66" r="9" fill="#3a1d12"/><circle cx="182" cy="66" r="9" fill="#3a1d12"/><circle cx="118" cy="84" r="9" fill="#ff8a8a" opacity=".7"/><circle cx="202" cy="84" r="9" fill="#ff8a8a" opacity=".7"/><circle cx="160" cy="176" r="11" fill="#1fa35b"/><circle cx="160" cy="210" r="11" fill="url(#berry)"/><path d="M160 132l-30-14v28zM160 132l30-14v28z" fill="url(#red)"/><circle cx="160" cy="132" r="8" fill="#c3122f"/>',
    "christmas-chimney": f'<g fill="#e9eefc" opacity=".95"><circle cx="196" cy="34" r="17"/><circle cx="220" cy="20" r="13"/><circle cx="170" cy="50" r="12"/></g><path d="M62 104h196v176H62z" fill="#f0d0b6"/>{BRICKS}<path d="M48 78h224v32H48z" fill="url(#brick)"/><path d="M40 84c-6-26 24-34 40-28 14-16 48-14 60-4 20-12 50-10 62 4 20-10 46-4 52 10 26-2 34 26 20 38-10 8-18 2-24-4-6 26-26 22-32 0-12 10-26 8-34 0-8 24-30 22-36 0-12 10-28 8-36-2-8 18-26 16-30-2-14 10-38 8-42-12z" fill="url(#snow)"/><path d="M20 300c10-34 44-34 62-26 24-16 58-14 74 0 24-14 56-12 72 0 32-12 64-4 72 26-70 16-210 16-280 0z" fill="url(#snow)"/>',
    "christmas-ornament": '<path d="M160 10a20 20 0 1 1-1 0" fill="none" stroke="url(#gold)" stroke-width="9"/><path d="M130 46h60v34h-60z" fill="url(#gold)"/><path d="M130 46h60v9h-60z" fill="#fff" opacity=".35"/><circle cx="160" cy="190" r="118" fill="url(#ball)"/><g stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"><path d="M160 130v120M108 160l104 60M212 160l-104 60M144 140l16 14 16-14M144 240l16-14 16 14"/></g><ellipse cx="104" cy="136" rx="17" ry="30" fill="#fff" opacity=".5" transform="rotate(35 104 136)"/>',
    "christmas-wreath": f'<circle cx="160" cy="172" r="98" fill="none" stroke="#0f6b34" stroke-width="54"/>{RING}{BERRIES}{bow(160, 72, 1.15)}',
    "beach-beach": '<clipPath id="c"><rect x="8" y="30" width="304" height="260" rx="44"/></clipPath><g clip-path="url(#c)"><path d="M0 0h320v320H0z" fill="url(#sky)"/><circle cx="74" cy="84" r="26" fill="url(#gold)"/><path d="M0 142h320v110H0z" fill="url(#sea)"/><path d="M0 162q26-12 52 0t52 0 52 0 52 0 52 0 60 0M20 186q26-12 52 0t52 0 52 0 52 0 52 0" stroke="#fff" stroke-width="6" fill="none" opacity=".7"/><path d="M0 232c50-24 90-6 150-16s110-30 170-14v118H0z" fill="#fff"/><path d="M0 246c50-24 90-6 150-16s110-30 170-14v104H0z" fill="url(#sand)"/><path d="M252 262c-4-50-10-96-30-140l14-4c18 44 28 90 34 144z" fill="url(#wood)"/><g fill="url(#leaf)"><path d="M230 122c-30-32-76-26-92 6 32-14 62-12 92-6z"/><path d="M230 122c-18-44-60-52-84-34 34 2 62 14 84 34z"/><path d="M230 122c2-46 40-64 68-50-32 8-54 24-68 50z"/><path d="M230 122c28-32 70-24 84 10-28-16-56-16-84-10z"/><path d="M230 122c-32 6-52 32-48 62 12-28 28-46 48-62zM230 122c32 4 56 32 50 62-10-28-28-46-50-62z"/></g><circle cx="226" cy="132" r="10" fill="#8a4b2b"/><circle cx="244" cy="134" r="10" fill="#8a4b2b"/></g>',
    "beach-starfish": f'<path d="M160 20c14 0 22 10 28 34l12 48c2 8 8 12 16 12l58 0c46 0 52 28 24 48l-46 32c-8 6-10 12-8 20l16 50c12 40-14 52-40 32l-48-36c-8-6-16-6-24 0l-48 36c-26 20-52 8-40-32l16-50c2-8 0-14-8-20l-46-32c-28-20-22-48 24-48l58 0c8 0 14-4 16-12l12-48c6-24 14-34 28-34z" transform="translate(0 0)" fill="url(#star)" stroke="#d64a1c" stroke-width="5"/>{SPOTS}<circle cx="142" cy="186" r="7" fill="#3a1d12"/><circle cx="178" cy="186" r="7" fill="#3a1d12"/><path d="M146 202q14 14 28 0" fill="none" stroke="#3a1d12" stroke-width="6" stroke-linecap="round"/>',
    "beach-spade": '<g transform="rotate(38 160 160)"><path d="M160 60v130" stroke="#ffb42e" stroke-width="24" stroke-linecap="round"/><path d="M118 26h84a14 14 0 0 1 0 28h-84a14 14 0 0 1 0-28z" fill="url(#red)"/><path d="M104 180h112c10 0 14 6 14 16 0 62-22 104-70 124-48-20-70-62-70-124 0-10 4-16 14-16z" fill="url(#red)"/><path d="M122 200c0 40 10 66 30 84" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".45"/></g>',
    "beach-towel": '<path d="M36 214l148-78 104 44-150 86z" fill="#1c49b8"/><path d="M30 176c-10 14-6 36 6 44l102 46c10 4 14-6 14-16v-34z" fill="url(#cloth)"/><path d="M34 196l112 50v14L34 208z" fill="url(#blue)"/><path d="M30 170l150-82 108 44c10 6 10 16 0 22l-140 82c-6 4-12 4-18 0L32 186c-8-4-8-12-2-16z" fill="url(#cloth)"/><g fill="url(#blue)"><path d="M58 155l32-18 114 50-30 18zM118 122l32-18 112 48-30 18z"/></g><path d="M288 132c12 14 10 44 0 54l-140 82v-32l140-82c10-6 10-16 0-22z" fill="#c9d7fb"/><path d="M292 160l-144 86v10l144-86z" fill="url(#blue)"/>',
    "beach-sandcastle": CASTLE,
    "christmas-reindeer": EMOJI("Deer", 6, 6, 308) + '<circle cx="24" cy="100" r="19" fill="url(#ball)"/><circle cx="18" cy="93" r="5" fill="#fff" opacity=".8"/><path d="M76 146q26 26 62 8" fill="none" stroke="url(#red)" stroke-width="14" stroke-linecap="round"/><circle cx="106" cy="172" r="12" fill="url(#gold)"/>',
    "christmas-santa-claus": '<path d="M62 318c-6-74 12-126 98-126s104 52 98 126z" fill="url(#red)"/><path d="M60 214c-26 18-42 52-40 82l36 6c2-30 10-50 28-66zM260 214c26 18 42 52 40 82l-36 6c-2-30-10-50-28-66z" fill="url(#red)"/><path d="M16 286l42 8-3 20-42-6zM304 286l-42 8 3 20 42-6z" fill="url(#snow)"/><path d="M148 200h24v118h-24z" fill="url(#snow)"/><path d="M61 266h198v28H60z" fill="#2b2430"/><rect x="134" y="258" width="52" height="44" rx="8" fill="url(#gold)"/><rect x="146" y="270" width="28" height="20" rx="3" fill="#2b2430"/>' + EMOJI("Santa claus", 50, 0, 226),
    "beach-build-a-sandcastle": f'<g transform="translate(84 92) scale(.72)">{CASTLE}</g>' + EMOJI("Boy", 0, 26, 176) + '<g transform="translate(120 190) rotate(48) scale(.36)"><path d="M0-110V40" stroke="#ffb42e" stroke-width="26" stroke-linecap="round"/><path d="M-46 30h92c0 70-14 100-46 122-32-22-46-52-46-122z" fill="url(#red)"/></g>',
    "beach-collect-shells": '<path d="M8 292q60-46 152-40t152 40q-70 22-152 22T8 292z" fill="url(#sand)"/>' + EMOJI("Girl", 4, 6, 196) + EMOJI("Spiral shell", 184, 150, 126) + EMOJI("Spiral shell", 104, 226, 76),
    "beach-play-beach-ball": EMOJI("Girl", 0, 98, 206) + BEACHBALL.format(228, 86, 1.35) + '<path d="M126 60q10-24 34-34M120 92q-4-10-2-18" stroke="#8fb4ff" stroke-width="9" stroke-linecap="round" fill="none"/>',
    "beach-warm": EMOJI("Sun", 0, 0, 236) + EMOJI("Thermometer", 118, 116, 200),
    "ui-kids": EMOJI("Girl", 0, 60, 178) + EMOJI("Boy", 142, 60, 178),
}


def red_snowman():
    """Bài của bé nói người tuyết đội mũ đỏ, quàng khăn đỏ, nên đổi phần xanh của hình sang đỏ."""
    img = fit(fetch("Snowman"), SIZE)
    hsv = img.convert("RGB").convert("HSV")
    h, s, v = (list(b.getdata()) for b in hsv.split())
    for i, (hue, sat) in enumerate(zip(h, s)):
        if 125 < hue < 185 and sat > 105:
            h[i], s[i] = 250, min(255, sat + 30)
    for b, data in zip(bands := list(hsv.split()), (h, s, v)):
        b.putdata(data)
    out = Image.merge("HSV", bands).convert("RGB").convert("RGBA")
    out.putalpha(img.getchannel("A"))
    full = Image.new("RGBA", (SIZE, SIZE))
    full.alpha_composite(out, ((SIZE - out.width) // 2, (SIZE - out.height) // 2))
    return full


def main():
    only, cache = set(sys.argv[1:]), {}

    def data(name):
        if name not in cache:
            buf = io.BytesIO()
            square, one = Image.new("RGBA", (SIZE, SIZE)), fit(fetch(name), SIZE)
            square.alpha_composite(one, ((SIZE - one.width) // 2, (SIZE - one.height) // 2))
            square.save(buf, "PNG")
            cache[name] = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()
        return cache[name]

    with sync_playwright() as p:
        page = p.chromium.launch(channel="chrome").new_page(viewport={"width": SIZE, "height": SIZE})
        for name, art in ART.items():
            if only and name not in only:
                continue
            for emoji in ("Deer", "Santa claus", "Boy", "Girl", "Spiral shell", "Sun", "Thermometer"):
                if "{" + emoji + "}" in art:
                    art = art.replace("{" + emoji + "}", data(emoji))
            page.set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="{SIZE}" height="{SIZE}" viewBox="0 0 320 320"><defs>{DEFS}</defs>{art}</svg>')
            Image.open(io.BytesIO(page.screenshot(omit_background=True))).save(ROOT / "img" / f"{name}.webp", quality=86, method=6)
    if not only or "christmas-snowman" in only:
        red_snowman().save(ROOT / "img/christmas-snowman.webp", quality=86, method=6)


if __name__ == "__main__":
    main()
