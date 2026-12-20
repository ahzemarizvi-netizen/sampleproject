# Storytelling style prototype (10.9 s)

A short test of the bright blocky-avatar storytelling style analysed in `../style-guides/roblox-storytelling-reference.md`.
Original characters (Milo, Grandpa, the Mailman, four neighbours, a giant rubber duck), original script, music and SFX.

- Video: `renders/prototype-1080x1920.mp4` (1080×1920, 30 fps, 328 frames, −14.1 LUFS)
- Script: "This town has one rule. Never wake the giant duck. I'm Milo. Everybody tiptoes. Even the mailman. Then Grandpa sneezed… (Ahh… ahh… CHOO!) and the duck squeaked."
- Voice: Piper LibriTTS (CC BY 4.0), narrator speaker 60 at `length_scale` 0.85 (picked by measured pitch and pitch range closest to the reference), Grandpa speaker 342.
- Music (tiptoe pizzicato bed) and SFX (whooshes, pops, tiptoe taps, rubber squeak, end boom) are synthesised in `scripts/build.py`.
- Characters: `src/Avatar.tsx` (bevelled blocks, sculpted hair, painted faces with eyelids); world: `src/World.tsx`; shots and staging: `src/direct.ts`; captions: `src/Captions.tsx`.

```bash
python3 scripts/build.py              # voice + timeline + mix
node scripts/stills.mjs 1,3,5 out/s   # check stills
node scripts/render.mjs && npm run finalize && npm run verify
```
