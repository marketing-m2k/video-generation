import React from 'react';
import { Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import baked from '../../public-chrome/edits-baked.json';
import { C, clamp, inOut, out4 } from '../skill-video/ui';
import { Cursor } from '../skill-video/ui';

const FPS = 30;
type Ev = { t: number; x: number; y: number; e: string };
type Seg = { scene: string; at: number; dur: number; events: Ev[] };
export const SEG = baked as unknown as Record<string, Seg>;
export type Layout = { x: number; y: number; w: number };
/** [from, to, scale, focusX?, focusY?] in segment seconds; without a focus the camera follows the cursor. */
export type Zoom = [number, number, number, number?, number?];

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

const smooth = (ev: Ev[], t: number): [number, number] => {
  let sx = 0, sy = 0, wsum = 0;
  for (let i = 0; i < 8; i++) {
    const w = 1 - i / 9;
    const [x, y] = posAt(ev, Math.max(0, t - i * 0.07));
    sx += x * w; sy += y * w; wsum += w;
  }
  return [sx / wsum, sy / wsum];
};

/** Default zoom plan: follow the cursor at 1.3x while there is interaction, otherwise show the whole screen. */
export const autoZoom = (id: string): Zoom[] => {
  const s = SEG[id];
  const act = s.events.filter((e) => e.e !== 'm' && e.e !== 'up');
  if (!act.length) return [];
  const first = Math.max(0, act[0].t - 0.9);
  return [[first, Math.max(first + 0.8, s.dur - 0.2), 1.3]];
};

export const Window: React.FC<{ layout: Layout; children: React.ReactNode; enter?: number }> = ({ layout, children, enter = 1 }) => {
  const h = (layout.w * 9) / 16;
  return (
    <div style={{ position: 'absolute', left: layout.x, top: layout.y + (1 - enter) * 60, width: layout.w, height: h, borderRadius: 26, overflow: 'hidden', background: '#000', border: `2px solid ${C.line2}`, boxShadow: '0 40px 90px rgba(11,11,12,0.28), 0 8px 24px rgba(11,11,12,0.14)', opacity: enter, transform: `scale(${0.96 + 0.04 * enter})`, transformOrigin: 'center top' }}>
      {children}
    </div>
  );
};

/** One baked clip, played in a window, with the redrawn cursor and the follow-cursor camera. */
export const Clip: React.FC<{ id: string; layout: Layout; zooms?: Zoom[]; ring?: [number, number][] }> = ({ id, layout, zooms, ring }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = SEG[id];
  const k = layout.w / 1920;
  const plan = zooms ?? autoZoom(id);
  let sc = 1, cx = 960, cy = 540;
  let fixed: [number, number] | null = null;
  for (const [a, b, z, fx, fy] of plan) {
    const up = interpolate(t, [a, a + 0.7], [0, 1], { ...clamp, easing: inOut });
    const down = interpolate(t, [b - 0.6, b], [0, 1], { ...clamp, easing: inOut });
    const w = up * (1 - down);
    if (w > 0) {
      sc = 1 + (z - 1) * w;
      if (fx !== undefined && fy !== undefined) fixed = [fx, fy];
    }
  }
  const [sx, sy] = smooth(s.events, t);
  const focus = fixed ?? [sx, sy];
  cx = 960 + (focus[0] - 960) * Math.min(1, (sc - 1) * 4 + 0.0001);
  cy = 540 + (focus[1] - 540) * Math.min(1, (sc - 1) * 4 + 0.0001);
  cx = Math.min(1920 - 960 / sc, Math.max(960 / sc, cx));
  cy = Math.min(1080 - 540 / sc, Math.max(540 / sc, cy));
  const [px, py] = posAt(s.events, t);
  const scrX = (((px - cx) * sc + 960) * k);
  const scrY = (((py - cy) * sc + 540) * k);
  let press = 0;
  let ripple = 0;
  for (const e of s.events) if (e.e === 'down' && t >= e.t && t < e.t + 0.45) {
    press = Math.max(press, Math.sin(Math.min(1, (t - e.t) / 0.22) * Math.PI));
    ripple = (t - e.t) / 0.45;
  }
  const h = (layout.w * 9) / 16;
  const typing = s.events.some((e) => e.e === 'typed' && e.t <= t + 0.3 && Math.hypot(posAt(s.events, e.t)[0] - px, posAt(s.events, e.t)[1] - py) < 4);
  const showCursor = !typing && (s.events.length > 2 || s.events.some((e) => e.e === 'down'));
  const edge = 10;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${-(cx * sc - 960) * k}px, ${-(cy * sc - 540) * k}px) scale(${sc * k})` }}>
        <OffthreadVideo src={staticFile(`cuts/${id}.mp4`)} muted style={{ width: 1920, height: 1080 }} />
      </div>
      {ring?.map(([rx, ry], i) => (
        <div key={i} style={{ position: 'absolute', left: ((rx - cx) * sc + 960) * k - 60, top: ((ry - cy) * sc + 540) * k - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${C.green}`, opacity: out4(Math.min(1, t / 0.5)) * 0.9 }} />
      ))}
      {showCursor && scrX > -edge && scrX < layout.w + edge && scrY > -edge && scrY < h + edge ? (
        <div style={{ position: 'absolute', left: scrX, top: scrY, width: 0, height: 0 }}>
          {ripple > 0 ? <div style={{ position: 'absolute', left: -44 * (0.4 + ripple), top: -44 * (0.4 + ripple), width: 88 * (0.4 + ripple), height: 88 * (0.4 + ripple), borderRadius: '50%', border: `4px solid ${C.green}`, opacity: 1 - ripple }} /> : null}
          <Cursor x={0} y={0} press={press} size={58} />
        </div>
      ) : null}
    </>
  );
};

