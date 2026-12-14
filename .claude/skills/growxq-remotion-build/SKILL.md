---
name: growxq-remotion-build
description: Build, render, assemble and sound-mix a GrowXQ video in Remotion using this repository's kit. Use when creating a new video project, writing scene components, setting timing, adding captions, rendering per-scene parts, joining parts, mixing music and sound effects, or fixing a named part after review. Part of the GrowXQ video pipeline; load growxq-video-production first and only build after the owner's GO.
---

# Remotion build

Remotion leads. HyperFrames may improve animation inside the Remotion edit but is never used alone, and its use is logged per scene (so far it has not been used). Before writing Remotion code, load `remotion-best-practices`. Before any animation, load `motion-doctrine` and apply it (then `motion-graphics`, `fx`, `cut-the-curve`, `seam-craft`, `oversized-cursor`, `captions-overlay`, `sound`, `theme`, `ffmpeg` as the scene needs). Name a skill in the log only if you applied it.

## Set up (once per machine)
```
cd "Tools and downloads/growxq-remotion" && npm install
node scripts/synth-music.mjs        # synthesises Tools and downloads/growxq-remotion/public/music pack/upbeat.wav (about 80 s, no licence issue)
```
Needs Node 20+, `ffmpeg` and `ffprobe` on PATH. Keys and `GROWXQ_FINAL` as in `.env.example` (keys outside the repo).

## Start a video
```
node "Tools and downloads/growxq-remotion/scripts/new-project.mjs" <slug> "Title"      # copies Tools and downloads/growxq-remotion/src/_template -> Tools and downloads/growxq-remotion/src/<slug>, creates Tools and downloads/growxq-remotion/public-<slug>/
```
Project files (`Tools and downloads/growxq-remotion/src/<slug>/`): `script.json` (voice), `config.json` (title, theme, per-scene `pre` and `tail` seconds, chapter tracker), `scenes.tsx` (one component per scene, exported S1..SN), `screens.tsx` + `shots.json` (real screen scenes), `index.tsx` (registers the film). `public-<slug>/` holds `vo/` (generated), `sfx/`, `footage/` (baked clips and cursor logs), logos.

## Timing comes from the voice, nothing else
`vo/vo-timing.json` gives each scene `total`, sentence `starts`, `lens`, `text`. Scene length = `pre + total + tail`. In a scene component read starts with `ST(n)` and place every object relative to them, so changing a voice gap automatically re-times the visuals. The storyboard total must equal the voice length. `make-vo.mjs --dry` gives you real timing before any spend.

## Film engine (`Tools and downloads/growxq-remotion/src/lib/film.tsx`, `buildFilm`)
- One composition `Film` plus `Part1..PartN` (one per scene) so a single scene can be rendered and reviewed.
- **Scene changes are push slides** (18 frames, ease in-out cubic, old page slides out as the new one slides in): no cut, no crossfade. Each scene starts `pre` seconds (about 0.4) before its voice, holds `tail` seconds (0.8; longer where a screen window must finish or an end card must hold, 3.6) after it. The page is frozen at frame 0 during `pre` so nothing starts abruptly.
- Chrome: logo top left, chapter pills top right (hidden before the end card). Captions: an overlay in their own bottom band, balanced lines of at most 44 characters (`lib/captions.js`, shared with the SRT writer), caption box colours follow the theme.
- Audio: each scene's voice file on its own `Sequence`; SFX cues `[scene, seconds, 'pop', volume]` against files in `public-<slug>/sfx` (`whoosh`, `click`, `pop`, `tick`, `success` made with earshot); a whoosh at every scene push is added automatically.
- Theme: `'dark'` (ink ground, paper text) or `'light'` (paper ground, ink text). Vary it between videos; propose it in the pre-go package.
- Entry file must contain `registerRoot(buildFilm({...}).Root)` (Remotion checks).

## Building blocks (`Tools and downloads/growxq-remotion/src/lib`)
`ui.tsx` (colours `C`, fonts, easing `back/out4/inOut`, `useT()`, `Cursor`, `Check`, `Folder`, `card`), `blocks.tsx` (`Abs`, `Pop`, `pill`, `Tick`, `Social`), `screen.tsx` (`makeScreen` -> `Screen`, `clickCues`). These are starting points. The quality bar is **authored motion**, not card pop-ups: object choreography, camera moves, kinetic type, visual metaphors that explain the narration, a real-screen treatment. The PPT film's graphic scenes were called plainer than the reference: do better. Look at `Tools and downloads/growxq-remotion/src/*/scenes.tsx` for patterns that worked (tile that fills, strip folding into a card, lanes with a reset loop, gather-into-logo end card).

Rules while building: no crossfades, no idle wobble (motion performs or stops), hold text 2.5-3 s after it settles, narrated objects stay fully inside the frame, push-ins capped at 1.2-1.5x, set `fontVariantNumeric: 'lining-nums'` on serif numbers, never name a CSS font-family `Serif`/`Sans-serif`/`Monospace`, wrap a component that calls `useCurrentFrame()` in a `Sequence` when embedding it in a long film.

## End card (standard)
Logo, "Follow GrowXQ for the next lesson", then Instagram, LinkedIn, YouTube glyphs (`Social`) fading up one by one. Template S4 in `_template/scenes.tsx` is the pattern. Account links go in the description. Music continues underneath and the card holds.

## Render and review
```
node "Tools and downloads/growxq-remotion/scripts/parts.mjs" <slug> render 4        # one part -> Final files/<slug>/Parts/part4.mp4
node "Tools and downloads/growxq-remotion/scripts/parts.mjs" <slug> render all
node "Tools and downloads/growxq-remotion/scripts/parts.mjs" <slug> assemble        # only after the owner says GO: join, mix, srt
```
Use `npx remotion still src/<slug>/index.tsx Part4 out.png --frame=250 --public-dir public-<slug>` to check single frames (about 10 s each; batch them). Hand the owner **parts first**; they send timestamped comments (mm:ss in the joined film, or per part).

## Sound and mix (`finish.mjs`, run by `assemble`)
Voice raised to about -13 LUFS before the limiter, music about 24 dB under (music normalised to -38 LUFS), 15 kHz low-pass, limiter 0.6 (true peak about -2.8 dB; the target is below -1 dB), AAC 192k 48 kHz. Result about -14 LUFS (13.5 to 14.5 is fine). Music must not stop under the end card. Outputs `Final files/<slug>/<title>.mp4` and `.srt` from the same caption timing as the burned-in captions. Sound effects: make them with `earshot`, on impact frames, about -17 dB; you cannot hear them: report durations and peaks, the owner judges.

## Fixing a named part
Convert the owner's timestamp to part-relative time: part start = sum of earlier `pre + total + tail`; voice time = timestamp - part start - pre. Find the cause (usually a long voice gap, dead scroll, abrupt join), fix voice gaps with `make-vo.mjs <slug> <scene>` (free with the cache) and shots with `shots.json` + `bake.mjs`, re-render only that part, then re-assemble when told. Keep the previous cut until the owner approves (`Parts - before review N`).

## Housekeeping
Delete scratch frames and test renders you made. Keep finals, parts, used assets, `LICENSES.md`, the production log. Constant 30 fps after concatenation (the assemble step re-encodes). Never leave outputs in `Tools and downloads/growxq-remotion/`.
