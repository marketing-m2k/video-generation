// Bake each edit segment into its own constant-speed mp4 (retime, freeze, blur) and write remapped cursor tracks.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const edits = JSON.parse(fs.readFileSync('src/chrome-video/edits.json', 'utf8'));
const foot = 'public-chrome/footage';
const out = 'public-chrome/cuts';
fs.mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
const baked = {};
const posAt = (ev, t) => { // interpolate cursor position at take time t
  let a = ev[0];
  for (const e of ev) { if (e.t <= t) a = e; else { const k = (t - a.t) / Math.max(0.001, e.t - a.t); return [a.x + (e.x - a.x) * k, a.y + (e.y - a.y) * k]; } }
  return [a.x, a.y];
};
for (const [scene, segs] of Object.entries(edits)) {
  for (const s of segs) {
    const src = `${foot}/${s.take}.mp4`;
    const track = JSON.parse(fs.readFileSync(`${foot}/${s.take}.cursor.json`, 'utf8')).events;
    const dst = `${out}/${s.id}.mp4`;
    const blur = s.blur ? ',split[a][b];[b]crop=520:70:700:985,boxblur=16:4[bb];[a][bb]overlay=700:985' : '';
    let events;
    if (s.freeze !== undefined) {
      const png = `${out}/${s.id}.png`;
      if (!only.length || only.includes(s.id)) {
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(s.freeze), '-i', src, '-frames:v', '1', png]);
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-i', png, '-t', String(s.dur), '-vf', `format=yuv420p${blur}`, '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', dst]);
      }
      const [x, y] = posAt(track, s.freeze);
      events = [{ t: 0, x, y, e: 'm' }, { t: s.dur, x, y, e: 'm' }];
    } else {
      const rate = (s.to - s.from) / s.dur;
      if (!only.length || only.includes(s.id)) {
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(s.from), '-t', String(s.to - s.from), '-i', src, '-vf', `setpts=(PTS-STARTPTS)/${rate},fps=30${blur}`, '-t', String(s.dur), '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', dst]);
      }
      const [x0, y0] = posAt(track, s.from);
      events = [{ t: 0, x: x0, y: y0, e: 'm' }];
      for (const e of track) if (e.t > s.from && e.t < s.to) events.push({ t: Number(((e.t - s.from) / rate).toFixed(3)), x: e.x, y: e.y, e: e.e });
      const [x1, y1] = posAt(track, s.to);
      events.push({ t: s.dur, x: x1, y: y1, e: 'm' });
    }
    if (s.fake) events = s.fake.map(([t, x, y, e]) => ({ t, x, y, e }));
    baked[s.id] = { scene, at: s.at, dur: s.dur, noCursor: !!s.fake === false ? false : false, events };
    console.log(s.id.padEnd(10), s.freeze !== undefined ? 'freeze ' + s.freeze : `rate ${((s.to - s.from) / s.dur).toFixed(2)}x`, 'at', s.at, 'dur', s.dur);
  }
}
const prev = fs.existsSync('public-chrome/edits-baked.json') ? JSON.parse(fs.readFileSync('public-chrome/edits-baked.json', 'utf8')) : {};
fs.writeFileSync('public-chrome/edits-baked.json', JSON.stringify({ ...prev, ...baked }));
