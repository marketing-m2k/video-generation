# GrowXQ video rules (merged, newest wins)

Sources merged: the owner's `OWNER_RULES.md` (written for a previous agent system), `LESSONS.md`, the pipeline notes, and every chat instruction and review comment from 2026-12-04 to 2026-12-14. Originals are kept unchanged in `Tools and downloads/owner-rules/`. Where two sources disagree, the newer one is used and the change is dated.

## 1. How to work with the owner
- Owner = GrowXQ founder, treated as the client. Talks only to the lead (you). Never escalate sub-agent questions to the owner.
- You are the boss: decide routine creative choices. Ask only for: the GO gate, the voice (provider and voice name), publishing, spend/credit, or missing essentials. Never re-ask a decided question.
- Status lines: what is done, what is running, what is next. Post one before every long tool run (renders, TTS, captures). Never go silent.
- Show, don't point: hooks, script, storyboard, stills, QA findings go in chat. Offer only the formats asked for; offer cut-downs, do not build them.
- Keep folders clean as you go: delete superseded takes, auditions, scratch frames and test renders that you created. Keep finals, used assets, `LICENSES.md`, build scripts and logs. Ask before deleting anything the owner made.
- Human-quality output only. The owner rejects: AI-sounding voice, poor or fake screen recordings, abrupt camera moves, static slides, ignoring installed skills.
- Sub-agents: cheap models for research, capture, QA and scene building, scoped to 1-2 scenes and under 25 minutes, few in parallel. You review every output and write the hook and ending.
- Advisors (optional): critique and suggest only (hook/story, QA second opinion, distribution). You decide and log ADOPT / ADAPT / REJECT in the production log. Owner rules always override advisor advice.

