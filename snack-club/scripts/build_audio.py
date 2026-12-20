"""Finished audio for "the bathroom business meeting" Short.

Input: the user's ElevenLabs narration (public/audio/narration-elevenlabs.mp3) and its script (below).
1. Find the speech segments (gaps > 0.12 s at -38 dB) and align the script's phrases/words to them
   (dynamic programming on syllable counts, boundaries preferred at punctuation).
2. Tighten: every gap becomes 0.08 s, then the whole voice is sped up 6 % (pitch kept) -> the reference's no-pause pace.
3. Mix: voice + an original playful pizzicato bed + synthesised SFX on the jokes, -14 LUFS.
Outputs: public/audio/voice_tight.wav, public/audio/final_mix.wav, renders/*.mp3, src/data/timeline.json.
"""
import json, os, re, subprocess, wave
import numpy as np
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
TEMPO = 1.06
GAP = 0.08
rng = np.random.default_rng(11)

SCRIPT = ("In this town, everyone knows me as the guy who got locked in the school bathroom for three hours. Totally normal. "
          "I just wanted a quiet snack. Then the janitor walks in, sees me eating chips on the sink, and says, nice setup. "
          "Honestly? Best review I ever got. Next day the whole school asks where I was, and I just said, business meeting. "
          "Nobody questioned it. In this town, that's a real thing. By Friday, three kids started their own business meetings in the bathroom. "
          "We had an agenda. We had snacks. We even had a guy named Greg who took minutes, and I have no idea who invited Greg. "
          "Then the principal found out and gave me an award for leadership. In this town, that's just Tuesday. "
          "Anyway, I'm now vice president of the snack club, and yes, the bathroom is our headquarters. Totally normal.")

def read(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    x = np.atleast_2d(x)
    if x.shape[0] == 1: x = np.vstack([x, x])
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1).T * 32767).astype(np.int16).tobytes())

src = os.path.join(ROOT, "public/audio/narration-elevenlabs.mp3")
voice = read(src)
# ---- 1. speech segments
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
ss_ = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
se_ = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
segs, cur = [], 0.0
for a, b in zip(ss_, se_):
    if a - cur > 0.08: segs.append((cur, a))
    cur = b
if len(voice) / SR - cur > 0.15: segs.append((cur, len(voice) / SR))

# ---- alignment: words -> segments
words = SCRIPT.split()
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1: n -= 1
    return max(1, n)
S = np.array([syl(w) + 0.35 for w in words])
punct = np.array([1 if re.search(r"[.,?!]$", w) else 0 for w in words])
D = np.array([b - a for a, b in segs])
K, N = len(segs), len(words)
r0 = S.sum() / D.sum()
cs = np.concatenate([[0], np.cumsum(S)])
INF = 1e9
cost = np.full((K + 1, N + 1), INF); back = np.zeros((K + 1, N + 1), int)
cost[0, 0] = 0
for k in range(1, K + 1):
    for j in range(k, N - (K - k) + 1):
        best, bi = INF, -1
        for i in range(k - 1, j):
            if cost[k - 1, i] >= INF: continue
            s = cs[j] - cs[i]
            c = cost[k - 1, i] + np.log((s / D[k - 1]) / r0) ** 2 + (0 if punct[j - 1] else 0.8) + 0.08 * punct[i:j - 1].sum()
            if c < best: best, bi = c, i
        cost[k, j], back[k, j] = best, bi
groups, j = [], N
for k in range(K, 0, -1):
    i = back[k, j]; groups.append((i, j)); j = i
groups.reverse()

# ---- 2. tighten (and the new time of every word)
out, wt, t_new = [], [], 0.0
fade = int(0.012 * SR)
for (a, b), (i, j) in zip(segs, groups):
    pa, pb = max(0, a - 0.03), min(len(voice) / SR, b + 0.04)
    x = voice[int(pa * SR): int(pb * SR)].copy()
    x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
    seg_start = t_new + (a - pa)
    w = S[i:j]; edges = np.concatenate([[0], np.cumsum(w) / w.sum()]) * (b - a)
    for q in range(i, j):
        wt.append({"w": re.sub(r"[^\w'?-]", "", words[q]).lower(), "start": (seg_start + edges[q - i]) / TEMPO, "end": (seg_start + edges[q - i + 1]) / TEMPO})
    out.append(x); out.append(np.zeros(int(GAP * SR), np.float32)); t_new += len(x) / SR + GAP
tight = np.concatenate(out)
tmp_in, tmp_out = os.path.join(ROOT, "public/audio/_t_in.wav"), os.path.join(ROOT, "public/audio/voice_tight.wav")
write(tmp_in, tight)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp_in, "-af", f"atempo={TEMPO}", "-ac", "1", "-ar", str(SR), tmp_out], check=True)
os.remove(tmp_in)
vo = read(tmp_out)
DUR = round(len(vo) / SR + 1.1, 2)
for x in wt: x["start"], x["end"] = round(x["start"], 3), round(x["end"], 3)

