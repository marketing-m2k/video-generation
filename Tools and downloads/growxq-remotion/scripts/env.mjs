// Shared helpers: key loading (never prints keys), paths.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = path.resolve(KIT, '..');
/** Where deliverables go. Set GROWXQ_FINAL to your shared "Final files" folder; default is <repo>/Final files (git-ignored). */
export const FINAL = process.env.GROWXQ_FINAL || path.join(REPO, 'Final files');
/** Keys live OUTSIDE the repo: $GROWXQ_ENV or ~/.growxq/.env. Format: NAME=value per line. */
export const ENV_FILE = process.env.GROWXQ_ENV || path.join(os.homedir(), '.growxq', '.env');

export function loadKey(name) {
  if (process.env[name]) return process.env[name];
  if (!fs.existsSync(ENV_FILE)) throw new Error(`${name} not set and ${ENV_FILE} does not exist. Create it outside the repo (see .env.example). Never paste keys in chat.`);
  const m = fs.readFileSync(ENV_FILE, 'utf8').match(new RegExp(`^[ \\t]*${name}[ \\t]*=[ \\t]*["']?([^"'\\r\\n]+)`, 'm'));
  const v = m?.[1]?.trim();
  if (!v) throw new Error(`${name} is empty in ${ENV_FILE}. Ask the owner to add it; do not print it.`);
  return v;
}

export function projectPaths(slug) {
  return { src: path.join(KIT, 'src', slug), pub: path.join(KIT, `public-${slug}`), final: path.join(FINAL, slug) };
}
