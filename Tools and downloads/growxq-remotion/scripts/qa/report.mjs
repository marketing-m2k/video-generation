// node scripts/qa/report.mjs <video.mp4> <outDir>
// Writes <outDir>/sheet-15.jpg (15 evenly spaced frames) and <outDir>/report.md with measured facts for any finished film:
// size, runtime, fps, loudness, true peak, music-under-end-card check. Measured facts only; frame review is still the lead's job.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
const [video, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,avg_frame_rate,nb_frames,codec_name:format=duration,size', '-of', 'json', video]).toString());
const s = p.streams[0], dur = Number(p.format.duration);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-vf', `fps=1/${(dur / 15).toFixed(3)},scale=640:-1,tile=5x3`, '-frames:v', '1', path.join(out, 'sheet-15.jpg')]);
const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const num = (re) => Number(log.match(re)?.[0]?.match(/-?[\d.]+/)?.[0]);
const lufs = num(/I:\s+-?[\d.]+ LUFS/g.exec(log) ? /I:\s+-?[\d.]+ LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/ : /I:/);
const tpAll = [...log.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop()?.[1];
const iAll = [...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1];
const tail = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(Math.max(0, dur - 5)), '-i', video, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/mean_volume:\s+(-?[\d.]+)/)?.[1];
fs.writeFileSync(path.join(out, 'report.md'), `# QA report: ${path.basename(video)}
Measured by Tools and downloads/growxq-remotion/scripts/qa/report.mjs. These are mechanical facts, not a visual review.

| Check | Result |
|---|---|
| Resolution | ${s.width}x${s.height} |
| Codec | ${s.codec_name} |
| Frame rate | r=${s.r_frame_rate} avg=${s.avg_frame_rate} (constant 30 fps expected) |
| Runtime | ${dur.toFixed(1)} s (${s.nb_frames} frames) |
| Integrated loudness | ${iAll} LUFS (target about -14) |
| Peak | ${tpAll} dBFS (target below -1) |
| Last 5 s mean volume | ${tail} dB (music should continue under the end card) |

Contact sheet: sheet-15.jpg (15 frames).
`);
console.log(path.basename(video), `${dur.toFixed(1)}s`, `${iAll} LUFS`, `peak ${tpAll}`, `fps ${s.avg_frame_rate}`);
