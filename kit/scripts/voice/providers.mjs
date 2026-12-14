// TTS providers. One call = one sentence (never cut mid-sentence). Add a provider here, not in make-vo.
import fs from 'node:fs';
import path from 'node:path';
import { loadKey } from '../env.mjs';

const SMALLEST = 'https://api.smallest.ai/waves/v1';

export async function smallestVoices() {
  const r = await fetch(`${SMALLEST}/lightning-v3.1-pro/get_voices`, { headers: { Authorization: `Bearer ${loadKey('SMALLEST_API_KEY')}` } });
  if (!r.ok) throw new Error(`smallest ${r.status} ${await r.text()}`);
  return (await r.json()).voices;
}

/** @returns {Promise<void>} writes a wav file */
export async function synth({ provider, voice, text, speed = 1, out, model }) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  if (provider === 'smallest') {
    const r = await fetch(`${SMALLEST}/tts`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${loadKey('SMALLEST_API_KEY')}`, 'Content-Type': 'application/json', Accept: 'audio/wav' },
      body: JSON.stringify({ model: model ?? 'lightning_v3.1_pro', voice_id: voice, text, sample_rate: 44100, output_format: 'wav', speed: Number(speed) }),
    });
    if (!r.ok) throw new Error(`smallest ${r.status} ${await r.text()}`);
    fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()));
  } else if (provider === 'sarvam') {
    // Used for "What is a skill?" (bulbul:v4-flash, speaker aparna_en_edtech). Pace is applied via the `pace` field.
    const r = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: { 'api-subscription-key': loadKey('SARVAM_API_KEY'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language_code: 'en-IN', model: model ?? 'bulbul:v4-flash', speaker: voice, speech_sample_rate: 48000, ...(speed !== 1 ? { pace: Number(speed) } : {}) }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(`sarvam ${r.status} ${j.error?.message ?? ''}`);
    fs.writeFileSync(out, Buffer.from(j.audios[0], 'base64'));
  } else {
    throw new Error(`unknown provider "${provider}". Supported: smallest, sarvam. Ask the owner which provider AND voice name to use.`);
  }
}
