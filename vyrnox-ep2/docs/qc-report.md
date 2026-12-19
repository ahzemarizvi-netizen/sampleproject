# QC report — VYRNØX Episode 2 "The Static"

## Final file: `renders/vyrnox-ep2-final-1080x1920.mp4` (49.4 MB)
Rendered at full resolution (1625 s in this container), then `scripts/finalize.sh` and `scripts/verify.sh`:

| Check | Result |
|---|---|
| Duration | 60.011 s (container; video is exactly 1800 frames) |
| Frames | 1800 (30 fps) |
| Video | H.264 High, 1080×1920, yuv420p (TV range, BT.709), ~6.4 Mb/s, faststart |
| Audio | AAC-LC 48 kHz stereo, ~190 kb/s |
| Loudness | −14.5 LUFS integrated, LRA 6.6 LU, true peak −2.5 dBFS |
| Black segments ≥ 0.3 s | none |
| Frozen segments ≥ 2 s | none |
| Visual pass | 24 frames from the final (`storyboards/frames/`, `storyboards/contact-sheet.png`) inspected: every scene is animated 3D, captions sit inside the mobile safe area, watermark present |

## Preview pass (required before the final)
`renders/preview-540x960.mp4` — full 60 s draft, verified with the same script (60.011 s, 1800 frames, −14.5 LUFS, no black/frozen segments) and inspected as a 1 fps contact sheet. Fixes made before the final render:
- 27 s: the corridor shot was almost black (camera behind the door leaf) → re-blocked as a corridor shot from 27.45 s with the red corridor lights raised.
- 54 s: black frame (camera placed through the alcove wall) → close-up distance and angle changed; verified with stills at 54 s and 55 s.

Earlier still-frame passes fixed: the bedroom POV camera inside Alex's head (Alex hidden during the POV), the wide recap shot missing Alex in the narrow portrait frame, the alcove close-up hand covering his face (palms-flat hiding pose), a corridor that read as flat red (cool purple/blue fills added), a shot at 46 s blocked by his head, and Alex facing the camera at 57.5 s instead of down the hall.

## Thumbnails
`renders/thumbnail-1080x1920.png` and `renders/thumbnail-1280x720.png`: a real frame of the Static pressed against the cracked window (23.2 s), hook "IT'S MADE OF STATIC". The first vertical attempt framed only Alex's face, so the vertical camera was re-aimed at the window.

## Known limitations
- Software WebGL (SwiftShader): no motion blur or ray tracing; depth comes from lighting, fog and grading.
- Voices are TTS (Piper, LibriTTS); lip-sync follows word timings, not phonemes.
