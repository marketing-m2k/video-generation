---
name: growxq-video-qa
description: Quality-check and package a GrowXQ video before delivery. Use when reviewing a cut, running the pre-render checklist, doing frame review and contact sheets, comparing against the reference film, sorting findings into blocking/should-fix/nice-to-have, writing the production log, title copy, thumbnail, SRT and the timecoded plan table. Part of the GrowXQ video pipeline; load growxq-video-production first.
---

# QA and delivery

Never approve because files exist. State concrete findings with numbers and frames. A QA tool call (or a sub-agent's "no issues") is not a review until you have looked at full-size frames and written down what you saw.

## 1. Mechanical checks
```
node "Tools and downloads/growxq-remotion/scripts/qa/verify.mjs" <slug> "<final.mp4>" "<final.srt>"
```
Checks: 1920x1080; constant 30 fps (`r_frame_rate` = `avg_frame_rate` = 30/1); runtime equals the voice timeline; loudness about -14 LUFS; true peak below -1 dB; music still present in the last 5 s (end card); no voice gap over 1.8 s; SRT has no split currency or hyphen words, no line over 44 characters, GrowXQ spelled correctly. Any FAIL is blocking.
Also run `Tools and downloads/growxq-remotion/scripts/rec/fps-check.mjs` on screen takes (distinct frames per second, video stream only) when smoothness is in question.

## 2. Frame review (you, not a tool)
```
node "Tools and downloads/growxq-remotion/scripts/qa/contact-sheet.mjs" "<final.mp4>" <outDir> "[boundary seconds...]"
```
Produces a 15-frame contact sheet and full-size cut-out and cut-in frames at every scene boundary. Open them at full size (the `Read` tool shows images) and check, writing a finding for each:
- every storyboard shot exists, runtime matches;
- **cut-in and cut-out frames** of every shot and every camera hold (55% keyframes miss problems at shot ends);
- narrated objects fully in frame with margin; text not in the caption band; push-ins within 1.2-1.5x;
- no clipped characters, no overlapping badges at window edges (the "Tax ID left blank" badge touching the edge was a real finding), no stacked caption lines;
- screen scenes: real cursor, no lag, no back-and-forth scrolling, click lands on the control as the words say it, no flash or overlay glitch frames;
- scene changes are pushes, no crossfade, no abrupt start;
- end card holds, logo rules respected (right version for the ground, not stretched, clear space), social glyphs present, music continues;
- captions: GrowXQ, currency, hyphens, line length, no cue straddling a cut.

## 3. Reference comparison
Open `Reference/claude-code-for-complete-beginners.mp4` and the previous GrowXQ film. State in writing where this film is **visibly better** (the 3 improvements promised in the pre-go package). "No visible improvement", or a storyboard that could pass for a slideshow, is **blocking**.

## 4. Findings format
```
Blocking:        <finding, frame/time, fix>
Should fix:      ...
Nice to have:    ...
Not checked:     (say so: e.g. voice and SFX are judged by the owner by ear)
```
Fix blockers (max 3 revision loops). A rejected cut restarts at research/script/storyboard.

## 5. Honesty checks (these caused rejections)
- Every skill named in the log was actually loaded and applied.
- Every real/illustration label is true; narration wording matches what is real.
- Claims about the product (offer terms, "free", "coming soon" features, checkout totals, plan requirements) are checked against the live source and sourced.
- Sound effects were made fresh with earshot (not reused and relabelled); licences checked; `LICENSES.md` written.
- Disclosures written: staged clicks, blurred areas, freeze frames, made-up data, accounts changed.

## 6. Packaging and delivery
- Title copy: two options (plain benefit, no code-speak). Thumbnail when asked or at packaging (GrowXQ brand, big readable text).
- SRT matches the burned-in captions.
- Production log from `.claude/skills/growxq-video-production/references/templates/production-log.md` with the **timecoded plan table**.
- Deliver to `Final files/<name>/`: final mp4, srt, `Parts/`, `LICENSES.md`, production log. Show the plan table and the findings in chat.
- **Never publish, upload, post or send.** Ask first; say what would go where.