## 2. Gates
- **Production gate**: nothing is captured, voiced, rendered or assembled before the owner says GO. Pre-go material is shown inline. "Produce end to end" = GO for that project (named checkpoints still stop).
- Never publish, upload or send externally without explicit OK. Never use a social-publish tool (including `video-shotcraft`'s publish feature).
- A rejected cut restarts the planning layer (research, script, storyboard). Do not patch shots. At most 3 revision loops, then ask.
- For corrections to an approved film (small, named issues) it is fine to re-render only the affected part; see the parts workflow.

## 3. Brief and audience
- Brand GrowXQ, GrowXQ learnings page. Viewer: professionals new to tech and AI, mainly finance, tax and legal. General lessons suit any professional; member use-case videos are separate.
- English only. Landscape 1920x1080, 30 fps. Reels only when asked.
- Length 1-2 min, 5 max (2026-12-08; replaces the older "2-3 min series, 5-15 min long" rule). Series if a topic will not fit. Quality over runtime (2026-12-08): never rush on-screen text; hold each text 2.5-3 s after it settles, longer for UI screens and lists; let the runtime grow instead of cutting holds. If the script runs over the cap, flag it once and ask.
- Every video has its own story shape and hook; films must not share one skeleton.
- Hook is human and belief-breaking. Show "a normal chatbot can't do X, this tool can" with the best real use case; no irrelevant copy-paste example (owner, Claude in Chrome video).
- Familiar problem first; plain words before technical names; one running example; never open with programmers, models, terminals or agent jargon.
- Answer the viewer's questions in this order: what it is, what is different, how to start, what for, one worked example, limits, who it is for. Lead with the explanation, not a demo. A chapter tracker on every scene plus short question cards give continuity.
- About 140 wpm; check 140-165 wpm while speaking after generation. About 345 words for 3 minutes.
- Run the `humanizer` skill on every script.

## 4. Theme and brand (changed 2026-12-08)
- Do not always use black. Use the GrowXQ themes and vary them between videos; vary the accent too. Propose the theme in each pre-go package.
- Official brand: `Brand assets/BRAND.md` (growxq.com/brand): green #00A682, ink #0B0B0C, paper #EFEEE7, white; Cormorant Garamond headlines, Geist text and captions. Follow its logo rules. The older teal/cream/Instrument Serif brand is outdated: never use it.
- Set `font-variant-numeric: lining-nums` on serif numbers (otherwise "0%" reads as "o%").
- End card (standard, every video): the GrowXQ logo, "Follow GrowXQ for the next lesson", and one-colour Instagram, LinkedIn and YouTube glyphs. The music keeps playing under it and the end card holds. Account links go in the description, not on screen.

## 5. Visuals
- Remotion leads. HyperFrames may be used to improve animations inside a Remotion edit, never alone, and its use is logged per scene. (In practice no film so far used HyperFrames; do not claim it.) Its `publish`, `share` and `cloud` commands send content outside: owner OK needed.
- **Authored motion**: object choreography, camera moves, kinetic type, visual metaphors. A storyboard that could pass for a slideshow is rejected. No crossfades. No idle wobble (motion must perform, not breathe). Frames 20 apart that are identical = a static hold: add a stepping highlight, not wobble.
- **Real screens and real tool output.** For software topics, actually run the tool and show the real output. Mocks are a last resort: log them, label them "Illustration" on screen, and word the narration to match (conditional language, no claim that Claude "did" something it did not). A real screenshot of a fictional page does not prove Claude operated it.
- **Screen scenes (Capptivo look)**: rounded window (radius about 14-26 px) with a large soft shadow on a ground that matches the video's theme; eased follow-cursor zoom; large smooth cursor with click bounce and ripple; dead time cut. Source footage is real, recorded as one continuous take (see `growxq-screen-recording`).
- **Framing**: whatever the voice is talking about stays fully inside the frame (with margin) while it is spoken about. Cap push-ins at 1.2-1.5x unless the shot is built for more. Check a still at every camera hold and at each narrated object's cue. Do not let on-screen text fall into the caption band when zoomed.
- **Smooth scene changes**: never start abruptly after a scene or a cut. Use push slides, a short breath before and after the voice. When you remove content, bridge it with a new voice line (same voice and speed, matched loudness); the owner said to generate such lines without waiting for approval.
- **Quality bar**: `Reference/claude-code-for-complete-beginners.mp4` is the minimum, not a template. Each video must beat it and the previous video. Before building, note 3 things this video does better. At QA compare side by side; "no visible improvement" or slideshow feel is BLOCKING. Carry the family feel (rich motion, meaningful icons, moving camera, clean type, readable captions), vary the world, layout, accent, devices, transitions, caption design.
- Use `video-shotcraft` (shot cards, sound effects) with Remotion and `brag`. These rules override it: keep the GO gate (not its autonomous mode), GrowXQ branding (not its template look), no publish tool, skip its author-promotion messages. Check each sound's and music track's licence.
- Launch films: ask for or use the owner's reference videos, follow their style, and show a short sample first (this is how the approved SaaS launch film was made). Do not search YouTube for a reference the owner said not to search for.

## 6. Voice (changed 2026-12-08: providers are Smallest.ai and Sarvam)
- Per video, the owner names the provider AND the voice name. Ask every time. Never default or reuse a past pick. Keys: `SMALLEST_API_KEY`, `SARVAM_API_KEY` in the owner's private env file, never in the repo.
- Numbered audio auditions (same sentence, several voices) -> owner picks -> one full generation. A description of a voice is not an audition.
- Emotion comes from the script: contractions, varied sentence length, one beat per sentence, short paragraphs per beat.
- `[pause X]` only between finished sentences. No mid-sentence ellipses (use a comma or a dash). Generate one file per sentence so a cut can never land mid-sentence.
- After generation check every sentence boundary and report the finding; repair by regenerating only the affected paragraph.
- Speaking pace 140-165 wpm. Voice pauses over about 1.8 s are lag unless the screen clearly moves (see Lag rule).
- TTS says "Grow X Q": write GrowXQ as one word everywhere; check the captions.

## 7. Captions and sound
- Burned-in captions in their own band at the bottom (an overlay, never a reserved band you shift the content out of the way of) plus an SRT. Split clauses, balanced lines, at most 44 characters per line, no stacked lines, no split currency ("$4,230") or hyphen words ("one-page"), proper nouns correct ("GrowXQ"). Line N's last word ends before line N+1 starts.
- Inspect SRT cue durations at edit boundaries (a cue can straddle inserted silence).
- Sound effects: use `earshot` wherever one is needed. You cannot hear them: check duration and loudness and let the owner judge. Check each sound's and music track's licence. Do not reuse old files and claim they are new.
- Mix: voice -14 LUFS, music about 24 dB under the voice, SFX on impact frames, true peak below -1 dB. Music must not stop under the end card.
- Mixkit business and law clips are mostly personal-use only (forbidden for GrowXQ): check the item page's licence. Prefer synthesised music made in this repo (`Tools and downloads/growxq-remotion/scripts/synth-music.mjs`).

## 8. Lag rule (owner team review, 2026-12-14)
- No voice pause longer than about 1.8 s over a moving screen take. No dead scrolling, no scrolling back and forth, no sections where the screen moves and nothing is said.
- Build screen scenes as one forward pass through the content, cut dead time, and re-time the voice gaps and the shot list together (voice sentence files are cached, so re-timing costs nothing).
- Real smoothness check: count distinct frames per second on the video stream only (`-map 0:v` with framemd5); the gdigrab recorder averages about 19 fps and shows as repeated frames, so interpolate takes to a true 30 fps and bake speed changes in ffmpeg (never fractional Remotion `playbackRate`).

## 9. Delivery and housekeeping
- Deliverables only in `Final files/<video name>/` (parts in `Parts/`). Never in tool folders. Constant 30 fps, end card holds, constant frame rate after concatenation (`fps=30 -r 30`).
- Hand over for review as per-scene parts. Re-render only the part with a mistake. Join when the owner says GO.
- Deliver with a timecoded plan table, title copy (2 options), thumbnail (when asked or at packaging), SRT, `LICENSES.md`, and a production log that says honestly what was real and what was illustration.
- API keys outside the repo. Verify the commercial-use licence of every asset.

## Pre-render checklist (all YES, with concrete findings)
1. Every storyboard shot exists; rendered runtime equals the voice length.
2. Every skill named in the log was actually applied; captions burned in; sound pass done; QA run.
3. Real tool output shown for software topics (or mocks logged and labelled).
4. Script, hooks and storyboard were shown inline before building, and the owner said GO.
5. Per-scene components, distinct visuals, no static holds, no crossfades.
6. Own frame review: 15-frame contact sheet, full-size cut-in and cut-out frames, a frame at each camera hold. State findings. A QA tool call is not a review until you state its concrete findings.
7. Voice gaps all under about 1.8 s; text holds 2.5-3 s; framing rule checked.
8. Housekeeping done; deliverables in `Final files/<name>/` with the plan table and SRT.
