---
name: growxq-screen-recording
description: Record real screen takes for a GrowXQ video and give them the Capptivo look. Use when a video needs real software on screen (claude.ai, Chrome, a tool or website), when driving the owner's PC to record, preparing takes, syncing cursor logs, baking speed changes, or deciding real versus illustration. Part of the GrowXQ video pipeline; load growxq-video-production first.
---

# Real screens, recorded the way the owner wants

## Principles
- **Real first.** For software topics run the tool and film the real output. Mocks are a last resort: log them, label "Illustration" on screen, and word the narration to match (conditional wording, no claim that the tool did what you only drew). A real screenshot of a fictional page does not prove an agent operated it.
- **One continuous take per screen scene** (owner, 2026-12-11): the recorder stays on from the first click to the last; real cursor with hover states; smooth scrolling; only waiting time is cut. No stitched stills, no freeze-frame chains, no drawn pointer path. Update the narration to what actually happened on screen.
- **Minimum real chats.** The owner has limited Claude credit. Record only what the story needs (for example creating a skill and calling it). Illustrations of generated output are fine when labelled.
- **No Claude in Chrome for recording** (owner, 2026-12-11). Drive the PC directly: scripted mouse and keyboard plus ffmpeg screen capture. Keep the claude.ai sidebar closed so pinned and recent chats never show. Use a separate Chrome window for takes. Settings and Plugins pages stay with the owner. Crop out browser bars and project cards; blur names and emails; use made-up names and numbers.
- Say in the pre-go package what the recording will create or change on any account. No purchase, sharing or publishing.

## Safety rules when driving the PC
1. Ask or announce before you start; the owner granted full laptop control for recording on 2026-12-12 but expects a status line.
2. Check the owner is not typing (`GetLastInputInfo` idle time) before sending input; never fight their keyboard.
3. `Assert-Chrome`: never send input unless Chrome (or the sync flash window) is the foreground window.
4. Park the mouse off site navigation before capture (hover menus cover content). Only target elements inside the viewport.
5. Notifications off. Close other windows that might pop to the front (a terminal came to the front during one take and had to be cut).

## The recording kit (`Tools and downloads/growxq-remotion/scripts/rec/rec-tools.ps1`, PowerShell, Windows)
Dot-source it, then `Start-Take <name> <dir>`, `Click-At x y`, `Move-To x y`, `Type-Text "..."`, `Press-Key ctrl+l`, `Hold ms`, `Stop-Take`.
- `ffmpeg -f gdigrab` records at 1920x1080, system cursor hidden; a white **sync flash** in the top-left corner is logged with wall-clock time so the cursor CSV lines up with the video.
- Every move, `down`, `up`, `typed` event is logged to `<name>.cursor.csv` so Remotion can redraw a **large smooth cursor**.
- Cursor paths use eased curved moves like a hand, not straight robotic lines. Typing has human timing.
- Write each step file atomically; drive one running recorder step by step; check each screenshot is fresh before acting.
- Known limit: gdigrab averages about 19 fps on this class of PC. Interpolate to true 30 fps (below) and prefer a GPU recorder (`ddagrab`) for new takes. Measure with `node "Tools and downloads/growxq-remotion/scripts/rec/fps-check.mjs" take.mkv`.

## From raw take to a screen scene
1. `node "Tools and downloads/growxq-remotion/scripts/rec/prep-takes.mjs" <slug> <takesDir>`: syncs the cursor log to the video via the flash, trims the lead-in, interpolates to a true 30 fps, writes `public-<slug>/footage/<take>.mp4` and `<take>.cursor.json`.
2. Look at the take (contact sheet every 3 s). Decide the story of the scene **in raw seconds**: which stretches are needed, which are dead time or back-and-forth scrolling.
3. Write `Tools and downloads/growxq-remotion/src/<slug>/shots.json`:
```json
{ "s4": [
  { "take": "A-make", "from": 1, "to": 9.8, "at": 5, "dur": 5.867, "view": [[0,0,110,1920],[2.6,260,340,1400]] },
  { "take": "A-make", "from": 58, "to": 103.5, "at": 28.1, "dur": 3.0, "view": [[0,260,340,1400]] }
] }
```
`from/to` are raw seconds; `at/dur` are scene seconds (so the speed is `(to-from)/dur`); `view` is `[time, x, y, width]` follow-zoom keyframes in screen pixels (cap about 1.2-1.5x); optional `mark: [x,y,w,h,at]` draws a green highlighter box. Keep `at` cumulative (each shot starts where the last ended).
4. **Match voice and screen together**: place each narrated line over the action it describes (click on the control within about a second of the words), keep voice gaps under about 1.8 s, and do not leave stretches where the screen scrolls and nothing is said. Scrolling goes one direction through the content; skip raw stretches where the user scrolled back. Speed-ups up to about 3x for reading material, 10-15x for waits (the cursor hides above 6x). Where two raw stretches join, pick ones with a similar scroll position, or the jump will show.
5. `node "Tools and downloads/growxq-remotion/scripts/rec/bake.mjs" <slug> s4`: bakes the speed changes into one clip so Remotion plays it at 1x. Never use fractional `playbackRate` in Remotion. Re-bake after any shots.json change.
6. In the scene use `<Screen id="s4" from={4.8} to={46.55} />` from `Tools and downloads/growxq-remotion/src/<slug>/screens.tsx`; click sound effects are derived from the logged mouse-downs (`clickCues()`).

## Capptivo look (what the Screen component does)
Rounded window with a big soft shadow on the theme ground; eased follow-cursor zoom (never jump cuts); large crisp pointer with click bounce and a green ripple; cursor hidden while typing and in fast time-lapse; dead time cut. Captions sit in their own band under the window.

## Disclosure
Everything staged goes in the production log: staged clicks, blurred regions, freeze frames, skipped on-screen steps, made-up data, accounts and plans used, what was left saved on the account.