# phrase list (for cues / SFX)
phrases, cur_p = [], []
for q, x in enumerate(wt):
    cur_p.append(q)
    if re.search(r"[.,?!]$", words[q]):
        phrases.append({"text": " ".join(words[c] for c in cur_p), "start": wt[cur_p[0]]["start"], "end": wt[cur_p[-1]]["end"]}); cur_p = []
P = lambda k: phrases[k]["start"]
Wd = lambda w, nth=0: [x for x in wt if x["w"].strip("?,.") == w][nth]["start"]
os.makedirs(os.path.join(ROOT, "src/data"), exist_ok=True)
json.dump({"duration": DUR, "words": wt, "phrases": phrases, "segments": len(segs)}, open(os.path.join(ROOT, "src/data/timeline.json"), "w"), indent=1)
print(f"{len(segs)} segments, {len(phrases)} phrases, voice {len(vo)/SR:.2f}s (was {len(voice)/SR:.2f}s), total {DUR}s")
for k, p in enumerate(phrases): print(f"{k:2d} {p['start']:6.2f}-{p['end']:6.2f}  {p['text']}")

# ---------------------------------------------------------------- 3. music + SFX
N = int(DUR * SR)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def place(buf, x, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= buf.shape[1] or i < 0: return
    x = x[: buf.shape[1] - i]
    buf[0, i:i + len(x)] += g * x * (1 - pan); buf[1, i:i + len(x)] += g * x * (1 + pan)
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], "band"); return signal.lfilter(b, a, x)
def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2)); return signal.lfilter(b, a, x)

def pluck(f, d=0.32):
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); o = np.zeros(n)
    for i in range(n):
        o[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return o * env(n, 0.002, 0.08)
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
cache = {}
def pl(m, d=0.3):
    if (m, d) not in cache: cache[(m, d)] = pluck(NOTE(m), d)
    return cache[(m, d)]
def whoosh(d=0.32, f0=500, f1=3500, g=0.22):
    n = int(d * SR); nz = rng.normal(0, 1, n); o = np.zeros(n); fc = np.geomspace(f0, f1, n)
    for k in range(0, n, 256): o[k:k + 256] = bp(nz[k:k + 256], max(60, fc[k] * 0.6), fc[k] * 1.4)
    return o * np.sin(np.linspace(0, np.pi, n)) ** 2 * g
def pop(f=900, d=0.09, g=0.45):
    x = tt(d); return np.sin(2 * np.pi * (f + 1400 * np.exp(-x * 60)) * x) * np.exp(-x * 40) * g
def crunch(n_bites=3, g=0.5):
    o = np.zeros(int(0.22 * SR * n_bites))
    for b in range(n_bites):
        for k in range(14):
            at = int((b * 0.22 + rng.uniform(0, 0.09)) * SR); x = tt(0.02 + rng.uniform(0, 0.02))
            o[at:at + len(x)] += rng.normal(0, 1, len(x)) * np.exp(-x * 90) * rng.uniform(0.3, 1)
    return bp(o, 1500, 9000) * g
def crinkle(d=0.7, g=0.25):
    n = int(d * SR); o = np.zeros(n)
    for k in range(60):
        at = rng.integers(0, n - 800); x = tt(0.008); o[at:at + len(x)] += rng.normal(0, 1, len(x)) * rng.uniform(0.2, 1)
    return bp(o, 2500, 12000) * env(n, 0.02, 0.1) * g
def creak(d=0.8, g=0.35):
    x = tt(d); f = 180 + 90 * np.sin(2 * np.pi * 0.9 * x) + 40 * rng.normal(0, 1, len(x)).cumsum() / SR * 20
    s = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 13 * x)))
    return bp(s, 300, 3000) * env(len(x), 0.05, 0.2) * g
def thud(g=0.35):
    x = tt(0.14); return lp(np.sin(2 * np.pi * (95 + 60 * np.exp(-x * 40)) * x) * np.exp(-x * 30) + rng.normal(0, 0.3, len(x)) * np.exp(-x * 60), 900) * g
def ding(f=1320, d=1.0, g=0.32):
    x = tt(d); return sum(a * np.sin(2 * np.pi * f * m * x) * np.exp(-x * dk) for m, a, dk in [(1, 1, 3), (2.76, 0.4, 6), (5.4, 0.2, 9)]) * g
