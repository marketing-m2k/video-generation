// node scripts/rec/parts.mjs render 4        -> renders Part 4 only (out/chrome/parts/part4.mp4)
// node scripts/rec/parts.mjs render all      -> renders every part
// node scripts/rec/parts.mjs assemble        -> joins the parts, mixes music, writes the final mp4 + srt
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
const [cmd, arg] = process.argv.slice(2);
const dir = '../../Final files/Claude in Chrome/Parts';
fs.mkdirSync(dir, { recursive: true });
const q = (x) => (/\s/.test(x) ? `"${x}"` : x);
const run = (c, a) => execFileSync(c, c === 'npx' && process.platform === 'win32' ? a.map(q) : a, { stdio: 'inherit', shell: c === 'npx' && process.platform === 'win32' });
if (cmd === 'render') {
  const list = arg === 'all' ? [1, 2, 3, 4, 5, 6, 7, 8] : [Number(arg)];
  for (const n of list) run('npx', ['remotion', 'render', 'src/chrome-video/index.tsx', `Part${n}`, `${dir}/part${n}.mp4`, '--public-dir', 'public-chrome', '--codec', 'h264', '--crf', '16']);
} else if (cmd === 'assemble') {
  const files = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `${dir}/part${n}.mp4`);
  for (const f of files) if (!fs.existsSync(f)) throw new Error(`missing ${f}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-join-'));
  // re-encode with each part's audio cut to its exact frame count, so the joins add no timing gaps (constant 30 fps)
  const frames = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', f]).toString().replace(/[^0-9]/g, ''));
  const chain = files.map((f, i) => `[${i}:v]setpts=PTS-STARTPTS[v${i}];[${i}:a]apad,atrim=0:${(frames(f) / 30).toFixed(6)},asetpts=PTS-STARTPTS[a${i}];`).join('');
  run('ffmpeg', ['-v', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', `${chain}${files.map((_, i) => `[v${i}][a${i}]`).join('')}concat=n=${files.length}:v=1:a=1[v][a]`, '-map', '[v]', '-map', '[a]', '-r', '30', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', `${tmp}/joined.mov`]);
  run('node', ['src/chrome-video/finish.mjs', `${tmp}/joined.mov`, '../../Final files/Claude in Chrome']);
}
