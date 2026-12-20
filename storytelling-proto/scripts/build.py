"""Prototype: voice (Piper, offline), word timings and the full mix in one go.

Writes public/audio/vo/*.wav, src/data/timeline.json, public/audio/final_mix.wav (-14 LUFS, 48 kHz stereo).
Voice: Piper LibriTTS "high" (CC BY 4.0). Music and every sound effect are synthesised here (original).
"""
import json, os, re, subprocess, wave
import numpy as np
from scipy import signal
from piper import PiperVoice
from piper.config import SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
rng = np.random.default_rng(7)
voice = PiperVoice.load(os.path.join(ROOT, ".cache/voices/en-us-libritts-high/en-us-libritts-high.onnx"))
NARR = dict(speaker=60, length_scale=0.85)   # young, bright, widest pitch range of the speakers measured
GRANDPA = dict(speaker=342, length_scale=1.05)

# (id, voice, text, gap before)
LINES = [
    ("l1", NARR, "This town has one rule.", 0.25),
    ("l2", NARR, "Never wake the giant duck.", 0.06),
    ("l3", NARR, "I'm Milo.", 0.1),
    ("l4", NARR, "Everybody tiptoes.", 0.08),
    ("l5", NARR, "Even the mailman.", 0.06),
    ("l6", NARR, "Then Grandpa sneezed.", 0.1),
    ("sn", GRANDPA, "Ahh... ahh... CHOO!", 0.05),
    ("l7", NARR, "And the duck squeaked.", 0.12),
]

def synth(text, v):
    sc = SynthesisConfig(speaker_id=v["speaker"], length_scale=v["length_scale"], noise_scale=0.75, noise_w_scale=0.9)
    parts = [p.strip() for p in text.split("...") if p.strip()]
    out = []
    for j, p in enumerate(parts):
        a = np.concatenate([c.audio_float_array for c in voice.synthesize(p, syn_config=sc)])
        idx = np.where(np.abs(a) > 0.01)[0]
        a = a[max(0, idx[0] - 150): idx[-1] + 600]
        if j: out.append(np.zeros(int(0.12 * 22050), np.float32))
        out.append(a)
    a = np.concatenate(out)
    return signal.resample_poly(a, SR, 22050).astype(np.float32)

os.makedirs(os.path.join(ROOT, "public/audio/vo"), exist_ok=True)
t = 0.0
clips, words, lines = [], [], []
for lid, v, text, gap in LINES:
    a = synth(text, v)
    t += gap
    d = len(a) / SR
    clips.append((t, a, lid))
    lines.append({"id": lid, "text": text, "start": round(t, 3), "end": round(t + d, 3)})
    with wave.open(os.path.join(ROOT, f"public/audio/vo/{lid}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
    # word timings: share the clip by letters (+1 per word for the gap), a quick and steady estimate
    if lid != "sn":
        ws = text.split()
        weights = np.array([len(re.sub(r"[^A-Za-z']", "", x)) + 1.5 for x in ws], float)
        edges = np.concatenate([[0], np.cumsum(weights) / weights.sum()]) * d
        for i, x in enumerate(ws):
            words.append({"w": re.sub(r"[.,!?]", "", x).lower(), "start": round(t + edges[i], 3), "end": round(t + edges[i + 1], 3), "line": lid})
    else:
        words.append({"w": "ah-choo!", "start": round(t + d * 0.62, 3), "end": round(t + d, 3), "line": lid})
    t += d
L = {l["id"]: l for l in lines}
W = lambda w, line: next(x for x in words if x["w"] == w and x["line"] == line)
squeak = W("squeaked", "l7")["start"] + 0.05
cues = {
    "milo": L["l3"]["start"] - 0.05, "tiptoe": L["l4"]["start"] - 0.05, "mailman": L["l5"]["start"] - 0.05,
    "grandpa": L["l6"]["start"] - 0.05, "inhale": L["sn"]["start"], "choo": L["sn"]["end"] - 0.35,
    "duck": L["l7"]["start"] - 0.05, "eye": W("duck", "l7")["start"], "squeak": squeak,
    "boom": squeak + 0.75,
}
DUR = round(cues["boom"] + 1.0, 2)
cues["end"] = DUR
os.makedirs(os.path.join(ROOT, "src/data"), exist_ok=True)
json.dump({"duration": DUR, "lines": lines, "words": words, "cues": cues}, open(os.path.join(ROOT, "src/data/timeline.json"), "w"), indent=1)
print("duration", DUR, "cues", cues)

# ---------------------------------------------------------------- mix
N = int(DUR * SR)
def tt(d): return np.arange(int(d * SR)) / SR
def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    if buf.ndim == 2: buf[:, i:i + len(x)] += g * (x if x.ndim == 2 else np.vstack([x, x]))
    else: buf[i:i + len(x)] += g * x
def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na) if na else 1
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e

# voice: gentle compression feel (soft clip) + presence
vo = np.zeros(N)
for at, a, lid in clips:
    place(vo, np.tanh(a * 1.6) / np.tanh(1.6), at, 1.0 if lid != "sn" else 1.15)
b, a_ = signal.butter(2, 120 / (SR / 2), "high"); vo = signal.lfilter(b, a_, vo)

# music: playful "tiptoe" pizzicato bed (Karplus-Strong plucks), C major, 120 bpm, + soft bass and shaker
def pluck(f, d=0.35, bright=0.5):
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * env(n, 0.002, 0.08)
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros((2, N))
beat = 0.5  # 120 bpm
mel = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 83, 79, 76, 74]
bass = [48, 48, 53, 53, 48, 48, 55, 55]
cache = {}
def pl(m, d=0.3):
    if (m, d) not in cache: cache[(m, d)] = pluck(NOTE(m), d)
    return cache[(m, d)]