/** Plays every baked clip belonging to one scene, back to back, inside one persistent window. */
export const ScreenScene: React.FC<{ scene: string; layout: Layout; layoutB?: Layout; moves?: [number, number][]; showAt?: number; hideAt?: number; zooms?: Record<string, Zoom[]>; rings?: Record<string, [number, number][]> }> = ({ scene, layout: layoutA, layoutB, moves = [], showAt = 0, hideAt = 9999, zooms = {}, rings = {} }) => {
  const f = useCurrentFrame();
  // moves: [[toB at second, back to A at second]] each glide takes 0.8 s
  let m = 0;
  for (const [a, b] of moves) m = Math.max(m, inOut(interpolate(f, [a * FPS, (a + 0.8) * FPS], [0, 1], clamp)) * (1 - inOut(interpolate(f, [b * FPS, (b + 0.8) * FPS], [0, 1], clamp))));
  const B = layoutB ?? layoutA;
  const exit = interpolate(f, [hideAt * FPS, (hideAt + 0.35) * FPS], [0, 1], { ...clamp, easing: (n) => n * n * n });
  if (exit >= 1) return null;
  const layout = { x: layoutA.x - exit * 200 + (B.x - layoutA.x) * m, y: layoutA.y + (B.y - layoutA.y) * m, w: layoutA.w + (B.w - layoutA.w) * m };
  const enter = out4(interpolate(f, [showAt * FPS, (showAt + 0.6) * FPS], [0, 1], clamp));
  const ids = Object.keys(SEG).filter((id) => SEG[id].scene === scene);
  return (
    <Window layout={layout} enter={enter * (1 - exit * 0.8)}>
      {ids.map((id) => (
        <Sequence key={id} from={Math.round(SEG[id].at * FPS)} durationInFrames={Math.round(SEG[id].dur * FPS)}>
          <Clip id={id} layout={layout} zooms={zooms[id]} ring={rings[id]} />
        </Sequence>
      ))}
      {(() => {
        const last = ids[ids.length - 1];
        const len = Math.round(SEG[last].dur * FPS);
        const end = Math.round(SEG[last].at * FPS) + len;
        return f >= end ? <Freeze frame={len - 1}><Clip id={last} layout={layout} zooms={zooms[last]} ring={rings[last]} /></Freeze> : null;
      })()}
    </Window>
  );
};
