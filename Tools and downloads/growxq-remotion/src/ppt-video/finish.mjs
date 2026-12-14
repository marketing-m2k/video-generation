import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
const [raw, outDir] = process.argv.slice(2);
const vo = Object.values(JSON.parse(fs.readFileSync('public-ppt/vo/vo-timing.json', 'utf8')));
const TAIL = [0.8, 0.8, 0.8, 3.1, 2.2, 0.8, 0.8, 3.6];
const PRE = [0.2, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4];
fs.mkdirSync(outDir, { recursive: true });
const video = `${outDir}/GrowXQ - Claude Skills - company PPT.mp4`;
const log = (a) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], { encoding: 'utf8' }).stderr;
const measure = (f) => { const l = log(['-i', f, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']); return JSON.parse(l.slice(l.lastIndexOf('{'), l.lastIndexOf('}') + 1)); };
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).toString());
const music = 'public/music pack/upbeat.wav';
const vg = -13.1 - Number(measure(raw).input_i);
const mg = -38 - Number(measure(music).input_i);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-stream_loop', '-1', '-i', music, '-filter_complex',
  `[0:a]volume=${vg}dB[v];[1:a]atrim=0:${dur},volume=${mg}dB,afade=t=in:d=0.6[m];[v][m]amix=inputs=2:duration=first:normalize=0,lowpass=f=15000,alimiter=limit=0.6:attack=3:release=40:level=false[a]`,
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', video]);
const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');
let start = 0, n = 0; const srt = [];
vo.forEach((s, i) => {
  s.text.forEach((txt, k) => {
    const words = txt.split(' '); let chunks = [txt];
    const n2 = Math.max(1, Math.ceil(txt.length / 44));
    if (n2 > 1) { chunks = []; let rest = words.slice();
      for (let q = n2; q > 1; q--) { const target = rest.join(' ').length / q; let best = 1, bs = 1e9, len = 0;
        for (let j = 0; j < rest.length - 1; j++) { len += (j ? 1 : 0) + rest[j].length; const sc = Math.abs(len - target) + (/[,.;:]$/.test(rest[j]) ? -14 : 0) + (len > 44 ? 50 : 0); if (sc < bs) { bs = sc; best = j + 1; } }
        chunks.push(rest.slice(0, best).join(' ')); rest = rest.slice(best); }
      chunks.push(rest.join(' ')); }
    const a = start + PRE[i] + s.starts[k], b = a + s.lens[k], tot = chunks.reduce((x, c) => x + c.length, 0); let t = a;
    for (const c of chunks) { const d = ((b - a) * c.length) / tot; srt.push(`${++n}\n${stamp(t)} --> ${stamp(t + d)}\n${c}\n`); t += d; }
  });
  start += PRE[i] + s.total + TAIL[i];
});
fs.writeFileSync(`${outDir}/GrowXQ - Claude Skills - company PPT.srt`, srt.join('\n'));
const m = measure(video);
console.log({ duration: dur, loudness: m.input_i, truePeak: m.input_tp, subtitles: n });
