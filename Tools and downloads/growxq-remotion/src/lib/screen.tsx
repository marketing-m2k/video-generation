import React from 'react';
import { Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, clamp, Cursor } from './ui';

const FPS = 30;
export type Ev = { t: number; x: number; y: number; e: string };
/** view: [t (s inside the shot), x, y, w] in screen pixels; height follows the window shape. */
export type Shot = { take: string; from: number; to: number; at: number; dur: number; view: number[][]; mark?: number[]; bake?: string; bakeBase?: number };
export const WIN = { x: 180, y: 150, w: 1560, h: 788 };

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

/**
 * Build the Screen component for one project.
 * @param SHOTS  shots.json (scene id -> shots)
 * @param TRACK  cursor logs by take name (from require.context in the project's screens.tsx)
 * @param footageDir  folder inside the public dir that holds the baked mp4s ("footage")
 */
export function makeScreen(SHOTS: Record<string, Shot[]>, TRACK: Record<string, Ev[]>, footageDir = 'footage') {
  const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
    const t = useCurrentFrame() / FPS;
    const view = viewAt(s.view, t);
    const k = WIN.w / view.w;
    const rate = (s.to - s.from) / s.dur;
    const takeT = s.from + Math.min(t, s.dur) * rate;
    const track = TRACK[s.take];
    const [cx, cy] = posAt(track, takeT);
    const press = track.some((e) => e.e === 'down' && takeT >= e.t && takeT < e.t + 0.18 * Math.max(1, rate)) ? 1 : 0;
    const click = track.find((e) => e.e === 'down' && takeT >= e.t && takeT - e.t < 0.4 * Math.max(1, rate));
    const age = click ? (takeT - click.t) / (0.4 * Math.max(1, rate)) : 1;
    // the cursor is hidden during a fast time-lapse and while text is being typed
    const typing = track.some((e) => {
      if (e.e !== 'typed') return false;
      const up = [...track].reverse().find((u) => u.e === 'up' && u.t < e.t);
      return up !== undefined && takeT > up.t + 0.5 && takeT < e.t + 0.3;
    });
    return (
      <>
        <OffthreadVideo muted src={staticFile(`${footageDir}/${s.bake ?? s.take}.mp4`)} startFrom={s.bake ? Math.round((s.at - (s.bakeBase ?? 0)) * FPS) : Math.round(s.from * FPS)} playbackRate={s.bake ? 1 : rate}
          style={{ position: 'absolute', left: -view.x * k, top: -view.y * k, width: 1920 * k, height: 1080 * k, maxWidth: 'none' }} />
        {s.mark ? (() => {
          const [x, y, w, h, at] = s.mark;
          const p = interpolate(t, [at, at + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return <div style={{ position: 'absolute', left: (x - view.x) * k, top: (y - view.y) * k, width: w * k * p, height: h * k, borderRadius: 10, border: `4px solid ${C.green}`, background: 'rgba(0,166,130,0.18)', opacity: p > 0 ? 1 : 0 }} />;
        })() : null}
        {click ? <div style={{ position: 'absolute', left: (click.x - view.x) * k - 50 * age, top: (click.y - view.y) * k - 50 * age, width: 100 * age, height: 100 * age, borderRadius: '50%', border: `5px solid ${C.green}`, opacity: 1 - age }} /> : null}
        {rate > 6 || typing ? null : <Cursor x={(cx - view.x) * k} y={(cy - view.y) * k} press={press} size={50} />}
      </>
    );
  };

  /** All shots of scene `id`, played back to back inside one rounded window (Capptivo look). `exit` (scene seconds) slides it away. */
  const Screen: React.FC<{ id: string; from: number; to: number; exit?: number }> = ({ id, from, to, exit }) => {
    const f = useCurrentFrame();
    const sec = f / FPS;
    if (sec < from || sec >= to + 0.6) return null;
    const p = interpolate(sec, [from, from + 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    const q = exit === undefined ? 0 : interpolate(sec, [exit, exit + 0.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    return (
      <div style={{ position: 'absolute', left: WIN.x, top: WIN.y + (1 - p) * 90 - q * 60, width: WIN.w, height: WIN.h, borderRadius: 26, overflow: 'hidden', background: '#1a1a1a', opacity: p * (1 - q), transform: `scale(${1 - 0.06 * q})`, border: '2px solid rgba(239,238,231,0.18)', boxShadow: '0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(0,166,130,0.25)' }}>
        {SHOTS[id].map((s, i) => (
          <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={Math.round((s.at + s.dur) * FPS) - Math.round(s.at * FPS)} layout="none">
            <ShotView s={s} />
          </Sequence>
        ))}
      </div>
    );
  };

  /** Click sound-effect cues [sceneIndex, seconds, 'click', volume] derived from the logged mouse-downs. */
  const clickCues = (): [number, number, string, number][] => {
    const out: [number, number, string, number][] = [];
    Object.entries(SHOTS).forEach(([scene, list]) => {
      const sc = Number(scene.replace(/\D/g, '')) - 1;
      list.forEach((s) => {
        const rate = (s.to - s.from) / s.dur;
        TRACK[s.take].forEach((e) => { if (e.e === 'down' && e.t >= s.from && e.t < s.to) out.push([sc, s.at + (e.t - s.from) / rate, 'click', 0.45]); });
      });
    });
    return out;
  };
  return { Screen, clickCues };
}
