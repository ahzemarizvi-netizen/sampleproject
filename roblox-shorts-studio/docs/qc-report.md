# QC report — final render

File: `renders/one-rule-final-1080x1920.mp4` (54.3 MB). Checked with `scripts/verify.sh` (ffprobe/ffmpeg) and by viewing frames every 2 s (`storyboards/contact-sheet.png`) plus targeted full-size frames.

| Check | Result |
|---|---|
| Duration | 90.0 s, **2700 frames** at 30 fps ✅ |
| Resolution / aspect | 1080×1920, 9:16 ✅ |
| Video | H.264 High, yuv420p, TV range, BT.709, faststart, ~4.6 Mb/s ✅ |
| Audio | AAC-LC 48 kHz stereo, 192 kb/s ✅ |
| Loudness | **-13.5 LUFS** integrated, true peak -1.9 dBFS, LRA 8.1 LU (YouTube target ≈ -14) ✅ |
| Narration vs. bed | Narration stem ≈ 9 dB above music; music side-chain ducks under every line ✅ |
| Black frames | Only 89.3–90.0 s (the scripted black ending) ✅ |
| Frozen segments > 2 s | None ✅ |
| Character consistency | Alex and the clone use the same rig/materials (`Blocky.tsx`); only face parameters differ ✅ |
| Sync | Knocks, slam, messages, impacts, subtitles and lip flaps are all driven from the same `timeline.json` cues ✅ |
| Subtitles | Burned-in word-by-word captions; `subtitles/one-rule.srt` + word-level SRT exported ✅ |

## Problems found in render v1 and fixed before this final
- Scene 3 door shots (33.8–37.1 s) were almost black → added a practical door light + per-shot exposure.
- Scene 6 running shot: the open door panel blocked the lens → moved the camera to the other side.
- Scene 6 reveal: Alex's head hid the clone → re-blocked Alex/clone positions and the camera path.
- Scene 5 clone face was in shadow under the lamp → added a soft window-spill fill.
- Scene 4 over-the-shoulder was dominated by Alex's head → wider, offset angle.
- Output was full-range `yuvj420p` → `scripts/finalize.sh` converts to standard TV-range yuv420p.

## Known limitations (not defects, but worth knowing)
- Narration is offline neural TTS (Piper LibriTTS, speaker 846), less energetic than a human actor — see README for the voice-actor swap workflow.
- Volumetric light/fog and DOF are stylised approximations (no post-process DOF pass).
- 78 s (just before the screen turns on) is intentionally very dark.
