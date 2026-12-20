"""Finished audio for "In this town: I got a job… biggest mistake".

1. Voices: Piper LibriTTS "high" (offline, CC BY 4.0). Me/narrator = speaker 60 (young, bright),
   Manager = speaker 342 (deep), Customer = speaker 9. Lines are butted together with 0.08 s gaps
   (longer only where a joke needs a beat), then the whole voice is sped up 6 % (pitch kept), the same
   treatment as the user's ElevenLabs narration.
2. Mix: original playful pizzicato bed, a tense ostinato while the manager runs, silence on the freeze,
   and synthesised SFX on every joke. Mastered to -14 LUFS.
Outputs: public/audio/final_mix.wav, renders/job-mistake-full-audio.mp3, src/data/timeline.json.
"""
import json, os, re, subprocess, sys, wave
import numpy as np
from scipy import signal
from piper import PiperVoice
from piper.config import SynthesisConfig

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfx import *  # noqa: E402,F401  (SR, rng, place, whoosh, pop, boom, …)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPO = 1.06
voice = PiperVoice.load(os.path.join(ROOT, ".cache/voices/en-us-libritts-high/en-us-libritts-high.onnx"))
ME = dict(speaker=60, length_scale=0.86, gain=1.0)
MAN = dict(speaker=342, length_scale=0.95, gain=1.05)
CUST = dict(speaker=9, length_scale=0.9, gain=1.0)

# (id, who, voice, spoken text, caption text, gap before (s, before tempo), emphasised caption words)
LINES = [
    ("h1", "me", ME, "In this town... getting a job is harder than getting a girlfriend.", None, 0.05, ["girlfriend"]),
    ("n2", "me", ME, "So I applied for a job at the local supermarket.", None, 0.5, []),
    ("n3", "me", ME, "The manager said,", None, 0.08, []),
    ("m1", "manager", MAN, "Congratulations! You're hired!", None, 0.08, ["hired!"]),
    ("me1", "me", ME, "What's the salary?", None, 0.1, ["salary?"]),
    ("m2", "manager", MAN, "Experience.", None, 0.18, ["experience"]),
    ("me2", "me", ME, "Bro, I can't pay my bills with experience!", None, 0.75, ["experience!"]),
    ("n4", "me", ME, "So I started working...", None, 0.2, []),
    ("n5", "me", ME, "and my first customer walked in.", None, 0.12, []),
    ("c1", "customer", CUST, "Excuse me, where are the eggs?", None, 0.1, ["eggs?"]),
    ("me3", "me", ME, "In the chicken.", None, 0.12, ["chicken"]),
    ("c2", "customer", CUST, "What?!", None, 0.6, ["what?!"]),
    ("me4", "me", ME, "I'm new here, bro!", None, 0.08, ["bro!"]),
    ("n6", "me", ME, "Suddenly, the manager came running!", None, 0.2, ["running!"]),
    ("m3", "manager", MAN, "You're fired!", None, 0.1, ["fired!"]),
    ("me5", "me", ME, "Why?!", None, 0.8, ["why?!"]),
    ("m4", "manager", MAN, "You ate the stock!", None, 0.08, ["stock!"]),
    ("me6", "me", ME, "Bro, that was my lunch break!", None, 0.1, ["lunch"]),
    ("n7", "me", ME, "So guys, be honest...", None, 1.45, []),
    ("n8", "me", ME, "Would you work in this town for experience instead of money?", None, 0.08, ["you", "money?"]),
    ("n9", "me", ME, "Comment yes or no...", None, 0.1, ["yes", "no"]),
    ("n10", "me", ME, "and if you say yes, I'm sending you my manager's number!", None, 0.08, ["number!"]),
]

