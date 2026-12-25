"""Tải hình Fluent Emoji 3D (Microsoft, giấy phép MIT) và lưu thành img/<mã từ>.webp.

Thêm từ mới: ghi tên hình vào tools/pictures.json rồi chạy  python tools/get_pictures.py
Tên hình xem tại https://github.com/microsoft/fluentui-emoji/tree/main/assets
Cần:  pip install pillow
"""
import io, json, re, sys, urllib.error, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")  # cửa sổ lệnh Windows
ROOT = Path(__file__).resolve().parent.parent
BASE = "https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/"
EXTRA = {"ui-star": "Star", "ui-book": "Notebook with decorative cover", "ui-basket": "Basket",
         "ui-home": "House", "ui-gift": "Wrapped gift", "ui-mic": "Studio microphone",
         "ui-rice": "Sheaf of rice", "ui-learn": "Graduation cap", "ui-shop": "Convenience store",
         "ui-torch": "Flashlight", "ui-story": "Open book", "ui-flag": "Chequered flag", "ui-heart": "Sparkling heart",
         "ui-replay": "Counterclockwise arrows button", "ui-lock": "Locked",
         "letter-jeans": "Jeans",
         "letter-queen": "Princess",
         "letter-umbrella": "Umbrella",
         "letter-violin": "Violin",
         "letter-fox": "Fox",
         "letter-zebra": "Zebra",
         "song-lamb": "Ewe",
         "ui-games": "Video game",
         "ui-pencil": "Pencil",
         "ui-paint": "Artist palette",
         "ui-maze": "Compass",
         "ui-song": "Musical keyboard",
         "ui-turtle": "Turtle",
         "pet-bed": "Bed",
         "pet-toilet": "Toilet",
         "pet-bath": "Bathtub",
         "pet-soap": "Soap",
         "pet-sponge": "Sponge",
         "pet-lamp": "Light bulb",
         "pet-bubbles": "Bubbles",
         "pet-paper": "Roll of paper",
         "pet-bowl": "Bowl with spoon",
         "pet-plant": "Potted plant",
         "pet-window": "Window",
         "pet-mirror": "Mirror",
         "pet-zzz": "Zzz",
         "pet-pan": "Cooking",
         "drink-water": "Droplet",
         "drink-juice": "Beverage box",
         "drink-coconut": "Coconut",
         "ui-point": "Backhand index pointing up",
         "shop-crown": "Crown",
         "shop-tophat": "Top hat",
         "shop-cap": "Billed cap",
         "shop-helmet": "Rescue workers helmet",
         "shop-ribbon": "Ribbon",
         "shop-sunglasses": "Sunglasses",
         "shop-hut": "Hut",
         "shop-garden": "House with garden",
         "shop-circus": "Circus tent",
         "shop-palace": "Japanese castle",
         "shop-beach": "Beach with umbrella",
         "shop-snow": "Snow-capped mountain",
         "shop-sweets": "Lollipop",
         "shop-space": "Ringed planet",
         "ui-market": "Shopping bags",
         "ui-meadow": "National park",
         "treasure-castle": "Castle",
         "treasure-rocket": "Rocket",
         "treasure-dinosaur": "T-rex",
         "treasure-unicorn": "Unicorn",
         "treasure-ferriswheel": "Ferris wheel",
         "treasure-snowman": "Snowman",
         "treasure-elephant": "Elephant",
         "treasure-tent": "Tent",
         "treasure-lion": "Lion",
         "treasure-fountain": "Fountain",
         "treasure-penguin": "Penguin",
         "treasure-giraffe": "Giraffe",
         "treasure-butterfly": "Butterfly",
         "treasure-monkey": "Monkey",
         "treasure-octopus": "Octopus"}
ONLY = set(sys.argv[1:])  # để trống: tải hết
SIZE = 320


def fetch(name):
    slug = re.sub(r"\s+", "_", name.lower())
    for tail in (f"3D/{slug}_3d.png", f"Default/3D/{slug}_3d_default.png"):
        try:
            with urllib.request.urlopen(BASE + urllib.parse.quote(f"{name}/{tail}")) as r:
                return Image.open(io.BytesIO(r.read())).convert("RGBA")
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise
    raise SystemExit(f"Không tìm thấy hình: {name}")


def fit(img, size):
    img = img.crop(img.getbbox())
    k = size / max(img.size)
    return img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)


def flock(chick, n):
    """n chú gà con xếp hàng, tối đa 4 con một hàng, để bé đếm được."""
    rows = {1: [1], 2: [2], 3: [1, 2], 4: [2, 2], 5: [2, 3], 6: [3, 3], 7: [2, 3, 2],
            8: [3, 2, 3], 9: [3, 3, 3], 10: [3, 4, 3]}[n]
    cell = min(SIZE // max(rows), SIZE // len(rows), 200)
    one = fit(chick, int(cell * .94))
    out = Image.new("RGBA", (SIZE, SIZE))
    top = (SIZE - cell * len(rows)) // 2
    for r, count in enumerate(rows):
        left = (SIZE - cell * count) // 2
        for c in range(count):
            out.alpha_composite(one, (left + c * cell + (cell - one.width) // 2,
                                      top + r * cell + (cell - one.height) // 2))
    return out


def main():
    (ROOT / "img").mkdir(exist_ok=True)
    pictures = {**json.loads((ROOT / "tools/pictures.json").read_text("utf-8")), **json.loads((ROOT / "tools/pictures-class.json").read_text("utf-8")), **EXTRA}
    chick = None
    for word, name in pictures.items():
        if ONLY and word not in ONLY:
            continue
        if isinstance(name, int):
            chick = chick or fetch("Baby chick")
            img = flock(chick, name)
        else:
            small = fit(fetch(name), SIZE)
            img = Image.new("RGBA", (SIZE, SIZE))
            img.alpha_composite(small, ((SIZE - small.width) // 2, (SIZE - small.height) // 2))
        img.save(ROOT / "img" / f"{word}.webp", quality=86, method=6)
    print(len(pictures), "hình đã xong")


if __name__ == "__main__":
    main()
