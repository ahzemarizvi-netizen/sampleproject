"""Mix without music (user's request, 2026-12-20): the same voice track + SFX only on the reaction beats.

Uses the existing public/audio/voice.wav and src/data/timeline.json (no new voice synthesis, so the rendered
picture stays in sync). Outputs public/audio/final_mix-nomusic.wav and renders/job-mistake-full-audio-nomusic.mp3.
"""
import json, os, re, subprocess, sys, wave
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfx import *  # noqa: E402,F401

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tl = json.load(open(os.path.join(ROOT, "src/data/timeline.json")))
L = {l["id"]: l for l in tl["lines"]}
def Wd(w, line): return next(x for x in tl["words"] if x["line"] == line and x["w"].strip("?!") == w)["start"]
DUR, freeze = tl["duration"], tl["freeze"]

raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(ROOT, "public/audio/voice.wav"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
N = int(DUR * SR)
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
sfx = np.zeros((2, N))

# only where a face reacts
place(sfx, boom(1.3), Wd("girlfriend", "h1") + 0.35, g=0.8)            # deadpan stare
place(sfx, pop(), L["m1"]["start"]); place(sfx, applause(1.0, 0.16), Wd("hired", "m1") + 0.1)  # confetti, Milo cheers
place(sfx, boom(1.4), L["m2"]["end"] + 0.03)                           # "Experience." -> crash zoom on Milo
place(sfx, rimshot(), L["me3"]["end"] + 0.02)                          # "In the chicken." -> the chicken
place(sfx, whoosh(0.25, 600, 4000, 0.3), L["c2"]["start"] - 0.1)       # customer: "WHAT?!"
place(sfx, scratch(0.55), L["m3"]["start"] + 0.08); place(sfx, boom(1.2), freeze[0], g=0.7)  # "YOU'RE FIRED!" freeze
place(sfx, whoosh(0.28, 500, 3500, 0.28), L["me5"]["start"] - 0.08)    # Milo: "WHY?!"
place(sfx, crunch(3, 0.45), Wd("stock", "m4") + 0.05, pan=-0.2)        # caught with the chips
place(sfx, sad_trombone(), L["me6"]["end"] + 0.05)                     # thrown out
place(sfx, pop(700, 0.09, 0.4), Wd("yes", "n9")); place(sfx, pop(1000, 0.09, 0.4), Wd("no", "n9"))  # YES / NO
place(sfx, whoosh(0.35, 400, 4000, 0.32), DUR - 0.42)                  # final grin zoom -> loop

mix = np.vstack([vo, vo]) + sfx
mix = mix / np.max(np.abs(mix)) * 0.95
def write(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x.T, -1, 1) * 32767).astype(np.int16).tobytes())
tmp = os.path.join(ROOT, "public/audio/_mix_raw.wav"); out = os.path.join(ROOT, "public/audio/final_mix-nomusic.wav")
write(tmp, mix)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "48000", "-ac", "2", out], check=True)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-af", f"volume={-14.0 - I:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", tmp], check=True)
os.replace(tmp, out)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-b:a", "256k", os.path.join(ROOT, "renders/job-mistake-full-audio-nomusic.mp3")], check=True)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("\n".join(re.findall(r"(?:I|LRA|Peak):\s+-?[\d.]+ \w+", m)[-3:]))