def synth(text, v):
    sc = SynthesisConfig(speaker_id=v["speaker"], length_scale=v["length_scale"], noise_scale=0.75, noise_w_scale=0.9)
    parts = [p.strip() for p in text.split("...") if p.strip()]
    out, spans = [], []
    pos = 0
    for j, p in enumerate(parts):
        a = np.concatenate([c.audio_float_array for c in voice.synthesize(p, syn_config=sc)])
        idx = np.where(np.abs(a) > 0.01)[0]
        a = a[max(0, idx[0] - 150): idx[-1] + 600]
        if j:
            out.append(np.zeros(int(0.16 * 22050), np.float32)); pos += int(0.16 * 22050)
        spans.append((p, pos / 22050, (pos + len(a)) / 22050))
        out.append(a); pos += len(a)
    a = signal.resample_poly(np.concatenate(out), SR, 22050).astype(np.float32) * v["gain"]
    return a, spans

clips, words, lines = [], [], []
t = 0.0
for lid, who, v, text, cap, gap, emph in LINES:
    a, spans = synth(text, v)
    t += gap
    d = len(a) / SR
    clips.append((t, a))
    lines.append({"id": lid, "who": who, "text": text, "start": t, "end": t + d})
    # word timings: share each sentence part by letters (+1.5 per word), a steady estimate for one-word captions
    for p, s0, s1 in spans:
        ws = p.split()
        wt = np.array([len(re.sub(r"[^A-Za-z']", "", x)) + 1.5 for x in ws], float)
        edges = s0 + np.concatenate([[0], np.cumsum(wt) / wt.sum()]) * (s1 - s0)
        for i, x in enumerate(ws):
            w = re.sub(r"[.,]", "", x).lower()
            words.append({"w": w, "start": t + edges[i], "end": t + edges[i + 1], "line": lid, "emph": w in emph})
    t += d
N0 = int((t + 0.1) * SR)
vo = np.zeros(N0, np.float32)
for at, a in clips:
    i = int(at * SR); vo[i:i + len(a)] += a

# tempo +6 % with pitch kept (ffmpeg atempo), then rescale every time stamp
def write(path, x):
    x = np.atleast_2d(x)
    with wave.open(path, "wb") as w:
        w.setnchannels(x.shape[0]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x.T, -1, 1) * 32767).astype(np.int16).tobytes())
os.makedirs(os.path.join(ROOT, "public/audio"), exist_ok=True)
tmp = os.path.join(ROOT, "public/audio/_vo_raw.wav"); vpath = os.path.join(ROOT, "public/audio/voice.wav")
write(tmp, vo / max(1e-6, np.abs(vo).max()) * 0.9)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", f"atempo={TEMPO}", "-ar", str(SR), vpath], check=True)
os.remove(tmp)
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", vpath, "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
for x in lines + words:
    x["start"] = round(x["start"] / TEMPO, 3); x["end"] = round(x["end"] / TEMPO, 3)
L = {l["id"]: l for l in lines}
def Wd(w, line): return next(x for x in words if x["line"] == line and x["w"].strip("?!") == w)["start"]

DUR = round(L["n10"]["end"] + 1.0, 2)
freeze = [round(L["m3"]["start"] + 0.12, 3), round(L["me5"]["start"] - 0.05, 3)]
os.makedirs(os.path.join(ROOT, "src/data"), exist_ok=True)
json.dump({"duration": DUR, "lines": lines, "words": words, "freeze": freeze}, open(os.path.join(ROOT, "src/data/timeline.json"), "w"), indent=1)
for l in lines: print(f"{l['id']:5s} {l['start']:6.2f}-{l['end']:6.2f} {l['who']:8s} {l['text']}")
print("duration", DUR, "freeze", freeze)

# ---------------------------------------------------------------- music + SFX
N = int(DUR * SR)
music = np.zeros((2, N)); sfx = np.zeros((2, N))
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
def saw(m, d, g=1.0):
    x = tt(d); return lp(signal.sawtooth(2 * np.pi * NOTE(m) * x) * env(len(x), 0.005, d * 0.6), 1800) * g

