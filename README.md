# GrowXQ video generation

Make GrowXQ learning videos (1-2 minutes, 1920x1080, 30 fps, English) by asking Claude Code. The repo holds the rules, skills, engine, brand and past work, so every teammate's Claude follows the same process and quality bar.

Admin: marketing-m2k. **Full rules for users and for Claude: see `GUIDE.md`.** Viewer: professionals new to tech and AI, mainly finance, tax and legal.

## 1. Setup (once per machine)
1. Install: **Node 20+**, **ffmpeg** (with ffprobe), **Git** and **Git LFS**, **Python 3** (for the sound-effect tool), **Google Chrome**, and Claude Code. Windows is needed for screen recording.
2. Clone and enter the folder:
   ```
   git clone https://github.com/marketing-m2k/video-generation.git
   cd video-generation
   ```
3. Run `powershell -ExecutionPolicy Bypass -File setup.ps1`. It pulls the large files, installs the Remotion engine, the video-shotcraft template, HyperFrames and earshot, and creates your keys file.
4. Put your keys in `C:\Users\<you>\.growxq\.env` (never in this repo, never in chat):
   ```
   SMALLEST_API_KEY=...   # house voice: Smallest.ai, voice "reva"
   SARVAM_API_KEY=...     # alternative voice provider
   ```
   Ask the admin for the Smallest.ai key if you do not have one.
5. Open the folder in Claude Code and say what you want: *"Make a GrowXQ video on <topic>."* Claude reads `CLAUDE.md` and the `growxq-video-production` skill by itself.

## 2. Folder map
| Folder | Purpose |
|---|---|
| `Reference/` | Reference films only. Quality bar: `claude-code-for-complete-beginners.mp4`. Study, never reuse. |
| `Final files/<video>/` | Finished mp4, SRT, thumbnail, Production log, `LICENSES.md`, `QA/` (15-frame contact sheet and measured report), `Parts/` (per-scene review renders). Only finished deliverables go here. |
| `Raw footage/` | Screen-recording takes (`<video>-takes/`). Raw material only. |
| `Brand assets/` | `BRAND.md` and logos. Green #00A682, ink #0B0B0C, paper #EFEEE7. Cormorant Garamond for headlines, Geist for text and captions. |
| `Tools and downloads/growxq-remotion` | The Remotion engine: `src/lib`, `src/_template`, earlier films' source, scripts, sound effects. |
| `Tools and downloads/video-shotcraft`, `remotion-best-practices`, `remotion-reel-skill`, `brag-slim` | Skills and templates (also installed under `.claude/skills`). |
| `Tools and downloads/earshot`, `hyperframes` | Sound-effect maker and motion tool (installed by `setup.ps1`). |
| `Tools and downloads/voice` | `smallest.mjs`, the Smallest.ai helper. |
| `Tools and downloads/owner-rules` | The owner's original rule files. |
| `.claude/skills/` | About 47 skills. The four `growxq-*` skills plus the motion, caption, sound, QA and style skills. |

## 3. The process (what Claude does, in order)
1. **Research** the topic with source URLs.
2. **Concept and 3 hooks**, with a recommendation. The hook is human and belief-breaking.
3. **Script**, voice-ready: contractions, one beat per sentence, about 140 words per minute, run through `humanizer`. `[pause X]` only between finished sentences.
4. **Storyboard**: every shot timed, total matching the voiceover. Authored motion, never a slideshow. Real screens and real tool output; mocks only as a last resort and labelled.
5. **Pre-go package in chat**: hooks, story shape and why, timed script, storyboard table, sourced facts, theme proposal, three improvements over the previous video, open needs. **Claude stops here until you say GO.** No captures, voice or renders before that.
6. **Voice**: Claude asks which provider (Smallest.ai or Sarvam) and which voice, every video. It makes numbered audition files, you pick, then one full generation. Every sentence boundary is checked afterwards.
7. **Real captures and licensed assets**, logged in `LICENSES.md`. Screen takes are one continuous recording each, recorded with `rec-tools.ps1`. No stitched stills.
8. **Build in Remotion**: per-scene parts, push transitions, burned-in captions in their own band, social logos on the end card. HyperFrames only as a helper inside Remotion; its use is logged per scene.
9. **Sound and mix**: voice -14 LUFS, music about 24 dB under, effects on impact frames, music continues under the end card, true peak below -1 dB.
10. **QA**: mechanical checks (`verify.mjs`, `report.mjs`, `contact-sheet.mjs`) plus Claude's own look at full-size frames. Findings are sorted into blocking, should-fix and nice-to-have. Compared side by side with the reference film.
11. **Fix**, at most 3 revision loops. Review is by part and timestamp (for example "part 4, 1:16 to 1:19").
12. **Packaging**: title copy, thumbnail, SRT. Final film in `Final files/<video>/` with a timecoded plan table and Production log.
13. **Publishing**: never without your explicit OK. After GO the parts are joined into one film.

## 4. Hard rules to remember
- No voice gap longer than about 1.8 s over a moving screen. One forward scroll pass; cut dead time.
- Bake speed changes with ffmpeg; never fractional `playbackRate` in Remotion.
- Constant 30 fps. Narrated objects stay fully in frame. Push-ins capped at 1.2 to 1.5x.
- Vary the theme between videos; accent colour varies too.
- Keys stay outside the repo. Rotate any key that was pasted in chat.
- Delete only scratch files Claude made. Ask before deleting anything of yours.

## 5. Commands (inside `Tools and downloads/growxq-remotion`)
```
node scripts/new-project.mjs <slug> "Title"      # start a project from the template
node scripts/lint-script.mjs <slug>              # script rules (free)
node scripts/make-vo.mjs <slug> --dry            # silent placeholder voice, timing and lag check (free)
node scripts/make-vo.mjs <slug>                  # real voice, only after GO and the voice pick
node scripts/parts.mjs <slug> render 4           # render one part for review
node scripts/parts.mjs <slug> assemble           # after GO: join, mix, write mp4 and SRT
node scripts/qa/verify.mjs <slug> final.mp4 final.srt
node scripts/qa/report.mjs final.mp4 outDir      # contact sheet and measured report
```

## 6. Keeping it current
Send comments to the admin. Claude updates the matching skill under `.claude/skills/growxq-*`, adds the note to `references/feedback-log.md`, commits and pushes. Finished films are added to `references/video-history.md`.

## 7. Known gaps
Not yet tested on a fresh machine: `setup.ps1`, real voice generation with keys, the screen recorder, and prep/bake on a new take. Output quality also depends on the teammate's PC, Chrome and takes. Earlier films are in `Final files/` as the working examples.
