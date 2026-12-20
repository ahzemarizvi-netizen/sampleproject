"""Lay narration lines onto the 60 s timeline and derive every shared cue.

Inputs : scripts/narration.json, scripts/vo_durations.json
Outputs: src/data/timeline.json (read by the Remotion composition and build_audio.py)
         subtitles/one-rule-part4.srt, subtitles/one-rule-part4.words.srt, docs/voiceover-timed.md
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(ROOT, "scripts/narration.json")))
durs = json.load(open(os.path.join(ROOT, "scripts/vo_durations.json")))
DURATION = 60.0
EMPH_GLOBAL = {"ME"}  # always yellow when spoken as a capitalised word

def clean(w):
    return re.sub(r"[^\w’']", "", w).upper()

def word_times(text, start, spans, emph):
    words = text.replace("…", "… ").split()
    weights = [max(2, len(re.sub(r"\W", "", w))) + 1.5 for w in words]
    speech = sum(b - a for a, b in spans)
    total = sum(weights)
    out, acc = [], 0.0
    def at(x):  # speech-time -> clip time, skipping pauses
        for a, b in spans:
            if x <= b - a + 1e-6:
                return a + x
            x -= b - a
        return spans[-1][1]
    for w, wt in zip(words, weights):
        s = at(acc / total * speech); acc += wt
        e = at(acc / total * speech)
        c = clean(w)
        hot = c in emph or (c in EMPH_GLOBAL and w.strip("‘’.,…!?:").isupper())
        out.append({"w": w, "s": round(start + s, 3), "e": round(start + e, 3), "hot": hot})
    return out

lines, t = [], 0.0
for sc in cfg["scenes"]:
    for i, l in enumerate(sc["lines"]):
        seq = [(f"{sc['id']}_{i}", l)]
        if "split" in l:
            seq.append((f"{sc['id']}_{i}b", l["split"]))
        for k, (key, item) in enumerate(seq):
            if k == 0 and "at" in item:
                t = item["at"]
            else:
                t += item.get("gap", 0.4)
            d = durs[key]
            text = item["text"] if k or "split" not in l else item["text"].split("‘")[0].strip()
            emph = {e.upper() for e in item.get("emph", [])}
            entry = {"id": key, "scene": sc["id"], "start": round(t, 3), "end": round(t + d["dur"], 3),
                     "text": text, "style": item.get("style", "narration"),
                     "words": word_times(text, t, d["spans"], emph)}
            lines.append(entry)
            t += d["dur"]
        if t > sc["end"] - 0.15:
            raise SystemExit(f"scene {sc['id']} overflows: ends {t:.2f} > {sc['end']}")

L = {l["id"]: l for l in lines}
def part(id_, k):  # start time of the k-th spoken part of a line (parts are split by "...")
    return L[id_]["start"] + durs[id_]["spans"][k][0]
cues = {
    "s2_rattle": L["2_0"]["start"] + 0.15,            # he tries the handle
    "s2_lock": part("2_0", 1),                        # "...locked." — the dead clunk of the lock
    "s2_window": L["2_1"]["start"] - 0.1,             # the empty window
    "s3_beam": L["3_0"]["start"] + 0.2,               # "Then I saw it." — the spawn beam surges on
    "s3_walk": part("3_1", 1) - 0.2,                  # he steps off the porch towards it
    "s4_open": L["4_0"]["end"] - 0.55,                # "...the front door opened."
    "s4_speak": L["4_1"]["start"],                    # "Where are you going, Alex?"
    "s4_run": L["4_1"]["end"] + 0.25,                 # he runs for the spawn
    "s4_arrive": 26.9,
    "s5_dialog": part("5_0", 1) + 0.1,                # RESET CHARACTER? dialog
    "s5_yes": L["5_1"]["start"] + 0.62,               # "...pressed reset." — YES
    "s5_reset": L["5_1"]["start"] + 0.95,             # his body breaks into cubes
    "s6_respawn": 36.3,                               # the beam flares and he drops back in
    "s6_join": 36.75,                                 # [SERVER]: Alex has joined the game.
    "s6_name": part("6_0", 1) + 0.1,                  # "...with my name" — the tag resolves to Alex
    "s6_dup": L["6_1"]["start"] + 1.05,               # "...only be one Alex" — duplicate user
    "s7_speak": L["7_0"]["start"],                    # "Welcome... home..."
    "s7_break": L["7_0"]["end"] + 0.35,               # the other one breaks apart into static
    "s7_dark1": L["7_2"]["start"] + 0.55,             # the house lights die
    "s7_dark2": L["7_2"]["start"] + 0.95,
    "s7_door": L["7_2"]["end"] + 0.25,                # the front door swings shut on its own
    "s8_leave": part("8_0", 0) + 0.55,                # "I left the server..." — he dissolves upward
    "s8_left": part("8_0", 1) + 0.55,                 # [SERVER]: Alex has left the game.
    "s8_join": 56.7,                                  # epilogue: [SERVER]: Sam joined the game.
    "s8_hi": 57.7,                                    # ▒▒▒▒: hi Sam :)
    "black": 59.35,
}
scenes = [{k: s[k] for k in ("id", "title", "start", "end")} for s in cfg["scenes"]]
os.makedirs(os.path.join(ROOT, "src/data"), exist_ok=True)
json.dump({"fps": 30, "duration": DURATION, "scenes": scenes, "lines": lines, "cues": {k: round(v, 3) for k, v in cues.items()}},
          open(os.path.join(ROOT, "src/data/timeline.json"), "w"), indent=1, ensure_ascii=False)

def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

os.makedirs(os.path.join(ROOT, "subtitles"), exist_ok=True)
with open(os.path.join(ROOT, "subtitles/one-rule-part4.srt"), "w") as f:
    for n, l in enumerate(lines, 1):
        f.write(f"{n}\n{ts(l['start'])} --> {ts(l['end'] + 0.25)}\n{l['text']}\n\n")
with open(os.path.join(ROOT, "subtitles/one-rule-part4.words.srt"), "w") as f:
    for n, w in enumerate([w for l in lines for w in l["words"]], 1):
        f.write(f"{n}\n{ts(w['s'])} --> {ts(w['e'])}\n{w['w']}\n\n")
with open(os.path.join(ROOT, "docs/voiceover-timed.md"), "w") as f:
    f.write("# Timed voiceover script\n\nGenerated by `scripts/build_timeline.py`. Times are seconds in the final 60 s cut.\n\n")
    for sc in scenes:
        f.write(f"## Scene {sc['id']} — {sc['title']} ({sc['start']}–{sc['end']} s)\n\n| Start | End | Style | Line |\n|---|---|---|---|\n")
        for l in lines:
            if l["scene"] == sc["id"]:
                f.write(f"| {l['start']:.2f} | {l['end']:.2f} | {l['style']} | {l['text']} |\n")
        f.write("\n")
print("lines:", len(lines), "last line ends", lines[-1]["end"])
for k, v in cues.items(): print(f"  {k:15s} {v:6.2f}")