tense0, tense1 = L["n6"]["start"] - 0.1, freeze[0]
stop1 = L["n7"]["start"] - 0.15
beat = 60 / 120
mel = [79, 83, 86, 83, 81, 84, 88, 84, 79, 83, 86, 91, 90, 86, 83, 81]
bass = [55, 55, 60, 60, 55, 55, 62, 62]
i = 0; x = 0.0
while x < DUR:
    if x < tense0 or x >= stop1:
        place(music, pl(mel[i % len(mel)]) * 0.5, x, pan=0.35 if i % 2 else -0.35)
        if i % 2 == 0: place(music, pl(bass[(i // 2) % len(bass)], 0.45) * 0.85, x)
        sh = rng.normal(0, 1, int(0.04 * SR)) * env(int(0.04 * SR), 0.001, 0.035) * 0.07; place(music, sh, x + beat / 4, pan=0.4)
    x += beat / 2; i += 1
# tense chase: low minor ostinato at 150 bpm, rising, with a kick on every beat
x = tense0; k = 0; b2 = 60 / 150
while x < tense1:
    m = [43, 43, 46, 43, 44, 43, 47, 48][k % 8] + (12 if k % 2 else 0)
    place(music, saw(m, b2 * 0.45, 0.32), x, pan=0.2 if k % 2 else -0.2)
    if k % 2 == 0: place(music, thud(0.5), x)
    x += b2 / 2; k += 1
music = signal.lfilter(*signal.butter(2, 6500 / (SR / 2)), music)
vo_env = np.convolve(np.abs(vo), np.ones(int(0.05 * SR)) / int(0.05 * SR), "same")
vo_env = np.pad(vo_env, (0, max(0, N - len(vo_env))))[:N]
music *= (1 - 0.5 * np.clip(vo_env / (vo_env.max() * 0.25), 0, 1)) * 0.5

def chime(g=0.3):  # shop door: ding-dong
    return np.concatenate([ding(1319, 0.35, g)[: int(0.3 * SR)], ding(1047, 0.9, g)])
def beep(g=0.25):  # barcode scanner
    x = tt(0.11); return np.sin(2 * np.pi * 2350 * x) * env(len(x), 0.003, 0.02) * g
def rimshot(g=0.45):
    o = np.zeros(int(1.3 * SR))
    for at, f in [(0.0, 180), (0.16, 150)]:
        x = tt(0.12); s = np.sin(2 * np.pi * f * x) * np.exp(-x * 30) + bpf(rng.normal(0, 1, len(x)), 1500, 6000) * np.exp(-x * 35) * 0.6
        o[int(at * SR):int(at * SR) + len(x)] += s
    x = tt(0.8); cym = bpf(rng.normal(0, 1, len(x)), 5000, 14000) * np.exp(-x * 5) * 0.5
    o[int(0.36 * SR):int(0.36 * SR) + len(x)] += cym
    return o * g
def sad_trombone(g=0.3):
    o = np.zeros(int(2.0 * SR))
    for k, (m, d) in enumerate([(58, 0.35), (57, 0.35), (56, 0.35), (55, 0.9)]):
        x = tt(d); vib = 1 + (0.012 * np.sin(2 * np.pi * 6 * x) if k == 3 else 0)
        s = lp(signal.sawtooth(2 * np.pi * np.cumsum(NOTE(m) * vib) / SR), 1400) * env(len(x), 0.03, 0.15)
        at = int(sum(dd for _, dd in [(58, 0.35), (57, 0.35), (56, 0.35)][:k]) * SR); o[at:at + len(x)] += s
    return o * g
def steps(n=6, rate=0.16, g=0.35):
    o = np.zeros(int((n * rate + 0.2) * SR))
    for s in range(n): th = thud(g); o[int(s * rate * SR):int(s * rate * SR) + len(th)] += th
    return o
def dial(g=0.2):
    o = np.zeros(int(0.8 * SR))
    for k in range(6):
        x = tt(0.07); f1, f2 = [(697, 1209), (770, 1336), (852, 1477), (697, 1336), (941, 1336), (770, 1209)][k]
        o[int(k * 0.11 * SR):int(k * 0.11 * SR) + len(x)] += (np.sin(2 * np.pi * f1 * x) + np.sin(2 * np.pi * f2 * x)) * env(len(x), 0.003, 0.01) * 0.5
    return o * g

place(sfx, whoosh(0.4, 400, 3500, 0.3), 0.0)
place(sfx, boom(1.3), Wd("girlfriend", "h1") + 0.35, g=0.8)
place(sfx, whoosh(), L["n2"]["start"] - 0.12); place(sfx, chime(), Wd("supermarket", "n2"))
place(sfx, pop(), L["m1"]["start"]); place(sfx, fanfare(0.3), Wd("hired", "m1") - 0.05); place(sfx, applause(1.0, 0.18), Wd("hired", "m1") + 0.1)
place(sfx, squeak(0.3, 0.12), Wd("salary", "me1"))
place(sfx, boom(1.4), L["m2"]["end"] + 0.03)
place(sfx, whoosh(0.3, 3000, 500, 0.28), L["me2"]["start"] - 0.08)
for s in range(3): place(sfx, beep(), L["n4"]["start"] + 0.2 + s * 0.38)
place(sfx, chime(0.25), Wd("customer", "n5"))
place(sfx, pop(1200, 0.08, 0.3), Wd("eggs", "c1"))
place(sfx, rimshot(), L["me3"]["end"] + 0.02)
place(sfx, whoosh(0.25, 600, 4000, 0.3), L["c2"]["start"] - 0.1)
place(sfx, squeak(0.35, 0.15), Wd("bro", "me4"))
place(sfx, steps(8, 0.15, 0.3), L["n6"]["start"] + 0.3)
place(sfx, scratch(0.55), L["m3"]["start"] + 0.08); place(sfx, boom(1.2), freeze[0], g=0.7)
place(sfx, whoosh(0.28, 500, 3500, 0.28), L["me5"]["start"] - 0.08)
place(sfx, crunch(3, 0.45), Wd("stock", "m4") + 0.05, pan=-0.2)
place(sfx, sad_trombone(), L["me6"]["end"] + 0.05)
place(sfx, whoosh(), L["n7"]["start"] - 0.12)
place(sfx, pop(700, 0.09, 0.4), Wd("yes", "n9")); place(sfx, pop(1000, 0.09, 0.4), Wd("no", "n9"))
place(sfx, dial(), Wd("number", "n10") - 0.1)
place(sfx, whoosh(0.35, 400, 4000, 0.32), DUR - 0.42)
amb = bpf(rng.normal(0, 1, N), 300, 2500) * 0.008
vo2 = np.pad(vo, (0, max(0, N - len(vo))))[:N]
mix = np.vstack([vo2, vo2]) + music + sfx + np.vstack([amb, amb])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print(f"stem RMS dB  voice {db(vo2):.1f}  music {db(music):.1f}  sfx {db(sfx):.1f}")
mix = mix / np.max(np.abs(mix)) * 0.95
raw = os.path.join(ROOT, "public/audio/_mix_raw.wav"); out = os.path.join(ROOT, "public/audio/final_mix.wav")
write(raw, mix)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "48000", "-ac", "2", out], check=True)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-af", f"volume={-14.0 - I:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", raw], check=True)
os.replace(raw, out)
os.makedirs(os.path.join(ROOT, "renders"), exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-b:a", "256k", os.path.join(ROOT, "renders/job-mistake-full-audio.mp3")], check=True)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("\n".join(re.findall(r"(?:I|LRA|Peak):\s+-?[\d.]+ \w+", m)[-3:]))
