// node scripts/parts.mjs <slug> render 4|1,2|all     -> Final files/<slug>/Parts/partN.mp4 (review one scene at a time)
// node scripts/parts.mjs <slug> assemble             -> joins the parts, mixes music, writes the final mp4 + srt (only after the owner says GO)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { KIT, projectPaths } from './env.mjs';

const [slug, cmd, arg] = process.argv.slice(2);
const { src, pub, final } = projectPaths(slug);
const parts = path.join(final, 'Parts');
const cfg = JSON.parse(fs.readFileSync(`${src}/config.json`, 'utf8'));
const N = Object.keys(JSON.parse(fs.readFileSync(`${pub}/vo/vo-timing.json`, 'utf8'))).length;
const all = Array.from({ length: N }, (_, i) => i + 1);
const win = process.platform === 'win32';
const run = (c, a, o = {}) => execFileSync(c, c === 'npx' && win ? a.map((x) => (/\s/.test(x) ? `"${x}"` : x)) : a, { stdio: 'inherit', shell: c === 'npx' && win, cwd: KIT, ...o });

if (cmd === 'render') {
  fs.mkdirSync(parts, { recursive: true });
  const list = arg === 'all' ? all : arg.split(',').map(Number);
  for (const n of list) run('npx', ['remotion', 'render', `src/${slug}/index.tsx`, `Part${n}`, path.join(parts, `part${n}.mp4`), '--public-dir', `public-${slug}`, '--codec', 'h264', '--crf', '16']);
} else if (cmd === 'assemble') {
  const files = all.map((n) => path.join(parts, `part${n}.mp4`));
  for (const f of files) if (!fs.existsSync(f)) throw new Error(`missing ${f}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `${slug}-join-`));
  const frames = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', f]).toString().replace(/[^0-9]/g, ''));
  // re-encode (not stream copy) so joins add no timing gaps; pad each part's audio to its video length
  const chain = files.map((f, i) => `[${i}:v]setpts=PTS-STARTPTS[v${i}];[${i}:a]apad,atrim=0:${(frames(f) / 30).toFixed(6)},asetpts=PTS-STARTPTS[a${i}];`).join('');
  run('ffmpeg', ['-v', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', `${chain}${files.map((_, i) => `[v${i}][a${i}]`).join('')}concat=n=${files.length}:v=1:a=1[v][a]`, '-map', '[v]', '-map', '[a]', '-r', '30', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', `${tmp}/joined.mov`]);
  run('node', ['scripts/finish.mjs', slug, `${tmp}/joined.mov`]);
} else console.log('usage: parts.mjs <slug> render <n|1,2|all> | assemble');
