import fs from "fs";
import path from "path";

const SR = 44100;
const root = process.cwd();
const musicDir = path.join(root, "public", "music pack");
const sfxDir = path.join(root, "public", "sound pack");
fs.mkdirSync(musicDir, {recursive: true});
fs.mkdirSync(sfxDir, {recursive: true});

let seed = 1234;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

function writeWav(file, L, R) {
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = peak > 0 ? 0.89 / peak : 1;
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}

const mono = (n) => new Float32Array(n);

// ---------- SFX ----------
function sfx(name, seconds, fn, stereo = true) {
  const n = Math.floor(seconds * SR);
  const L = mono(n);
  const R = mono(n);
  fn(L, R, n);
  writeWav(path.join(sfxDir, name + ".wav"), L, R);
}

// band-passed noise sweep, state variable filter
function sweep(L, R, n, f0, f1, q, curve = 1) {
  let lpL = 0, bpL = 0, lpR = 0, bpR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const f = f0 * Math.pow(f1 / f0, Math.pow(t, curve));
    const k = 2 * Math.sin((Math.PI * f) / SR);
    const env = Math.sin(Math.PI * Math.pow(t, 0.7)) ** 1.4;
    for (const side of [0, 1]) {
      const x = rnd();
      if (side === 0) {
        lpL += k * bpL; const hp = x - lpL - q * bpL; bpL += k * hp; L[i] = bpL * env * 0.9;
      } else {
        lpR += k * bpR; const hp = x - lpR - q * bpR; bpR += k * hp; R[i] = bpR * env * 0.9;
      }
    }
  }
}

sfx("whoosh", 0.7, (L, R, n) => sweep(L, R, n, 300, 5200, 0.55, 1.2));
sfx("whoosh-soft", 0.45, (L, R, n) => sweep(L, R, n, 500, 3200, 0.7, 1));
sfx("riser", 2.2, (L, R, n) => {
  sweep(L, R, n, 200, 9000, 0.5, 2.2);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    ph += (2 * Math.PI * (220 + 1400 * t * t)) / SR;
    const s = Math.sin(ph) * 0.18 * t;
    L[i] = L[i] * t + s;
    R[i] = R[i] * t + s;
  }
});
sfx("pop", 0.16, (L, R, n) => {
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (900 * Math.exp(-t * 28) + 260)) / SR;
    const s = Math.sin(ph) * Math.exp(-t * 26);
    L[i] = R[i] = s;
  }
});
sfx("click", 0.08, (L, R, n) => {
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const s = (rnd() * 0.6 + Math.sin(2 * Math.PI * 2400 * t) * 0.5) * Math.exp(-t * 90);
    L[i] = R[i] = s;
  }
});
sfx("tick", 0.04, (L, R, n) => {
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    L[i] = R[i] = (rnd() * 0.8 + Math.sin(2 * Math.PI * 3600 * t) * 0.3) * Math.exp(-t * 220);
  }
});
sfx("ding", 1.5, (L, R, n) => {
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const s =
      Math.sin(2 * Math.PI * 1318.5 * t) * 0.6 * Math.exp(-t * 3.2) +
      Math.sin(2 * Math.PI * 1976 * t) * 0.35 * Math.exp(-t * 4.5) +
      Math.sin(2 * Math.PI * 2637 * t) * 0.2 * Math.exp(-t * 6);
    L[i] = s;
    R[i] = s;
  }
});
sfx("success", 1.1, (L, R, n) => {
  const notes = [659.25, 830.6, 987.77, 1318.5];
  for (let k = 0; k < notes.length; k++) {
    const start = Math.floor(k * 0.07 * SR);
    for (let i = start; i < n; i++) {
      const t = (i - start) / SR;
      const s = Math.sin(2 * Math.PI * notes[k] * t) * 0.5 * Math.exp(-t * 4) + Math.sin(2 * Math.PI * notes[k] * 2 * t) * 0.12 * Math.exp(-t * 6);
      L[i] += s;
      R[i] += s;
    }
  }
});
sfx("boom", 1.8, (L, R, n) => {
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (38 + 90 * Math.exp(-t * 7))) / SR;
    const s = Math.sin(ph) * Math.exp(-t * 2.4) + rnd() * 0.35 * Math.exp(-t * 18);
    L[i] = R[i] = s;
  }
});

// ---------- MUSIC ----------
const BPM = 108;
const BEAT = (60 / BPM) * SR;
const BARS = 36;
const total = Math.floor(BARS * 4 * BEAT);
const L = mono(total);
const R = mono(total);

