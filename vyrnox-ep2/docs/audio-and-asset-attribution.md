# Audio & asset attribution — VYRNØX Episode 2

Everything in this video is either **original to this project** or used under an **open licence that allows commercial use**. No third-party samples, music, models or textures were downloaded.

| Asset | Source | Licence / status |
|---|---|---|
| Narrator (speaker 846) and the mysterious voice (speaker 342) | Synthesised offline with [Piper](https://github.com/rhasspy/piper) (`piper-tts` 1.9.2), **LibriTTS "high"** multi-speaker voice | Trained on LibriTTS (OpenSLR 60), **CC BY 4.0** — credit: *"Voices: Piper TTS, LibriTTS voice (CC BY 4.0, Zen et al. 2019, OpenSLR SLR60)"* |
| Voice processing (lowered mysterious voice, close "near" voice, wide "future" reverb, the mid-word signal cut) | `scripts/build_audio.py` | Original |
| Music (recap pad, low drones, the window pulse, chase ostinato and drums, the final swell) | Procedurally synthesised in `scripts/build_audio.py` | Original — `public/music/score.wav` |
| Sound effects (glass crack and shatter, its "future" version, static texture for the entity, heavy glitch footsteps, running steps, door scrape, breaths, signal-loss tear, chair-spin whoosh, emergency-light buzz, heartbeat, riser, impacts) | Procedurally synthesised in `scripts/build_audio.py` | Original — `public/sfx/*.wav` |
| 3D characters (Alex, Future Alex, The Static), bedroom, hallway, phone | Built from primitives in `src/characters`, `src/environments`, `src/components` | Original |
| Textures (tech walls, floor, neon city skyline, window crack, phone UI) | Drawn on canvas in `src/lib/*.ts` and `src/components/holoDraw.ts` | Original |
| Font: Inter | The Inter Project Authors | **SIL OFL 1.1** — `public/fonts/LICENSE-Inter.txt` |
| Software | Remotion, Three.js, React Three Fiber, React, FFmpeg, Piper | Their own licences. Remotion needs a paid company licence for some for-profit organisations — check https://remotion.dev/license before commercial use. |

## Suggested credit line for the YouTube description
> Voices: Piper TTS · LibriTTS voice (CC BY 4.0). Music, sound design and 3D animation are original.

## Trademark note
The visual style is *inspired by* blocky avatar games. The video uses no Roblox logos, UI, avatars, fonts or game assets; every character and the world are original designs. It is not affiliated with or endorsed by Roblox Corporation.
