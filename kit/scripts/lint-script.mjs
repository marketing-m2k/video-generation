// Free script lint (no API call). Run before any voice generation. Exit code 1 on errors.
// node scripts/lint-script.mjs <slug>
import fs from 'node:fs';
import path from 'node:path';
import { projectPaths } from './env.mjs';

const TELLS = ['delve', 'tapestry', 'testament', 'seamless', 'leverage', 'unlock', 'elevate', 'game-changer', 'in today\'s fast-paced', 'it\'s important to note', 'navigate the landscape', 'robust'];

export function lintScript(cfg) {
  const errors = [], warns = [];
  cfg.scenes.forEach((sc, si) => {
    const where = (k) => `scene ${si + 1}, sentence ${k + 1}`;
    if ((sc.gap?.length ?? 0) !== sc.sentences.length - 1) errors.push(`scene ${si + 1}: needs ${sc.sentences.length - 1} gap values, has ${sc.gap?.length ?? 0}`);
    sc.sentences.forEach((t, k) => {
      if (/\[pause/i.test(t)) errors.push(`${where(k)}: [pause] marker inside a sentence string. Pauses are the "gap" array between sentences.`);
      if (/(\.\.\.|…)\s*[a-z]/.test(t)) errors.push(`${where(k)}: ellipsis before lowercase text (mid-sentence stop). Use a comma or a dash.`);
      if (!/[.?!]["')]?$/.test(t.trim())) errors.push(`${where(k)}: does not end with . ? or !  ("${t.slice(-24)}")`);
      if (/Grow\s?X\s?Q/.test(t) && !/GrowXQ/.test(t)) errors.push(`${where(k)}: write GrowXQ as one word`);
      const w = t.split(/\s+/).length;
      if (w > 28) warns.push(`${where(k)}: ${w} words in one sentence. One beat per sentence.`);
      for (const x of TELLS) if (t.toLowerCase().includes(x)) warns.push(`${where(k)}: AI-writing tell "${x}". Run humanizer.`);
      if ((t.match(/—/g) ?? []).length > 0) warns.push(`${where(k)}: em dash. Prefer a comma or a full stop in spoken text.`);
    });
    (sc.gap ?? []).forEach((g, k) => { if (g > 1.8) warns.push(`scene ${si + 1}: gap ${k + 1} is ${g}s. Over ~1.8s of silence reads as lag unless something clearly moves on screen.`); });
  });
  const words = cfg.scenes.flatMap((s) => s.sentences).join(' ').split(/\s+/).length;
  return { errors, warns, words, estSeconds: Math.round(words / 2.4) };
}

if (process.argv[1] && /lint-script\.mjs$/.test(process.argv[1])) {
  const slug = process.argv[2];
  if (!slug) { console.log('usage: node scripts/lint-script.mjs <slug>'); process.exit(2); }
  const cfg = JSON.parse(fs.readFileSync(path.join(projectPaths(slug).src, 'script.json'), 'utf8'));
  const r = lintScript(cfg);
  r.errors.forEach((e) => console.log('ERROR', e));
  r.warns.forEach((e) => console.log('warn ', e));
  console.log(`${r.words} words, about ${r.estSeconds}s spoken before pauses. ${r.errors.length} errors, ${r.warns.length} warnings.`);
  process.exit(r.errors.length ? 1 : 0);
}
