import fs from 'node:fs';
const env = fs.readFileSync('C:/Users/Roshan/.growxq/.env', 'utf8');
const key = env.match(/^\s*SARVAM_API_KEY\s*=\s*["']?([^"'\r\n]+)/m)?.[1]?.trim();
if (!key) throw new Error('SARVAM_API_KEY not found');

// Spoken text. "SKILL.md" is written the way it should be said.
export const lines = [
  "You've explained your report format to AI before. So why are you typing it all again?",
  "A skill fixes that. It's a folder of instructions Claude opens when a task needs it, like a checklist for a new joiner.",
  "Inside is a file called skill dot M D: a name, when to use it, and your steps.",
  "Claude reads the short description first. It opens the rest only when your request matches.",
  "To start, turn on code execution in Settings. Then go to Customize, Skills, and switch one on, or upload yours.",
  "Say you send a monthly client summary. Save your headings, tone and checks as a skill. Next month, just ask for March's summary.",
  "It won't make your numbers right on its own, so check them. And only add skills from people you trust.",
  "If you repeat a task every week or month, make it a skill.",
];

const out = 'public-skill/vo';
fs.mkdirSync(out, { recursive: true });
const only = process.argv.slice(2).map(Number);
for (const [i, text] of lines.entries()) {
  const n = i + 1;
  const file = `${out}/s${n}.wav`;
  if (only.length ? !only.includes(n) : fs.existsSync(file)) continue;
  const r = await fetch('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: { 'api-subscription-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language_code: 'en-IN', model: 'bulbul:v4-flash', speaker: 'aparna_en_edtech', speech_sample_rate: 48000 }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`${n}: ${r.status} ${j.error?.message}`);
  fs.writeFileSync(file, Buffer.from(j.audios[0], 'base64'));
  console.log('s' + n, 'ok');
}