const CHORDS = [
  {root: 45, notes: [57, 60, 64, 67]}, // Am7
  {root: 41, notes: [53, 57, 60, 64]}, // Fmaj7
  {root: 48, notes: [55, 60, 64, 67]}, // C
  {root: 43, notes: [55, 59, 62, 66]}, // G6
];

function add(buf, i, v) {
  if (i >= 0 && i < buf.length) buf[i] += v;
}

// pad
for (let bar = 0; bar < BARS; bar++) {
  const ch = CHORDS[bar % 4];
  const s0 = Math.floor(bar * 4 * BEAT);
  const len = Math.floor(4 * BEAT);
  for (const [ni, m] of ch.notes.entries()) {
    for (const det of [-0.12, 0.12]) {
      const f = hz(m + det);
      let lp = 0;
      for (let i = 0; i < len + 2000; i++) {
        const t = i / (len + 2000);
        const env = Math.min(1, i / 9000) * Math.min(1, (len + 2000 - i) / 9000);
        const saw = ((i * f / SR) % 1) * 2 - 1;
        lp += 0.05 * (saw - lp);
        const v = lp * env * 0.07;
        const pan = ni % 2 ? 0.65 : 0.35;
        add(L, s0 + i, v * (1 - pan) * 2);
        add(R, s0 + i, v * pan * 2);
      }
    }
  }
}

// bass + arp + drums
const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];
for (let bar = 0; bar < BARS; bar++) {
  const ch = CHORDS[bar % 4];
  const phase = bar < 2 ? 0 : bar < 4 ? 1 : 2; // intro -> build -> full
  for (let step = 0; step < 8; step++) {
    const pos = Math.floor((bar * 4 + step * 0.5) * BEAT);
    // arp pluck
    if (phase >= 1) {
      const f = hz(ch.notes[arpPattern[step]] + 12);
      const len = Math.floor(0.35 * SR);
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const s = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(4 * Math.PI * f * t)) * Math.exp(-t * 11) * 0.11;
        add(L, pos + i, s * (step % 2 ? 0.7 : 1));
        add(R, pos + i, s * (step % 2 ? 1 : 0.7));
      }
    }
  }
  for (let beat = 0; beat < 4; beat++) {
    const pos = Math.floor((bar * 4 + beat) * BEAT);
    if (phase >= 2) {
      // kick
      const klen = Math.floor(0.3 * SR);
      let ph = 0;
      for (let i = 0; i < klen; i++) {
        const t = i / SR;
        ph += (2 * Math.PI * (48 + 110 * Math.exp(-t * 30))) / SR;
        const s = Math.sin(ph) * Math.exp(-t * 11) * 0.62;
        add(L, pos + i, s);
        add(R, pos + i, s);
      }
      // bass
      const bf = hz(ch.root);
      const blen = Math.floor(0.45 * BEAT);
      for (let i = 0; i < blen; i++) {
        const t = i / SR;
        const s = Math.sin(2 * Math.PI * bf * t) * Math.exp(-t * 4) * 0.26;
        add(L, pos + Math.floor(0.5 * BEAT) + i, s);
        add(R, pos + Math.floor(0.5 * BEAT) + i, s);
      }
      // offbeat hat
      const hpos = pos + Math.floor(0.5 * BEAT);
      const hlen = Math.floor(0.05 * SR);
      let prev = 0;
      for (let i = 0; i < hlen; i++) {
        const x = rnd();
        const hp = x - prev;
        prev = x;
        const s = hp * Math.exp(-i / SR * 70) * 0.13;
        add(L, hpos + i, s);
        add(R, hpos + i, s);
      }
      // clap on 2 and 4
      if (beat === 1 || beat === 3) {
        const clen = Math.floor(0.14 * SR);
        for (let i = 0; i < clen; i++) {
          const s = rnd() * Math.exp(-i / SR * 28) * 0.17;
          add(L, pos + i, s);
          add(R, pos + i, s);
        }
      }
    }
  }
}

// light stereo echo for width
const delay = Math.floor(0.375 * BEAT * 2);
for (let i = total - 1; i >= delay; i--) {
  L[i] += R[i - delay] * 0.22;
  R[i] += L[i - delay] * 0.22;
}
// fades
const fadeIn = SR * 1.5;
const fadeOut = SR * 4;
for (let i = 0; i < total; i++) {
  const g = Math.min(1, i / fadeIn) * Math.min(1, (total - i) / fadeOut);
  L[i] *= g;
  R[i] *= g;
}
writeWav(path.join(musicDir, "upbeat.wav"), L, R);
console.log("audio done", (total / SR).toFixed(1) + "s music");
