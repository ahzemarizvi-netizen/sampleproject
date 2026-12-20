# QC report — VYRNØX Episode 3 (final episode) "The Last 10 Seconds"

## Final file: `renders/vyrnox-ep3-final-1080x1920.mp4` (50.4 MB)
Rendered at full resolution (1741 s in this container), then `scripts/finalize.sh` and `scripts/verify.sh renders/vyrnox-ep3-final-1080x1920.mp4`:

| Check | Result |
|---|---|
| Duration | 60.011 s (container; video is exactly 1800 frames) |
| Frames | 1800 (30 fps) |
| Video | H.264 High, 1080×1920, yuv420p (TV range, BT.709), ~6.5 Mb/s, faststart |
| Audio | AAC-LC 48 kHz stereo, ~189 kb/s |
| Loudness | −14.1 LUFS integrated, LRA 6.4 LU, true peak −2.7 dBFS |
| Black segments ≥ 0.3 s | none |
| Frozen segments ≥ 2 s | none |
| Visual pass | the whole final inspected as a 1 fps contact sheet (60 frames), plus 27 frames in `storyboards/frames/` and `storyboards/contact-sheet.png`: every scene is animated 3D, captions sit inside the mobile safe area, the HUD and watermark are present, the end card shows from 58.5 s |
| Rig | `src/characters` is byte-identical to Episode 2 (`diff -r`), and `Blocky.tsx` to Episode 1: Alex, Future Alex, Mom and The Static are not redesigned |

## Quick workflow (asked for by the user)
For speed there was **no separate low-resolution preview render** this time. Instead:
1. Several full-resolution still passes (`npm run stills`), including one frame per second over the whole film, before the final.
2. The final render, verified with `verify.sh`.
3. A 1 fps contact sheet of the final MP4, plus targeted frame checks.

Fixes found in the still passes before the final:
- Face close-ups too close and washed out: cameras pulled back to ≥ 2.0 m, echo rings and phone lights toned down, cool fill moved.
- Two-shot and Future Alex shots placed the camera behind the wall (black frames): replaced with a three-quarter shot from inside the room; Future Alex moved to the open side.
- Over-the-shoulder and high-angle shots blocked by his head or by cubes: replaced with a door shot and a face push-in.
- 10.2 s door shot too dark: moved to a hall camera looking at his face as the panel slides shut, plus an inside shot at 10.6 s.
- 17.4–18.6 s dark low shot: Alex holds by the door until 18.0 s under a wide shot.
- 43 s dark collapse tail: the face cut moved earlier.
- Mom's arm stayed raised after the wave; the final wide was blocked by Alex's back: both fixed.
- Thumbnail: first version black (camera behind the wall), then The Static covered his face: re-staged.
- Mix: music too loud against the voices: music lowered and ducked harder under the voices.

Found while the first final render was running and fixed before restarting it:
- 11.55 s: the phone insert lasted only 0.05 s (a 1–2 frame flash) because the next shot started too soon. The insert now runs 11.55–12.2 s, with the phone placed higher so the caption does not cover its screen.

## Notes on the look
- 10.6–11.2 s, 39–44 s and the start of Scene 3 are deliberately dark (a blackout with red emergency light). At 10.6–11.2 s we see the back of his head against the shut door before he spins round. All frames read on a phone at full brightness; `verify.sh` found no black segments.
- The thumbnail uses a staged pose that is not in the film: The Static placed behind his shoulder.

## Known limitations
- Software WebGL (SwiftShader): no motion blur or ray tracing; depth comes from lighting, fog and grading.
- Voices are TTS (Piper, LibriTTS); lip-sync follows word timings, not phonemes. Two lines reuse earlier episodes' clips byte for byte (Mom's "Alex! Dinner's ready!" from Episode 1, the recap line from Episode 2).
