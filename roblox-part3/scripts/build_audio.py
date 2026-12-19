"""Build the complete soundtrack from scratch: narration placement + processing, an original
procedural score, and procedurally synthesised sound effects (Part 3). Nothing is sampled from third parties.

Inputs : public/audio/vo/*.wav (from generate_voice.py), src/data/timeline.json
Outputs: public/audio/final_mix.wav (48 kHz stereo), stems in public/audio/stems/,
         every individual effect in public/sfx/, the score in public/music/score.wav
Final loudness normalisation (-14 LUFS, -1.5 dBTP) is done with FFmpeg's loudnorm.
"""
import json, os, subprocess, wave
import numpy as np
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
TL = json.load(open(os.path.join(ROOT, "src/data/timeline.json")))
DUR = TL["duration"]
N = int(DUR * SR)
C = TL["cues"]
LINES = {l["id"]: l for l in TL["lines"]}
rng = np.random.default_rng(1234)

def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    x = np.atleast_2d(x)
    if x.shape[0] == 1: x = np.vstack([x, x])
    pk = np.max(np.abs(x)) or 1
    if pk > 0.999: x = x / pk * 0.999
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x.T * 32767).astype(np.int16).tobytes())

def read_mono(path):
    with wave.open(path) as w:
        sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return signal.resample_poly(a, SR, sr) if sr != SR else a

def t_(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.005, r=None):
    n = int(d * SR); e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r: nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def ir(decay, d=None, bright=5000):
    d = d or decay * 1.2
    n = noise(d) * np.exp(-t_(d) * 6.9 / decay)
    return lp(n, bright) * 0.12
def reverb(x, decay=1.4, wet=0.3, bright=5000):
    l = signal.fftconvolve(x, ir(decay, bright=bright))[: len(x) + int(decay * SR)]
    r = signal.fftconvolve(x, ir(decay, bright=bright))[: len(x) + int(decay * SR)]
    dry = np.pad(x, (0, len(l) - len(x)))
    return np.vstack([dry * (1 - wet) + l * wet, dry * (1 - wet) + r * wet])

def place(bus, x, at, gain=1.0, pan=0.0):
    x = np.atleast_2d(x)
    if x.shape[0] == 1:
        x = np.vstack([x[0] * np.sqrt(0.5 * (1 - pan)), x[0] * np.sqrt(0.5 * (1 + pan))]) * np.sqrt(2)
    i = int(at * SR)
    if i < 0: x, i = x[:, -i:], 0
    if i >= N: return
    n = min(x.shape[1], N - i)
    bus[:, i:i + n] += x[:, :n] * gain

# ---------------------------------------------------------------- sound effects (all synthesised)
def sfx_knock():
    d = 0.32; tt = t_(d)
    body = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in [(92, 28), (147, 34), (233, 45), (410, 70)])
    click = bp(noise(d), 800, 3500) * np.exp(-tt * 180) * 0.6
    return reverb(np.tanh((body * 0.5 + click) * 2.2) * 0.8, 0.9, 0.22, 3000)

def sfx_step(heavy=1.0):
    d = 0.16; tt = t_(d)
    thud = np.sin(2 * np.pi * (70 + 40 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 38)
    scuff = bp(noise(d), 300, 2600) * np.exp(-tt * 55) * 0.5
    creak = np.sin(2 * np.pi * (520 + rng.uniform(-60, 60)) * tt) * np.exp(-tt * 30) * 0.06
    return (thud * 0.8 + scuff + creak) * heavy

def sfx_creak(d=1.4, base=180):
    tt = t_(d)
    f = base + 70 * np.sin(2 * np.pi * 0.9 * tt) + 40 * np.sin(2 * np.pi * 2.7 * tt + 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    saw = signal.sawtooth(ph) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * tt)))
    x = bp(saw, 300, 2400) * env(d, 0.12, 0.4)
    return reverb(x * 0.5, 1.2, 0.3, 4000)

def sfx_slam():
    d = 1.2; tt = t_(d)
    boom = np.sin(2 * np.pi * (55 + 60 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 9)
    crack = bp(noise(d), 400, 5000) * np.exp(-tt * 40)
    rattle = bp(noise(d), 1500, 6000) * np.exp(-tt * 14) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * tt)) * 0.25
    return reverb(np.tanh((boom + crack * 0.6 + rattle) * 1.6), 1.6, 0.3, 3500)

