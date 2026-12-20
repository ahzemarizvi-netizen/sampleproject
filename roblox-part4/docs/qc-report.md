# QC report — "I Joined a Roblox Server With Just One Rule… FINAL PART" (Part 4)

## Final file: `renders/one-rule-part4-final-1080x1920.mp4` (45.9 MB)
Rendered at full resolution (1736 s in this container), then `scripts/finalize.sh` and `scripts/verify.sh`:

| Check | Result |
|---|---|
| Duration | 60.011 s (container; video is exactly 1800 frames) |
| Frames | 1800 (30 fps) |
| Video | H.264 High, 1080×1920 (9:16), yuv420p (TV range, BT.709), ~5.9 Mb/s, faststart |
| Audio | AAC-LC 48 kHz stereo, ~189 kb/s |
| Loudness | −14.0 LUFS integrated, LRA 10.8 LU, true peak −3.2 dBFS |
| Black segments | only 59.37–59.97 s — the scripted cut to black (end card "ONLY ONE RULE — THE END") |
| Frozen segments ≥ 2 s | none |
| Visual pass | 1 fps contact sheet of the final (60 frames) and 26 storyboard frames (`storyboards/frames/`, `storyboards/contact-sheet.png`) inspected: every scene is animated 3D, captions inside the mobile safe area, VYRNØX watermark present, reset menu / server chat / name tags readable, both voxel break-ups and the upward dissolve render correctly, the epilogue eyes are visible in the dark window |
| VO / story sync | Handle rattle, lock clunk, beam surge, door opening, reset click and shatter, respawn, tag decode, duplicate warning, static break-up, lights dying, the door shutting, the dissolve and every chat line read the same `src/data/timeline.json` cues as the audio mix |
| Character consistency | `src/characters/` is byte-identical to Part 1 (`diff -r` clean). The cube effects are a separate instanced voxel copy (`src/environments/Shatter.tsx`); the rig is untouched |

## Still-frame passes (instead of a separate preview render)
To save time, Part 4 was checked with full-resolution stills from the real composition (`npm run stills`, 31 + 19 + 18 + 5 + 2 + 4 frames) before the final render. Fixes made:
- 0–5 s: the face close-up was so tight his head left the frame → camera pulled back, lens widened.
- 5–7.9 s: the handle shot was unreadably dark from two angles → re-shot 3/4 from the porch with the porch light raised for this shot.
- 7.9–10 s: his head hid the whole window → camera moved right so the empty room shows beside him; the room light lifted so it reads through the glass.
- 12–14.8 s: a porch post blocked the reveal and the eyeline shot → both cameras moved.
- 26–28 s: his body filled the foreground of the arrival wide → camera moved further back.
- 30–32.5 s: the face in the beam was too tight and over-bright → wider lens, beam spill light reduced.
- 32.5–36 s: a bush filled the bottom of the reset wide → camera moved to the other side of the pad.
- 49–52 s: he filled half of the house shot → camera moved back.
- 52–55.6 s: the dissolve blew out to white → cube glow and beam flare reduced, camera moved back.
- 55.6–59.35 s: the dark house disappeared in fog, and a porch post sat in front of the window → thinner fog and lifted exposure for the epilogue; the eyes moved to the right-hand pane and the camera re-aimed.

## Thumbnails
`renders/thumbnail-1080x1920.png`, `renders/thumbnail-1280x720.png`: a real frame at 33.35 s (Alex breaking into cubes on the spawn pad while the other one, tagged "Alex", grins beside him) with "I PRESSED RESET…" and a FINAL PART badge. The wide version's text sits on the left over the house so it does not cover the face.

## Known limitations
- No story or script text was supplied for Part 4; the ending and the narration were written for this video (`scripts/narration.json`).
- Narration is TTS (Piper, LibriTTS speaker 846), not a human actor. "Welcome… home…" re-uses Part 1's clip with a glitch treatment.
- Subtitle purple is #B266FF (a lighter tint of #8000FF) for legibility on dark footage.
- Software WebGL: no motion blur or ray tracing. The duplicate two-shot (40–44 s) shows the other one mostly in silhouette against the dark yard.
- Word-level subtitle timing is spread across each spoken phrase, so a word can land up to ~0.1 s off (e.g. "door…" / "locked" at ~6.5 s).
