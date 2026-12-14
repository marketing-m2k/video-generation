# Claude Skills: company PPT. Production log (2026-12-12)

Final: `GrowXQ - Claude Skills - company PPT.mp4` and `.srt`. Parts in `Parts\`. Not published or uploaded.
Voice: Smallest.ai `reva`, speed 0.88. Theme: ink ground, paper cards, green accent (varies from the paper theme of the first Claude Skills film). Landscape 1920x1080, 30 fps.

## Story shape
Hook (same request Monday and Thursday gives different-looking decks) -> what a skill is -> the difference -> make one (real recording) -> use it with `/` (real recording) -> what else -> honest part -> close.

## What is real and what is illustration
| Part | Content | Real or illustration |
|---|---|---|
| 1 Hook | Monday and Thursday decks | ILLUSTRATION (drawn mock-ups, random fonts, colors, order). Narration says "looks like", never claims a live result |
| 2 What | Skill card, colors, fonts, order, new colleague | Drawn graphic |
| 3 Difference | With and without a skill | Drawn graphic |
| 4 Make one | Skill creation on claude.ai | REAL one continuous screen take (`Raw footage\ppt-takes\A-make.mkv`), waits time-lapsed or cut |
| 5 Use it | Type `/`, pick `growxq-presentations`, paste notes, type request | REAL one continuous take (`B-use.mkv`). The request was NOT sent (saves the owner's Claude credit). The deck grid afterwards is labelled "Illustration: example output" in GrowXQ look |
| 6 Else | Proposals, board updates, training | Drawn graphic |
| 7 Honest part | Check numbers, trust, passwords, consistency vs judgment | Drawn graphic |
| 8 Close | End card | Drawn graphic |

## What happened on screen (disclosure)
- Real account: GrowXQ, free plan, claude.ai. One skill was created and saved: `/growxq-presentations` (74 lines). It stays saved on that account.
- Company rules pasted into the chat came from `Brand assets\BRAND.md` (colors #00A682, #0B0B0C, #EFEEE7, #FFFFFF; Cormorant Garamond Medium for headlines, Geist for body; logo top left; slide order Title, Agenda, Summary, Body, Next steps, Thank you; short text). No web lookup was requested of Claude.
- Claude's own skill text says it did not test the skill on a sample deck. The video does not claim it did.
- Two of Claude's questions were skipped on screen (output format, template). Claude says so and states its assumptions in the shown text.
- The owner's earlier interrupted test sent one request in a separate chat ("Northwind Q3 review deck", stopped by the owner). It is not in the video.
- Names and numbers (Northwind Advisory, 4.2M, 8%, 31%) are made up.
- Cursor: real recorded positions, redrawn large; hidden while typing; click ripples added. Chrome tab bar and address bar are cropped out; the sidebar was closed so no recent chats show.

## Skills and tools used (which drove what)
Honest note: in the first build these skills were NOT loaded; the line that said they drove each scene was wrong. On 2026-12-12, after the owner pointed it out, motion-doctrine, humanizer, oversized-cursor and captions-overlay were loaded and applied to the fixes below. The rest are listed as applied only where true.
- motion-doctrine: push transitions between scenes, no crossfades; part 1 to 2 seam fixed so the Claude spark leaves before the tile changes and the tile keeps one label, then fills.
- oversized-cursor: parts 4 and 5, large redrawn cursor, click ripples, hidden while typing.
- captions-overlay: captions are an overlay in the bottom band (rail only, no embeds), now split by clause, balanced lines (max 44 characters).
- humanizer: script pass done 2026-12-12. Tells found: three-item lists and the repeated line "Your colors. Your fonts. Your slide order." (parts 2, 4, 5). Kept on purpose as spoken emphasis; no wording changed, so the voice was not regenerated.
- sound: all sound effects regenerated with earshot on 2026-12-12 (see LICENSES.md). Claude cannot hear them; owner judges.
- ffmpeg: capture fix. Old gdigrab take averaged 19 fps and the render showed 6 repeated frames per second; the take was rebuilt with motion-compensated interpolation (minterpolate) to a true 30 fps. A GPU recorder (ddagrab) is prepared for any future take.
- theme: GrowXQ brand (BRAND.md).
- Not used in this film: HyperFrames, fx, seam-craft verifier scripts, cut-the-curve catalogue (transitions are simple pushes made by hand, no ledger or seam-gate run).

## Timecoded plan (final file, 202.2 s)
| Part | Start | Length | Content |
|---|---|---|---|
| 1 | 0:00.0 | 19.3 s | Hook: Monday vs Thursday decks (drawn mock-ups) |
| 2 | 0:19.3 | 17.0 s | What a skill is (graphic) |
| 3 | 0:36.3 | 15.9 s | The difference (graphic) |
| 4 | 0:52.3 | 71.0 s | Make one: real screen take, time-lapsed waits |
| 5 | 2:03.3 | 32.6 s | Use it with / : real screen take, then illustrated decks |
| 6 | 2:35.9 | 10.2 s | Not only decks (graphic) |
| 7 | 2:46.1 | 21.3 s | The honest part (graphic) |
| 8 | 3:07.4 | 14.8 s | Close and end card |

## Technical results
- 1920x1080, constant 30 fps (6,065 frames). Loudness -13.9 LUFS, true peak -1.3 dBTP. Music keeps playing under the end card (last 6 s measured at -19.9 dB RMS).
- Part 4 smoothness: the old take dipped to 14 to 20 distinct frames per second; the rendered part now has 30 in every second. Cause: uneven frame picking at fractional speeds plus a 19 fps capture. Fixes: blend-interpolated take, speed changes baked in ffmpeg, no ghosting blend.
- SRT: 65 cues, same clause-aware line splitting as the burned captions; GrowXQ spelled correctly; no hyphen or currency splits seen.

## QA findings
Blocking: none open. Fixed this round: part 1 to 2 seam (Claude spark over the pills, tile label mismatch), part 4 lag, part 5 chart overlap, part 6 duplicate text, part 7 magnifier over the number, part 8 tile over the pill, true peak above 0 dB.
Should fix (not done):
- Speaking pace: voice speed 0.88 measures about 172 words per minute while speaking (rule band 140 to 165; scene 8 about 199). Including pauses the film averages about 119. Fixing needs a new voice generation and re-timing; the owner should decide.
- Graphic scenes 2, 3, 6, 7 are cleaner but plainer than the reference film (card pop-ups rather than layered object choreography). Visible improvement over the reference is mainly the real screen takes, not these scenes.
- HyperFrames not used.
Nice to have: a thumbnail has not been made; sound effects not auditioned by ear (Claude cannot hear them); the seam-gate verifier was not run.

## Narration
Voice `reva`, speed 0.88, one file per sentence, pauses set to match the screen.

## Title copy
- Make Claude build every deck your way (Claude Skills, no code)
- Why your AI decks never match, and the one-time fix

## Revision 1, 2026-12-14 (team comments)
Comments: part 4 had silent stretches (voice paused up to 8.9 s while the screen take scrolled down, up, down and up again, at 1:16-1:19, 1:40-1:41, 1:46-1:58), and the end card had no social logos.
- Part 4 re-timed: voice pauses now 0.5 to 1.7 s (existing voice files reused, no new generation), part 4 went from 71.0 s to 46.5 s, film from 3:22 to 2:57.
- Screen take rebuilt as one forward pass: card opens, scrolls down through its text, then the assumptions message, then up to Save. The back-and-forth scroll and the overlay flash near the end of the raw take are cut. Shots are cut at speed-ups of up to 3.4x (waits 15x); one jump cut between raw 123 s and 157 s on similar scroll position.
- End card: one-colour Instagram, LinkedIn and YouTube glyphs (paper colour on the ink ground) under "Follow GrowXQ for the next lesson". No account links are shown; they go in the description.
- Re-joined: 1920x1080, 30 fps, -14.3 LUFS, true peak -2.8 dB; SRT regenerated (65 cues) with the new part 4 tail.
- Not changed: part 5 still has a 3.6 s voice pause before "Pick it, paste your notes" (screen is typing at that point); speaking pace; graphic scenes.
- Backup of the previous cut and files: `Raw footage\ppt-backup-2026-12-14\`.