def sfx_notify(kind="msg"):
    d = 0.9; tt = t_(d)
    notes = [(880, 0), (1318.5, 0.09)] if kind == "msg" else [(659.3, 0), (622.3, 0.12), (523.3, 0.24)]
    x = np.zeros(len(tt))
    for f, o in notes:
        m = tt >= o; s = tt[m] - o
        x[m] += (np.sin(2 * np.pi * f * s) + 0.3 * np.sin(2 * np.pi * f * 2 * s)) * np.exp(-s * 9)
    return reverb(x * 0.35, 0.9, 0.25, 7000)

def sfx_impact(power=1.0, d=3.5):
    tt = t_(d)
    sub = np.sin(2 * np.pi * (38 + 70 * np.exp(-tt * 6)) * tt) * np.exp(-tt * 1.3)
    hit = lp(noise(d), 1800) * np.exp(-tt * 16)
    metal = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in [(311, 2.2), (466, 2.8), (622, 3.5), (933, 4)]) * 0.12
    return reverb(np.tanh((sub * 1.2 + hit * 0.7 + metal) * 1.3) * power, 2.8, 0.35, 3000)

def sfx_whoosh(d=1.2, up=True):
    tt = t_(d); n = noise(d)
    x = np.zeros_like(n); f0, f1 = (300, 3000) if up else (3000, 300)
    for i, seg in enumerate(np.array_split(np.arange(len(n)), 24)):
        fc = f0 * (f1 / f0) ** (i / 23)
        x[seg] = bp(n, fc * 0.7, min(fc * 1.4, 20000))[seg]
    return x * np.sin(np.pi * tt / d) ** 2 * 0.5

def sfx_spawn():
    d = 1.6; tt = t_(d)
    chime = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in [(523.3, 3), (784, 3.5), (1046.5, 4), (1568, 5)]) * 0.25
    return reverb(chime + np.pad(sfx_whoosh(0.7), (0, int(0.9 * SR))) * 0.6, 1.5, 0.35, 8000)

def sfx_static(d=0.8):
    tt = t_(d)
    x = hp(noise(d), 1200) * (0.5 + 0.5 * (rng.random(len(tt)) > 0.97)) * env(d, 0.01, 0.2)
    hum = np.sin(2 * np.pi * 60 * tt) * 0.3 + np.sin(2 * np.pi * 120 * tt) * 0.15
    return x * 0.4 + hum * env(d, 0.02, 0.3) * 0.5

