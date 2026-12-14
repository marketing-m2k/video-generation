// Smallest.ai text to speech. The key is read from outside OneDrive and never printed.
//   node smallest.mjs check
//   node smallest.mjs voices [filter]
//   node smallest.mjs say <voiceId> <out.wav> "text" [speed]
import fs from 'node:fs';
import path from 'node:path';

const env = fs.readFileSync('C:/Users/Roshan/.growxq/.env', 'utf8');
const key = env.match(/^[ \t]*SMALLEST_API_KEY[ \t]*=[ \t]*["']?([^"'\s]+)/m)?.[1];
if (!key) {
  console.log('SMALLEST_API_KEY is empty. Paste your key after the = in C:/Users/Roshan/.growxq/.env and save.');
  process.exit(1);
}
const BASE = 'https://api.smallest.ai/waves/v1';
const auth = { Authorization: `Bearer ${key}` };

async function voices() {
  const r = await fetch(`${BASE}/lightning-v3.1-pro/get_voices`, { headers: auth });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return (await r.json()).voices;
}

const [cmd, ...a] = process.argv.slice(2);
if (cmd === 'check') {
  console.log(`Key works. ${(await voices()).length} voices available.`);
} else if (cmd === 'voices') {
  for (const v of await voices()) {
    const line = `${v.voiceId} | ${v.displayName} | ${JSON.stringify(v.tags)}`;
    if (!a[0] || line.toLowerCase().includes(a[0].toLowerCase())) console.log(line);
  }
} else if (cmd === 'say') {
  const [voice_id, out, text, speed] = a;
  const r = await fetch(`${BASE}/tts`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json', Accept: 'audio/wav' },
    body: JSON.stringify({ model: 'lightning_v3.1_pro', voice_id, text, sample_rate: 44100, output_format: 'wav', speed: Number(speed ?? 1) }),
  });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()));
  console.log('wrote', out);
} else {
  console.log('Use: check | voices [filter] | say <voiceId> <out.wav> "text" [speed]');
}
