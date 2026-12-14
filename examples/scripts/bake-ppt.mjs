// Bakes each screen scene's speed changes into one clip so Remotion plays it at 1x (no fractional playbackRate stutter).
// node scripts/rec/bake-ppt.mjs   -> public-ppt/footage/<take>-<scene>.mp4 and adds bake fields to shots.json
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const shotsPath = 'src/ppt-video/shots.json';
const shots = JSON.parse(fs.readFileSync(shotsPath, 'utf8'));
const only = process.argv.slice(2);
for (const id of Object.keys(shots)) {
  if (only.length && !only.includes(id)) continue;
  const list = shots[id];
  const take = list[0].take;
  const name = `${take}-${id}`;
  const base = list[0].at;
  const parts = list.map((s, i) => {
    const rate = (s.to - s.from) / s.dur;
    const mix = '';
    return `[0:v]trim=start=${s.from}:end=${s.to},setpts=PTS-STARTPTS,${mix}setpts=PTS/${rate.toFixed(6)},fps=30[v${i}]`;
  });
  const fc = parts.join(';') + ';' + list.map((_, i) => `[v${i}]`).join('') + `concat=n=${list.length}:v=1:a=0[out]`;
  const out = `public-ppt/footage/${name}.mp4`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `public-ppt/footage/${take}.mp4`, '-filter_complex', fc, '-map', '[out]', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: 'inherit' });
  list.forEach((s) => { s.bake = name; s.bakeBase = base; });
  console.log('baked', name, list.length, 'shots');
}
fs.writeFileSync(shotsPath, JSON.stringify(shots));
