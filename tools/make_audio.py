"""Tạo tiếng đọc cho mọi từ trong js/data.js bằng Kokoro (chạy ngay trên máy, giấy phép Apache 2.0).

Cần:  pip install kokoro-onnx soundfile   và ffmpeg
Tải kokoro-v1.0.onnx + voices-v1.0.bin tại
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Chạy: python tools/make_audio.py <thư mục chứa 2 file trên> [--all | mã-từ ...] [--part 1/3]
Mặc định chỉ tạo file còn thiếu. --part: chỉ làm một phần và không đóng gói, để chạy vài cửa sổ cùng lúc; xong chạy lại một lần để đóng gói.
"""
import base64, json, re, subprocess, sys
from pathlib import Path
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

sys.stdout.reconfigure(encoding="utf-8")  # cửa sổ lệnh Windows
ROOT = Path(__file__).resolve().parent.parent
VOICE = "af_heart"


def load(name):
    text = (ROOT / "js" / name).read_text("utf-8")
    text = text[text.index("window."):]
    return json.loads(text[text.index("=") + 1:].strip().rstrip(";"))


# Câu mồi và thời điểm sớm nhất (phần trăm giây) mà câu mồi có thể kết thúc; câu đầu không được thì thử câu sau.
LEADS = [("Now, listen. ", 50), ("Listen to me. ", 50), ("Okay, look here. ", 60), ("Listen. ", 30)]


def after_lead(x, sr, soonest):
    """Kokoro chèn một tiếng "ơ" rất ngắn ở đầu mỗi lần đọc. Vì vậy cho đọc câu mồi trước,
    rồi chỉ giữ phần sau khoảng lặng đầu tiên kể từ khi câu mồi kết thúc."""
    h = int(.01 * sr)
    level = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h)])
    on = np.where(level > .01)[0]
    for a, b in zip(on, on[1:]):
        if a >= soonest and b - a >= 11:
            return x[(b - min(13, b - a - 3)) * h:]  # chừa phụ âm nhẹ như f, h, th
    return None


def voiced(x, sr):
    loud = np.where(np.abs(x) > .012)[0]
    return (loud[-1] - loud[0]) / sr


def read(tts, text, speed):
    # Lời có nhiều câu thì dễ bị cắt nhầm ở chỗ nghỉ giữa câu: so với bản đọc không có câu mồi.
    full = 0
    if re.search(r"[.!?,] ", text):
        x, sr = tts.create(text, voice=VOICE, speed=speed, lang="en-us", trim=False)
        full = voiced(x, sr)
    for lead, soonest in LEADS:
        x, sr = tts.create(lead + text, voice=VOICE, speed=speed, lang="en-us", trim=False)
        x = after_lead(x, sr, soonest)
        if x is not None and voiced(x, sr) > full * .82:
            return x, sr
    raise SystemExit(f"Không tách được câu mồi khỏi: {text}")


