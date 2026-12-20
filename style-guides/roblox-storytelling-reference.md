# Reference style — blocky-avatar storytelling Short (analysed 2026-12-20)

The user wants their next blocky-avatar storytelling videos to follow the **style** of a reference video they uploaded.
The reference is a 2-minute Short by another creator (Instagram/YouTube watermark in the corner), so we copy the **format, pacing, look and sound design**, not their characters, script, jokes or watermark. Every character, line and sound in our videos stays original or properly licensed.

## Measured facts
| Item | Reference |
|---|---|
| Length | 119.8 s (≈ 2 min) |
| Video | 720×1280, 30 fps, H.264 (~1.4 Mb/s); AAC 44.1 kHz stereo, 250 kb/s |
| Cuts | ~45 hard cuts detected (scene threshold 0.3) plus constant camera moves; a new picture every **1.5–3 s** |
| Words | ≈ 330 words of narration → **~170–180 words per minute**, almost no pauses (voice ~60 % of all frames) |
| Loudness | **−14.0 LUFS** integrated, **LRA 2.8 LU** (heavily compressed, voice-forward), peaks hit 0 dBFS |
| Voice pitch | median F0 **≈ 220 Hz**, 10–90 % range **≈ 130–330 Hz**: a young, bright, very animated voice with big pitch swings |

## Voice
- **One narrator**, first person: a kid hero tells his own story ("I'm Eli"). No separate character voices: other characters' lines are reported by the narrator ("Grandma says the hay is scared of her").
- Young/teen-sounding, bright, fast and **deadpan-funny**: the jokes are delivered flat and quick, punchlines land without a pause.
- Sentences are short (3–8 words) and the pace never drops. The only real silences are the "nobody said a word" beat and the last second before the end boom.
- The reference voice is almost certainly a commercial AI TTS voice. We cannot clone it. Our options:
  1. **Offline, free (works here):** Piper LibriTTS (CC BY 4.0). Pick a young-sounding speaker, `length_scale` ≈ 0.85–0.9 (faster), slight pitch-up (+1 to +2 semitones) and the same compression/limiting chain, then −14 LUFS.
  2. **Closer and more natural:** a licensed TTS service the user has an account and API key for (the key goes through the environment's credential form, never in chat; its host must be allowed in the network settings).

## Script formula (what makes it work)
1. **Hook, 0–3 s:** an absurd world in one line + numbers. *"This town lives in a haystack. Five million straws."*
2. **Stakes in the next breath:** a treasure nobody has found + a gag with numbers (digging since age 9, now 41, found a boot).
3. **"I'm <name>."** The kid hero introduces himself ~15 s in.
4. **World rules, rapid fire**, rule of three, escalating absurdity (before school, after work, Christmas; the cow owns the bank and has a driver).
5. **Side characters, one gag each**, set up to pay off later (the neighbour with dynamite lives in a crater; the uncle sold a gold-painted toothpick twice; grandma needs no tools).
6. **Mid-video call to action** at ~43 s, said fast and inside the story ("more videos like this on my profile").
7. **Underdog hero + a named pet** (a spoon, 9 straws a day; a frog called Kevin) as the running gag.
8. **Complication** that is a pun on the premise ("looking for a frog in a haystack. That's worse. The frog moves.").
9. **Escalation**: everyone at once, a montage (mountain → hill → pile → one straw).
10. **False climax**: the last straw is lifted, nothing. Silence beat, then a deadpan gag (the cow burped).
11. **Twist from something shown in the first shot**, paid off with callbacks (the treasure was grandma's hairpin; found "with a spoon… and a hug").
12. **Callback ending + rewatch loop**: "it was in the video the whole time, since the very first shot. Did you see it?" Dim end card, deep boom.

## Look
- **Characters:** blocky-avatar bodies with **bevelled/rounded block edges**, sculpted chunky hair meshes (spikes, buns), face decals with small eyes and **eyelids** (half-closed deadpan looks, raised brows, blush), accessories (hats, glasses, pearls), bold clothes with a single graphic (star logo). Lots of extras: crowd shots with 30–60 avatars.
- **World:** bright, saturated, sunny: golden hay, deep-blue sky with puffy clouds, green grass, red barns; a warm sunset gradient for the finale. Soft shadows, gentle depth-of-field.
- **Props as jokes:** signs that restate the gag on screen (COW'S HAY SHOP, "1 STRAW = 1 COIN", COW BANK, TOOL SHOP, LOST & FOUND, a "STRAWS MOVED: 9" scoreboard).
- **Every line is shown literally**: each sentence gets its own shot of exactly what is being said.
- **Camera:** always moving: handheld drift, fast push-ins, low hero angles, face close-ups for reactions, wide crowd shots for escalation; flying straw particles and sparkles on golden objects.

## Captions
- **One word at a time**, lowercase, centred at ~66 % of the frame height.
- Neon lime-yellow fill (~#E8FF3A), thick black outline + soft drop shadow, bold geometric sans; ~5 % of the frame height.
- Quick pop-in (scale up over ~0.1–0.15 s) on every word.

## Sound
- Voice on top the whole time, very compressed (LRA < 3 LU), −14 LUFS.
- A **light, playful music bed** under the voice the whole way (steady tonal notes in the 500–1000 Hz range, quiet, never competes).
- **Many short SFX**: whoosh/swoosh on cuts, pops and sparkles on jokes and golden objects, crowd/tool noises in the montage.
- End: a fraction of a second of silence, then a **deep boom** under the dim end card.

## Production checklist for our version
- 1080×1920, 30 fps, ~60–120 s (the user says the length per video).
- Original characters in this style, never the reference creator's characters, names, script or watermark.
- Original or licensed voice/music/SFX; −14 LUFS.
- Word-by-word pop captions in the style above (font with an open licence, e.g. SIL OFL).
