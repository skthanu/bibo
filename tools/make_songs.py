"""Cho Bô hát: Kokoro đọc từng từ, rồi WORLD kéo dài nguyên âm và đặt cao độ đúng nốt, thêm đàn đệm nhỏ.
Mỗi bài trong js/extra-data.js ra ba file: sing-<bài>.mp3 hát chậm, sing-<bài>-2.mp3 hơi nhanh, sing-<bài>-3.mp3 nhanh như bản thu
phổ biến ("beat" và "faster"), đúng nhịp để trò Đàn hát bám theo. Hát lại từng tốc độ nên giọng không bị méo như khi tua nhanh.

Cần:  như make_audio.py, thêm  pip install pyworld
Chạy: python tools/make_songs.py <thư mục giọng đọc> [mã bài ...] [--voice-only thư_mục]   (không ghi mã bài: chỉ tạo file còn thiếu)
Sau đó chạy lại make_audio.py để gói tiếng cho chế độ ngoại tuyến.
"""
import re, subprocess, sys
from pathlib import Path
import numpy as np
import onnxruntime as ort
import pyworld as pw
from kokoro_onnx import Kokoro
from make_audio import ROOT, VOICE, after_lead, load

FS, HOP = 24000, .005
KEYS = [60, 62, 64, 65, 67, 69, 71, 72]  # giống KEYS trong js/hands.js
COUNT_IN = 4                             # số phách dạo đầu, giống COUNT_IN trong js/hands.js
W_NAME = "dˈʌbəljˌuː"
hz = lambda midi: 440 * 2 ** ((midi - 69) / 12)


def words_of(tts, line):
    """[(âm vị của từ, số âm tiết)], tổng số âm tiết bằng số nốt."""
    weak = {"a": "ə", "the": "ðə", "had": "hæd", "and": "ænd", "was": "wʌz", "as": "æz", "in": "ɪn"}
    out = []
    for w in (line.get("say") or line["text"]).split():
        plain = w.replace("·", "").strip(",.!?")
        ph = "ˈeɪ" if plain == "A" else weak.get(plain) or tts.tokenizer.phonemize(plain, "en-us").strip()
        out.append((ph, w.count("·") + 1))
    assert sum(n for _, n in out) == len(line["notes"]), (line["text"], out)
    return out


def say(tts, phonemes, cache={}):
    key = phonemes.strip(",.!?")
    if key not in cache:
        for lead, soonest in (("nˈaʊ, lˈɪsən. ", 50), ("lˈɪsən tə mˌiː. ", 50), ("lˈɪsən. ", 30)):
            x, sr = tts.create(lead + key + ".", voice=VOICE, speed=.8, is_phonemes=True, trim=False)
            x = after_lead(x, sr, soonest)
            if x is not None and len(x) > .12 * sr:
                break
        else:
            raise SystemExit("Không đọc được " + key)
        loud = np.where(np.abs(x) > .012)[0]
        x = x[max(0, loud[0] - 240):loud[-1] + 600].astype(np.float64)
        f0, t = pw.harvest(x, sr, f0_floor=90, f0_ceil=420, frame_period=HOP * 1000)
        f0 = pw.stonemask(x, f0, t, sr)
        sp, ap = pw.cheaptrick(x, f0, t, sr), pw.d4c(x, f0, t, sr)
        h = int(sr * HOP)
        rms = np.array([np.sqrt(np.mean(x[max(0, i * h - h):i * h + h] ** 2)) for i in range(len(f0))])
        cache[key] = f0, sp, ap, np.convolve(rms, np.ones(7) / 7, "same")
    return cache[key]


def syllables(f0, rms, n):
    """Chia từ thành n âm tiết ở những chỗ lõm giữa các nguyên âm. Trả về [(đầu, nguyên âm bắt đầu, nguyên âm kết thúc, cuối)]."""
    N, cuts = len(rms), [0]
    for k in range(1, n):
        mid, r = N * k / n, N / n * .42
        a, b = int(max(cuts[-1] + 8, mid - r)), int(min(N - 8, mid + r))
        cuts.append(a + int(np.argmin(rms[a:b])))
    cuts.append(N)
    out = []
    for a, b in zip(cuts, cuts[1:]):
        level = rms[a:b] * (f0[a:b] > 0)
        if level.max() == 0:  # máy không dò được cao độ ở đoạn này
            level = rms[a:b]
        strong = level > level.max() * .55
        # Nguyên âm là đoạn mạnh cuối cùng đủ dài (chữ W đọc "double-u" thì ngân ở "u").
        runs, s = [], None
        for i, v in enumerate(list(strong) + [False]):
            if v and s is None:
                s = i
            if not v and s is not None:
                runs.append((s, i)); s = None
        good = [r for r in runs if r[1] - r[0] >= 8] or [max(runs, key=lambda r: r[1] - r[0])]
        v0, v1 = good[-1] if n == 1 else max(good, key=lambda r: r[1] - r[0])
        out.append((a, a + v0, a + v1, b))
    return out


