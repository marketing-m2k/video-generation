// node scripts/qa/contact-sheet.mjs <video.mp4> <outDir> [parts-json]
// Writes: sheet-15.jpg (15 evenly spaced frames), and full-size cut frames at every scene boundary (+/- 4 frames) when
// <outDir>/../../src/<slug>... timing is given as a JSON array of boundary seconds: '[19.3,36.3,52.2]'.
// The lead MUST open the full-size frames and state concrete findings. A sheet that was not looked at is not a review.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const [video, out, bounds = '[]'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).toString());
const step = dur / 15;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-vf', `fps=1/${step.toFixed(3)},scale=640:-1,tile=5x3`, '-frames:v', '1', `${out}/sheet-15.jpg`]);
for (const b of JSON.parse(bounds)) {
  for (const d of [-0.13, 0.13]) {
    const t = Math.max(0, b + d);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', t.toFixed(3), '-i', video, '-frames:v', '1', `${out}/cut-${b.toFixed(1)}${d < 0 ? 'a-out' : 'b-in'}.jpg`]);
  }
}
console.log(`sheet and cut frames in ${out}. Open them at full size and write down what you see.`);