def sfx_heartbeat(n=3, bpm=72):
    per = 60 / bpm; d = per * n + 0.5; x = np.zeros(int(d * SR))
    for k in range(n):
        for o, a in [(0, 1.0), (0.28, 0.7)]:
            i = int((k * per + o) * SR); tt = t_(0.25)
            x[i:i + len(tt)] += np.sin(2 * np.pi * (48 + 30 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 18) * a
    return np.tanh(x * 1.6) * 0.9

def sfx_riser(d=2.0):
    tt = t_(d)
    f = 120 * (8 ** (tt / d))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + sfx_whoosh(d) * 0.8
    return tone * (tt / d) ** 2

def sfx_buzz(d=1.2):
    tt = t_(d); fl = (rng.random(int(d * 30)) > 0.35).repeat(SR // 30)[: len(tt)]
    return bp(signal.sawtooth(2 * np.pi * 120 * tt), 100, 3000) * fl * 0.25

def sfx_wind(d):
    n = noise(d); slow = np.interp(np.arange(len(n)), np.linspace(0, len(n), int(d * 0.4) + 2), rng.random(int(d * 0.4) + 2))
    return lp(bp(n, 150, 1200), 900) * (0.3 + 0.7 * slow)

def sfx_typing(d=1.6):
    x = np.zeros(int(d * SR)); tt = t_(0.03)
    for k in np.cumsum(rng.uniform(0.07, 0.16, 30)):
        if k > d - 0.05: break
        i = int(k * SR); x[i:i + len(tt)] += bp(noise(0.03), 2000, 7000) * np.exp(-tt * 200)
    return x * 0.5

def sfx_bulbpop():
    d = 0.9; tt = t_(d)
    click = bp(noise(d), 2500, 9000) * np.exp(-tt * 120)
    fizz = hp(noise(d), 3000) * np.exp(-tt * 9) * (rng.random(len(tt)) > 0.9) * 0.5
    thump = np.sin(2 * np.pi * (60 + 50 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) * 0.6
    return reverb(click + fizz + thump, 1.0, 0.25, 6000)

def sfx_click():
    d = 0.25; tt = t_(d)
    return reverb((bp(noise(d), 1500, 6000) * np.exp(-tt * 160) + np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 90) * 0.3) * 0.8, 0.5, 0.15, 6000)

def sfx_tick():
    d = 0.12; tt = t_(d)
    return (bp(noise(d), 2000, 7000) * np.exp(-tt * 260) + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 150) * 0.3) * 0.6

LIB = {
    "knock": sfx_knock(), "step": sfx_step(), "step_run": sfx_step(1.4), "creak": sfx_creak(), "creak_short": sfx_creak(0.7, 240),
    "slam": sfx_slam(), "notify": sfx_notify("msg"), "notify_bad": sfx_notify("bad"), "impact": sfx_impact(), "impact_small": sfx_impact(0.6, 2.0),
    "whoosh": sfx_whoosh(), "spawn": sfx_spawn(), "static": sfx_static(), "heartbeat": sfx_heartbeat(), "riser": sfx_riser(),
    "buzz": sfx_buzz(), "typing": sfx_typing(), "wind": sfx_wind(12.0),
    "bulbpop": sfx_bulbpop(), "click": sfx_click(), "tick": sfx_tick(), "creak_long": sfx_creak(2.2, 150),
}
for k, v in LIB.items():
    write(os.path.join(ROOT, f"public/sfx/{k}.wav"), v)

# ---------------------------------------------------------------- narration
vo = np.zeros((2, N))
for l in TL["lines"]:
    a = read_mono(os.path.join(ROOT, f"public/audio/vo/{l['id']}.wav"))
    a = hp(a, 85)
    a = a / (np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2)) + 1e-9) * 0.16  # level-match lines
    if l["style"] == "whisper":
        breath = bp(noise(len(a) / SR), 1500, 6000) * np.abs(signal.hilbert(a)) * 1.5
        a = hp(a, 400) * 0.45 + breath
        st = reverb(a, 2.2, 0.55, 6000) * 0.7
        place(vo, st, l["start"], 1.0)
    elif l["style"] == "own_voice":
        low = signal.resample_poly(a, 25, 23)  # ~-1.4 semitone, darker
        st = reverb(low, 2.8, 0.45, 4500)
        place(vo, st, l["start"], 1.05)
        place(vo, reverb(hp(low, 600) * 0.4, 3.0, 0.8)[::-1, :], l["start"] + 0.03, 0.6)  # widening double
    elif l["style"] == "message":  # reading the on-screen message: narrower, slightly "digital"
        a = np.tanh(bp(a, 220, 5200) * 2.4) / 2.4 * 1.3
        place(vo, reverb(a, 0.9, 0.18, 5000), l["start"], 1.0)
    else:
        a = np.tanh(a * 2.2) / 2.2 * 1.25  # gentle saturation / compression
        st = reverb(a, 0.6, 0.08, 6000)
        place(vo, st, l["start"], 1.0)

# ---------------------------------------------------------------- score (original, procedural)
def pad(freqs, d, bright=900, det=0.35):
    tt = t_(d); x = np.zeros(len(tt))
    for f in freqs:
        for dd in (-det, 0, det):
            x += signal.sawtooth(2 * np.pi * (f + dd) * tt + rng.uniform(0, 6))
    lfo = 1 + 0.25 * np.sin(2 * np.pi * 0.11 * tt)
    return lp(x, bright) / (len(freqs) * 3) * lfo

music = np.zeros((2, N))
# D-minor world (same harmonic language as Parts 1–2): [start, end, notes(Hz), brightness, level]
D2, F2, A2, Bb1, G2, A1, D3, F3, A3, Bb2, Cs3, E3 = 73.42, 87.31, 110.0, 58.27, 98.0, 55.0, 146.83, 174.61, 220.0, 116.54, 138.59, 164.81
sections = [
    (0, 5, [Bb1, F2, D3, E3], 900, 0.6), (5, 12, [A1, E3, Cs3, A2], 1100, 0.7), (12, 20, [D2, A2, F3, 155.56], 800, 0.6),
    (20, 28, [G2, D3, Bb2, D3], 900, 0.6), (28, 31.8, [A1, E3, A2, 155.56], 1100, 0.7), (31.8, 36, [D2, A2, D3, F3], 1400, 0.65),
    (36, 44, [Bb1, F2, D3, E3], 1000, 0.6), (44, 52, [A1, E3, Cs3, A2], 1200, 0.75), (57.0, 59.5, [D2, A2, F3], 700, 0.5),
]
for s0, s1, fr, br, lv in sections:
    d = s1 - s0 + 1.0
    x = pad(fr, d, br) * env(d, 0.8, 1.0) * lv
    place(music, np.vstack([x, np.roll(x, 900)]), s0 - 0.3, 0.55)
