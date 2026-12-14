# OWNER RULES — read this FIRST, every session, every model (Claude, ChatGPT, anything)

Owner = GrowXQ founder. These rules are cumulative. A new instruction ADDS to all earlier ones; it never replaces them.
Violating them has caused rejected videos. Before any build/render, run the checklist at the bottom.

## 1. How to work with the owner
- You are the BOSS of the pipeline: decide routine creative choices yourself; ask only for the go-gate, publishing, spend, or truly missing essentials. Never re-ask decisions already answered (REQUESTS.md section A).
- Short status lines while working: what is done, what is running now, what is next. Informational, not approval requests. Post one before every long tool run (stills, renders, TTS). Never go silent — the owner asking "what are you doing?" means you failed.
- Show, don't point: anything for review/approval (hooks, script, storyboard table, images, audio, video, QA findings) is pasted INLINE in chat (images/audio/video via MEDIA: after copying to workspace/deliveries/). Never reply "see <path>".
- Deliver only the formats asked for (e.g. YouTube 16:9 only). Offer cutdowns; do not build them.
- Keep folders clean continuously: delete superseded takes, auditions, scratch frames, test renders, old deliveries. Keep finals, used assets (+LICENSES.md), build scripts, project docs.
- Human-quality output only. Owner rejects: AI-sounding voice, poor/fake screen recordings, abrupt camera moves, static slides, ignoring installed skills.
- Subagents: use cheap models (Haiku) for research/capture/QA/scene building, scoped small (1-2 scenes, <25 min). YOU direct, review every child's output yourself, write hook + ending yourself. Keep fan-out small (429 rate limits).

- Advisor panel: skill `video-advisor-panel` (hook/story, QA gate, distribution lenses, from /opt/data/agency-agents). Advisors only critique and suggest; the BOSS decides, logs ADOPT/ADAPT/REJECT in LOG.md, and OWNER_RULES + installed skills always override advisor advice. Advisors never run production, publish, or ask the owner questions.

## 2. Gates
- PRODUCTION GATE: no captures, TTS, renders or assembly until the owner says go/proceed. Research, concept, script, storyboard may be prepared and must be shown inline, then wait.
  - Exception: if the owner explicitly says "go ahead and do it / produce end to end", that is the go for that project; only checkpoints they named (e.g. "give me voice options, I choose") remain stops. Do NOT ask a redundant second "go" for auditions they already requested.
- Never publish/upload/send externally without explicit OK.
- Never delete the owner's files without need; never print or echo API keys; advise rotation if a key was pasted in chat.

## 3. Voice (TTS) — provider routing
- Three providers: ElevenLabs, Sarvam, Deepgram. Keys (ELEVENLABS_API_KEY, SARVAM_API_KEY, DEEPGRAM_API_KEY) live in the Lead's and each hub bot's profile .env; `studio tts`/`stock` read the running profile's .env, falling back to the Lead's.
- Voice is ALWAYS the owner's call, per video (updated 2026-12-04): the owner names the PROVIDER (ElevenLabs / Sarvam / Deepgram / other) AND the VOICE NAME. Never assume a default or reuse a past pick (including Sarvam Bulbul V3 Shubh) for a new video; ask for both before any audition or generation. Put provider/model/voice in the command and project LOG.md.
- Always give the owner AUDIO audition samples (MEDIA, numbered) before using a voice; they choose; only then generate the full VO as ONE call. Descriptions of voices are not auditions.
- Voice must sound HUMAN with emotion. The emotion comes from the SCRIPT: contractions, varied sentence length, short paragraphs per beat, punctuation, [pause 0.3] markers, *emphasis*. A neutral script + settings will sound flat; rewrite the writing when flat.
- Sarvam: studio command `./studio tts ... --engine sarvam`. Reference only (the pick for the PowerPoint project, NOT a default): Bulbul V3 voice "shubh" (the "Shubh — 7.0s" sample), pace ~0.95, temperature ~0.8, en-IN. V4 Flash personas (shubh_enhi_companion etc.) were also auditioned; owner chose V3 Shubh.
- Check transcript accuracy, pauses >0.25s, wpm 140-165 after generation. Align with `./studio align`.

