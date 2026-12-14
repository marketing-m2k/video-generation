// Caption line splitting, shared by the burned-in captions (film.tsx) and the SRT writer (scripts/finish.mjs).
// Rules (owner): own band, balanced lines, at most 44 characters, break after punctuation when possible,
// never split "$4,230" or "one-page" (they are single tokens here because we split on spaces only).

/** @param {string} txt @param {number} [MAX] @returns {string[]} */
export function splitCaption(txt, MAX = 44) {
  const words = txt.split(' ');
  const n = Math.max(1, Math.ceil(txt.length / MAX));
  if (n === 1) return [txt];
  const chunks = [];
  let rest = words.slice();
  for (let k = n; k > 1; k--) {
    const target = rest.join(' ').length / k;
    let best = 1, bestScore = 1e9, len = 0;
    for (let i = 0; i < rest.length - 1; i++) {
      len += (i ? 1 : 0) + rest[i].length;
      const punct = /[,.;:]$/.test(rest[i]) ? -14 : 0;
      const sc = Math.abs(len - target) + punct + (len > MAX ? 50 : 0);
      if (sc < bestScore) { bestScore = sc; best = i + 1; }
    }
    chunks.push(rest.slice(0, best).join(' '));
    rest = rest.slice(best);
  }
  chunks.push(rest.join(' '));
  return chunks;
}

/** Time each chunk by its share of the sentence length. Returns [start, end, text][] relative to scene voice start. */
export function timeChunks(text, start, len, MAX = 44) {
  const chunks = splitCaption(text, MAX);
  const total = chunks.reduce((n, c) => n + c.length, 0);
  const out = [];
  let t = start;
  for (const c of chunks) { const d = (len * c.length) / total; out.push([t, t + d, c]); t += d; }
  return out;
}
