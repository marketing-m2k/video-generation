// node scripts/finish.mjs <slug> <joined.mov>
// Mixes voice (-13 LUFS before the limiter, lands about -14 after) with music about 24 dB under, limits the true peak, writes mp4 + SRT.
// Music: Tools and downloads/growxq-remotion/public/music pack/upbeat.wav (make it with scripts/synth-music.mjs) or $GROWXQ_MUSIC. Music must not stop under the end card.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { KIT, projectPaths } from './env.mjs';
import { timeChunks } from '../src/lib/captions.js';

const [slug, raw] = process.argv.slice(2);
const { src, pub, final } = projectPaths(slug);
const cfg = JSON.parse(fs.readFileSync(`${src}/config.json`, 'utf8'));
const vo = Object.values(JSON.parse(fs.readFileSync(`${pub}/vo/vo-timing.json`, 'utf8')));
fs.mkdirSync(final, { recursive: true });
const base = cfg.title;
const video = path.join(final, `${base}.mp4`);
const log = (a) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], { encoding: 'utf8' }).stderr;
const measure = (f) => { const l = log(['-i', f, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']); return JSON.parse(l.slice(l.lastIndexOf('{'), l.lastIndexOf('}') + 1)); };
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).toString());
const music = process.env.GROWXQ_MUSIC || path.join(KIT, 'public', 'music pack', 'upbeat.wav');
if (!fs.existsSync(music)) throw new Error(`music not found: ${music}. Run: node scripts/synth-music.mjs  (synthesised locally, no licence issue)`);
const vg = -13.1 - Number(measure(raw).input_i);
const mg = -38 - Number(measure(music).input_i);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-stream_loop', '-1', '-i', music, '-filter_complex',
  `[0:a]volume=${vg}dB[v];[1:a]atrim=0:${dur},volume=${mg}dB,afade=t=in:d=0.6[m];[v][m]amix=inputs=2:duration=first:normalize=0,lowpass=f=15000,alimiter=limit=0.6:attack=3:release=40:level=false[a]`,
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', video]);

const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');
let start = 0, n = 0; const srt = [];
vo.forEach((s, i) => {
  s.text.forEach((txt, k) => {
    for (const [a, b, c] of timeChunks(txt, start + cfg.pre[i] + s.starts[k], s.lens[k])) srt.push(`${++n}\n${stamp(a)} --> ${stamp(b)}\n${c}\n`);
  });
  start += cfg.pre[i] + s.total + cfg.tail[i];
});
fs.writeFileSync(path.join(final, `${base}.srt`), srt.join('\n'));
const m = measure(video);
console.log({ file: video, seconds: dur, loudnessLUFS: m.input_i, truePeakdB: m.input_tp, subtitleLines: n, target: 'about -14 LUFS (13.5 to 14.5), true peak below -1 dB' });