def trim(x, sr):
    loud = np.where(np.abs(x) > 0.012)[0]
    a, b = 0, min(len(x), loud[-1] + int(.14 * sr))
    x = x[a:b].copy()
    f = int(.03 * sr)
    x[:f // 4] *= np.linspace(0, 1, f // 4)
    x[-f:] *= np.linspace(1, 0, f)
    return np.concatenate([np.zeros(int(.05 * sr), x.dtype), x])


def level(x):
    voiced = x[np.abs(x) > 0.02]
    x = x * (0.13 / np.sqrt(np.mean(voiced ** 2)))
    peak = np.abs(x).max()
    return x * (.97 / peak) if peak > .97 else x


def story_vi():
    """Lời kể tiếng Việt của các chuyện có sẵn: { "story-moo-0": "Chào bạn bò!", … } (file vi-story-moo-0.mp3)."""
    out = {}
    for s in load("story-data.js"):
        for i, scene in enumerate(s["scenes"]):
            name, act = f"story-{s['id']}-{i}", scene["act"]
            out[name] = scene["vi"]
            if act:
                out[name + "-act"] = act["vi"]
                out |= {f"{name}-r{k}": o["vi"] for k, o in enumerate(act.get("options", []))}
    return out


def sum_jobs():
    """Phép tính trong phạm vi 10 cho trò Quái vật số và Nhảy mây."""
    n = [None, *(w["en"] for t in load("data.js")["topics"] if t["id"] == "numbers" for lesson in t["lessons"] for w in lesson)]
    return ([(f"sum-{a}-{b}", f"{n[a].capitalize()} plus {n[b]}?", .88) for a in range(1, 10) for b in range(1, 11 - a)]
            + [(f"less-{a}-{b}", f"{n[a].capitalize()} minus {n[b]}?", .88) for a in range(2, 11) for b in range(1, a)])


slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def class_jobs():
    """Lớp học nâng cao (js/class-data.js) và tên 26 chữ cái."""
    jobs = [("abc-" + c, "Eigh." if c == "a" else c.upper() + ".", .85) for c in "abcdefghijklmnopqrstuvwxyz"]
    for u in load("class-data.js")["units"]:
        jobs.append(("unit-" + u["id"], u["en"] + "!", .92))
        jobs += [(f"group-{u['id']}-{i}", g + ".", .9) for i, g in enumerate(u["groups"])]
        for w in u["words"]:
            jobs += [(w["id"], w["en"][0].upper() + w["en"][1:] + ".", .82), (w["id"] + "-say", w["say"], .88), (w["id"] + "-ask", w["ask"], .9)]
        for i, t in enumerate(u["talks"]):
            jobs += [(f"talk-{u['id']}-{i}-{k}", x["t"], .86) for k, x in enumerate(t["lines"]) if "me" not in x]
        for i, q in enumerate(u["quiz"]):
            jobs.append((f"quiz-{u['id']}-{i}", q["q"], .88))
            jobs += [("opt-" + slug(o), o[0].upper() + o[1:] + ("" if o[-1] in "!?." else "."), .88) for o in [q["a"], *q["x"]]]
    return list({j[0]: j for j in jobs}.values())


def main():
    model = Path(sys.argv[1])
    part = sys.argv[sys.argv.index("--part") + 1] if "--part" in sys.argv else None
    only = [a for a in sys.argv[2:] if a not in ("--all", "--part", part)]
    data = load("data.js")
    jobs = [(f"line-{k}", v, 1.0) for k, v in data["lines"].items()]
    for t in data["topics"]:
        for w in (w for lesson in t["lessons"] for w in lesson):
            jobs += [(w["id"], w["en"].capitalize() + ".", .82), (w["id"] + "-say", w["say"], .88),
                     (w["id"] + "-ask", w["ask"], .9)]
            if "want" in w:
                jobs.append((w["id"] + "-want", w["want"], .88))
    for s in load("story-data.js"):
        for i, scene in enumerate(s["scenes"]):
            name, act = f"story-{s['id']}-{i}", scene["act"]
            jobs.append((name, scene["text"], .88))
            if act:
                jobs.append((name + "-act", act["text"], .88))
                jobs += [(f"{name}-r{k}", o["reply"], .9) for k, o in enumerate(act.get("options", []))]
    more = load("extra-data.js")
    jobs += [(f"line-{k}", v, 1.0) for k, v in more["lines"].items()]
    jobs += [("letter-" + x["ch"].lower(), x.get("say", x["text"]), .85) for x in more["letters"]]
    names = {w["id"]: w["en"] for t in data["topics"] for lesson in t["lessons"] for w in lesson}
    jobs += [("paint-" + i, f"Color the {names[i]}.", .92) for i in more["paint"]]
    for x in more["treasures"]:
        jobs += [(x["id"], x["en"].capitalize() + ".", .82), (x["id"] + "-say", x["say"], .92)]
    jobs += [(x["id"], x["say"], .92) for x in more["market"] + more["pets"] + more["cast"]]
    jobs += [("put-" + i, f"Put in the {names[i]}.", .92) for i in more["bake"]]
    jobs += [("ball-" + c, f"Throw me the {c} ball!", .9) for c in more["balls"]]
    jobs += [("power-" + c, f"{c.capitalize()} power!", .95) for c in more["balls"]]
    for s in more["songs"]:
        jobs += [(f"song-{s['id']}-{i}", x.get("say", x["text"].replace("·", "")), .85) for i, x in enumerate(s["lines"])]
    sums = sum_jobs()
    jobs += sums
    extra = class_jobs()
    small = {j[0] for j in extra}  # lớp học có nhiều câu nên nén nhỏ hơn, đóng gói riêng
    light = small | {j[0] for j in sums}
    everything = jobs + extra
    if part:
        k, n = map(int, part.split("/"))
        everything = everything[k - 1::n]
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 4 if part else 6  # để chạy được vài nhóm từ cùng lúc
    tts = Kokoro.from_session(ort.InferenceSession(str(model / "kokoro-v1.0.onnx"), opts, providers=["CPUExecutionProvider"]),
                              str(model / "voices-v1.0.bin"))
    made = 0
    for name, text, speed in everything:
        out = ROOT / "audio" / f"{name}.mp3"
        if only and not any(name == o or name.startswith(o + "-") for o in only):
            continue
        if out.exists() and not only and "--all" not in sys.argv:
            continue
        x, sr = read(tts, text, speed)
        x = level(trim(x, sr))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
                        "-b:a", "48k" if name in light else "64k", str(out)], input=x.astype("<f4").tobytes(), check=True)
        made += 1
    if part:
        return print(made, "file tiếng đã tạo")
    # Gói chung cho chế độ ngoại tuyến (xem sw.js).
    pack = {name: base64.b64encode((ROOT / "audio" / f"{name}.mp3").read_bytes()).decode() for name, _, _ in jobs}
    # Bài hát do make_songs.py tạo.
    sung = [f"sing-{s['id']}{end}" for s in more["songs"] for end in ("", "-2", "-3")]
    pack |= {name: base64.b64encode((ROOT / "audio" / f"{name}.mp3").read_bytes()).decode() for name in sung}
    # Lời dặn tiếng Việt do make_vi.py tạo.
    pack |= {f"vi-{k}": base64.b64encode((ROOT / "audio" / f"vi-{k}.mp3").read_bytes()).decode() for k in [*more["guide"], *story_vi()]}
    (ROOT / "audio/pack.json").write_text(json.dumps(pack), "utf-8")
    lesson = {name: base64.b64encode((ROOT / "audio" / f"{name}.mp3").read_bytes()).decode() for name in small}
    (ROOT / "audio/pack-class.json").write_text(json.dumps(lesson), "utf-8")
    print(made, "file tiếng đã tạo,", len(pack), "+", len(lesson), "file trong hai gói")


if __name__ == "__main__":
    main()
