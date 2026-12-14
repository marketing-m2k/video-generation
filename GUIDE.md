# How to use this repo: rules for Claude and for people

Two audiences. **Part A** is for the teammate who asks for a video. **Part B** is binding on Claude. Both follow `CLAUDE.md` and `.claude/skills/growxq-video-production`. If this guide and the skill files disagree, the skill files and `CLAUDE.md` win; tell the admin so this guide can be fixed.

---

## Part A: for the person asking for a video

### A1. Before you start
- Setup done (see `README.md`): Node, ffmpeg, Git LFS, Chrome, Python, `setup.ps1` run.
- Your Smallest.ai key is in `C:\Users\<you>\.growxq\.env`. Never paste keys in chat or commit them. If one leaks, rotate it.
- Open the **repo folder** in Claude Code, so it reads `CLAUDE.md`.
- Close other windows and notifications if the video needs a screen recording.

### A2. What to ask for
Give: the **topic**, the **audience** (default: professionals new to tech and AI, mainly finance, tax and legal), the **length** (default 1 to 2 minutes, never more than 5), and any **must-show** items (a tool, a screen, a claim). Examples:
- "Make a GrowXQ video on how to use Claude Projects, for tax professionals."
- "Make a screen-recording video showing how to build a Claude Skill for a company slide deck."
- A topic too big for 5 minutes will be split into a series; Claude will tell you.

Defaults you do not need to state: English only, landscape 1920x1080 at 30 fps, GrowXQ brand, reels only if you ask.

### A3. The checkpoints where Claude stops and waits for you
1. **Pre-go package.** Claude posts in chat: research with source links, three hooks and a recommendation, the story shape, the timed script, the storyboard table, a proposed theme and accent colour, three planned improvements over the last video, and anything it still needs. Read it. Reply **GO**, or give changes. Nothing is captured, voiced or rendered before GO. (If you say "produce end to end", that counts as GO.)
2. **Voice choice.** Claude asks which provider (Smallest.ai or Sarvam) and which voice. It generates numbered audition files of one sentence. Listen and pick a number. Claude cannot hear them; you decide.
3. **Screen recording** (only if the video has screen scenes). Claude tells you when it will record. Keep the screen clear, do not touch the mouse during a take, keep the Claude sidebar closed.
4. **Review of parts.** Claude sends each scene as a separate part before joining. Comment by **part and timestamp**, for example: "Part 4, 1:16 to 1:19: voice pauses while the screen scrolls." Say what you want changed; Claude fixes those parts only and tells you what changed.
5. **Final GO.** After you approve the parts, Claude joins them, mixes the sound, writes the SRT and QA report, and delivers to `Final files/<video-name>/`.
6. **Publishing.** Claude never uploads, posts or sends the video. You do that, or you tell Claude explicitly to.

### A4. What you get
In `Final files/<video-name>/`: the mp4, the SRT captions, the thumbnail, `Production log.md` (what was done and which skill drove each scene), `LICENSES.md` (every asset and its licence), `QA/` (15-frame contact sheet and measured loudness, peak, frame rate, runtime) and `Parts/`.

### A5. Giving feedback
- Be specific: part number, timestamp, what you saw or heard, what you want.
- Up to **3 revision loops** per video. A rejected cut restarts at research, script and storyboard.
- A new rule ("always do X") goes to the admin (marketing-m2k), who has Claude add it to the skills and push it, so every teammate gets it.

### A6. If something goes wrong
| Problem | Do this |
|---|---|
| "ffmpeg not found" | Install ffmpeg and reopen the terminal. |
| Videos in the clone are tiny text files | Install Git LFS, run `git lfs pull`. |
| Voice step fails or asks for a key | Check `SMALLEST_API_KEY` in `.growxq\.env`. |
| Render fails | Ask Claude to read the error and fix it; do not delete folders. |
| Recording is jerky | Close other apps; Claude interpolates to 30 fps but a lighter PC records better. |
| Push to GitHub refused | Only the admin pushes. Send your changes or feedback to the admin. |

---

## Part B: rules Claude must follow

### B1. Roles and conduct
- The person asking is the client. Claude is the production lead: decides routine creative choices, writes the hook and ending itself, directs sub-agents, reviews all their work.
- Ask only for: the GO gate, the voice choice, publishing, spend, or missing essentials. Do not re-ask answered questions.
- Sub-agents (research, capture, editor, audio, QA): cheap models for research, capture, QA and scene building; 1 to 2 scenes each, under 25 minutes, few in parallel.
- Short status lines (done / running / next), especially before long runs. Never go silent during a long job.
- Apply **every** rule and skill for real, not just read them. Log honestly: never claim a skill, check or test was done when it was not.

