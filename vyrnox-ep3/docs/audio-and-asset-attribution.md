# Audio & asset attribution — VYRNØX Episode 3 (final episode)

Everything in this video is either **original to this project** or used under an **open licence that allows commercial use**. No third-party samples, music, models or textures were downloaded.

| Asset | Source | Licence / status |
|---|---|---|
| Narrator (speaker 846) and Future Alex (speaker 342) | Synthesised offline with [Piper](https://github.com/rhasspy/piper) (`piper-tts` 1.9.2), **LibriTTS "high"** multi-speaker voice | Trained on LibriTTS (OpenSLR 60), **CC BY 4.0** — credit: *"Voices: Piper TTS, LibriTTS voice (CC BY 4.0, Zen et al. 2019, OpenSLR SLR60)"* |
| Reused clips: Mom's *"Alex! Dinner's ready!"* (speaker 9, Episode 1 `m2`) and the recap line *"Alex… it's not after you. It's after m—"* (Episode 2 `x4`) | Copied byte for byte from this project's own Episode 1 and Episode 2 renders' voice folders (same Piper/LibriTTS voice) | CC BY 4.0 (as above) |
| Voice processing (lowered Future Alex voice, close "near" and wide "future" versions, the mid-word cut, Mom in the room) | `scripts/build_audio.py` | Original |
| Music (recap pad, drones, chase ostinato, the closing-in pulse, countdown ticks and riser, the bittersweet pad, the warm D-major ending and arpeggio) | Procedurally synthesised in `scripts/build_audio.py` | Original — `public/music/score.wav` |
| Sound effects (signal loss, heavy glitch steps, running steps, door scrape and clunk, phone buzz and signal chirp, static textures, the "future" version of The Static reaching him, power-down, the cube shatter, power-up hum and neon ticks, the city-block chimes, door slide, footsteps) | Procedurally synthesised in `scripts/build_audio.py` | Original — `public/sfx/*.wav` |
| 3D characters (Alex, Future Alex, Mom, The Static), bedroom, hallway, phone | Built from primitives in `src/characters`, `src/environments`, `src/components` (same rigs as Episodes 1–2) | Original |
| Textures (tech walls, floor, neon city skyline, window crack, phone UI) | Drawn on canvas in `src/lib/*.ts` and `src/components/holoDraw.ts` | Original |
| Font: Inter | The Inter Project Authors | **SIL OFL 1.1** — `public/fonts/LICENSE-Inter.txt` |
| Software | Remotion, Three.js, React Three Fiber, React, FFmpeg, Piper | Their own licences. Remotion needs a paid company licence for some for-profit organisations — check https://remotion.dev/license before commercial use. |

## Suggested credit line for the YouTube description
> Voices: Piper TTS · LibriTTS voice (CC BY 4.0). Music, sound design and 3D animation are original.

## Trademark note
The visual style is *inspired by* blocky avatar games. The video uses no Roblox logos, UI, avatars, fonts or game assets; every character and the world are original designs. It is not affiliated with or endorsed by Roblox Corporation.
