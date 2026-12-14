// Original score for the launch film, synthesised here so there is no outside licence to clear.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const timing = JSON.parse(fs.readFileSync(path.join(here, 'vo-timing.json'), 'utf8'));
const at = (n) => timing[n - 1].start;
const SR = 44100;
const DUR = 76;
const N = Math.floor(DUR * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
const BPM = 112;
const BEAT = 60 / BPM;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 7;
const noise = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function add(t0, len, fn, gain = 1, pan = 0) {
  const a = Math.floor(t0 * SR);
  const n = Math.floor(len * SR);
  for (let i = 0; i < n && a + i < N; i++) {
    if (a + i < 0) continue;
    const v = fn(i / SR, i) * gain;
    L[a + i] += v * (1 - Math.max(0, pan));
    R[a + i] += v * (1 + Math.min(0, pan));
  }
}
const env = (t, len, a, r) => Math.min(1, t / a) * Math.min(1, Math.max(0, (len - t) / r));
const pad = (t0, len, notes, gain) => notes.forEach((m, k) => {
  for (const det of [-0.06, 0.06]) {
    const f = hz(m + det);
    add(t0, len, (t) => (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)) * env(t, len, 0.5, 0.7), gain, det * 8 * (k % 2 ? 1 : -1));
  }
});
const pluck = (t0, m, gain, pan) => add(t0, 0.5, (t) => (Math.sin(2 * Math.PI * hz(m) * t) + 0.35 * Math.sin(6 * Math.PI * hz(m) * t) * Math.exp(-t * 18)) * Math.exp(-t * 9) * Math.min(1, t / 0.004), gain, pan);
const kick = (t0, gain) => add(t0, 0.35, (t) => Math.sin(2 * Math.PI * (48 * t + 70 * (1 - Math.exp(-t * 30)) / 30)) * Math.exp(-t * 11), gain);
const hat = (t0, gain) => { let p = 0; add(t0, 0.06, (t) => { const x = noise(); const v = x - p; p = x; return v * Math.exp(-t * 70); }, gain, 0.25); };
const clap = (t0, gain) => { let lp = 0; add(t0, 0.18, (t) => { const x = noise(); lp += 0.35 * (x - lp); return (x - lp) * Math.exp(-t * 28); }, gain, -0.1); };
const bass = (t0, len, m, gain) => add(t0, len, (t) => Math.tanh(1.6 * Math.sin(2 * Math.PI * hz(m) * t)) * env(t, len, 0.01, 0.08), gain);

// Am F C G for the problem, C G Am F once GrowXQ arrives
const dark = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]];
const bright = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]];
const reveal = at(5) - 0.1;
const offerHush = at(17) - 0.1;
const offerDrop = at(18) - 0.1;
const outro = at(20) - 0.1;
const BAR = BEAT * 4;

function section(from, to, chords, { drums = 0, arp = 0, low = 0, padGain = 0.05 }) {
  for (let bar = 0, t = from; t < to - 0.05; bar++, t += BAR) {
    const len = Math.min(BAR, to - t);
    const ch = chords[bar % 4];
    pad(t, len + 0.4, ch, padGain);
    for (let b = 0; b < 8; b++) {
      const bt = t + b * BEAT / 2;
      if (bt >= to) break;
      if (arp) pluck(bt, ch[[0, 1, 2, 1, 0, 2, 1, 2][b]] + 12, arp, b % 2 ? 0.35 : -0.35);
      if (low && b % 2 === 0) bass(bt, BEAT * 0.8, ch[0] - 24, low);
      if (drums) {
        if (b % 2 === 0) kick(bt, 0.42 * drums);
        if (b === 2 || b === 6) clap(bt, 0.16 * drums);
        hat(bt + BEAT / 4, 0.07 * drums);
      }
    }
  }
}
section(0, reveal, dark, { arp: 0.035, padGain: 0.045 });
section(reveal, at(15) - 0.1, bright, { drums: 0.75, arp: 0.06, low: 0.11 });
section(at(15) - 0.1, offerHush, bright, { drums: 0.4, arp: 0.05, low: 0.08 });
section(offerHush, offerDrop, bright, { padGain: 0.05 });
section(offerDrop, outro, bright, { drums: 1, arp: 0.07, low: 0.13 });
section(outro, DUR, bright, { arp: 0.045, padGain: 0.055 });
// impacts on the two big arrivals, with a rising noise swell before each
for (const t of [reveal, offerDrop]) {
  kick(t, 0.8);
  let lp = 0;
  add(t - 1.2, 1.2, (s) => { lp += (0.02 + 0.3 * (s / 1.2) ** 2) * (noise() - lp); return lp * (s / 1.2) ** 2; }, 0.28);
}

let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.85 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4);
}
fs.writeFileSync(path.resolve(here, '../../public-launch/music.wav'), buf);
console.log('music written', DUR, 's');
