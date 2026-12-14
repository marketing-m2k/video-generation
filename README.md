# GrowXQ video generation

A complete, repeatable way to make GrowXQ learning videos with Claude Code: simple explainers of tech and AI for professionals who are experts in their own field (mainly finance, tax and legal) and new to technology.

Clone this repo, open it in Claude Code, and ask for a video. Claude loads the project skills in `.claude/skills/` and produces the video the way the GrowXQ owner's team has approved: research, hooks, script, storyboard, a pre-go package to approve, voice, real recordings, Remotion motion graphics, sound, QA, and delivery in reviewable parts. It stops at the owner's gates and never publishes anything on its own.

## What is in here
| Path | What |
|---|---|
| `CLAUDE.md` | Auto-loaded instructions: use the skills, the short rules |
| `.claude/skills/growxq-video-production/` | **Master skill**: roles, gates, 13-step pipeline, spec, plus `references/` (merged rules, pipeline, brand, lessons, owner/team feedback log, history of every video, skills map, templates) |
| `.claude/skills/growxq-voice-script/` | Hooks, script writing, voice provider choice, auditions, generation, gap timing |
| `.claude/skills/growxq-screen-recording/` | Real one-take screen recording, Capptivo look, shots and baking |
| `.claude/skills/growxq-remotion-build/` | Remotion engine, scenes, parts, assembly, sound mix |
| `.claude/skills/growxq-video-qa/` | Mechanical checks, frame review, packaging, delivery |
| `kit/` | The working code: Remotion film engine (`src/lib`), project template (`src/_template`), scripts for voice, parts, finishing, recording, QA, music synthesis, sound effects |
| `brand/` | Official GrowXQ brand sheet and logos (from growxq.com/brand) |
| `examples/` | Source and logs of the four earlier films and the original rule files, as reference patterns (paths inside are the original author's machine) |

## Prerequisites
- Claude Code, Node 20+, `ffmpeg` and `ffprobe` on PATH.
- Windows PowerShell and Chrome only if you record screens (`kit/scripts/rec/rec-tools.ps1`).
- Skills Claude applies while building (install them in Claude Code; if one is missing Claude does the job by hand and says so): `motion-doctrine`, `motion-graphics`, `fx`, `cut-the-curve`, `seam-craft`, `oversized-cursor`, `captions-overlay`, `sound`, `qa`, `theme`, `ffmpeg`, `humanizer`, `hook-forge`, `remotion-best-practices`, `video-shotcraft` (from the Edit Kit and marketplace plugins). See `.claude/skills/growxq-video-production/references/skills-map.md`.
- `earshot` for sound effects: https://github.com/Leonxlnx/earshot (used at commit 7a7f7c5 without the optional listening or LLM extras).
- A voice account: Smallest.ai and/or Sarvam. Put keys in `~/.growxq/.env` (see `.env.example`). **Keys never go in this repo or in chat.**
- The owner's quality-bar film `Reference/claude-code-for-complete-beginners.mp4` (not stored here; ask the owner for it) for the side-by-side QA.

## First run
```
cd kit
npm install
node scripts/synth-music.mjs                           # local music, no licence issue
node scripts/new-project.mjs my-video "My video"
node scripts/make-vo.mjs my-video --dry                # free, silent timing check
node scripts/parts.mjs my-video render all             # needs GROWXQ_FINAL or writes to ./Final files
```
Then, in Claude Code, just ask: "Make a GrowXQ video about <topic>."

## Keeping the knowledge current
When the owner or the team gives a correction or approval, add a line to `.claude/skills/growxq-video-production/references/feedback-log.md` and, if it is a standing rule, to `references/rules.md`. New lessons go to `references/lessons.md`; each finished film to `references/video-history.md`. Commit these so every teammate's Claude learns them.

## Status of tested parts
Tested: the template builds, type-checks, renders per-scene parts, assembles, mixes and passes the mechanical QA script with silent placeholder audio (a silent film correctly fails the loudness check). Written from the original working scripts but not re-run here: voice generation with real keys (Smallest.ai code is the one used for four films; the Sarvam call is the one used for "What is a skill?"), the PowerShell recorder (Windows only), and the prep/bake scripts on a fresh take.
