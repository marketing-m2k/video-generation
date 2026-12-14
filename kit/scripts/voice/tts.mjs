// node scripts/voice/tts.mjs check smallest|sarvam
// node scripts/voice/tts.mjs voices smallest [filter]
// node scripts/voice/tts.mjs say <provider> <voice> <out.wav> "text" [speed]      -> one audition sample
// Auditions: numbered, one per candidate voice, same sentence, then the OWNER picks (provider AND voice name are always the owner's call).
import { smallestVoices, synth } from './providers.mjs';
const [cmd, ...a] = process.argv.slice(2);
if (cmd === 'check') {
  if (a[0] === 'smallest') console.log(`Smallest key works. ${(await smallestVoices()).length} voices.`);
  else { await synth({ provider: a[0], voice: 'aparna_en_edtech', text: 'Check.', out: 'check.wav' }); console.log(`${a[0]} key works (wrote check.wav, delete it).`); }
} else if (cmd === 'voices') {
  for (const v of await smallestVoices()) {
    const line = `${v.voiceId} | ${v.displayName} | ${JSON.stringify(v.tags)}`;
    if (!a[1] || line.toLowerCase().includes(a[1].toLowerCase())) console.log(line);
  }
} else if (cmd === 'say') {
  const [provider, voice, out, text, speed] = a;
  await synth({ provider, voice, out, text, speed: Number(speed ?? 1) });
  console.log('wrote', out);
} else console.log('Use: check <provider> | voices smallest [filter] | say <provider> <voice> <out.wav> "text" [speed]');
