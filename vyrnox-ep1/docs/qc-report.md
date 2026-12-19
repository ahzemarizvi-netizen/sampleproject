# QC report — VYRNØX Episode 1

## Final file: `renders/vyrnox-ep1-final-1080x1920.mp4` (39.1 MB)
Checked with `scripts/verify.sh` after `scripts/finalize.sh`:

| Check | Result |
|---|---|
| Duration | 60.011 s |
| Frames | 1800 (30 fps) |
| Video | H.264 High, 1080×1920, yuv420p (TV range, BT.709), ~5.0 Mb/s, faststart |
| Audio | AAC-LC 48 kHz stereo, 192 kb/s |
| Loudness | −14.1 LUFS integrated, LRA 8.3 LU, true peak −3.2 dBFS |
| Black segments ≥ 0.3 s | none (the scripted fade at 59.55 s is shorter and carries the end title) |
| Frozen segments ≥ 2 s | none |
| Story sync | `build_timeline.py` asserts Mom's future/real lines and the mystery voice's future/real lines are exactly 10.0 s apart; ringtone ghost 18.4 s → real call 28.4 s. |

## Preview pass (required before the final)
`renders/preview-540x960.mp4` — full 60 s draft (half-resolution WebGL, CRF 26), verified with the same script (60.011 s, 1800 frames, −14.1 LUFS, no black/frozen segments) and inspected as a 2 fps contact sheet. Fixes made before the final render:
- Close-ups at 27 s and 41–42 s were washed out by the holo/desk light → lowered both lights.
- The whole blackout (42–53 s) was a flat monochrome red → red LED and red grade halved, cool standby-monitor fill added, so the dark reads purple/blue with red underlight.
- 53.0–53.5 s: the phone insert started while the phone was still in his lap, hidden by his hands → a short face close-up now covers the lift; the insert starts at 53.6 s.
- 54–57 s: face blown out by the phone glow and echo rings → phone light, echo strength and exposure reduced.

Earlier still-frame passes (before the preview) fixed: close-up cameras inside the portrait-narrow frame (re-blocked with head-relative cameras), over-the-shoulder shots blocked by the chair back (moved to a desk-side angle), phone held via forward kinematics so it sits in his hands, Future Alex hidden behind Alex's head in the reveal (re-staged), and the mug catch (re-staged as a slip from one hand into the other so it reads on camera).

## Known limitations
- Rendering uses software WebGL (SwiftShader), so there is no real-time ray tracing or motion blur; depth comes from lighting, fog and grading.
- The voices are TTS (Piper, LibriTTS); lip-sync is driven by word timings, not phonemes.
- The final file is under GitHub's 50 MB recommendation.