def sparkle(g=0.22):
    o = np.zeros(int(0.9 * SR))
    for k, m in enumerate([84, 88, 91, 96, 100]):
        x = tt(0.5); place2 = int(k * 0.07 * SR); o[place2:place2 + len(x)] += np.sin(2 * np.pi * NOTE(m) * x) * np.exp(-x * 9)
    return o * g
def crickets(d=1.4, g=0.08):
    x = tt(d); s = np.sin(2 * np.pi * 4600 * x) * (np.sin(2 * np.pi * 32 * x) > 0.2) * (np.sin(2 * np.pi * 2.6 * x) > 0)
    return s * env(len(x), 0.05, 0.2) * g
def squeak(d=0.5, g=0.18):
    x = tt(d); f = 2200 + 700 * np.sin(2 * np.pi * 3 * x); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 40 * x))
    return s * env(len(x), 0.01, 0.06) * g
def scribble(d=0.9, g=0.2):
    n = int(d * SR); o = rng.normal(0, 1, n) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * tt(d)))); return bp(o, 2000, 7000) * env(n, 0.02, 0.1) * g
def scratch(g=0.45):
    x = tt(0.45); f = 300 + 900 * np.abs(np.sin(2 * np.pi * 2.2 * x))
    s = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.5 + rng.normal(0, 0.5, len(x))
    return bp(s, 200, 4000) * env(len(x), 0.005, 0.12) * g
def sting(g=0.4):
    x = tt(0.9); s = sum(signal.sawtooth(2 * np.pi * NOTE(m) * x) for m in [50, 53, 56, 62])
    return lp(s, 2400) * np.exp(-x * 3) * env(len(x), 0.01, 0.2) * g * 0.25
def fanfare(g=0.35):
    o = np.zeros(int(1.4 * SR))
    for k, (ms, d) in enumerate([([65, 69, 72], 0.16), ([65, 69, 72], 0.16), ([70, 74, 77], 0.9)]):
        x = tt(d); s = sum(signal.sawtooth(2 * np.pi * NOTE(m) * x) for m in ms) * env(len(x), 0.01, 0.08)
        at = int([0, 0.18, 0.36][k] * SR); o[at:at + len(x)] += lp(s, 3000)
    return o * g * 0.25
def applause(d=2.2, g=0.3):
    n = int(d * SR); o = np.zeros(n)
    for k in range(int(d * 90)):
        at = rng.integers(0, n - 2000); x = tt(0.012); o[at:at + len(x)] += rng.normal(0, 1, len(x)) * np.exp(-x * 400) * rng.uniform(0.3, 1)
    return bp(o, 800, 8000) * env(n, 0.15, 0.7) * g
def flush(d=2.0, g=0.4):
    n = int(d * SR); x = tt(d); nz = rng.normal(0, 1, n); o = np.zeros(n)
    fc = 500 + 400 * np.sin(2 * np.pi * 2.5 * x) + 300 * x
    for k in range(0, n, 512): o[k:k + 512] = bp(nz[k:k + 512], max(100, fc[k] * 0.5), fc[k] * 2.2)
    gl = np.sin(2 * np.pi * np.cumsum(220 - 60 * x) / SR) * 0.15 * (np.sin(2 * np.pi * 9 * x) > 0.3)
    return (o + gl) * env(n, 0.05, 0.8) * g
def boom(d=1.5):
    x = tt(d); s = np.sin(2 * np.pi * (38 + 60 * np.exp(-x * 9)) * x) * np.exp(-x * 2.2)
    return (s + lp(rng.normal(0, 1, len(x)) * np.exp(-x * 14) * 0.35, 900)) * 0.95
def lock(g=0.45):
    x = tt(0.25); c1 = rng.normal(0, 1, len(x)) * np.exp(-x * 120); c2 = np.roll(rng.normal(0, 1, len(x)) * np.exp(-x * 80), int(0.07 * SR))
    o = bp(c1 + c2, 600, 6000) * g; th = thud(0.25); o[: len(th)] += th
    return o
def tick_run(d=1.2, g=0.2):
    o = np.zeros(int(d * SR)); k = 0
    while k * 0.09 < d - 0.05:
        x = tt(0.03); at = int(k * 0.09 * SR); o[at:at + len(x)] += np.sin(2 * np.pi * (3000 if k % 2 else 2400) * x) * np.exp(-x * 200); k += 1
    return o * g