stop = cues["squeak"] - 0.1
i = 0; x = 0.15
while x < stop:
    pan = 0.35 if i % 2 else -0.35
    p = pl(mel[i % len(mel)]) * 0.55
    place(music, np.vstack([p * (1 - pan), p * (1 + pan)]), x)
    if i % 2 == 0:
        bb = pl(bass[(i // 2) % len(bass)], 0.45) * 0.9
        place(music, np.vstack([bb, bb]), x)
    sh = rng.normal(0, 1, int(0.04 * SR)) * env(int(0.04 * SR), 0.001, 0.035) * 0.08
    place(music, np.vstack([sh * 0.6, sh]), x + beat / 4)
    x += beat / 2; i += 1
b, a_ = signal.butter(2, 6500 / (SR / 2)); music = signal.lfilter(b, a_, music)
# duck the bed under the voice, stop dead at the squeak (comic beat), resume quietly for the end
vo_env = np.convolve(np.abs(vo), np.ones(int(0.05 * SR)) / int(0.05 * SR), "same")
duck = 1 - 0.45 * np.clip(vo_env / (vo_env.max() * 0.25), 0, 1)
music *= duck * 0.55

sfx = np.zeros((2, N))
def whoosh(d=0.35, f0=400, f1=3000, g=0.25):
    n = int(d * SR); nz = rng.normal(0, 1, n); out = np.zeros(n); fc = np.geomspace(f0, f1, n)
    for k in range(0, n, 256):
        b, a = signal.butter(2, [max(50, fc[k] * 0.6) / (SR / 2), min(20000, fc[k] * 1.4) / (SR / 2)], "band")
        out[k:k + 256] = signal.lfilter(b, a, nz[k:k + 256])
    return out * np.sin(np.linspace(0, np.pi, n)) ** 2 * g
def pop(f=900, d=0.09, g=0.5):
    x = tt(d); return np.sin(2 * np.pi * (f + 1400 * np.exp(-x * 60)) * x) * np.exp(-x * 40) * g
def tap(g=0.18):
    x = tt(0.05); return (np.sin(2 * np.pi * 1800 * x) * 0.4 + rng.normal(0, 1, len(x)) * 0.6) * np.exp(-x * 140) * g
def squeak_sfx(d=0.55):
    x = tt(d); f = 1150 + 500 * np.sin(np.pi * x / d) + 60 * np.sin(2 * np.pi * 28 * x)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sign(np.sin(ph)) * 0.25 + np.sin(ph) * 0.6 + np.sin(2 * ph) * 0.3 + np.sin(3 * ph) * 0.15
    b, a = signal.butter(2, [700 / (SR / 2), 5000 / (SR / 2)], "band")
    return signal.lfilter(b, a, s) * env(len(x), 0.02, 0.12) * 0.9
def boom(d=1.6):
    x = tt(d); s = np.sin(2 * np.pi * (38 + 60 * np.exp(-x * 9)) * x) * np.exp(-x * 2.2)
    nz = rng.normal(0, 1, len(x)) * np.exp(-x * 14) * 0.35
    b, a = signal.butter(2, 900 / (SR / 2)); return (s + signal.lfilter(b, a, nz)) * 0.95
cuts = [L["l2"]["start"] - 0.1, cues["milo"], cues["tiptoe"], cues["mailman"], cues["grandpa"], cues["duck"], cues["squeak"] + 0.25]
for c in cuts: place(sfx, whoosh(), c - 0.12)
place(sfx, pop(), cues["milo"] + 0.05)
place(sfx, pop(1300, 0.07, 0.35), W("giant", "l2")["start"])
for k in range(10): place(sfx, tap(0.16 if k % 2 else 0.12), cues["tiptoe"] + 0.12 + k * 0.27)
place(sfx, whoosh(0.5, 2500, 300, 0.35), cues["choo"] - 0.05)
place(sfx, pop(500, 0.12, 0.4), cues["eye"] + 0.05)
place(sfx, squeak_sfx(), cues["squeak"], 1.0)
place(sfx, boom(), cues["boom"], 1.0)
# birds/ambience: soft sunny-day air
amb = rng.normal(0, 1, N); b, a_ = signal.butter(2, [300 / (SR / 2), 2500 / (SR / 2)], "band"); amb = signal.lfilter(b, a_, amb) * 0.012
for k in range(5):
    at = 0.4 + k * 1.7; x = tt(0.12); ch = np.sin(2 * np.pi * (3600 + 900 * np.sin(2 * np.pi * 18 * x)) * x) * env(len(x), 0.01, 0.05) * 0.035
    place(amb, ch, at)

mix = np.vstack([vo, vo]) * 1.0 + music + sfx + np.vstack([amb, amb])
# silence everything but the voice tail for a beat before the boom
gate = np.ones(N); i0, i1 = int((cues["boom"] - 0.25) * SR), int(cues["boom"] * SR); gate[i0:i1] = np.linspace(1, 0.15, i1 - i0)
mix[:, :i0] *= 1; mix[:, i0:i1] *= gate[i0:i1]
raw = os.path.join(ROOT, "public/audio/mix_raw.wav"); out = os.path.join(ROOT, "public/audio/final_mix.wav")
pk = np.max(np.abs(mix)); mix = mix / pk * 0.95
with wave.open(raw, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "48000", "-ac", "2", "-t", str(DUR), out], check=True)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])
tmp = out + ".tmp.wav"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-af", f"volume={-14.0 - I:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", tmp], check=True)
os.replace(tmp, out); os.remove(raw)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("\n".join(re.findall(r"(?:I|LRA|Peak):\s+-?[\d.]+ \w+", m)[-3:]))
