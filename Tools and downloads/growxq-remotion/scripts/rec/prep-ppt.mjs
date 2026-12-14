// Sync each take's cursor log to its video (using the white flash), trim the lead-in, write trimmed mp4 + cursor json.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const takes = 'D:/Onedrive/OneDrive - M2K/Documents/Growxq video edits/Raw footage/ppt-takes';
const outDir = 'public-ppt/footage';
fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);

const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

// first frame whose top-left 32x32 corner is white (the flash)
function flashTime(file) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-t', '4', '-i', file, '-vf', 'fps=30,crop=32:32:0:0,scale=1:1,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 24 });
  const b = r.stdout;
  for (let i = 0; i < b.length; i++) if (b[i] > 235) return i / 30;
  return null;
}

for (const f of fs.readdirSync(takes).filter((f) => f.endsWith('.mkv'))) {
  const name = f.replace('.mkv', '');
  if (only.length && !only.includes(name)) continue;
  const video = path.join(takes, f);
  const rows = fs.readFileSync(path.join(takes, `${name}.cursor.csv`), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => { const [t, x, y, ...e] = l.split(','); return { t: Number(t), x: Number(x), y: Number(y), evt: e.join(',') }; });
  const flashMs = rows.find((r) => r.evt === 'flash').t;
  const startMs = rows.find((r) => r.evt === 'start').t;
  const endMs = rows.find((r) => r.evt === 'end').t;
  const tf = flashTime(video);
  if (tf == null) { console.log(name, 'NO FLASH FOUND'); continue; }
  const vt = (ms) => tf + (ms - flashMs) / 1000;              // log time -> video time
  const start = vt(startMs), end = vt(endMs);
  const total = dur(video);
  const drift = end - total;                                   // positive: log says longer than the file
  const out = path.join(outDir, `${name}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', start.toFixed(3), '-i', video, '-t', Math.min(end, total - 0.02) - start > 0 ? (Math.min(end, total - 0.02) - start).toFixed(3) : '1', '-vf', 'minterpolate=fps=30:mi_mode=blend', '-fps_mode', 'cfr', '-r', '30', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-an', out]);
  const cur = rows.filter((r) => r.t >= startMs && r.t <= endMs).map((r) => ({ t: Number((vt(r.t) - start).toFixed(3)), x: r.x, y: r.y, e: r.evt }));
  fs.writeFileSync(path.join(outDir, `${name}.cursor.json`), JSON.stringify({ duration: Number(dur(out).toFixed(3)), events: cur }));
  console.log(name.padEnd(18), 'flash@' + tf.toFixed(2) + 's', 'trim ' + start.toFixed(2) + '->' + end.toFixed(2), 'clip ' + dur(out).toFixed(1) + 's', 'drift ' + drift.toFixed(2) + 's', cur.length + ' samples');
}
