"""Vẽ năm hình "Bô đói, khát, bẩn, sạch, buồn ngủ" cho bài Chăm Bô từ chính nét mặt Bô trong app, kèm một hình gợi ý để bé dễ phân biệt.
Cần: pip install pillow playwright, Google Chrome và mạng.  Chạy: python tools/draw_care.py
"""
import base64, io
from PIL import Image
from playwright.sync_api import sync_playwright
from get_pictures import ROOT, SIZE, fetch, fit

def art(name, size):
    buf = io.BytesIO(); fit(fetch(name), size).save(buf, "PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()

THINK = '<g fill="#fff" stroke="#1B2347" stroke-width="5"><circle cx="176" cy="118" r="9"/><circle cx="194" cy="102" r="12"/><circle cx="242" cy="62" r="60"/></g><image href="{}" x="198" y="18" width="88" height="88"/>'
NOTES = {
    "hungry": ("hungry", THINK, "Fork and knife with plate"),
    "thirsty": ("thirsty", THINK, "Cup with straw"),
    "dirty": ("dirty", "", None),
    "clean": ("happy", '<image href="{0}" x="212" y="6" width="94" height="94"/><image href="{0}" x="-2" y="40" width="66" height="66"/>', "Sparkles"),
    "sleepy": ("sleepy", '<image href="{}" x="200" y="0" width="106" height="106"/>', "Zzz"),
}
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 700, "height": 700}, device_scale_factor=2)
    page.goto((ROOT / "index.html").as_uri())
    for name, (mood, extra, icon) in NOTES.items():
        page.evaluate("""([mood, extra]) => {
            const c = UI.calf(mood); c.style.cssText = "position:absolute;left:4px;top:76px;width:256px";
            if (mood !== "dirty") c.querySelector(".calf-body").remove(); // chỉ lấy khuôn mặt cho to
            const top = document.createElement("div"); top.style.cssText = "position:absolute;inset:0"; top.innerHTML = `<svg viewBox="0 0 308 308" width="308" height="308" overflow="visible">${extra}</svg>`;
            const box = document.createElement("div"); box.id = "shot"; box.style.cssText = "position:relative;width:308px;height:308px;background:none"; box.append(c, top);
            const still = document.createElement("style"); still.textContent = "*, *::before { animation: none !important; } html, body { background: none !important; }";
            document.body.replaceChildren(still, box);
        }""", [mood, extra.format(art(icon, 180)) if icon else extra])
        page.wait_for_timeout(300)
        shot = page.locator("#shot").screenshot(omit_background=True)
        fit(Image.open(io.BytesIO(shot)).convert("RGBA"), SIZE).save(ROOT / f"img/care-{name}.webp", quality=88)
        print("care-" + name)
    browser.close()