def onset(n):
    """Phần trước nguyên âm được hát trước phách, tính bằng khung 5 ms."""
    return min(n, 26)


def sing(tts, song):
    beat, F0, SP, AP, GAIN = song["beat"], [], [], [], []
    at, plan = COUNT_IN * beat, []
    for line in song["lines"]:
        k = 0
        for ph, n in words_of(tts, line):
            f0, sp, ap, rms = say(tts, ph)
            if ph == W_NAME:  # "dou-ble-u" là ba tiếng nhưng bé chỉ bấm một phím
                pieces = list(zip(syllables(f0, rms, 3), (.25, .25, .5)))
            else:
                pieces = [(s, 1) for s in syllables(f0, rms, n)]
            for i, (s, share) in enumerate(pieces):
                plan.append(dict(t=at, hz=hz(KEYS[line["notes"][k]]), s=s, src=(f0, sp, ap), last=k == len(line["notes"]) - 1))
                at += line["beats"][k] * beat * share
                k += share == 1 or i == 2
        at += line.get("rest", 0) * beat
    total = at + .6
    frames = int(total / HOP)
    dim = plan[0]["src"][1].shape[1]
    F, S, A, G = np.zeros(frames), np.full((frames, dim), 1e-10), np.ones((frames, dim)), np.zeros(frames)
    for i, p in enumerate(plan):
        f0, sp, ap = p["src"]
        a, v0, v1, b = p["s"]
        t0 = int(p["t"] / HOP)                                     # nguyên âm rơi đúng phách
        end = int((plan[i + 1]["t"] if i + 1 < len(plan) else p["t"] + 2 * beat) / HOP)
        room = end - t0
        before = t0 - int(plan[i - 1]["t"] / HOP) if i else 99
        on = min(onset(v0 - a), before // 2)                       # phụ âm đầu hát trước phách; hát nhanh thì ngắn lại
        nxt = plan[i + 1] if i + 1 < len(plan) else None
        lead_next = min(onset(nxt["s"][1] - nxt["s"][0]), room // 2) if nxt else 0
        coda = min(b - v1, max(6, int(room * .3)))
        hold = max(8, room - coda - lead_next)
        if p["last"]:
            hold = min(hold, int(room * .82))
        core = np.linspace(v0 + (v1 - v0) * .12, v0 + (v1 - v0) * .82, max(2, hold - 10))
        src = np.concatenate([np.arange(v0 - on, v0), np.linspace(v0, core[0], 5), core, np.linspace(core[-1], v1, 5), np.arange(v1, v1 + coda)])
        src = np.clip(np.round(src).astype(int), 0, len(f0) - 1)
        dst = np.arange(t0 - on, t0 - on + len(src))
        keep = (dst >= 0) & (dst < frames)
        src, dst = src[keep], dst[keep]
        voiced = f0[src] > 0
        inside = (dst >= t0) & (dst < t0 + hold)
        F[dst] = np.where(voiced | inside, p["hz"], 0)
        S[dst], A[dst] = sp[src], ap[src]
        g = np.ones(len(dst)); f = min(6, len(g) // 3)
        g[:f] *= np.linspace(.2, 1, f); g[-f:] *= np.linspace(1, .1, f)
        G[dst] = g
    # Lướt nhẹ giữa hai nốt và rung nhẹ ở nốt dài, cho đỡ giống máy.
    logf = np.where(F > 0, np.log(np.maximum(F, 1)), 0)
    filled = logf.copy()
    for i in range(1, frames):
        if filled[i] == 0:
            filled[i] = filled[i - 1]
    kernel = np.hanning(13); kernel /= kernel.sum()
    smooth = np.convolve(np.pad(filled, 6, "edge"), kernel, "valid")
    since, vib = 0, np.zeros(frames)
    for i in range(1, frames):
        since = since + 1 if F[i] > 0 and F[i] == F[i - 1] else 0
        vib[i] = min(max(since - 50, 0) / 40, 1) * .008 * np.sin(2 * np.pi * 5.4 * i * HOP)
    F = np.where(F > 0, np.exp(smooth + vib), 0)
    x = pw.synthesize(F, S.copy(order="C"), np.clip(A, 0, 1).copy(order="C"), FS, HOP * 1000)
    gain = np.interp(np.arange(len(x)) / FS, np.arange(frames) * HOP, G)
    x = x * gain
    # Các âm tiết to nhỏ khác nhau nhiều: kéo về gần nhau.
    h = int(.05 * FS); env = np.sqrt(np.convolve(x ** 2, np.ones(h) / h, "same")) + 1e-6
    ref = np.percentile(env[env > .01], 70)
    x = x * np.where(env > .008, np.clip((ref / env) ** .6, .5, 2.2), 1)
    return x * (.13 / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2))), plan, total


def band(song, plan, total):
    """Đàn đệm: giai điệu gõ nhẹ và nốt trầm đầu mỗi hai phách."""
    n = int(total * FS); y = np.zeros(n + FS * 2)
    def pluck(midi, t, vol, length):
        m = np.arange(int(length * FS)) / FS; f = hz(midi)
        w = (np.sin(2 * np.pi * f * m) + .35 * np.sin(4 * np.pi * f * m) * np.exp(-m * 6)) * np.exp(-m * 3.4) * np.minimum(m / .006, 1)
        i = int(t * FS); y[i:i + len(w)] += w[:len(y) - i] * vol
    for p in plan:
        pluck(69 + 12 * np.log2(p["hz"] / 440), p["t"], .055, 1.2)
    root = 65 if song["id"] == "farm" else 60
    chords = [(0, {0, 4, 7}), (5, {5, 9, 0}), (7, {7, 11, 2})]
    beat, t = song["beat"], 0
    while t < total - 1:
        near = [p for p in plan if t - .01 <= p["t"] < t + 2 * beat - .01]
        notes = [round(69 + 12 * np.log2(p["hz"] / 440)) - root for p in near]
        best = max(chords, key=lambda c: (sum(x % 12 in c[1] for x in notes), -chords.index(c)))[0]
        pluck(root - 24 + best, t, .1, 1.6); pluck(root - 12 + best, t + beat, .05, 1)
        t += 2 * beat
    for k in range(COUNT_IN):
        pluck(root + 12, k * beat, .05, .3)
    return y[:n]


def main():
    args = sys.argv[2:]
    only_voice = args[args.index("--voice-only") + 1] if "--voice-only" in args else None
    names = [a for a in args if a not in ("--voice-only", only_voice)]
    model = Path(sys.argv[1])
    opts = ort.SessionOptions(); opts.intra_op_num_threads = 4
    tts = Kokoro.from_session(ort.InferenceSession(str(model / "kokoro-v1.0.onnx"), opts, providers=["CPUExecutionProvider"]), str(model / "voices-v1.0.bin"))
    for song in load("extra-data.js")["songs"]:
        if names and song["id"] not in names:
            continue
        for end, beat in zip(("", "-2", "-3"), (song["beat"], *song["faster"])):
            name, out = song["id"] + end, ROOT / "audio" / f"sing-{song['id']}{end}.mp3"
            if out.exists() and not names:
                continue
            at = {**song, "beat": beat}
            x, plan, total = sing(tts, at)
            if only_voice:
                np.save(Path(only_voice) / f"{name}.npy", np.array([(p["t"], p["hz"]) for p in plan]))
                save(x, Path(only_voice) / f"{name}.mp3")
            y = band(at, plan, total)
            m = min(len(x), len(y)); mix = x[:m] + y[:m]
            save(mix * min(1, .96 / np.abs(mix).max()), out)
            print(name, f"{total:.1f} giây", flush=True)


def save(x, out):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(FS), "-ac", "1", "-i", "-", "-b:a", "64k", str(out)], input=x.astype("<f4").tobytes(), check=True)


if __name__ == "__main__":
    main()
