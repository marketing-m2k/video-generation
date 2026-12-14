import React from 'react';
import { AbsoluteFill, Audio, Composition, Easing, Freeze, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';
import vo from '../../public-skills/vo/vo-timing.json';
import { C, clamp, sans, serif } from '../skill-video/ui';
import { S1, S2, S3, S4, S5, S6, S7, S8 } from './scenes';
import { SHOTS } from './screen';

const FPS = 30;
const LEAD = 0.2;
const TAIL = [0.7, 0.7, 0.7, 2.0, 1.5, 0.7, 0.7, 3.2];
// seconds of each scene before its voice and animation start (the push from the previous scene happens here)
const PRE = [LEAD, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4];
const PUSH = 18; // frames
const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8];
const V = Object.values(vo) as { total: number; starts: number[]; lens: number[]; text: string[] }[];
const LEN = V.map((s, i) => Math.round((s.total + TAIL[i] + PRE[i]) * FPS));
const START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = LEN.reduce((a, b) => a + b, 0);
const voAt = (i: number) => START[i] + Math.round(PRE[i] * FPS);

/** One scene change: the old page slides out as the new page slides in. No cut, no crossfade. */
const Page: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const inP = i === 0 ? 1 : interpolate(f, [0, PUSH], [0, 1], ease);
  const outP = i === SCENES.length - 1 ? 0 : interpolate(f, [LEN[i], LEN[i] + PUSH], [0, 1], ease);
  const Scene = SCENES[i];
  const pre = i === 0 ? 0 : Math.round(PRE[i] * FPS);
  return (
    <AbsoluteFill style={{ transform: `translateX(${1920 * (1 - inP - outP)}px)` }}>
      <Sequence from={pre}><Scene /></Sequence>
      {pre && f < pre ? <Freeze frame={0}><Scene /></Freeze> : null}
    </AbsoluteFill>
  );
};

const CH = [0, 0, 0, 1, 2, 2, 3, 3];
const CHAPTERS = ['What', 'Make', 'Use', 'Care'];
const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.max(0, START.filter((s) => s <= f).length - 1);
  const endP = interpolate(f, [voAt(7) + 7.9 * FPS, voAt(7) + 8.2 * FPS], [0, 1], clamp);
  return (
    <>
      {endP < 1 ? (
        <div style={{ opacity: 1 - endP }}>
          <Img src={staticFile('growxq-logo-on-light.svg')} style={{ position: 'absolute', left: 80, top: 40, width: 170 }} />
          <div style={{ position: 'absolute', right: 80, top: 40, display: 'flex', gap: 14, fontFamily: sans, fontSize: 24, fontWeight: 600 }}>
            {CHAPTERS.map((c, n) => (
              <div key={c} style={{ padding: '10px 22px', borderRadius: 30, background: n === CH[i] ? C.ink : 'transparent', color: n === CH[i] ? C.white : C.mute, border: `2px solid ${n === CH[i] ? C.ink : C.line2}` }}>{c}</div>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
};

type Cap = [number, number, string];
const caps: Cap[][] = V.map((s) => {
  const out: Cap[] = [];
  s.text.forEach((txt, k) => {
    const a = s.starts[k];
    const b = a + s.lens[k];
    const words = txt.split(' ');
    const chunks: string[] = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > 44 && cur) { chunks.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    }
    if (cur) chunks.push(cur);
    // avoid a tiny last chunk
    if (chunks.length > 1 && chunks[chunks.length - 1].split(' ').length < 3) { const last = chunks.pop() as string; chunks[chunks.length - 1] += ' ' + last; }
    const total = chunks.reduce((n, c) => n + c.length, 0);
    let t = a;
    chunks.forEach((c) => { const d = ((b - a) * c.length) / total; out.push([t, t + d, c]); t += d; });
  });
  return out;
});

const Captions: React.FC = () => {
  const sec = useCurrentFrame() / FPS;
  for (let i = 0; i < V.length; i++) {
    const rel = sec - voAt(i) / FPS;
    const cap = caps[i].find(([a, b]) => rel >= a - 0.02 && rel < b + 0.06);
    if (cap && true) {
      return (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 52, display: 'flex', justifyContent: 'center' }}>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: C.white, background: C.ink, borderRadius: 14, padding: '12px 28px', whiteSpace: 'nowrap' }}>{cap[2]}</div>
        </div>
      );
    }
  }
  return null;
};

const SFX: [number, number, string, number][] = [];
SCENES.forEach((_, i) => SFX.push([i, i === 0 ? 0.1 : -0.35, 'whoosh', 0.22]));
SFX.push([0, 3.6, 'tick', 0.35], [0, 5.4, 'tick', 0.35], [0, 6.4, 'tick', 0.35], [0, 8.4, 'whoosh', 0.2], [0, 12.5, 'success', 0.35],
  [1, 2.6, 'pop', 0.3], [1, 5.9, 'pop', 0.3], [1, 10.3, 'pop', 0.3], [1, 14.6, 'success', 0.3], [2, 2.4, 'pop', 0.3], [2, 4.4, 'whoosh', 0.2], [2, 6.4, 'success', 0.35], [2, 8.8, 'pop', 0.3],
  [5, 1.8, 'pop', 0.3], [5, 3.4, 'pop', 0.3], [5, 5.2, 'pop', 0.3], [6, 1.6, 'tick', 0.4], [6, 5.9, 'tick', 0.4], [6, 10, 'tick', 0.35], [7, 5.8, 'whoosh', 0.2], [7, 8.15, 'success', 0.4]);
Object.entries(SHOTS).forEach(([scene, list]) => {
  const sc = Number(scene.slice(1)) - 1;
  list.forEach((s) => {
    const rate = (s.to - s.from) / s.dur;
    if (rate <= 0) return;
    const ev = require(`../../public-skills/footage/${s.take}.cursor.json`).events as { t: number; e: string }[];
    ev.forEach((e) => { if (e.e === 'down' && e.t >= s.from && e.t < s.to) SFX.push([sc, s.at + (e.t - s.from) / rate, 'click', 0.45]); });
  });
});

const Film: React.FC<{ only?: number }> = ({ only }) => (
  <AbsoluteFill style={{ background: C.paper }}>
    <Sequence from={only === undefined ? 0 : -START[only]}>
      {SCENES.map((_, i) => (
        <Sequence key={i} from={START[i]} durationInFrames={LEN[i] + PUSH}>
          <Page i={i} />
        </Sequence>
      ))}
      <Chrome />
      <Captions />
      {V.map((_, i) => (
        <Sequence key={`vo${i}`} from={voAt(i)}><Audio src={staticFile(`vo/s${i + 1}.wav`)} /></Sequence>
      ))}
      {SFX.map(([scene, sec, name, volume], i) => (
        <Sequence key={`sfx${i}`} from={voAt(scene) + Math.round(sec * FPS)} durationInFrames={FPS}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
        </Sequence>
      ))}
    </Sequence>
  </AbsoluteFill>
);

export const CAPS = caps;
export const TIMING = { START, LEN, LEAD, voAt: V.map((_, i) => voAt(i)) };
registerRoot(() => (
  <>
    <Composition id="Skills" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
    {SCENES.map((_, i) => (
      <Composition key={i} id={`Part${i + 1}`} component={Film} defaultProps={{ only: i }} durationInFrames={LEN[i]} fps={FPS} width={1920} height={1080} />
    ))}
  </>
));
