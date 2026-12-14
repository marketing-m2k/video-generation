import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const [raw, outDir] = process.argv.slice(2);
const timing = JSON.parse(fs.readFileSync('src/skill-video/timing.json', 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
const video = `${outDir}/GrowXQ - What is a skill.mp4`;

const ffmpegLog = (args) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8' }).stderr;
const measure = (file) => {
  const log = ffmpegLog(['-i', file, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']);
  return JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));
};

const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).toString());
const music = 'public/music pack/upbeat.wav';
// voice and effects up to -14 LUFS, music 24 dB under it
const voiceGain = -14 - Number(measure(raw).input_i);
const musicGain = -38 - Number(measure(music).input_i);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-stream_loop', '-1', '-i', music, '-filter_complex',
  `[0:a]volume=${voiceGain}dB[v];[1:a]atrim=0:${dur},volume=${musicGain}dB,afade=t=in:d=0.6,afade=t=out:st=${dur - 0.7}:d=0.7[m];` +
  `[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.84:level=false[a]`,
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', video]);

// subtitles from the same timing the burned-in captions use
const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');
let start = 0;
let n = 0;
const srt = [];
for (const [i, sc] of timing.scenes.entries()) {
  const voice = start / 30 + (i === 0 ? timing.lead : 0);
  for (const [a, b, text] of sc.caps) srt.push(`${++n}\n${stamp(voice + a)} --> ${stamp(voice + b)}\n${text}\n`);
  start += Math.round((sc.vo + sc.tail + (i === 0 ? timing.lead : 0)) * 30);
}
fs.writeFileSync(`${outDir}/GrowXQ - What is a skill.srt`, srt.join('\n'));
const m = measure(video);
console.log({ duration: dur, loudness: m.input_i, truePeak: m.input_tp, subtitles: n });