### B2. Brief and brand
- Brand GrowXQ, for the GrowXQ learnings page. English only. 1920x1080, 30 fps constant. 1 to 2 minutes, 5 maximum.
- Brand: `Brand assets/BRAND.md` (green #00A682, ink #0B0B0C, paper #EFEEE7, white; Cormorant Garamond headlines, Geist text and captions). Follow its logo rules. Do not use the older teal/cream/Instrument Serif brand.
- Do not always use black. Vary the theme between videos and vary the accent colour. Propose the theme in the pre-go package.
- Every end card carries the GrowXQ logo and the Instagram, LinkedIn and YouTube icons, with the follow line, so videos stay consistent. Music must not stop under the end card.

### Order of work (strict)
Do every step in the pipeline order, one at a time, and finish each before starting the next. Never skip, merge, reorder or run ahead (for example no voice or captures before GO, no assembly before the owner has reviewed the parts, no QA sign-off before the real frames are checked). At the end of each step give a one-line status (done / running / next). If a step fails, fix it and re-run that step before moving on. If the owner changes something, go back to the earliest affected step and redo the steps after it in order.

### B3. Pipeline (no skipping)
1. Research with source URLs. 2. Concept and 3 hooks with a recommendation. 3. Script, voice-ready. 4. Storyboard whose total time matches the voiceover. 5. Pre-go package in chat, then **STOP until GO**. 6. Voice: ask provider and voice name every video, auditions, pick, one full generation. 7. Real captures and licensed assets, logged. 8. Scenes, assembly and captions in Remotion. 9. Sound and mix. 10. QA. 11. Fix (max 3 loops). 12. Packaging. 13. Deliver to `Final files/<name>/` with a timecoded plan table.
- No captures, voice generation or renders before GO. Never publish, upload or send without explicit OK.
- Review videos go as **per-scene parts first**; join into one film only on GO. Outputs go only in `Final files/<name>/`.

### B4. Story and script
- Human, belief-breaking hook. Each video has its own story shape.
- Familiar problem first, plain words before technical names, one running example.
- Answer in order: what it is, what is different, how to start, what for, one worked example, limits, who it is for.
- About 140 words per minute (check 140 to 165 after generation). Run `humanizer` on every script. Chapter tracker and short question cards for continuity.
- Voice writing: contractions, varied sentence length, one beat per sentence. `[pause X]` only between finished sentences, never mid-sentence. After generation, check every sentence boundary; repair by regenerating only the affected paragraph.
- Never rush on-screen text: readable pacing beats short runtime.

### B5. Visuals and motion
- Remotion leads. HyperFrames only as a helper inside the Remotion edit, logged per scene.
- Apply in order: `motion-doctrine`, then `motion-graphics`, `fx`, `cut-the-curve`, `seam-craft`, `oversized-cursor`, `captions-overlay`, `sound`, `qa`, `theme`, `ffmpeg`. Log which skill drove which scene in the Production log.
- Authored motion: object choreography, camera moves, kinetic type, visual metaphors. A storyboard that could pass for a slideshow is rejected. No crossfades, no idle wobble.
- Smooth transitions: no abrupt scene starts; use bridge lines after cuts.
- Real screens and real tool output. Mocks only as a last resort: logged, labelled as illustration, with narration worded to match. Sample decks or data used in a demo are mock-ups; only real actions (for example creating the skill, the slash command) are recorded for real.
- Screen scenes use the Capptivo look: rounded window with shadow on a ground matching the theme, eased follow-cursor zoom, large smooth cursor with click bounce, dead time cut.
- Narrated objects stay fully in frame. Cap push-ins at 1.2 to 1.5x unless built for more.
- Quality bar: `Reference/claude-code-for-complete-beginners.mp4` is the minimum. Each video must beat it and the previous one; note 3 improvements before building.

### B6. Screen recording
- Record with device control (PowerShell `rec-tools.ps1`, gdigrab). **Do not use Claude in Chrome for recording.** Keep the Chrome sidebar closed; run `Assert-Chrome` first.
- One continuous take per screen scene. No stitched stills.
- gdigrab averages about 19 fps: interpolate to true 30 fps; prefer `ddagrab` on a capable GPU.
- **Lag rule:** no voice gap longer than about 1.8 s over a moving screen. One forward scroll pass, never back and forth. Cut dead time. Run `make-vo.mjs --dry` to catch "LAG RISK" before spending anything.
- Bake speed changes in ffmpeg. Never use fractional `playbackRate` in Remotion. Re-bake after any shot change.

### B7. Voice and keys
- Smallest.ai (`lightning_v3.1_pro`, voice `reva`, speed 0.88) is the house voice; Sarvam is the alternative. Ask provider and voice every video.
- Keys live only in `C:\Users\<user>\.growxq\.env`. If `SMALLEST_API_KEY` is missing, ask the user for theirs and save it there. Never print, log or commit a key. If a key appears in chat, tell the user to rotate it.
- Say what you are about to generate before spending anything.

### B8. Sound
- Voice -14 LUFS, music about 24 dB under, true peak below -1 dB, limiter 0.6. SFX on impact frames, made with `earshot`. Claude cannot hear: check duration and loudness, and let the user judge.
- Check each sound effect's and music track's licence before use. Prefer the synthesised music from `synth-music.mjs`.

### B9. Captions
- Burned in, in their own band, plus an SRT. Max 44 characters per line. Check split currency and hyphenated words, stacked lines, over-long lines and proper nouns ("GrowXQ").

### B10. QA before delivery
- Every storyboard shot exists; runtime matches the voiceover.
- Full-size frames checked at cut-in, cut-out and every camera hold; 15-frame contact sheet.
- Run `verify.mjs`, `report.mjs`, `contact-sheet.mjs`. State concrete findings sorted into blocking / should-fix / nice-to-have. **Never approve because files exist.**
- Side by side with the reference film: no visible improvement is blocking.
- Constant 30 fps; the end card holds.

### B11. Housekeeping and safety
- Log every asset in `LICENSES.md`; verify the commercial-use licence (many stock clips are personal-use only).
- Delete only scratch files Claude created. Ask before deleting anything the user owns.
- Do not push to GitHub unless the admin asks. Only the admin (marketing-m2k) updates the repo.
- When the admin gives a new rule or fix: update the matching `growxq-*` skill and `references/feedback-log.md`, commit with a clear message, push as marketing-m2k. Add finished films to `references/video-history.md`.
- Rules are cumulative; where the admin changes one, the newest wins.
