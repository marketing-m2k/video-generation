# GrowXQ video generation

Clone this folder, run `setup.ps1`, open it in Claude Code and ask for a video. Claude follows `CLAUDE.md` and the `growxq-video-production` skill.

The folders match the owner's working folders, so paths land where they should:

| Folder | What goes in it |
|---|---|
| `Reference/` | Reference films only (not stored in the repo, see its README) (quality bar: `claude-code-for-complete-beginners.mp4`). Study, never reuse. |
| `Final files/<video>/` | Finished mp4 (kept local, not in git), SRT, thumbnail, Production log, LICENSES, `QA/` (15-frame contact sheet + measured report) and `Parts/` (per-scene review renders) |
| `Raw footage/` | Screen-recording takes (`<video>-takes/`). Large; kept local, not committed. |
| `Brand assets/` | `BRAND.md` and logos |
| `Tools and downloads/growxq-remotion` | The Remotion engine: `src/lib`, `src/_template`, earlier films' source, scripts, sound effects |
| `Tools and downloads/video-shotcraft`, `remotion-best-practices`, `remotion-reel-skill`, `brag-slim` | Skills and templates, also installed in `.claude/skills` |
| `Tools and downloads/earshot`, `hyperframes` | Sound-effect maker and HyperFrames, installed by `setup.ps1` |
| `Tools and downloads/voice` | `smallest.mjs`, the Smallest.ai helper |
| `Tools and downloads/owner-rules` | The owner's original rule files |
| `.claude/skills` | All ~47 skills: the four `growxq-*` skills plus the Edit Kit, motion, caption, sound, QA and style skills |

API keys live in `C:\Users\<you>\.growxq\.env` (`SMALLEST_API_KEY`, `SARVAM_API_KEY`), never in this repo. Nothing is published or sent without the owner's OK.

Windows is needed for screen recording (`rec-tools.ps1`). Not yet tested end to end: real voice generation with keys, the recorder, and prep/bake on a new take.
