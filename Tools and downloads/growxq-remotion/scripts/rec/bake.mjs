// Bakes every screen scene's speed changes into ONE clip so Remotion plays it at 1x (fractional playbackRate stutters).
// node scripts/rec/bake.mjs <slug> [sceneId...]   -> public-<slug>/footage/<take>-<scene>.mp4, adds bake fields to shots.json
// Re-bake whenever shots.json timing changes. Cut dead time and scrolling back and forth HERE, not by freezing frames.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { projectPaths } from '../env.mjs';

const [slug, ...only] = process.argv.slice(2);
const { src, pub } = projectPaths(slug);
const shotsPath = `${src}/shots.json`;
const shots = JSON.parse(fs.readFileSync(shotsPath, 'utf8'));
for (const id of Object.keys(shots)) {
  if (only.length && !only.includes(id)) continue;
  const list = shots[id];
  const take = list[0].take;
  const name = `${take}-${id}`;
  const base = list[0].at;
  const parts = list.map((s, i) => `[0:v]trim=start=${s.from}:end=${s.to},setpts=PTS-STARTPTS,setpts=PTS/${((s.to - s.from) / s.dur).toFixed(6)},fps=30[v${i}]`);
  const fc = parts.join(';') + ';' + list.map((_, i) => `[v${i}]`).join('') + `concat=n=${list.length}:v=1:a=0[out]`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${pub}/footage/${take}.mp4`, '-filter_complex', fc, '-map', '[out]', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', `${pub}/footage/${name}.mp4`], { stdio: 'inherit' });
  list.forEach((s) => { s.bake = name; s.bakeBase = base; });
  console.log('baked', name, list.length, 'shots');
}
fs.writeFileSync(shotsPath, JSON.stringify(shots));
