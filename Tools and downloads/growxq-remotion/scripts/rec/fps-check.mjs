// node fps-check.mjs file.mkv [seconds]  -> prints real frame spacing stats
import { execFileSync } from 'node:child_process';
const [f, secs = '60'] = process.argv.slice(2);
const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'frame=pts_time', '-of', 'csv=p=0', '-read_intervals', `%+${secs}`, f], { maxBuffer: 1 << 26 }).toString().trim().split('\n').map(Number).filter((n) => !Number.isNaN(n)).sort((a, b) => a - b);
let bad = 0, max = 0; const gaps = [];
for (let i = 1; i < out.length; i++) { const d = out[i] - out[i - 1]; if (d > 0.05) { bad++; gaps.push(`${out[i - 1].toFixed(2)}:${(d * 1000) | 0}ms`); } max = Math.max(max, d); }
const span = out[out.length - 1] - out[0];
console.log({ frames: out.length, seconds: Number(span.toFixed(2)), fps: Number((out.length / span).toFixed(2)), gapsOver50ms: bad, worstMs: Math.round(max * 1000), first: gaps.slice(0, 8) });
