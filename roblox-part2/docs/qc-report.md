# QC report — "I Joined a Roblox Server With Just One Rule… PART 2"

## Final file: `renders/one-rule-part2-final-1080x1920.mp4` (37.4 MB)
Rendered at full resolution (1818 s in this container), then `scripts/finalize.sh` and `scripts/verify.sh`:

| Check | Result |
|---|---|
| Duration | 60.011 s (container; video is exactly 1800 frames) |
| Frames | 1800 (30 fps) |
| Video | H.264 High, 1080×1920 (9:16), yuv420p (TV range, BT.709), ~4.8 Mb/s, faststart |
| Audio | AAC-LC 48 kHz stereo, ~190 kb/s |
| Loudness | −14.0 LUFS integrated, LRA 7.4 LU, true peak −3.5 dBFS |
| Black segments | only 59.37–59.97 s — the scripted cut to black |
| Frozen segments ≥ 2 s | none |
| Visual pass | 26 frames from the final (`storyboards/frames/`, `storyboards/contact-sheet.png`) inspected: every scene is animated 3D, captions inside the mobile safe area, VYRNØX watermark present |
| VO / story sync | All visual cues (door slam, CCTV feed, flicker, chat message, sender reveal, forced walk, system message, three knocks, cut to black) read the same `src/data/timeline.json` cues as the audio mix |
| Character consistency | `src/characters/` is byte-identical to Part 1 (`diff -r` clean) |

## Preview pass
`renders/preview-540x960.mp4` — full 60 s draft, verified with the same script (60.011 s, 1800 frames, −14.0 LUFS, black only at the final cut) and inspected as a 1 fps contact sheet. Fix made before the final render:
- ~39.6–41.6 s: the low frontal tracking shot followed Alex out through the front wall (only wallpaper visible) → camera z clamped inside the room; checked with stills at 40.6, 41.0 and 41.4 s.

Earlier still-frame passes fixed: desk cameras inside the wall/monitor (re-angled to the side), front-door face shots placed outside the wall, monitor text cropped by the portrait frame (2D chat/sender overlays added), the eyes in the bedroom doorway hidden by the door leaf, and a bedroom door that was too dark.

## Thumbnails
`renders/thumbnail-1080x1920.png`, `renders/thumbnail-1280x720.png`: a real frame at 26.5 s (Alex reading the message, lit red by the monitor) with "HE USED MY NAME…" and a PART 2 badge. Two earlier framings were rejected (his head hid the monitor; the face was half in shadow).

## Known limitations
- The brief asked for "the exact supplied voiceover script", but no script text was supplied; the narration was written for this video to follow the requested scene beats (`scripts/narration.json`).
- Narration is TTS (Piper, LibriTTS speaker 846), not a human actor.
- Subtitle purple is #B266FF (a lighter tint of #8000FF) for legibility on dark footage.
- Software WebGL: no motion blur or ray tracing.
