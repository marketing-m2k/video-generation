// Screen scenes: real recordings only (see .claude/skills/growxq-screen-recording). Cursor logs and baked clips live in public-__SLUG__/footage.
import shots from './shots.json';
import { makeScreen, Ev, Shot } from '../lib/screen';

declare const require: { context: (d: string, s: boolean, r: RegExp) => { (k: string): { events: Ev[] }; keys: () => string[] } };
const ctx = require.context('../../public-__SLUG__/footage', false, /\.cursor\.json$/);
export const TRACK: Record<string, Ev[]> = Object.fromEntries(ctx.keys().map((k) => [k.replace('./', '').replace('.cursor.json', ''), ctx(k).events]));
export const SHOTS = shots as unknown as Record<string, Shot[]>;
export const { Screen, clickCues } = makeScreen(SHOTS, TRACK);