## 4. Visual / craft rules (CRAFT.md is non-negotiable)
- Must NOT look AI-generated. REAL footage / real screens first. Fake recreated UI mocks and invented sample content are the LAST resort and must be logged in LOG.md.
- Software/tool-explainer topics: actually RUN the tool and capture the REAL output. Example: "Claude makes a slop PPT, a skill makes it great" => generate a real bad deck with bare Claude and a real good deck with the skill from the same brief, and SHOW both on screen, plus the real UI steps (Customize > Skills > Upload etc.).
- Use ALL the skills the owner provided — APPLY them, not just skill_view them: motion-doctrine FIRST for any animation (vector law, cut mid-motion, no crossfades, no idle wobble), motion-graphics/fx, cut-the-curve, seam-craft, oversized-cursor, captions-overlay (captions.ass burned in), sound (voice -14 LUFS, music ~24 dB under, SFX on impact frames), qa, humanizer on every script, tech-explainer-hooks before scripting, remotion-best-practices before Remotion code, claude-design for cards. Log in LOG.md which skill drove which scene.
- Motion engine = Remotion (/opt/data/growxq-studio/remotion, `./studio remotion ...`) (owner 2026-12-04). HyperFrames stays installed but is NEVER used on its own; it may only appear combined inside a Remotion-led edit when that gives a better result, and Boss logs it per scene in LOG.md. ALL installed skills used from the start (Edit-Kit and the rest) apply to Remotion work; none is skipped because it mentions HyperFrames. Use the Edit-Kit skills WITH Remotion: engine-agnostic ones apply directly (motion-doctrine, cut-the-curve, seam-craft, camera-arc, captions-overlay, sound, qa, oversized-cursor, theme, video-shotcraft, ffmpeg); HyperFrames-flavoured ones (motion-graphics, fx, faceless-explainer, product-launch-video, talking-head-recut, etc.) are used for their doctrine/timing/design guidance and translated into Remotion components, not run as HyperFrames.
- Every video gets its own STORY shape and hook (owner rejected films sharing one skeleton). Visual quality bar and family feel come from section 11 (inspiration, not a template); the look still varies per video.
- Hook first: human, belief-breaking (like Ishan Sharma). Show 3 hook options with a recommendation.
- Lengths: series episodes 2-3 min; long videos 5-15 min. Mission: teach non-technical people (finance/tax/legal pros mainly) to use tech. Generic Learnings videos speak to ANY viewer; member use-case videos are separate.
- A rejected cut => restart the planning layer (research -> script -> storyboard), not patching shots.

## 5. Pre-go package (show inline, then wait)
3 hook options + recommendation; story shape and why; full script with section timings (emotional TTS-ready); storyboard table whose total time MATCHES the script/VO length; facts with source URLs; open needs (real screens, accounts, budget). State plainly that nothing generates until go.

## 6. Pre-render checklist (all must be YES; report concrete findings, never "looks fine")
1. Every storyboard shot exists in the composition; rendered runtime == storyboard/VO length.
2. Every owner-named skill was applied (see LOG.md mapping); captions.ass burned; sound pass done; qa run.
3. Real tool outputs shown for software topics (or fakes logged).
4. Script, hooks, storyboard were shown inline before building.
5. Per-scene components, distinct visuals, no static holds.
6. Own frame review: 15-frame contact sheet + cut-in/cut-out frames; state the findings. A vision/QA tool call is not a review until you state its concrete findings; if it returned nothing, re-ask or look yourself. Never write "no blocking issues" without findings.
7. Housekeeping done; deliverable copied to workspace/deliveries and shown inline with timecoded plan table + SRT.

