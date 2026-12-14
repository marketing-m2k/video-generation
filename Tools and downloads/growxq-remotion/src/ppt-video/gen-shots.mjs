// Builds shots.json from a plain segment list: [take, from, to, rate, view?]. Prints scene times so narration gaps can be checked.
import fs from 'node:fs';
const V2 = [260, 340, 1400], VB = [0, 110, 1920], VZ = [300, 120, 1320];
const mk = (list, start) => {
  let at = start; const out = [];
  for (const [take, from, to, rate, view] of list) {
    const dur = (to - from) / rate;
    out.push({ take, from, to, at: Number(at.toFixed(3)), dur: Number(dur.toFixed(3)), view: view ?? [[0, ...V2]] });
    at += dur;
  }
  return { out, end: at };
};
const A = 'A-make', B = 'B-use';
const s4 = mk([
  [A, 1.0, 9.8, 1.5, [[0, ...VB], [2.6, ...V2]]],
  [A, 9.8, 11.5, 1.7],
  [A, 11.5, 19.4, 5],
  [A, 19.4, 22.6, 1],
  [A, 31.0, 38.0, 1],
  [A, 38.0, 41.5, 1],
  [A, 52.5, 58.6, 1],
  [A, 58.6, 103.5, 10],
  [A, 103.5, 106.0, 1],
  [A, 115.5, 134.0, 2.3],
  [A, 134.0, 150.0, 1.8],
  [A, 160.5, 168.7, 2],
  [A, 168.7, 198.6, 3.5, [[0, ...V2], [5.2, ...V2], [7.2, 260, 150, 1400]]],
], 5.0);
const s5 = mk([
  [B, 0.8, 6.8, 1, [[0, ...VZ]]],
  [B, 17.0, 19.7, 1, [[0, ...VZ]]],
  [B, 19.7, 30.0, 1.3, [[0, ...VZ]]],
], 0.6);
const [a1, a2, a3] = s5.out; a2.mark = [556, 393, 276, 34, 0.5];
fs.writeFileSync('src/ppt-video/shots.json', JSON.stringify({ s4: s4.out, s5: s5.out }, null, 1));
console.log('s4 screen ends', s4.end.toFixed(2), s4.out.map((s) => s.at.toFixed(1)).join(' '));
console.log('s5 screen ends', s5.end.toFixed(2), s5.out.map((s) => s.at.toFixed(1)).join(' '));
