import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const [raw, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const name = `${outDir}/GrowXQ - Launch film (narrated)`;
const music = 'public-launch/music.wav';
const measure = (file) => {
  const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  return JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));
};
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).toString());
const voiceGain = -14 - Number(measure(raw).input_i);
const musicGain = -36 - Number(measure(music).input_i);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-i', music, '-filter_complex',
  `[0:a]volume=${voiceGain}dB[v];[1:a]atrim=0:${dur},volume=${musicGain}dB,afade=t=in:d=0.4,afade=t=out:st=${dur - 0.8}:d=0.8[m];` +
  `[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.84:level=false[a]`,
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', `${name}.mp4`]);

// subtitles: same caption text and timing rule as the burned-in captions
const src = fs.readFileSync('src/launch-video/index.tsx', 'utf8');
const block = src.slice(src.indexOf('const CAPS'), src.indexOf('export const captionList'));
const caps = Function(`return (${block.slice(block.indexOf('{'), block.lastIndexOf('}') + 1)})`)();
const vo = JSON.parse(fs.readFileSync('src/launch-video/vo-timing.json', 'utf8'));
const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');
let n = 0;
const srt = [];
for (const line of vo) {
  const parts = caps[line.n];
  const total = parts.join('').length;
  let a = line.start;
  for (const text of parts) {
    const d = (line.duration * text.length) / total;
    srt.push(`${++n}\n${stamp(a)} --> ${stamp(a + d + 0.1)}\n${text}\n`);
    a += d;
  }
}
fs.writeFileSync(`${name}.srt`, srt.join('\n'));
const m = measure(`${name}.mp4`);
console.log({ duration: dur, loudness: m.input_i, truePeak: m.input_tp, subtitles: n });