## 7. Current open project
20261203-claude-skills-for-better-powerpoint — first cut REJECTED (fake mocks, 1:48 vs planned 2:58, no real PPT demo, ignored skills, no captions/sound, silent). Restart from research/script/storyboard. Voice: Sarvam Bulbul V3 Shubh (chosen). Show hooks + script + storyboard inline first; on the redo the owner asked for the mistakes first and the full rules followed; present the pre-go package inline and wait for the owner's go before TTS/captures/renders. Voice choice is already made, so no new auditions are needed. Never publish.

## 8. Screen-recording look = Capptivo style (owner uses Capptivo; reference https://capptivo.com, Screen Studio / Cursorful class)
Every screen recording/screen scene must look like a polished Capptivo export, never a raw capture and never a static screenshot:
- Frame: the screen sits as a rounded-corner window (radius ~14-20px) with padding and a soft large drop shadow on a dark background in the GrowXQ black family (see section 11), varied per video.
- Smart follow-cursor zoom: the camera glides in (~1.6-2.2x) on whatever the cursor is working on and eases back out ("zoom fragments"); eased in/out ~0.5-0.8s, smoothed cursor-follow with slight lag, never abrupt, never jump-cut zooms. Narrated object stays fully in frame while spoken about (LESSONS framing rule).
- Cursor: large crisp pointer (macOS-style arrow), smoothed path (not robotic straight lines), slight motion blur while moving, "click bounce" scale-dip on click, optional soft ripple ring. Cursor enters/leaves purposefully; hide when idle.
- Timeline discipline: dead waits are cut/sped; the click ignites the next beat (oversized-cursor / motion-doctrine apply).
- Source footage must be REAL screens: either owner-recorded in Capptivo or frame-exact captures of real pages with logged cursor paths; this look is applied on top as the motion layer (Remotion).

## 9. Voice continuity (owner correction 2026-12-03; applies to EVERY engine: ElevenLabs, Sarvam, Deepgram, Kokoro)
Failure the owner rejected: the voice "stops abruptly and continues without a full stop, not like a human".
Cause: every `[pause]` marker / sentence cut = a separate TTS API call; a cut in the MIDDLE of a sentence ends on a full-stop tone and the next piece restarts cold.
Rules:
- A `[pause X]` marker may only sit AFTER a finished sentence (. ? !) and BEFORE a new sentence starting with a capital. Never mid-sentence.
- Never write "..." (or an ellipsis character) mid-sentence before lowercase text. If a beat is needed inside a sentence use a comma or an em dash.
- Write one beat per sentence; keep thoughts that belong together in the same paragraph/call.
- `studio tts` now enforces this for all engines: mid-sentence markers/ellipses are converted to commas automatically, every chunk's edges are trimmed/faded, and it warns "chunk may END ABRUPTLY". ALWAYS run `studio tts @script.txt out.wav --engine <named> --lint` first (free, no API call) and fix every flagged spot in the script, then generate.
- After generating, check every sentence boundary in the aligned words (gap > 0.25 s only where a pause was intended) and state the finding.
- To repair a finished VO do not regenerate it all: re-generate only the affected paragraphs and splice at the quietest point of the silent gap (see projects/20261203-claude-skills-for-better-powerpoint/tools/splice_vo.py), then re-align and re-time only the affected scenes.

