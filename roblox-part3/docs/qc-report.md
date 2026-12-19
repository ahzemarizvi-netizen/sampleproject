# QC report — "I Joined a Roblox Server With Just One Rule… PART 3"

## Final file: `renders/one-rule-part3-final-1080x1920.mp4` (40.9 MB)
Rendered at full resolution (1990 s in this container), then `scripts/finalize.sh` and `scripts/verify.sh`:

| Check | Result |
|---|---|
| Duration | 60.011 s (container; video is exactly 1800 frames) |
| Frames | 1800 (30 fps) |
| Video | H.264 High, 1080×1920 (9:16), yuv420p (TV range, BT.709), ~5.3 Mb/s, faststart |
| Audio | AAC-LC 48 kHz stereo, ~190 kb/s |
| Loudness | −14.0 LUFS integrated, LRA 10.7 LU, true peak −4.2 dBFS |
| Black segments | only 59.37–59.97 s — the scripted cut to black (end card "PART 4 SOON") |
| Frozen segments ≥ 2 s | none |
| Visual pass | 1 fps contact sheet of the final (60 frames) and 25 storyboard frames (`storyboards/frames/`, `storyboards/contact-sheet.png`) inspected: every scene is animated 3D, captions inside the mobile safe area, VYRNØX watermark present, rule card / server chat / name tags readable |
| VO / story sync | Bulb pops, door thud, rule card, door opening, slam, chat lines, name-tag scramble, knocks and the whisper all read the same `src/data/timeline.json` cues as the audio mix |
| Character consistency | `src/characters/` is byte-identical to Part 1 (`diff -r` clean) |

## Still-frame passes (instead of a separate preview render)
To save time, Part 3 was checked with full-resolution stills from the real composition (`npm run stills`, 30 + 18 + 6 frames) before the final render. Fixes made:
- 5–7.6 s: the clone stepping out of the bedroom doorway was lost in the dark → camera moved down the room and the bedroom-door fill light raised as it steps into the light.
- 28–30 s: the two-shot cut Alex off → wider lens and a brighter practical light by the door.
- 30–31.7 s: Alex's head filled the frame while he reached for the handle → shot from the other side of the door.
- 33–36 s: the clone's head blocked Alex walking out → camera raised and moved right.
- 36–44 s (outside): faces were blown out by the moon → outdoor moon and exposure lowered; the slam shot moved side-on, the window shot moved right so his head no longer blocks the glass.
- 44–47 s: a porch post stood between the camera and Alex → camera moved.
- 47–50 s: the chat panel covered his name tag → camera re-aimed so the tag sits below the panel.

## Thumbnails
`renders/thumbnail-1080x1920.png`, `renders/thumbnail-1280x720.png`: a real frame at 43.3 s (the other Alex grinning and waving through the front window) with "HE LOCKED ME OUT…" and a PART 3 badge. The wide version's text was moved to the right so it does not cover the face.

## Known limitations
- No story or script text was supplied for Part 3; both were written for this video (`scripts/narration.json`).
- Narration is TTS (Piper, LibriTTS speaker 846), not a human actor. The whisper re-uses Part 1's clip.
- Subtitle purple is #B266FF (a lighter tint of #8000FF) for legibility on dark footage.
- Software WebGL: no motion blur or ray tracing. The tracking shot at ~51 s shows his face side-on in hard porch/moon light, slightly bright.
