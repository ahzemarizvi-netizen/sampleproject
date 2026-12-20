# In This Town: I Got a Job… Biggest Mistake 💀 — YouTube Short (35.3 s)

The user's own story, turned into a finished Short in the `storytelling-proto/` style, plus a full production plan for recording it in Roblox and editing in CapCut.

| File | What |
|---|---|
| `renders/job-mistake-1080x1920.mp4` | the finished video: 1080×1920, 30 fps, 1058 frames, H.264 + AAC 48 kHz, −14.1 LUFS, peak −1.8 dBFS (verified; first and last frame match, SSIM 0.98) |
| `renders/job-mistake-1080x1920-nomusic.mp4` | **the version to upload (user's choice, 2026-12-20):** same picture, no music, SFX only on the reaction beats; −14.0 LUFS, 1058 frames, verified in sync (`python3 scripts/mix_nomusic.py`) |
| `renders/job-mistake-full-audio.mp3` | the finished mix on its own (voices + music + SFX) |
| `docs/production-plan.md` | the full plan: VO with timestamps, movements, cameras, CapCut steps, SFX, captions, music, hook, loop, title/description/hashtags/pinned comment |
| `src/data/timeline.json` | line and word timings, plus the freeze-frame window |

## How it is made
- **Voices:** Piper TTS, offline, LibriTTS "high" model (CC BY 4.0). Speaker 60 = me/narrator, 342 = manager, 9 = customer.
  - Lines are butted together with ~0.08 s gaps (longer only on joke beats), then +6 % tempo with pitch kept, the same pace as the user's ElevenLabs narration.
  - ElevenLabs lines can replace them: put the files in `public/audio/` and re-time `scripts/build_audio.py`.
- **Music and SFX:** original, synthesised in `scripts/sfx.py` and `scripts/build_audio.py`. Nothing is sampled.
  - Music: playful pizzicato bed, tense chase ostinato, silence on the freeze.
  - SFX: boom, whooshes, shop chime, fanfare, barcode beeps, rimshot, footsteps, record scratch, crunch, sad trombone, dial tones.
- **Picture:** Remotion + three.js, every shot real-time 3D.
  - Sets in `src/World.tsx`: supermarket car park, shop floor with till, CHIPS shelf, aisles, the manager's desk with the "Employee of the Month: NOBODY" poster, and a chicken.
  - Staging and cameras per line in `src/direct.ts`.
  - Freeze-frame, the FIRED! stamp and the YES/NO graphics in `src/Video.tsx`.
- **Loop:** the last 0.28 s is the exact first frame of the video.

## Rebuild
```
npm run audio                 # voices + mix + timeline
npm run stills -- 1,10,22 out/s
npm run render && npm run finalize && npm run verify
```