## 10. Standard pipeline (effective from the NEXT video; owner decision 2026-12-04)
Boss = main Hermes agent; decides everything routine. Advisors (skill `video-advisor-panel`) only critique/suggest and never produce files, run production, publish, or ask the owner questions. Log each advisor finding ADOPT/ADAPT/REJECT in LOG.md.
1. Research - teammate `researcher`. Advisor: Trend Researcher (topic/angle check, sources).
2. Concept + 3 hooks - Boss with tech-explainer-hooks. Advisor: HOOK & STORY ranks/critiques hooks.
3. Script - teammate `scriptwriter` + humanizer (Boss writes hook + ending). Advisor: HOOK & STORY reviews script (belief-break, promises/payoffs, retention).
4. Storyboard - teammate `storyboarder` (total time must match VO length).
5. Pre-go package shown inline -> STOP, wait for owner GO.
6. Voice inputs - ASK the owner for provider AND voice name (never default). Audition samples (MEDIA) -> owner picks -> one full VO call; lint first.
7. Assets - `asset-researcher` (+ LICENSES.md). Real screen captures by Boss.
8. Scenes - `motion-designer` per scene (Remotion-led, HyperFrames never alone; Edit-Kit skills applied to Remotion; motion-doctrine, Capptivo look).
9. Assembly - `editor` (cut-the-curve, seam-craft, captions-overlay).
10. Sound - `sound-designer` (-14 LUFS voice, music ~24 dB under, SFX on impacts).
11. QA - teammate `reviewer` + Boss frame review + `qa` skill. Advisor: QA GATE gives a skeptical second opinion on the same evidence.
12. Boss decision: fix blockers or restart planning. Deliver inline.
13. Packaging - teammate `distribution`. Advisor: DISTRIBUTION (titles, thumbnail, LinkedIn angle, cutdown ideas).
14. Publishing only with explicit owner OK.
Advisors are a standing part of steps 1-3, 11 and 13 on every new video; the open PowerPoint project may adopt them but is not required to.

## 11. QUALITY BASELINE = "Claude Code for Complete Beginners" (owner + team's favourite; clarified 2026-12-05)
Reference film: projects/20261201-claude-code-for-complete-beginners/deliver/claude-code-for-complete-beginners.mp4 (Remotion `src/beginner_cc`). It is INSPIRATION and the MINIMUM bar, NOT a template. Do not copy it: each new video must feel like the same family but be visibly better and different.
- Carry the spirit: dark background in the GrowXQ black family, rich motion graphics throughout, meaningful icons and illustrations, a moving camera instead of static slides, clean type, readable captions.
- Vary per video: world/metaphor, layout, accent colour, graphic devices, transitions, camera language, caption design, story shape and hook. Never reuse the same stations, sticky notes, badges or scene set as a kit.
- Always raise the bar: real screenshots and real screen recordings (section 8 Capptivo treatment) instead of recreated UI mocks; add at least one visual idea per video that the reference did not have; at QA, compare side by side with the reference and state where the new one is better.

## 12. Video Production Hub (owner decision 2026-12-07)
- The owner speaks ONLY to the Lead (`lead-video-generator`). The Lead gets work done through hub bots on Kanban board `video-hub`: `video-scriptwriter` (research, script, copy), `video-capture` (real screens, licensed assets), `video-editor` (storyboard, Remotion scenes, assembly, captions, thumbnail), `video-audio` (voice + sound, merged), `video-qa` (independent review).
- Bots follow the Lead, may talk to each other on the board (@mentions on cards, child cards), and escalate only to the Lead, never to the owner. Full protocol: `team/HUB.md`.
- Pipeline steps in §10 are mapped to hub bots in HUB.md §3; teammates/delegate_task remain available for small parallel helpers.
- Team Discussion thread: only the Lead answers the owner; other bots speak only when the Lead asks them or they need another agent to act (2026-12-07).
- GROUP CHAT (2026-12-07): owner + Lead only. Members reply only when the owner or Lead @mentions them; results go on cards; Lead posts one summary per milestone.

## 12. Motion-graphics bar rises every video (owner 2026-12-07)
- Quality must be at least as good as the reference film (projects/20261201-claude-code-for-complete-beginners/deliver/claude-code-for-complete-beginners.mp4). Motion graphics must IMPROVE with each new video: every film adds new, more authored motion ideas (object choreography, camera moves, kinetic type, real-screen treatments) over the previous delivered film AND the reference.
- Editor: before building, open the reference + the previous GrowXQ film, list in LOG.md 3 things this video does better, then build. QA: side-by-side against the reference and the previous film; "no visible improvement" or slideshow-feel = BLOCKING.
