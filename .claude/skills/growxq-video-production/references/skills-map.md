# Skills map: which skill drives what

These skills are installed in the owner's Claude Code (several come from the Edit Kit plugin). If one is missing on your machine, do the described job by hand using the principle in the right column and say so in the log. Never write that you used a skill you did not load.

| Moment | Skill | What it must change in the work |
|---|---|---|
| Before any animation | `motion-doctrine` (FIRST) | One continuous camera feel across scenes. How you exit decides how you enter (vector law). The film has a current. Cut mid-motion. No crossfades. No idle wobble. Stillness before the climax. |
| Scene design | `motion-graphics`, `fx` | Kinetic type, count-ups, object choreography. Use their timing and design doctrine, translated into Remotion components (they are HyperFrames-flavoured). |
| Scene joins | `cut-the-curve`, `seam-craft` | Velocity-matched seams (zoom-through, waterfall cut, push). Render-correctness at scene boundaries. Their verifier scripts check HyperFrames/GSAP projects; say so if you do not run them. |
| Screen scenes | `oversized-cursor` | Large macOS-style cursor, off-screen entry, tip-targeting, click tap that ignites the next beat, hide when idle. |
| Camera | `camera-arc` | Only when a flat clip needs a 3D arc. |
| Captions | `captions-overlay`, `embedded-captions` | Captions are an overlay, never a reserved band you shift content up to avoid; drop / rail / embed model. |
| Sound | `sound` + `earshot` | SFX exactly on impact frames about -17 dB, very soft music, voice -14 LUFS. Make effects with `earshot` (`earshot make "a soft success sound" -o success.wav`, from github.com/Leonxlnx/earshot, commit 7a7f7c5, no LLM extras). You cannot hear them: check duration and loudness, owner judges. |
| Colour and type | `theme` | GrowXQ brand kit (never invent colours). |
| QA | `qa` | Format, loudness, SFX sync, frame-by-frame visual check. |
| Encoding | `ffmpeg` | Constant 30 fps, loudness, concat without gaps, baking speed changes. |
| Script | `humanizer` (every script), `hook-forge` (3 hooks) | Remove AI tells; hook options across psychological angles. |
| Remotion code | `remotion-best-practices` (+ `Tools and downloads/growxq-remotion/src/lib`) | Sequencing, audio, captions, fonts, transitions rules. |
| Shot planning | `video-shotcraft` | Shot cards and SFX planning with Remotion. Overridden by these rules: keep the GO gate, GrowXQ look, no publish tool, skip author promotion; check licences. |
| Launch films | `brag`, `product-launch-video`, `saas` | Only for launch/promo films; still under the GO gate and brand rules. |
| Cards and thumbnails | `frontend-design`, `canva` skills if available | Distinctive designs; thumbnails at packaging. |
| Slides | never `.pptx` skills for video work | |

HyperFrames (installed from npm, `hyperframes@0.10.23`, telemetry off): may improve animation inside a Remotion edit, never alone; its `publish`, `share` and `cloud` commands send content out and need the owner's OK. List per scene where it was used. So far no film used it.
