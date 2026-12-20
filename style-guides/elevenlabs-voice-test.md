# ElevenLabs voice test — narrator for the blocky-avatar storytelling videos

Goal: a narrator close to the reference video (young, bright, fast ~175 wpm, deadpan-funny, big pitch swings), see `roblox-storytelling-reference.md`.

## 1. Voice Design prompt (paste into ElevenLabs → Voices → Voice Design)
```
A young teenage boy, around 14, with a General American accent, narrating his own funny story for a YouTube Short. Bright, clear, slightly raspy youthful voice with lots of energy and big natural pitch swings. He talks fast, about 175 words per minute, with almost no pauses between sentences, but he delivers every joke completely deadpan, as if everything he says is totally normal. Confident, a little cheeky, friendly and likeable. Close-mic studio recording, crisp and dry, no background noise, no reverb, no music.
```
If the age is not accepted, use this version:
```
A youthful, boyish, teen-sounding male narrator with a General American accent, telling his own funny story for a YouTube Short. Bright, clear, energetic voice with big natural pitch swings. Fast pace, about 175 words per minute, almost no pauses, but the jokes are delivered completely deadpan, as if everything is normal. Confident, a little cheeky, friendly. Close-mic studio recording, crisp and dry, no background noise, no reverb, no music.
```
Generate several previews, pick the one that sounds most like the reference, and save it to your voices.

## 2. Suggested settings (to start with; tune by ear)
| Setting | Value |
|---|---|
| Model | Eleven v3 (supports the [tags] below); Multilingual v2 also works (then delete the [tags]) |
| Stability | ~35–45 % (v3: "Natural"; "Creative" for more energy) |
| Similarity | ~75 % |
| Style exaggeration | ~25–40 % |
| Speaker boost | on |
| Speed | 1.10–1.15 |
| Download | WAV, or MP3 at the highest quality your plan offers |

## 3. Test script A — the same 10-second prototype (compare it with our Piper version)
```
This town has one rule. Never wake the giant duck. I'm Milo. Everybody tiptoes. Even the mailman. Then Grandpa sneezed… and the duck squeaked.
```
With v3 tags:
```
[deadpan] This town has one rule. [whispers] Never wake the giant duck. [cheerful] I'm Milo. [whispers] Everybody tiptoes. Even the mailman. [deadpan] Then Grandpa sneezed… [pause] and the duck squeaked.
```
(The grandpa sneeze "Ahh… ahh… CHOO!" is a separate voice or a sound effect, so it is not in the narrator's script.)

## 4. Test script B — a full ~55-second story in the same formula (original)
```
In my town, it rains pancakes. Every Tuesday at three. Nobody knows why. Nobody asks.
I'm Milo. Here's how it works. The pancakes fall, everybody runs outside with a plate. Old people bring two plates. My neighbor brings a bucket. The mayor has a pancake umbrella. It doesn't work. He just gets more pancakes.
Then one Tuesday… it rained syrup. Just syrup. No pancakes. The whole town got stuck. Dogs. Cars. The mailman. Mid-step. For six hours.
My grandpa said this happened once before, in 1962. I asked what they did. He said, "We waited for Wednesday."
So we waited. Wednesday came. And it rained waffles.
Now nobody's stuck. Everybody's just… breakfast.
And that's why our town smells like maple. Every Tuesday at three. Bring a plate.
```
With v3 tags:
```
[deadpan] In my town, it rains pancakes. Every Tuesday at three. Nobody knows why. Nobody asks.
[cheerful] I'm Milo. Here's how it works. The pancakes fall, everybody runs outside with a plate. Old people bring two plates. My neighbor brings a bucket. The mayor has a pancake umbrella. [deadpan] It doesn't work. He just gets more pancakes.
[serious] Then one Tuesday… it rained syrup. Just syrup. No pancakes. [fast] The whole town got stuck. Dogs. Cars. The mailman. Mid-step. [deadpan] For six hours.
My grandpa said this happened once before, in 1962. I asked what they did. He said, [old man voice] "We waited for Wednesday."
[deadpan] So we waited. Wednesday came. [excited] And it rained waffles.
[deadpan] Now nobody's stuck. Everybody's just… breakfast.
[cheerful] And that's why our town smells like maple. Every Tuesday at three. [whispers] Bring a plate.
```

## 5. What to listen for
- Pace: it should feel fast but never rushed; the reference has almost no gaps between sentences.
- The jokes ("It doesn't work.", "Everybody's just… breakfast.") must land flat, not "acted".
- Pitch should move a lot (bright and lively), not a flat audiobook read.
- If a tag is read out loud or sounds wrong, delete it and regenerate.

## 6. Using it in our videos
Send the downloaded files (one file per story is fine). We then do the word timing for the captions, the music, the SFX and the −14 LUFS mix here.
Check your ElevenLabs plan's licence before publishing: commercial use and attribution rules depend on the plan.
