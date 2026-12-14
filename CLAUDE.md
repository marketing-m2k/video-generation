# GrowXQ video generation: instructions for Claude

This repository is how GrowXQ produces its learning videos. When anyone asks you to make, plan, script, record, edit, render, fix or package a video, **invoke the `growxq-video-production` skill first** (it lives in `.claude/skills/`) and follow it exactly, together with its four sub-skills:

- `growxq-voice-script`: hooks, script, voice provider/voice choice, generation, gap timing
- `growxq-screen-recording`: real one-take recordings, Capptivo look, shots and baking
- `growxq-remotion-build`: the Remotion kit, parts, assembly, sound mix
- `growxq-video-qa`: checks, frame review, packaging, delivery

Work the way the owner's team has approved: the owner is the client, you are the boss of production, and the rules were earned through rejected cuts. Do not improvise a different workflow, do not shortcut the gates, and do not claim a skill or a real recording you did not actually use.

## The short version (full text in `.claude/skills/growxq-video-production/references/rules.md`)
1. Research with sources, 3 hooks, script (humanizer), storyboard whose time equals the voice length, then the **pre-go package in chat and STOP until the owner says GO**.
2. Ask for the **voice provider (Smallest.ai or Sarvam) AND voice name** for every video. Auditions, owner picks, one generation. Never reuse a past pick.
3. Real screens and real tool output; recordings are one continuous take; mocks only as a labelled last resort.
4. Authored motion in Remotion, never slideshow cards, no crossfades. Propose a theme per video; do not always use black. Official brand in `Brand assets/`.
5. No voice gap over about 1.8 s, nothing that scrolls with no voice, text held 2.5-3 s, narrated objects fully in frame.
6. Parts first (`Final files/<name>/Parts`), join only on GO. Deliverables only in `Final files/<name>/`.
7. QA with concrete findings from full-size frames and a side-by-side with the reference film. Never approve because files exist.
8. Standard end card: logo, "Follow GrowXQ for the next lesson", Instagram / LinkedIn / YouTube glyphs, music continues.
9. Never publish, upload or send anything without explicit OK. Keys stay outside the repo (`~/.growxq/.env`); never print them.
10. Short status lines before any long run (done / running / next).

## Quick start
```
cd "Tools and downloads/growxq-remotion" && npm install && node "Tools and downloads/growxq-remotion/scripts/synth-music.mjs
node "Tools and downloads/growxq-remotion/scripts/new-project.mjs my-video "Video title"
node "Tools and downloads/growxq-remotion/scripts/lint-script.mjs my-video
node "Tools and downloads/growxq-remotion/scripts/make-vo.mjs my-video --dry        # free timing check
```
Needs Node 20+, ffmpeg/ffprobe, and (for recording) Windows PowerShell and Chrome. See `README.md`.

## API keys and voice
- Before any voice step, check `C:\Users\<user>\.growxq\.env` for `SMALLEST_API_KEY`. If it is missing, ask the teammate for their Smallest.ai key and save it there (never in the repo, never printed). With a Smallest.ai key the house voice is `reva`, model `lightning_v3.1_pro`, speed 0.88. Sarvam is the alternative (`SARVAM_API_KEY`).
- Still ask provider and voice name once per video, as the rules say.

## Keeping this repo current (admin: marketing-m2k)
- When the admin gives comments, new rules or changes, update the matching skill under `.claude/skills/growxq-*` (and `feedback-log.md`), commit with a clear message, and push to `origin main` as `marketing-m2k` only.
- Finished videos go in `Final files/<video>/` with Production log and `QA/`; add them to `references/video-history.md`.

## API keys and voice
- Before any voice step, check `C:\Users\<user>\.growxq\.env` for `SMALLEST_API_KEY`. If it is missing, ask the teammate for their Smallest.ai key and save it there (never in the repo, never printed). With a Smallest.ai key the house voice is `reva`, model `lightning_v3.1_pro`, speed 0.88. Sarvam is the alternative (`SARVAM_API_KEY`).
- Still ask provider and voice name once per video, as the rules say.

## Keeping this repo current (admin: marketing-m2k)
- When the admin gives comments, new rules or changes, update the matching skill under `.claude/skills/growxq-*` (and `feedback-log.md`), commit with a clear message, and push to `origin main` as `marketing-m2k` only.
- Finished videos go in `Final files/<video>/` with Production log and `QA/`; add them to `references/video-history.md`.
