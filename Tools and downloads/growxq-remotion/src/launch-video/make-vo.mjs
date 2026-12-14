// Narration for the GrowXQ launch film: one clip per sentence, each with its own pace and the pause after it.
//   node make-vo.mjs            generates missing clips and rebuilds the full track
//   node make-vo.mjs 7 12       regenerates only those clips
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const clips = path.join(root, 'public-launch/vo');
const preview = path.resolve(root, '../../Final files/growxq-launch/narration-draft-reva.wav');
const smallest = path.resolve(root, '../voice/smallest.mjs');

// [spoken text, speed, pause after in seconds]
export const lines = [
  ["You're great at the work.", 0.94, 0.55],
  ["So why's it still so hard to find your next client?", 0.96, 1.0],
  ["Big firms have it all. The technology, the network, the name.", 1.0, 0.55],
  ["And you? You're building all of that after hours.", 0.95, 1.0],
  ["Meet Grow X Q.", 0.9, 0.5],
  ["It's an ecosystem for finance, tax and legal professionals.", 0.98, 0.9],
  ["First, you get found.", 0.95, 0.4],
  ["Your profile's verified, you can publish in the Library, and consultation requests come straight to you.", 1.02, 0.8],
  ["Second, you keep your fee.", 0.95, 0.4],
  ["We take no cut. None.", 0.92, 0.8],
  ["Third, there's AI, without the overwhelm.", 0.96, 0.35],
  ["You get learning paths picked for the kind of work you do.", 1.02, 0.75],
  ["And you're not doing this alone.", 0.94, 0.35],
  ["Meet verified peers, and find your events in one calendar.", 1.0, 0.9],
  ["Joining's simple. Apply in a few minutes, and our team checks your credentials.", 1.02, 0.45],
  ["It's for professionals with five years of experience or more.", 0.98, 1.0],
  ["Now, here's the good part.", 0.92, 0.7],
  ["We're launching, so your first six months are free.", 0.95, 0.55],
  ["Just use the code, Launch two fifty.", 0.9, 1.0],
  ["Grow X Q. Where expertise thrives.", 0.9, 0.5],
  ["Come and apply at grow x q dot com.", 0.96, 0.8],
];

fs.mkdirSync(clips, { recursive: true });
fs.mkdirSync(path.dirname(preview), { recursive: true });
const only = process.argv.slice(2).map(Number);
const duration = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
// trim the silence the engine leaves at both ends, so the pauses are exactly what is written above
const trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,afade=t=in:d=0.012';

let at = 0.3;
const timing = [];
const inputs = [];
const filters = [];
for (const [i, [text, speed, pause]] of lines.entries()) {
  const n = String(i + 1).padStart(2, '0');
  const raw = path.join(clips, `raw-${n}.wav`);
  const out = path.join(clips, `line-${n}.wav`);
  if (only.includes(i + 1) || !fs.existsSync(raw)) {
    execFileSync('node', [smallest, 'say', 'reva', raw, text, String(speed)], { stdio: 'ignore' });
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', trim, out]);
  const d = duration(out);
  timing.push({ n: i + 1, text, start: Number(at.toFixed(3)), duration: Number(d.toFixed(3)) });
  inputs.push('-i', out);
  filters.push(`[${i}:a]adelay=${Math.round(at * 1000)}:all=1[a${i}]`);
  at += d + pause;
}
execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex',
  `${filters.join(';')};${lines.map((_, i) => `[a${i}]`).join('')}amix=inputs=${lines.length}:duration=longest:normalize=0,apad=whole_dur=${at.toFixed(3)},loudnorm=I=-16:TP=-1.5:LRA=11[out]`,
  '-map', '[out]', '-ar', '48000', preview]);
fs.writeFileSync(path.join(here, 'vo-timing.json'), JSON.stringify(timing, null, 2));
const words = lines.reduce((s, [t]) => s + t.split(/\s+/).length, 0);
const speech = timing.reduce((s, t) => s + t.duration, 0);
console.log(`total ${duration(preview).toFixed(1)}s, speech ${speech.toFixed(1)}s, ${words} words, ${Math.round(words / speech * 60)} wpm while speaking`);
for (const t of timing) console.log(String(t.n).padStart(2), t.start.toFixed(1).padStart(5), t.duration.toFixed(1), t.text);
