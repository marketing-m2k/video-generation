// Syncs each raw take's cursor log to its video (using the white sync flash), trims the lead-in, interpolates to a true 30 fps,
// writes public-<slug>/footage/<take>.mp4 + <take>.cursor.json.
// node scripts/rec/prep-takes.mjs <slug> <takesDir> [takeName...]
// Why interpolate: gdigrab captures ~19 fps on some PCs, which renders as repeated frames. Verify with scripts/rec/fps-check.mjs. Prefer a GPU recorder (ddagrab) for new takes.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { projectPaths } from '../env.mjs';

const [slug, takes, ...only] = process.argv.slice(2);
const outDir = `${projectPaths(slug).pub}/footage`;
fs.mkdirSync(outDir, { recursive: true });
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
function flashTime(file) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-t', '4', '-i', file, '-vf', 'fps=30,crop=32:32:0:0,scale=1:1,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 24 });
  for (let i = 0; i < r.stdout.length; i++) if (r.stdout[i] > 235) return i / 30;
  return null;
}
for (const f of fs.readdirSync(takes).filter((f) => f.endsWith('.mkv'))) {
  const name = f.replace('.mkv', '');
  if (only.length && !only.includes(name)) continue;
  const video = path.join(takes, f);
  const rows = fs.readFileSync(path.join(takes, `${name}.cursor.csv`), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => { const [t, x, y, ...e] = l.split(','); return { t: Number(t), x: Number(x), y: Number(y), evt: e.join(',') }; });
  const flashMs = rows.find((r) => r.evt === 'flash').t, startMs = rows.find((r) => r.evt === 'start').t, endMs = rows.find((r) => r.evt === 'end').t;
  const tf = flashTime(video);
  if (tf == null) { console.log(name, 'NO FLASH FOUND'); continue; }
  const vt = (ms) => tf + (ms - flashMs) / 1000;
  const start = vt(startMs), end = vt(endMs), total = dur(video);
  const out = path.join(outDir, `${name}.mp4`);
  const len = Math.min(end, total - 0.02) - start;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', start.toFixed(3), '-i', video, '-t', (len > 0 ? len : 1).toFixed(3), '-vf', 'minterpolate=fps=30:mi_mode=blend', '-fps_mode', 'cfr', '-r', '30', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-an', out]);
  const cur = rows.filter((r) => r.t >= startMs && r.t <= endMs).map((r) => ({ t: Number((vt(r.t) - start).toFixed(3)), x: r.x, y: r.y, e: r.evt }));
  fs.writeFileSync(path.join(outDir, `${name}.cursor.json`), JSON.stringify({ duration: Number(dur(out).toFixed(3)), events: cur }));
  console.log(name.padEnd(18), `flash@${tf.toFixed(2)}s`, `clip ${dur(out).toFixed(1)}s`, `drift ${(end - total).toFixed(2)}s`, `${cur.length} samples`);
}
