"""Synthesize every narration line with Piper (offline, CC BY 4.0 LibriTTS voice).

Writes public/audio/vo/<scene>_<n>.wav (22.05 kHz mono) and scripts/vo_durations.json.
Run scripts/fetch_voice.sh first.
"""
import json, os, re, sys, wave
import numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(ROOT, "scripts/narration.json")))
vc = cfg["voice"]
speaker = int(os.environ.get("SPEAKER", vc["speaker"]))
voice = PiperVoice.load(os.path.join(ROOT, vc["model"]))
out_dir = os.path.join(ROOT, "public/audio/vo")
os.makedirs(out_dir, exist_ok=True)

PAUSE = 0.38  # seconds of silence inserted for every "..." in the TTS text

def trim(a):
    idx = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, idx[0] - 200): idx[-1] + 1500]

def synth(text, path, length_scale):
    sc = SynthesisConfig(speaker_id=speaker, length_scale=length_scale,
                         noise_scale=vc["noise_scale"], noise_w_scale=vc["noise_w"])
    parts = [p.strip() for p in text.split("...") if p.strip()]
    chunks, spans, t = [], [], 0.0
    for j, part in enumerate(parts):
        a = trim(np.concatenate([c.audio_float_array for c in voice.synthesize(part, syn_config=sc)]))
        if j:
            chunks.append(np.zeros(int(PAUSE * 22050), dtype=np.float32))
            t += PAUSE
        chunks.append(a)
        spans.append([round(t, 3), round(t + len(a) / 22050, 3)])
        t += len(a) / 22050
    a = np.concatenate(chunks)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
    return len(a) / 22050, spans

durs = {}
for s in cfg["scenes"]:
    for i, line in enumerate(s["lines"]):
        items = [(f"{s['id']}_{i}", line)]
        if "split" in line:
            items.append((f"{s['id']}_{i}b", line["split"]))
        for key, l in items:
            text = l.get("tts", l["text"])
            if "reuse" in l:  # continuity: re-use an earlier part's exact recording
                import shutil
                src = os.path.join(ROOT, l["reuse"])
                shutil.copyfile(src, os.path.join(out_dir, key + ".wav"))
                with wave.open(src) as w:
                    d = w.getnframes() / w.getframerate()
                spans = [[0.0, round(d, 3)]]
                durs[key] = {"dur": round(d, 3), "spans": spans}
                print(f"{key:5s} {d:5.2f}s  {text}  (re-used {l['reuse']})")
                continue
            ls = vc["length_scale"] * (1.12 if l.get("style") in ("whisper", "own_voice") else 1.0)
            d, spans = synth(text, os.path.join(out_dir, key + ".wav"), ls)
            durs[key] = {"dur": round(d, 3), "spans": spans}
            print(f"{key:5s} {d:5.2f}s  {text}")
json.dump(durs, open(os.path.join(ROOT, "scripts/vo_durations.json"), "w"), indent=1)
