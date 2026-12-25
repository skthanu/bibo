"""Tạo tiếng Việt: lời dặn ("guide" trong js/extra-data.js) và lời kể các chuyện (js/story-data.js).

Cần:  pip install piper-tts   và ffmpeg
Tải vi_VN-vais1000-medium.onnx và .onnx.json tại https://huggingface.co/rhasspy/piper-voices (giọng VAIS-1000, giấy phép CC BY 4.0)
Chạy: python tools/make_vi.py <file .onnx> [mã ...]    (để trống: chỉ tạo câu còn thiếu) rồi chạy make_audio.py để đóng gói lại.
"""
import subprocess, sys
import numpy as np
from piper import PiperVoice, SynthesisConfig
from make_audio import ROOT, level, load, story_vi

voice = PiperVoice.load(sys.argv[1])
for name, text in {**load("extra-data.js")["guide"], **story_vi()}.items():
    if name not in sys.argv[2:] and (sys.argv[2:] or (ROOT / "audio" / f"vi-{name}.mp3").exists()):
        continue
    bits = [c for c in voice.synthesize(text, SynthesisConfig(length_scale=1.12, noise_scale=.5, noise_w_scale=.333))]
    sr = bits[0].sample_rate
    x = np.concatenate([np.concatenate([c.audio_float_array, np.zeros(int(.22 * sr), np.float32)]) for c in bits])
    loud = np.where(np.abs(x) > .01)[0]
    x = level(x[max(0, loud[0] - int(.05 * sr)):loud[-1] + int(.15 * sr)])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-b:a", "64k",
                    str(ROOT / "audio" / f"vi-{name}.mp3")], input=x.astype("<f4").tobytes(), check=True)
    print(name, round(len(x) / sr, 1), "giây")
