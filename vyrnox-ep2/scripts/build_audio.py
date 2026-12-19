"""VYRNØX Ep2 — build the complete soundtrack from scratch: narration placement + processing, an original
procedural score, and procedurally synthesised sound effects. Nothing is sampled from third parties.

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


def pad(freqs, d, bright=900, det=0.35):
    tt = t_(d); x = np.zeros(len(tt))
    for f in freqs:
        for dd in (-det, 0, det):
            x += signal.sawtooth(2 * np.pi * (f + dd) * tt + rng.uniform(0, 6))
    lfo = 1 + 0.25 * np.sin(2 * np.pi * 0.11 * tt)
    return lp(x, bright) / (len(freqs) * 3) * lfo

# ---------------------------------------------------------------- VYRNØX-specific effects
def sfx_glitch(d=0.45):
    """Digital 'future audio' artefact: stuttered bit-crushed noise + pitch sweep."""
    tt = t_(d)
    sweep = np.sin(2 * np.pi * np.cumsum(2400 * np.exp(-tt * 7) + 200) / SR)
    crush = np.round(sweep * 6) / 6
    gate = (rng.random(int(d * 60)) > 0.35).repeat(SR // 60 + 1)[: len(tt)]
    x = (crush * 0.5 + bp(noise(d), 2000, 9000) * 0.4) * gate * env(d, 0.002, 0.15)
    return reverb(x * 0.6, 0.6, 0.25, 9000)

def sfx_future_whoosh():
    """Reverse-swell into the future cue: rising, filtered, reversed-reverb tail."""
    w = sfx_whoosh(0.9, up=True)
    tail = reverb(w * 0.8, 1.6, 0.6, 7000)[0][::-1][-int(1.1 * SR):]
    return np.concatenate([tail * 0.7, np.zeros(int(0.05 * SR))])

def sfx_door_slide():
    d = 0.9; tt = t_(d)
    servo = bp(signal.sawtooth(2 * np.pi * (180 + 60 * tt) * tt), 200, 2500) * 0.25
    air = bp(noise(d), 600, 4000) * np.sin(np.pi * tt / d) ** 2 * 0.4
    thunk = np.pad(np.sin(2 * np.pi * 90 * t_(0.15)) * np.exp(-t_(0.15) * 30), (int(0.75 * SR), 0))[: len(tt)]
    return reverb((servo + air) * env(d, 0.05, 0.2) + thunk * 0.6, 0.5, 0.15, 5000)

def ringtone(d=1.9, ghost=False):
    tt = t_(d)
    pat = [(1046.5, 0.0), (1318.5, 0.12), (1568.0, 0.24), (1318.5, 0.36)] * 1
    x = np.zeros(len(tt))
    for rep in (0.0, 0.95):
        for f, o in pat:
            m = (tt >= rep + o) & (tt < rep + o + 0.11); s = tt[m] - rep - o
            x[m] += (np.sin(2 * np.pi * f * s) + 0.25 * signal.square(2 * np.pi * f * s)) * np.exp(-s * 6)
    if ghost:  # thin, washed-out, from 'elsewhere'
        x = bp(x, 900, 3500) * 0.6
        return reverb(x * 0.35, 2.4, 0.75, 4000)
    return reverb(x * 0.35, 0.5, 0.12, 9000)

def vibrate(d=0.6):
    tt = t_(d)
    return np.sin(2 * np.pi * 150 * tt) * (np.sin(2 * np.pi * 28 * tt) > 0) * env(d, 0.01, 0.1) * 0.35

def sfx_blip(f=1760, d=0.12):
    tt = t_(d); return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 30) * 0.4

def sfx_correct():
    d = 0.8; tt = t_(d); x = np.zeros(len(tt))
    for f, o in [(1046.5, 0), (1568, 0.08), (2093, 0.16)]:
        m = tt >= o; s = tt[m] - o; x[m] += np.sin(2 * np.pi * f * s) * np.exp(-s * 8)
    return reverb(x * 0.3, 0.8, 0.3, 9000)

def sfx_mug_catch():
    d = 0.35; tt = t_(d)
    clink = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in [(2300, 25), (3410, 35), (5120, 45)]) * 0.25
    thud = np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 40) * 0.5
    return clink + thud

def sfx_powerdown():
    d = 1.6; tt = t_(d)
    f = 220 * np.exp(-tt * 2.2) + 25
    hum = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.01, 0.4)
    clunk = np.pad(sfx_impact(0.7, 1.2)[0], (0, max(0, len(tt) - int(1.2 * SR))))[: len(tt)]
    return lp(hum, 1500) * 0.4 + clunk * 0.6

def sfx_beep(high=False):
    d = 0.16; tt = t_(d); f = 1975 if high else 1318.5
    return (np.sin(2 * np.pi * f * tt) + 0.2 * signal.square(2 * np.pi * f * tt)) * env(d, 0.003, 0.05) * 0.3

LIB = {
    "glitch": sfx_glitch(), "future_whoosh": sfx_future_whoosh(), "door_slide": sfx_door_slide(),
    "ring_ghost": ringtone(1.9, True), "ring_real": ringtone(1.9), "vibrate": vibrate(), "notify": sfx_notify("msg"),
    "blip": sfx_blip(), "correct": sfx_correct(), "mug_catch": sfx_mug_catch(), "powerdown": sfx_powerdown(),
    "beep": sfx_beep(), "beep_high": sfx_beep(True), "impact": sfx_impact(1.0, 3.5), "impact_small": sfx_impact(0.6, 2.0),
    "whoosh": sfx_whoosh(0.6), "whoosh_long": sfx_whoosh(1.2), "riser": sfx_riser(2.6), "heartbeat": sfx_heartbeat(6, 86),
    "step": sfx_step(0.8), "static": sfx_static(0.6),
}
for k, v in LIB.items():
    write(os.path.join(ROOT, f"public/sfx/{k}.wav"), v)

# ---------------------------------------------------------------- voices
vo = np.zeros((2, N))
def norm(st, target):
    act = st[0][np.abs(st[0]) > 0.01]
    return st / (np.sqrt(np.mean(act ** 2)) + 1e-9) * target
def lvl(a, target=0.16):
    return a / (np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2)) + 1e-9) * target
for l in TL["lines"]:
    a = hp(read_mono(os.path.join(ROOT, f"public/audio/vo/{l['id']}.wav")), 85)
    a = lvl(a)
    if l["voice"] == "narr":
        a = np.tanh(a * 2.4) / 2.4 * 1.3            # energetic, compressed narrator
        place(vo, norm(reverb(a, 0.5, 0.07, 7000), 0.17), l["start"], 1.0)
    elif l["voice"] == "mom":
        if l["style"] == "future":                  # from 10 s ahead: thin, phasey, glitchy, wide reverb
            f = bp(a, 350, 3800)
            ring = f * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * np.arange(len(f)) / SR))
            st = norm(reverb(ring * 0.9, 2.6, 0.55, 5000), 0.12)
            place(vo, st, l["start"], 1.0)
            place(vo, st[::-1, :] * 0.4, l["start"] + 0.06, 1.0)  # stereo echo
        else:                                       # real: in the room, from the doorway (pan right)
            place(vo, norm(reverb(a, 0.8, 0.22, 6000), 0.15) * np.array([[0.8], [1.15]]), l["start"], 1.0)
    else:  # mystery voice — the boy's own voice from the future: lowered, dark, close
        low = signal.resample_poly(a, 25, 22)        # ~-2.2 semitones
        low = np.tanh(lp(low, 5200) * 2.0) / 2.0 * 1.25
        if l["style"] == "future":
            st = norm(reverb(low, 3.0, 0.5, 4200), 0.15)
            place(vo, st, l["start"], 1.0)
            place(vo, norm(reverb(hp(low, 700), 3.2, 0.85), 0.04)[::-1, :], l["start"] + 0.04, 1.0)
        else:  # 'near' — right behind his ear: dry, intimate, slightly left
            place(vo, norm(reverb(low, 0.35, 0.08, 7000), 0.17) * np.array([[1.15], [0.8]]), l["start"], 1.0)

# ---------------------------------------------------------------- Ep2 effects
def sfx_glass_crack():
    """Sharp splintering crack + tinkle of shards (all synthesised)."""
    d = 2.2; tt = t_(d)
    snap = hp(noise(d), 1800) * np.exp(-tt * 55) * 1.2
    body = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in [(1870, 9), (2730, 11), (3960, 14), (5210, 17)]) * 0.18
    x = snap + body
    for o in np.cumsum(rng.uniform(0.02, 0.16, 18)):
        if o > d - 0.3: break
        f = rng.uniform(3000, 7500); s = t_(0.2)
        tink = np.sin(2 * np.pi * f * s) * np.exp(-s * 30) * rng.uniform(0.05, 0.18)
        i = int((0.08 + o) * SR); x[i:i + len(s)] += tink[: len(x) - i]
    low = np.sin(2 * np.pi * (60 + 50 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 8) * 0.6
    return reverb(np.tanh((x + low) * 1.4), 1.4, 0.28, 9000)

def futureize(x, wet=0.6):
    """'Heard from ten seconds ahead': band-limited, warbled, washed in reverb."""
    m = x[0] if np.ndim(x) == 2 else x
    f = bp(m, 500, 5000) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * np.arange(len(m)) / SR))
    return reverb(f, 2.6, wet, 5000)

def sfx_static_bed(d):
    """Crackling static texture for the entity: bursts of filtered noise + crunchy grains."""
    tt = t_(d); n = noise(d)
    burst = np.interp(np.arange(len(n)), np.linspace(0, len(n), int(d * 14) + 2), (rng.random(int(d * 14) + 2) > 0.5).astype(float))
    crackle = (rng.random(len(n)) > 0.9985) * rng.uniform(-1, 1, len(n))
    x = bp(n, 1500, 8000) * (0.25 + 0.75 * burst) * 0.35 + lp(crackle, 6000) * 2.0 + lp(n, 120) * 0.25
    return x * env(d, 0.15, 0.3)

def sfx_heavy_step():
    d = 0.7; tt = t_(d)
    thud = np.sin(2 * np.pi * (42 + 60 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 9)
    grit = bp(noise(d), 200, 2200) * np.exp(-tt * 28) * 0.4
    crunch = (np.round(bp(noise(d), 1500, 6000) * 4) / 4) * np.exp(-tt * 20) * 0.25
    return reverb(np.tanh((thud * 1.2 + grit + crunch) * 1.6), 1.6, 0.3, 3000)

def sfx_run_step():
    d = 0.12; tt = t_(d)
    return (np.sin(2 * np.pi * (90 + 50 * np.exp(-tt * 50)) * tt) * np.exp(-tt * 45) * 0.6 + bp(noise(d), 500, 4000) * np.exp(-tt * 70) * 0.5)

def sfx_scrape(d=1.0):
    tt = t_(d)
    f = 95 + 25 * np.sin(2 * np.pi * 3 * tt)
    grind = bp(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * (rng.random(len(tt)) > 0.5)), 150, 2500) * 0.4
    return reverb(grind * env(d, 0.05, 0.2) + bp(noise(d), 800, 5000) * 0.15 * env(d, 0.05, 0.2), 0.6, 0.15, 5000)

def sfx_breath(d=0.9, inhale=True):
    tt = t_(d); e = np.sin(np.pi * tt / d) ** (1.5 if inhale else 2.5)
    return bp(noise(d), 700 if inhale else 400, 3500) * e * 0.25

def sfx_signal_loss():
    """Digital tearing: stutter-gated crushed noise collapsing into a dead tone."""
    d = 1.0; tt = t_(d)
    g = sfx_glitch(0.6)
    tear = np.round(bp(noise(d), 300, 9000) * 3) / 3 * (rng.random(int(d * 80) + 1) > 0.4).repeat(SR // 80 + 1)[: len(tt)] * env(d, 0.001, 0.4)
    dead = np.sin(2 * np.pi * 1000 * tt) * 0.12 * (tt > 0.35) * env(d, 0.001, 0.2)
    out = np.vstack([tear * 0.5 + dead, tear * 0.5 + dead])
    gl = np.atleast_2d(g); n = min(gl.shape[1], out.shape[1]); out[:, :n] += gl[:, :n]
    return out

def sfx_spin():
    return sfx_whoosh(0.55, up=True) * 1.2 + np.pad(np.atleast_2d(sfx_scrape(0.4))[0] * 0.4, (0, int(0.15 * SR)))[: int(0.55 * SR)]

# ---------------------------------------------------------------- original dark score
music = np.zeros((2, N))
def drone(at, d, f=36.7, gain=1.0, bright=300):
    tt = t_(d)
    x = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt * (1 + 0.003 * np.sin(2 * np.pi * 0.2 * tt))) + 0.3 * lp(noise(d), bright)) * env(d, 1.0, 1.0) * 0.4
    place(music, reverb(x, 2.5, 0.4, 2000), at, gain)
# recap: the Ep1 cliffhanger chord (eerie pad) under the "previously"
place(music, reverb(pad([110.0, 130.81, 164.81, 207.65], 5.4, 1800, 0.8) * env(5.4, 0.4, 0.8), 2.6, 0.45), 0.0, 0.8)
drone(5.2, 12.5, 36.7, 0.45)
# eerie high tone that rises as the window threat builds
d = 9.0; tt = t_(d)
place(music, reverb(np.sin(2 * np.pi * (622.25 + 40 * tt / d + 6 * np.sin(2 * np.pi * 5 * tt)) * tt) * 0.06 * (tt / d), 2.0, 0.5), 10.4, 1.0)
# window → run: pulse at 120 bpm under the static
beat = 0.5
for k in np.arange(C["glassReal"] + 0.6, C["run"], beat):
    s = t_(0.4); place(music, np.sin(2 * np.pi * 45 * s) * np.exp(-s * 8) * 0.7, k, 0.8)
# chase: driving pulse + low ostinato
for i, k in enumerate(np.arange(C["run"], C["hide"] - 0.2, beat / 2)):
    s = t_(0.22); f = [55.0, 55.0, 65.41, 55.0, 49.0, 55.0, 73.42, 65.41][i % 8]
    place(music, lp(signal.sawtooth(2 * np.pi * f * s) * np.exp(-s * 9), 900) * 0.5, k, 1.8)
    if i % 2 == 0:
        s = t_(0.35); place(music, np.sin(2 * np.pi * (50 + 90 * np.exp(-s * 30)) * s) * np.exp(-s * 9) * 0.9, k, 1.2)
    s = t_(0.05); place(music, hp(noise(0.05), 7000) * np.exp(-s * 90) * 0.2, k + beat / 4, 1.6, pan=0.3)
# hiding: near-silence, a held breath of a drone
drone(C["hide"], 18.0, 32.7, 0.3, 200)
# end: dead air after the signal is lost, then the last low swell into black
d = C["black"] - 57.0; tt = t_(d)
place(music, reverb(pad([73.42, 87.31, 110.0, 138.59], d, 1500, 0.8) * env(d, 0.8, 0.3), 3.0, 0.5), 57.0, 0.9)

def duck(a, b, depth, fade=0.25):
    i0, i1 = int(a * SR), int(b * SR); f = int(fade * SR)
    g = np.ones(N); i1 = min(i1, N); g[i0:i1] = depth
    g[max(0, i0 - f):i0] = np.linspace(1, depth, i0 - max(0, i0 - f)); g[i1:i1 + f] = np.linspace(depth, 1, len(g[i1:i1 + f]))
    return g
gate = duck(C["glassReal"] - 0.05, C["glassReal"] + 0.6, 0.15, 0.03)
gate *= duck(C["stepsReal"] - 2.5, C["stepsReal"] + 1.5, 0.35, 0.5)
gate *= duck(C["signalLost"], 57.0, 0.0, 0.02)
gate *= duck(C["black"] + 0.1, DUR + 1, 0.0, 0.35)
vo_env = signal.filtfilt(*signal.butter(1, 3, fs=SR), np.abs(vo[0]))
music *= gate * (1 - 0.5 * np.clip(vo_env / 0.05, 0, 1))
# the voice is cut off mid-word when the signal dies
vo *= duck(C["signalLost"], LINES["n10"]["start"] - 0.05, 0.0, 0.008)

# ---------------------------------------------------------------- SFX (cue-driven)
fx = np.zeros((2, N)); amb = np.zeros((2, N))
hum = lp(noise(DUR), 180) * 0.05
amb += np.vstack([hum, hum])
for k in np.arange(0, 29, 7.3):  # wind against the bedroom window
    place(amb, np.vstack([sfx_wind(8.0), sfx_wind(8.0)]) * 0.12 * np.concatenate([np.linspace(0, 1, SR), np.ones(6 * SR), np.linspace(1, 0, SR)]), k, 1.0)
# corridor: buzzing emergency lights
cb = sfx_buzz(DUR - 28.0) * 0.5
place(amb, cb, 28.0, 0.5, pan=0.2)

def future_cue(at):
    place(fx, LIB["future_whoosh"], at - 1.1, 0.7)
    place(fx, LIB["glitch"], at - 0.02, 0.85)
glass = sfx_glass_crack()
# recap tape-rewind feel + the spin
place(fx, LIB["static"], 0.0, 0.35)
place(fx, LIB["glitch"], 4.75, 0.5)
place(fx, sfx_spin(), C["spin"] - 0.05, 0.9)
place(fx, LIB["impact_small"], C["spin"] + 0.3, 0.45)
# glass, from ten seconds ahead
future_cue(C["glassFuture"])
place(fx, futureize(glass, 0.65), C["glassFuture"], 0.9)
place(fx, LIB["heartbeat"], 14.0, 0.5)
for k in np.arange(12.4, 15.6, 0.55): place(fx, LIB["step"], k, 0.25)
# glass, for real
place(fx, LIB["riser"], C["glassReal"] - 2.6, 0.35)
place(fx, glass, C["glassReal"], 1.3)
place(fx, LIB["impact"], C["glassReal"], 0.55)
place(fx, np.vstack([sfx_static_bed(C["run"] + 2.0 - C["glassReal"])] * 2), C["glassReal"], 0.5, )
place(fx, LIB["glitch"], 24.05, 0.6)
place(fx, glass, 24.2, 0.35)
# run + force the door
place(fx, LIB["whoosh"], C["run"] - 0.1, 0.6)
for k in np.arange(C["run"] + 0.1, C["run"] + 1.0, 0.24): place(fx, sfx_run_step(), k, 0.8)
place(fx, LIB["door_slide"], C["doorForce"] - 0.2, 0.0)
place(fx, sfx_scrape(1.1), C["doorForce"], 1.0, pan=0.4)
place(fx, LIB["impact_small"], C["doorForce"] + 0.95, 0.5)
# corridor sprint
for k in np.arange(27.4, 34.4, 0.26): place(fx, sfx_run_step(), k, 0.75, pan=0.1 * np.sin(k * 5))
place(fx, np.vstack([sfx_static_bed(1.8)] * 2), 31.5, 0.55)
place(fx, LIB["glitch"], 31.55, 0.55)
for k in np.arange(34.4, C["hide"] + 0.1, 0.4): place(fx, sfx_run_step(), k, 0.4)
place(fx, sfx_breath(0.8), C["hide"] + 0.2, 0.9)
place(fx, sfx_breath(1.1, False), C["hide"] + 1.1, 0.7)
place(fx, LIB["heartbeat"], 36.8, 0.65)
# footsteps, from ten seconds ahead
future_cue(C["stepsFuture"])
hs = sfx_heavy_step()
for i, k in enumerate(np.arange(C["stepsFuture"], C["stepsFuture"] + 2.6, 0.62)):
    place(fx, futureize(hs, 0.55), k, 0.9)
place(fx, LIB["heartbeat"], 43.0, 0.8)
place(fx, LIB["heartbeat"], 47.5, 0.9)
# footsteps, for real — the Static walks the hall: getting louder to the alcove, then away
for k in np.arange(44.7, 52.6, 0.62):
    g = 0.35 + 0.75 * np.exp(-((k - C["stepsReal"]) / 1.6) ** 2)
    pan = float(np.clip((k - C["stepsReal"]) / 3.0, -0.7, 0.7))
    place(fx, hs, k, g, pan=pan)
sb = sfx_static_bed(52.9 - 44.5)
sbg = np.exp(-((np.arange(len(sb)) / SR + 44.5 - C["stepsReal"]) / 2.2) ** 2) * 0.8 + 0.15
place(fx, np.vstack([sb * sbg] * 2), 44.5, 0.6)
place(fx, LIB["glitch"], 52.15, 0.5)
place(fx, sfx_breath(1.2, False), 51.3, 0.9)
# the voice cuts out: NO SIGNAL
place(fx, LIB["vibrate"], 54.3, 0.4)
place(fx, sfx_signal_loss(), C["signalLost"], 1.1)
# it re-forms at the end of the hall and turns: one last hit into black
place(fx, np.vstack([sfx_static_bed(2.2)] * 2), 57.2, 0.45)
place(fx, LIB["riser"], 58.6 - 2.0, 0.4)
place(fx, LIB["glitch"], 58.55, 0.6)
place(fx, sfx_impact(1.0, 2.5), C["black"], 0.8)
amb *= duck(C["black"] + 0.05, DUR + 1, 0.0, 0.3)

stems = {"narration": vo, "music": music * 0.22, "sfx": fx * 0.6, "ambience": amb}
for k, v in stems.items():
    write(os.path.join(ROOT, f"public/audio/stems/{k}.wav"), v)
write(os.path.join(ROOT, "public/music/score.wav"), music * 0.22)
mix = vo * 1.2 + music * 0.22 + fx * 0.6 + amb * 0.9
mix = np.tanh(mix * 1.1) / 1.1
raw = os.path.join(ROOT, "out/mix_raw.wav")
os.makedirs(os.path.dirname(raw), exist_ok=True)
write(raw, mix)
out = os.path.join(ROOT, "public/audio/final_mix.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", "-t", str(DUR), out], check=True)
print("wrote", out)
