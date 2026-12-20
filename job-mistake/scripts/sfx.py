"""Original synthesised sound effects (numpy/scipy), shared by build_audio.py. Nothing sampled."""
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(23)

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
def bpf(x, lo, hi, order=2):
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
    for k in range(0, n, 256): o[k:k + 256] = bpf(nz[k:k + 256], max(60, fc[k] * 0.6), fc[k] * 1.4)
    return o * np.sin(np.linspace(0, np.pi, n)) ** 2 * g
def pop(f=900, d=0.09, g=0.45):
    x = tt(d); return np.sin(2 * np.pi * (f + 1400 * np.exp(-x * 60)) * x) * np.exp(-x * 40) * g
def crunch(n_bites=3, g=0.5):
    o = np.zeros(int(0.22 * SR * n_bites))
    for b in range(n_bites):
        for k in range(14):
            at = int((b * 0.22 + rng.uniform(0, 0.09)) * SR); x = tt(0.02 + rng.uniform(0, 0.02))
            o[at:at + len(x)] += rng.normal(0, 1, len(x)) * np.exp(-x * 90) * rng.uniform(0.3, 1)
    return bpf(o, 1500, 9000) * g
def crinkle(d=0.7, g=0.25):
    n = int(d * SR); o = np.zeros(n)
    for k in range(60):
        at = rng.integers(0, n - 800); x = tt(0.008); o[at:at + len(x)] += rng.normal(0, 1, len(x)) * rng.uniform(0.2, 1)
    return bpf(o, 2500, 12000) * env(n, 0.02, 0.1) * g
def creak(d=0.8, g=0.35):
    x = tt(d); f = 180 + 90 * np.sin(2 * np.pi * 0.9 * x) + 40 * rng.normal(0, 1, len(x)).cumsum() / SR * 20
    s = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 13 * x)))
    return bpf(s, 300, 3000) * env(len(x), 0.05, 0.2) * g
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
    n = int(d * SR); o = rng.normal(0, 1, n) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * tt(d)))); return bpf(o, 2000, 7000) * env(n, 0.02, 0.1) * g
def scratch(g=0.45):
    x = tt(0.45); f = 300 + 900 * np.abs(np.sin(2 * np.pi * 2.2 * x))
    s = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.5 + rng.normal(0, 0.5, len(x))
    return bpf(s, 200, 4000) * env(len(x), 0.005, 0.12) * g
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
    return bpf(o, 800, 8000) * env(n, 0.15, 0.7) * g
def flush(d=2.0, g=0.4):
    n = int(d * SR); x = tt(d); nz = rng.normal(0, 1, n); o = np.zeros(n)
    fc = 500 + 400 * np.sin(2 * np.pi * 2.5 * x) + 300 * x
    for k in range(0, n, 512): o[k:k + 512] = bpf(nz[k:k + 512], max(100, fc[k] * 0.5), fc[k] * 2.2)
    gl = np.sin(2 * np.pi * np.cumsum(220 - 60 * x) / SR) * 0.15 * (np.sin(2 * np.pi * 9 * x) > 0.3)
    return (o + gl) * env(n, 0.05, 0.8) * g
def boom(d=1.5):
    x = tt(d); s = np.sin(2 * np.pi * (38 + 60 * np.exp(-x * 9)) * x) * np.exp(-x * 2.2)
    return (s + lp(rng.normal(0, 1, len(x)) * np.exp(-x * 14) * 0.35, 900)) * 0.95
def lock(g=0.45):
    x = tt(0.25); c1 = rng.normal(0, 1, len(x)) * np.exp(-x * 120); c2 = np.roll(rng.normal(0, 1, len(x)) * np.exp(-x * 80), int(0.07 * SR))
    o = bpf(c1 + c2, 600, 6000) * g; th = thud(0.25); o[: len(th)] += th
    return o
def tick_run(d=1.2, g=0.2):
    o = np.zeros(int(d * SR)); k = 0
    while k * 0.09 < d - 0.05:
        x = tt(0.03); at = int(k * 0.09 * SR); o[at:at + len(x)] += np.sin(2 * np.pi * (3000 if k % 2 else 2400) * x) * np.exp(-x * 200); k += 1
    return o * g

