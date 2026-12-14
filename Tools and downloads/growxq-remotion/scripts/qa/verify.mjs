// node scripts/qa/verify.mjs <slug> <final.mp4> [srt]
// Mechanical checks. Prints PASS/FAIL lines; the lead still reviews frames and writes findings (blocking / should-fix / nice-to-have).
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { projectPaths } from '../env.mjs';

const [slug, video, srtPath] = process.argv.slice(2);
const { src, pub } = projectPaths(slug);
const cfg = JSON.parse(fs.readFileSync(`${src}/config.json`, 'utf8'));
const vo = Object.values(JSON.parse(fs.readFileSync(`${pub}/vo/vo-timing.json`, 'utf8')));
const res = [];
const ok = (name, pass, detail) => { res.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`); };

const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,avg_frame_rate,nb_frames:format=duration', '-of', 'json', video]).toString());
const s = probe.streams[0], seconds = Number(probe.format.duration);
ok('1920x1080', s.width === 1920 && s.height === 1080, `${s.width}x${s.height}`);
ok('constant 30 fps', s.r_frame_rate === '30/1' && s.avg_frame_rate === '30/1', `r=${s.r_frame_rate} avg=${s.avg_frame_rate}`);
const expected = vo.reduce((a, v, i) => a + cfg.pre[i] + v.total + cfg.tail[i], 0);
ok('runtime matches voice timeline', Math.abs(seconds - expected) < 0.25, `${seconds.toFixed(1)}s vs ${expected.toFixed(1)}s`);
const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const lufs = Number(log.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()?.match(/-?[\d.]+/)?.[0]);
const tp = Number(log.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop()?.match(/-?[\d.]+/)?.[0]);
ok('loudness about -14 LUFS', lufs > -15 && lufs < -13, `${lufs} LUFS`);
ok('true peak below -1 dB', tp < -1, `${tp} dBFS`);
// music must not stop under the end card: last 5 s must not be silent
const tail = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(Math.max(0, seconds - 5)), '-i', video, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const mean = Number(tail.match(/mean_volume:\s+(-?[\d.]+)/)?.[1]);
ok('music continues under the end card', mean > -45, `last 5 s mean ${mean} dB`);
// long voice gaps
let worst = 0;
vo.forEach((v) => v.starts.forEach((st, i) => { if (i < v.starts.length - 1) worst = Math.max(worst, v.starts[i + 1] - (st + v.lens[i])); }));
ok('no voice gap over 1.8 s (lag)', worst <= 1.8, `worst ${worst.toFixed(1)} s`);
if (srtPath) {
  const srt = fs.readFileSync(srtPath, 'utf8');
  const cues = srt.split(/\r?\n\r?\n/).filter(Boolean).map((b) => b.split(/\r?\n/).slice(2).join(' '));
  ok('SRT: no split currency or hyphen words', !cues.some((c) => /\$\d*$/.test(c) || /^,\d{3}/.test(c) || / -\w/.test(c)));
  ok('SRT: no line over 44 characters', cues.every((c) => c.length <= 44), `${Math.max(...cues.map((c) => c.length))} max`);
  ok('SRT: GrowXQ spelled correctly', !/Grow\s?X\s?Q/.test(srt.replace(/GrowXQ/g, '')));
}
console.log(res.every(Boolean) ? 'Mechanical checks passed. Now do the frame review and the side-by-side with the reference film.' : 'Mechanical failures: these are BLOCKING.');
process.exit(res.every(Boolean) ? 0 : 1);
