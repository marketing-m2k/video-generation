// Voice generation: one cached file per sentence, silence trimmed, own pauses, joined per scene.
//   node scripts/make-vo.mjs <slug> [--dry] [scene numbers...]
// --dry writes SILENT placeholders with estimated lengths so timing, storyboard and captions can be checked with no spend.
// Real generation only after the owner's GO and after the owner has picked provider AND voice (script.json: provider, voice, speed).
// Rewrites only the scenes you name (e.g. a repaired paragraph) and keeps the others in vo-timing.json.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { projectPaths } from './env.mjs';
import { synth } from './voice/providers.mjs';
import { lintScript } from './lint-script.mjs';

const args = process.argv.slice(2);
const slug = args[0];
const dry = args.includes('--dry');
const only = args.slice(1).filter((x) => /^\d+$/.test(x)).map(Number);
const { src, pub } = projectPaths(slug);
const cfg = JSON.parse(fs.readFileSync(`${src}/script.json`, 'utf8'));

const lint = lintScript(cfg);
lint.errors.forEach((e) => console.log('ERROR', e));
if (lint.errors.length) { console.log('Fix the script first. Nothing generated.'); process.exit(1); }
lint.warns.forEach((e) => console.log('warn ', e));

const dir = `${pub}/vo`;
const parts = `${dir}/parts`;
fs.mkdirSync(parts, { recursive: true });
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const trim = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.02,areverse';
const tpath = `${dir}/vo-timing.json`;
const timing = fs.existsSync(tpath) ? JSON.parse(fs.readFileSync(tpath, 'utf8')) : {};

for (const [si, sc] of cfg.scenes.entries()) {
  const n = si + 1;
  if (only.length && !only.includes(n)) continue;
  const speed = sc.speed ?? cfg.speed ?? 1;
  const starts = [], lens = [], files = [];
  let t = 0;
  for (const [k, text] of sc.sentences.entries()) {
    const key = crypto.createHash('md5').update([dry ? 'dry' : cfg.provider, cfg.voice, speed, text].join('|')).digest('hex').slice(0, 10);
    const cut = `${parts}/${key}.wav`;
    if (!fs.existsSync(cut)) {
      if (dry) {
        const secs = Math.max(0.6, text.split(/\s+/).length / 2.4 / (speed || 1) * 0.9);
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', secs.toFixed(3), cut]);
      } else {
        const raw = `${parts}/${key}.raw.wav`;
        await synth({ provider: cfg.provider, voice: cfg.voice, text, speed, out: raw, model: cfg.model });
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `aresample=44100,aformat=channel_layouts=mono,${trim},apad=pad_dur=0.04`, cut]);
        fs.unlinkSync(raw);
      }
    }
    files.push(cut);
  }
  const inputs = [], labels = [];
  files.forEach((f, k) => {
    const d = dur(f); starts.push(Number(t.toFixed(3))); lens.push(Number(d.toFixed(3))); t += d;
    inputs.push('-i', f); labels.push(`[${labels.length}:a]`);
    if (k < files.length - 1) { const g = sc.gap[k] ?? 0.5; t += g; inputs.push('-f', 'lavfi', '-t', String(g), '-i', 'anullsrc=r=44100:cl=mono'); labels.push(`[${labels.length}:a]`); }
  });
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${labels.join('')}concat=n=${labels.length}:v=0:a=1[a]`, '-map', '[a]', '-ar', '44100', `${dir}/s${n}.wav`]);
  timing[`s${n}`] = { total: Number(dur(`${dir}/s${n}.wav`).toFixed(3)), starts, lens, text: sc.sentences };
  const words = sc.sentences.join(' ').split(/\s+/).length;
  const speaking = lens.reduce((a, b) => a + b, 0);
  console.log(`s${n}`, `${timing[`s${n}`].total.toFixed(1)}s`, `${Math.round(words / speaking * 60)} wpm speaking (rule: 140-165)`, `${Math.round(words / timing[`s${n}`].total * 60)} wpm incl. pauses`, dry ? '(DRY: silent placeholder)' : '');
}
fs.writeFileSync(tpath, JSON.stringify(timing, null, 1));

// Lag check: a long silent gap between two sentences is only OK if the screen clearly moves. Flag every gap over 1.8 s.
for (const [k, v] of Object.entries(timing)) {
  for (let i = 0; i < v.starts.length - 1; i++) {
    const gap = v.starts[i + 1] - (v.starts[i] + v.lens[i]);
    if (gap > 1.8) console.log(`LAG RISK ${k}: ${gap.toFixed(1)} s of silence after "${v.text[i].slice(0, 40)}". Tighten the gap or cut the screen action.`);
  }
}
if (dry) console.log('DRY RUN: placeholders only. Delete public-<slug>/vo/parts before real generation.');
