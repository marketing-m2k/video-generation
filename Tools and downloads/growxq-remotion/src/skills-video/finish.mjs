import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
const [raw, outDir] = process.argv.slice(2);
const vo = Object.values(JSON.parse(fs.readFileSync('public-skills/vo/vo-timing.json', 'utf8')));
const TAIL = [0.7, 0.7, 0.7, 2.0, 1.5, 0.7, 0.7, 3.2];
const PRE = [0.2, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4];
fs.mkdirSync(outDir, { recursive: true });
const video = `${outDir}/GrowXQ - What are Claude Skills.mp4`;
const log = (a) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], { encoding: 'utf8' }).stderr;
const measure = (f) => { const l = log(['-i', f, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']); return JSON.parse(l.slice(l.lastIndexOf('{'), l.lastIndexOf('}') + 1)); };
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).toString());
const music = 'public/music pack/upbeat.wav';
const vg = -12.8 - Number(measure(raw).input_i);
const mg = -38 - Number(measure(music).input_i);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-stream_loop', '-1', '-i', music, '-filter_complex',
  `[0:a]volume=${vg}dB[v];[1:a]atrim=0:${dur},volume=${mg}dB,afade=t=in:d=0.6[m];[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.55:level=false[a]`,
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', video]);
const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');
let start = 0, n = 0; const srt = [];
vo.forEach((s, i) => {
  s.text.forEach((txt, k) => {
    const words = txt.split(' '); const chunks = []; let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > 44 && cur) { chunks.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    if (cur) chunks.push(cur);
    if (chunks.length > 1 && chunks[chunks.length - 1].split(' ').length < 3) { const l = chunks.pop(); chunks[chunks.length - 1] += ' ' + l; }
    const a = start + PRE[i] + s.starts[k], b = a + s.lens[k], tot = chunks.reduce((x, c) => x + c.length, 0); let t = a;
    for (const c of chunks) { const d = ((b - a) * c.length) / tot; srt.push(`${++n}\n${stamp(t)} --> ${stamp(t + d)}\n${c}\n`); t += d; }
  });
  start += PRE[i] + s.total + TAIL[i];
});
fs.writeFileSync(`${outDir}/GrowXQ - What are Claude Skills.srt`, srt.join('\n'));
const m = measure(video);
console.log({ duration: dur, loudness: m.input_i, truePeak: m.input_tp, subtitles: n });
