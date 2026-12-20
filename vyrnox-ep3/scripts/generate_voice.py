"""Synthesize every line (narrator, Mom, mysterious voice) with Piper (offline, CC BY 4.0 LibriTTS voice).

Writes public/audio/vo/<scene>_<n>.wav (22.05 kHz mono) and scripts/vo_durations.json.
Run scripts/fetch_voice.sh first.
"""
import json, os, re, shutil, sys, wave
import numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(ROOT, "scripts/narration.json")))
vc = cfg["voice"]
voice = PiperVoice.load(os.path.join(ROOT, vc["model"]))
out_dir = os.path.join(ROOT, "public/audio/vo")
os.makedirs(out_dir, exist_ok=True)

PAUSE = 0.38  # seconds of silence inserted for every "..." in the TTS text

def trim(a):
    idx = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, idx[0] - 200): idx[-1] + 1500]

def synth(text, path, length_scale, speaker):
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
    for line in s["lines"]:
        if "reuse" in line:  # same clip as an earlier episode (recap / callback): copied byte for byte
            shutil.copyfile(os.path.join(ROOT, line["reuse"]), os.path.join(out_dir, line["id"] + ".wav"))
            durs[line["id"]] = json.load(open(os.path.join(ROOT, line["reuse_durations"])))[line["reuse_id"]]
            print(f"{line['id']:4s} {durs[line['id']]['dur']:5.2f}s  (reused {line['reuse']})")
            continue
        v = cfg["voices"][line.get("voice", "narr")]
        d, spans = synth(line.get("tts", line["text"]), os.path.join(out_dir, line["id"] + ".wav"), v["length_scale"], v["speaker"])
        durs[line["id"]] = {"dur": round(d, 3), "spans": spans}
        print(f"{line['id']:4s} {d:5.2f}s  {line.get('tts', line['text'])}")
json.dump(durs, open(os.path.join(ROOT, "scripts/vo_durations.json"), "w"), indent=1)
