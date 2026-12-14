import React from 'react';
import { Easing, Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import shots from './shots.json';
import { C, clamp, Cursor } from '../skill-video/ui';

const FPS = 30;
export type Ev = { t: number; x: number; y: number; e: string };
/** view: [t (s inside the shot), x, y, w] in screen pixels; height follows the window shape. */
export type Shot = { take: string; from: number; to: number; at: number; dur: number; view: number[][]; mark?: number[]; noCursor?: boolean; hide?: number };
export const SHOTS = shots as unknown as Record<string, Shot[]>;
export const WIN = { x: 210, y: 140, w: 1500, h: 780 };

// eslint-disable-next-line @typescript-eslint/no-var-requires
declare const require: { context: (d: string, s: boolean, r: RegExp) => { (k: string): { events: Ev[] }; keys: () => string[] } };
const ctx = require.context('../../public-skills/footage', false, /\.cursor\.json$/);
const TRACK: Record<string, Ev[]> = Object.fromEntries(ctx.keys().map((k) => [k.replace('./', '').replace('.cursor.json', ''), ctx(k).events]));

const posAt = (ev: Ev[], t: number): [number, number] => {
  let a = ev[0];
  for (const e of ev) {
    if (e.t <= t) a = e;
    else {
      const k = (t - a.t) / Math.max(0.001, e.t - a.t);
      return [a.x + (e.x - a.x) * k, a.y + (e.y - a.y) * k];
    }
  }
  return [a.x, a.y];
};

const viewAt = (v: number[][], t: number) => {
  const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const ts = v.map((k) => k[0]);
  const get = (i: number) => (v.length === 1 ? v[0][i] : interpolate(t, ts, v.map((k) => k[i]), ease));
  return { x: get(1), y: get(2), w: get(3) };
};

const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
  const t = useCurrentFrame() / FPS;
  const view = viewAt(s.view, t);
  const k = WIN.w / view.w;
  const rate = (s.to - s.from) / s.dur;
  const still = s.to === s.from;
  const takeT = s.from + Math.min(t, s.dur) * rate;
  const track = TRACK[s.take];
  const [cx, cy] = posAt(track, takeT);
  const press = track.some((e) => e.e === 'down' && takeT >= e.t && takeT < e.t + 0.18 * Math.max(1, rate)) ? 1 : 0;
  const click = track.find((e) => e.e === 'down' && takeT >= e.t && takeT - e.t < 0.4 * Math.max(1, rate));
  const age = click ? (takeT - click.t) / (0.4 * Math.max(1, rate)) : 1;
  const video = (
    <OffthreadVideo muted src={staticFile(`footage/${s.take}.mp4`)} startFrom={Math.round(s.from * FPS)} playbackRate={still ? 1 : rate}
      style={{ position: 'absolute', left: -view.x * k, top: -view.y * k, width: 1920 * k, height: 1080 * k, maxWidth: 'none' }} />
  );
  return (
    <>
      {still ? <Freeze frame={0}>{video}</Freeze> : video}
      {s.mark ? (() => {
        const [x, y, w, h, at] = s.mark;
        const p = interpolate(t, [at, at + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return <div style={{ position: 'absolute', left: (x - view.x) * k, top: (y - view.y) * k, width: w * k * p, height: h * k, borderRadius: 14, border: `5px solid ${C.green}`, background: 'rgba(0,166,130,0.16)', opacity: p > 0 ? 1 : 0 }} />;
      })() : null}
      {click ? <div style={{ position: 'absolute', left: (click.x - view.x) * k - 50 * age, top: (click.y - view.y) * k - 50 * age, width: 100 * age, height: 100 * age, borderRadius: '50%', border: `5px solid ${C.green}`, opacity: 1 - age }} /> : null}
      {s.noCursor || (s.hide && takeT > s.hide) ? null : <Cursor x={(cx - view.x) * k} y={(cy - view.y) * k} press={press} size={52} />}
    </>
  );
};

/** All shots of one scene, played back to back inside one rounded window. */
/** path: [arrive (scene s), x, y, click?] in screen pixels. One continuous pointer across all shots. */
export const Screen: React.FC<{ id: string; from: number; to: number; path?: number[][] }> = ({ id, from, to, path }) => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  if (sec < from || sec >= to) return null;
  const p = interpolate(sec, [from, from + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  let pointer: React.ReactNode = null;
  if (path && sec >= path[0][0]) {
    const view = viewAt(SHOTS[id][0].view, 0);
    const k = WIN.w / view.w;
    let [, x, y] = path[0];
    for (let i = 1; i < path.length; i++) {
      const [at, nx, ny] = path[i];
      const start = Math.max(path[i - 1][0] + 0.2, at - 0.8);
      const m = interpolate(sec, [start, at], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      x += (nx - x) * m;
      y += (ny - y) * m;
    }
    const hit = path.find((p) => p[3] && sec >= p[3] && sec < p[3] + 0.4);
    const age = hit ? (sec - hit[3]) / 0.4 : 1;
    const px = (x - view.x) * k;
    const py = (y - view.y) * k;
    pointer = (
      <>
        {hit ? <div style={{ position: 'absolute', left: px - 50 * age, top: py - 50 * age, width: 100 * age, height: 100 * age, borderRadius: '50%', border: `5px solid ${C.green}`, opacity: 1 - age }} /> : null}
        <Cursor x={px} y={py} press={hit && age < 0.4 ? 1 : 0} size={52} />
      </>
    );
  }
  return (
    <div style={{ position: 'absolute', left: WIN.x, top: WIN.y + (1 - p) * 70, width: WIN.w, height: WIN.h, borderRadius: 26, overflow: 'hidden', background: '#1a1a1a', border: `2px solid ${C.line2}`, boxShadow: '0 40px 90px rgba(11,11,12,0.28), 0 8px 24px rgba(11,11,12,0.14)' }}>
      {SHOTS[id].map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={Math.round((s.at + s.dur) * FPS) - Math.round(s.at * FPS)} layout="none">
          <ShotView s={s} />
        </Sequence>
      ))}
      {pointer}
    </div>
  );
};