def musicbox(notes, start, step=0.42):
    for k, f in enumerate(notes):
        d = 1.6; s_ = t_(d)
        tone = (np.sin(2 * np.pi * f * s_) + 0.4 * np.sin(2 * np.pi * f * 4.01 * s_)) * np.exp(-s_ * 3.2) * 0.07
        place(music, reverb(tone, 1.8, 0.5, 7000), start + k * step, 1.0, pan=0.3 * np.sin(k))
mb = [1174.7, 880.0, 1046.5, 698.5, 880.0, 587.3, 659.3, 554.4]   # the music-box motif from Parts 1–2
musicbox(mb[:5], 7.7, 0.5); musicbox(mb, C["s6_wave"] - 0.2, 0.45); musicbox(mb[:6], 56.95, 0.42)
# low pulse under the walk towards him and the chat
for s0, s1, bpm in [(12.3, 20.0, 60), (25.3, 31.6, 72), (44.3, 51.8, 66)]:
    k = s0
    while k < s1:
        d = 0.5; s_ = t_(d)
        place(music, np.sin(2 * np.pi * 41.2 * s_) * np.exp(-s_ * 7) * 0.55, k, 1.0)
        k += 60 / bpm
def duck(a, b, depth, fade=0.25):
    i0, i1 = int(a * SR), int(b * SR); f = int(fade * SR)
    g = np.ones(N); i1 = min(i1, N); g[i0:i1] = depth
    g[max(0, i0 - f):i0] = np.linspace(1, depth, i0 - max(0, i0 - f)); g[i1:i1 + f] = np.linspace(depth, 1, len(g[i1:i1 + f]))
    return g
gate = duck(C["s3_off3"], 19.6, 0.15, 0.3)             # the last light dies: near silence
gate *= duck(C["s8_knock1"] - 0.3, 56.8, 0.0, 0.5)      # nothing under the knocks and the whisper
gate *= duck(C["black"], DUR + 1, 0.0, 0.1)
vo_env = signal.filtfilt(*signal.butter(1, 3, fs=SR), np.abs(vo[0]))
side = 1 - 0.45 * np.clip(vo_env / 0.05, 0, 1)
music *= gate * side

# ---------------------------------------------------------------- SFX placement (cue-driven)
fx = np.zeros((2, N))
amb = np.zeros((2, N))
w = LIB["wind"]
for k in range(0, int(DUR) + 1, 11):
    place(amb, np.vstack([w, np.roll(w, 7000)]) * np.concatenate([np.linspace(0, 1, SR), np.ones(len(w) - 2 * SR), np.linspace(1, 0, SR)]), k, 0.16)
amb *= duck(C["s5_open"] + 0.2, DUR + 1, 2.4, 1.0)         # the door is open / he is outside: the wind is all around
amb *= duck(C["s8_whisper"] - 0.8, DUR + 1, 0.5, 0.5) * duck(C["black"], DUR + 1, 0.0, 0.05)
room = lp(noise(DUR), 220) * 0.05
fx += np.vstack([room, room]) * duck(C["black"], DUR + 1, 0.0, 0.05)

def glitch(at, g=0.6):
    place(fx, LIB["static"], at, g)
    place(fx, LIB["whoosh"], at - 0.35, g * 0.6)
def steps(a, b, every, gain, heavy=False, pan=0.0):
    for k in np.arange(a, b, every):
        place(fx, LIB["step_run"] if heavy else LIB["step"], k, gain, pan=pan)
