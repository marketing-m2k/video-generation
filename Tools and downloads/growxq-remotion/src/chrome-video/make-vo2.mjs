// Smallest.ai voice "reva": one file per sentence, silence trimmed, own pauses, joined per scene. Writes vo/sN.wav and vo-timing.json.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const scenes = JSON.parse(fs.readFileSync('src/chrome-video/script2.json', 'utf8'));
const dir = 'public-chrome/vo';
const parts = `${dir}/parts`;
fs.mkdirSync(parts, { recursive: true });
const only = process.argv.slice(2).map(Number);
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const trim = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.02,areverse';
const timing = fs.existsSync(`${dir}/vo-timing.json`) ? JSON.parse(fs.readFileSync(`${dir}/vo-timing.json`, 'utf8')) : {};
for (const [si, sc] of scenes.entries()) {
  const n = si + 1;
  if (only.length && !only.includes(n)) continue;
  const starts = []; const lens = []; let t = 0;
  const files = [];
  sc.sentences.forEach((text, k) => {
    const raw = `${parts}/s${n}-${k}.raw.wav`; const cut = `${parts}/s${n}-${k}.wav`;
    execFileSync('node', ['../voice/smallest.mjs', 'say', 'reva', raw, text, String(sc.speed)], { stdio: 'ignore' });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `aresample=44100,aformat=channel_layouts=mono,${trim},apad=pad_dur=0.04`, cut]);
    files.push(cut);
  });
  const inputs = []; const labels = [];
  files.forEach((f, k) => {
    const d = dur(f); starts.push(Number(t.toFixed(3))); lens.push(Number(d.toFixed(3))); t += d;
    inputs.push('-i', f); labels.push(`[${labels.length}:a]`);
    if (k < files.length - 1) { const g = sc.gap[k] ?? 0.4; t += g; inputs.push('-f', 'lavfi', '-t', String(g), '-i', 'anullsrc=r=44100:cl=mono'); labels.push(`[${labels.length}:a]`); }
  });
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${labels.join('')}concat=n=${labels.length}:v=0:a=1[a]`, '-map', '[a]', '-ar', '44100', `${dir}/s${n}.wav`]);
  timing[`s${n}`] = { total: Number(dur(`${dir}/s${n}.wav`).toFixed(3)), starts, lens, text: sc.sentences };
  const words = sc.sentences.join(' ').split(/\s+/).length;
  console.log(`s${n}`, timing[`s${n}`].total.toFixed(1) + 's', Math.round(words / timing[`s${n}`].total * 60) + ' wpm');
}
fs.writeFileSync(`${dir}/vo-timing.json`, JSON.stringify(timing, null, 1));
const all = Object.values(timing); const words = scenes.flatMap((s) => s.sentences).join(' ').split(/\s+/).length;
const tot = all.reduce((a, b) => a + b.total, 0);
console.log('TOTAL', tot.toFixed(1) + 's', words + ' words', Math.round(words / tot * 60) + ' wpm');