music = np.zeros((2, N)); sfx = np.zeros((2, N))
# bed: F major pizzicato, 116 bpm, with a hush after "who invited Greg" (record scratch) and a stop for the last line
beat = 60 / 116
mel = [77, 81, 84, 81, 79, 82, 86, 82, 77, 81, 84, 89, 88, 84, 81, 79]
bass = [53, 53, 58, 58, 53, 53, 60, 60]
greg_stop = Wd("invited") - 0.05
greg_resume = P(22) - 0.1          # "Then the principal…"
last = P(len(phrases) - 1) - 0.15   # final "Totally normal."
i = 0; x = 0.05
while x < last:
    if not (greg_stop < x < greg_resume):
        p = pl(mel[i % len(mel)]) * 0.5; place(music, p, x, pan=0.35 if i % 2 else -0.35)
        if i % 2 == 0: place(music, pl(bass[(i // 2) % len(bass)], 0.45) * 0.85, x)
        sh = rng.normal(0, 1, int(0.04 * SR)) * env(int(0.04 * SR), 0.001, 0.035) * 0.07; place(music, sh, x + beat / 4, pan=0.4)
    x += beat / 2; i += 1
music = signal.lfilter(*signal.butter(2, 6500 / (SR / 2)), music)
vo_env = np.convolve(np.abs(vo), np.ones(int(0.05 * SR)) / int(0.05 * SR), "same")
vo_env = np.pad(vo_env, (0, max(0, N - len(vo_env))))[:N]
music *= (1 - 0.5 * np.clip(vo_env / (vo_env.max() * 0.25), 0, 1)) * 0.5
NO_MUSIC = os.environ.get("NO_MUSIC") == "1"  # user asked (2026-12-20) for a version without the music bed
if NO_MUSIC: music *= 0
SUF = "-nomusic" if NO_MUSIC else ""

# SFX on the beats of the script
for k in range(len(phrases)):
    if k in (0, 14, 16, 23, 25, 28): place(sfx, whoosh(), P(k) - 0.15)
place(sfx, lock(), Wd("locked") + 0.05); place(sfx, tick_run(), Wd("three") - 0.05)
place(sfx, pop(), P(2)); place(sfx, crinkle(), Wd("snack") - 0.1)
place(sfx, creak(), P(4) - 0.05); [place(sfx, thud(0.25), P(4) + 0.5 + s * 0.32) for s in range(3)]
place(sfx, crunch(3), Wd("chips") - 0.05, pan=-0.2)
place(sfx, ding(), Wd("setup") + 0.1); place(sfx, sparkle(), Wd("review") - 0.05)
# murmur of the whole school: low, filtered noise babble
mur = bp(rng.normal(0, 1, int(2.2 * SR)), 250, 1800) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.3 * tt(2.2)))) * env(int(2.2 * SR), 0.3, 0.6) * 0.06
place(sfx, mur, P(10) - 0.1)
place(sfx, whoosh(0.4, 3000, 400, 0.3), Wd("business") - 0.1); place(sfx, thud(0.45), Wd("meeting") + 0.05)
place(sfx, crickets(), P(13) + 0.1)
for s in range(3): place(sfx, pop(700 + 250 * s, 0.08, 0.35), Wd("three", 1) + 0.12 * s)
place(sfx, squeak(), Wd("agenda") - 0.05); place(sfx, crunch(2, 0.4), Wd("snacks") + 0.05, pan=0.2)
place(sfx, scribble(), Wd("minutes") - 0.2)
place(sfx, scratch(), greg_stop)
place(sfx, sting(), Wd("principal") - 0.05); place(sfx, fanfare(), Wd("award") - 0.05); place(sfx, applause(), Wd("award") + 0.2)
place(sfx, ding(1568, 0.8, 0.25), Wd("president") - 0.05); place(sfx, applause(1.2, 0.2), Wd("snack", 1) + 0.3)
place(sfx, flush(), Wd("headquarters") + 0.25)
end_boom = phrases[-1]["end"] + 0.25
place(sfx, boom(), end_boom)
# sunny air
amb = bp(rng.normal(0, 1, N), 300, 2500) * 0.008
mix = np.vstack([np.pad(vo, (0, N - len(vo))), np.pad(vo, (0, N - len(vo)))]) + music + sfx + np.vstack([amb, amb])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print(f"stem RMS dB  voice {db(vo):.1f}  music {db(music):.1f}  sfx {db(sfx):.1f}")
mix = mix / np.max(np.abs(mix)) * 0.95
raw = os.path.join(ROOT, "public/audio/_mix_raw.wav"); out = os.path.join(ROOT, f"public/audio/final_mix{SUF}.wav")
write(raw, mix)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "48000", "-ac", "2", out], check=True)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-af", f"volume={-14.0 - I:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", raw], check=True)
os.replace(raw, out)
os.makedirs(os.path.join(ROOT, "renders"), exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-b:a", "256k", os.path.join(ROOT, f"renders/snack-club-full-audio{SUF}.mp3")], check=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp_out, "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "48000", "-b:a", "256k", os.path.join(ROOT, "renders/snack-club-voice-only.mp3")], check=True)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("\n".join(re.findall(r"(?:I|LRA|Peak):\s+-?[\d.]+ \w+", m)[-3:]))