# 0–5: the open doorway, the eyes
place(fx, LIB["impact_small"], 0.05, 0.5)
place(fx, LIB["heartbeat"], 0.9, 0.75)
place(fx, LIB["heartbeat"], 3.4, 0.6)
# 5–12: it steps into the light
place(fx, LIB["creak"], C["s2_step"], 0.5, pan=-0.1)
place(fx, LIB["buzz"], C["s2_step"] + 0.25, 0.6)
steps(C["s2_step"] + 0.5, 8.0, 0.62, 0.55, True, -0.1)
place(fx, LIB["impact"], 7.6, 0.55)
# 12–20: it walks; the lights die one by one
steps(12.6, 17.6, 0.95, 0.65, True)
for c in ("s3_off1", "s3_off2", "s3_off3"):
    place(fx, LIB["bulbpop"], C[c], 0.9)
    place(fx, LIB["buzz"], C[c] - 0.25, 0.35)
place(fx, LIB["impact_small"], C["s3_off3"], 0.6)
place(fx, LIB["heartbeat"], 17.9, 0.8)
# 20–28: back against the door, the rule, the clock
place(fx, LIB["knock"], C["s4_hit"], 0.9)
place(fx, LIB["impact_small"], C["s4_hit"], 0.45)
place(fx, LIB["notify_bad"], C["s4_rule"], 0.9)
place(fx, LIB["impact_small"], C["s4_rule"] + 0.05, 0.5)
for k in np.arange(C["s4_rule"] + 0.5, 27.6, 1.0): place(fx, LIB["tick"], k, 0.5, pan=0.15)
steps(25.5, 27.8, 0.9, 0.55, True)
# 28–36: he breaks the rule
steps(C["s5_reach"] + 0.1, C["s5_reach"] + 0.9, 0.4, 0.45)
place(fx, LIB["click"], C["s5_open"] - 0.25, 0.9)
place(fx, LIB["creak_long"], C["s5_open"], 0.6)
place(fx, sfx_whoosh(2.0, False), C["s5_open"] + 0.1, 0.6)
place(fx, LIB["impact_small"], C["s5_open"] + 0.1, 0.45)
steps(C["s5_open"] + 1.7, 36.4, 0.45, 0.5)
# 36–44: outside, the slam, the window
place(fx, LIB["whoosh"], C["s6_turn"] - 0.2, 0.4)
place(fx, LIB["slam"], C["s6_slam"], 1.1)
place(fx, LIB["impact"], C["s6_slam"], 0.6)
place(fx, LIB["buzz"], C["s6_slam"] + 0.7, 0.3)
steps(39.4, 40.9, 0.45, 0.5, pan=0.2)
place(fx, LIB["heartbeat"], 41.6, 0.65)
# 44–52: left the game
glitch(C["s7_left"] - 0.02, 0.45)
place(fx, LIB["notify"], C["s7_left"], 0.9)
glitch(C["s7_name"], 0.8)
place(fx, LIB["impact"], C["s7_name"], 0.8)
place(fx, LIB["notify_bad"], C["s7_name"] + 0.6, 0.7)
steps(50.3, 52.2, 0.45, 0.5, pan=-0.2)
# 52–60: three knocks on his own front door, the whisper, the grin, black
for c in ("s8_knock1", "s8_knock2", "s8_knock3"):
    place(fx, LIB["knock"], C[c], 1.3)
place(fx, LIB["riser"], C["black"] - 2.0, 0.5)
place(fx, sfx_impact(0.9, 2.5), C["black"], 0.6)

stems = {"narration": vo * 2.0, "music": music * 0.28, "sfx": fx * 0.55, "ambience": amb}
for k, v in stems.items():
    write(os.path.join(ROOT, f"public/audio/stems/{k}.wav"), v)
write(os.path.join(ROOT, "public/music/score.wav"), music * 0.28)
mix = vo * 2.0 + music * 0.28 + fx * 0.55 + amb * 0.9
mix = np.tanh(mix * 1.1) / 1.1  # soft clip safety
raw = os.path.join(ROOT, "out/mix_raw.wav")
write(raw, mix)
out = os.path.join(ROOT, "public/audio/final_mix.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", "-t", str(DUR), out], check=True)
# loudnorm's single pass can land under target on very dynamic mixes: measure, trim to -14 LUFS, true-peak limit
import re
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])
tmp = out.replace(".wav", "_tmp.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-af", f"volume={-14.0 - I:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", tmp], check=True)
os.replace(tmp, out)
print("wrote", out, "trim", round(-14.0 - I, 2), "dB")
