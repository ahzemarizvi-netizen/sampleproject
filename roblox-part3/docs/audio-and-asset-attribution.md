# Audio & asset attribution

Everything in this video is either **original to this project** or used under an **open licence that allows commercial use**. No third-party samples, music, models or textures were downloaded.

| Asset | Source | Licence / status |
|---|---|---|
| Narration voice | Synthesised offline with [Piper](https://github.com/rhasspy/piper) (`piper-tts` 1.9.2) using the **LibriTTS "high" voice**, speaker 846 | Voice model trained on LibriTTS (OpenSLR 60), **CC BY 4.0** — attribution: *"Narration voice: Piper TTS, LibriTTS voice (CC BY 4.0, Zen et al. 2019, OpenSLR SLR60)"* |
| Narration processing (whisper, "own voice") | `scripts/build_audio.py` (filters, reverb, pitch shift; "message" style for on-screen messages) | Original |
| Music score (D-minor drone pads, the Part 1 music-box motif, low pulses) | Procedurally synthesised in `scripts/build_audio.py` | Original — `public/music/score.wav` |
| Sound effects (creaks, heavy footsteps, bulb pops and buzz, door thud, clock ticks, latch click, door slam, glitches, notifications, impacts, three knocks, riser) | Procedurally synthesised in `scripts/build_audio.py` | Original — `public/sfx/*.wav` |
| 3D models (characters, house, furniture, yard, bedroom door, door-camera panel, CCTV camera) | Built from primitives in `src/characters` and `src/environments` | Original |
| Textures (wood, wallpaper, siding, roof, grass, gravel, rug, photographs, fog) | Generated on canvas in `src/lib/textures.ts` | Original |
| Font: Inter (SemiBold / ExtraBold / Black) | The Inter Project Authors | **SIL OFL 1.1** — see `public/fonts/LICENSE-Inter.txt` |
| Software | Remotion, Three.js, React Three Fiber, React, FFmpeg, Piper | Their respective licences. Note: Remotion requires a paid company licence for some for-profit organisations — check https://remotion.dev/license before commercial use. |

## Suggested credit line for the YouTube description
> Narration voice: Piper TTS · LibriTTS voice (CC BY 4.0). Music, sound design and 3D animation are original.

## Trademark note
The narration mentions Roblox because the story is about a Roblox server. The video does **not** use Roblox logos, UI, avatars, fonts or any game assets: all characters, the rule card, server chat and name tags and the world are original designs in a blocky style. This is a fan-made story and is not affiliated with or endorsed by Roblox Corporation — keep that sentence in the description.

## Part 3 notes
- The story and voice-over script were written for this video (no script text was supplied); they are original.
- The whisper "Hey, let me in." is Part 1's own TTS clip (same voice, same licence), re-used on purpose for the twist.
- VYRNØX branding (watermark, colours) is the channel's own branding.
