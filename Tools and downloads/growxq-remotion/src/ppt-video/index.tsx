import React from 'react';
import { AbsoluteFill, Audio, Composition, Easing, Freeze, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';
import vo from '../../public-ppt/vo/vo-timing.json';
import { C, clamp, sans } from '../skill-video/ui';
import { S1, S2, S3, S4, S5, S6, S7, S8 } from './scenes';
import { SHOTS, TRACK } from './screen';

const FPS = 30;
const TAIL = [0.8, 0.8, 0.8, 3.1, 2.2, 0.8, 0.8, 3.6];
const PRE = [0.2, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4];
const PUSH = 18;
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
  const pre = Math.round(PRE[i] * FPS);
  return (
    <AbsoluteFill style={{ transform: `translateX(${1920 * (1 - inP - outP)}px)` }}>
      <Sequence from={pre}><Scene /></Sequence>
      {pre && f < pre ? <Freeze frame={0}><Scene /></Freeze> : null}
    </AbsoluteFill>
  );
};

const CH = [0, 1, 1, 2, 3, 3, 4, 4];
const CHAPTERS = ['Why', 'What', 'Make', 'Use', 'Care'];
const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.max(0, START.filter((s) => s <= f).length - 1);
  const endP = interpolate(f, [voAt(7) + (V[7].starts[2] - 0.5) * FPS, voAt(7) + (V[7].starts[2] + 0.1) * FPS], [0, 1], clamp);
  if (endP >= 1) return null;
  return (
    <div style={{ opacity: 1 - endP }}>
      <Img src={staticFile('growxq-logo-on-dark.svg')} style={{ position: 'absolute', left: 80, top: 36, width: 170 }} />
      <div style={{ position: 'absolute', right: 80, top: 36, display: 'flex', gap: 14, fontFamily: sans, fontSize: 24, fontWeight: 600 }}>
        {CHAPTERS.map((c, n) => (
          <div key={c} style={{ padding: '10px 22px', borderRadius: 30, background: n === CH[i] ? C.green : 'transparent', color: n === CH[i] ? C.white : 'rgba(239,238,231,0.6)', border: `2px solid ${n === CH[i] ? C.green : 'rgba(239,238,231,0.28)'}` }}>{c}</div>
        ))}
      </div>
    </div>
  );
};

type Cap = [number, number, string];
const caps: Cap[][] = V.map((s) => {
  const out: Cap[] = [];
  s.text.forEach((txt, k) => {
    const a = s.starts[k];
    const b = a + s.lens[k];
    const words = txt.split(' ');
    // balanced split: fewest lines, break nearest the middle, prefer after punctuation
    const MAX = 44;
    const n = Math.max(1, Math.ceil(txt.length / MAX));
    let chunks: string[] = [txt];
    if (n > 1) {
      chunks = [];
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
    }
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
    if (cap) {
      return (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 52, display: 'flex', justifyContent: 'center' }}>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: C.ink, background: C.paper, borderRadius: 14, padding: '12px 28px', whiteSpace: 'nowrap' }}>{cap[2]}</div>
        </div>
      );
    }
  }
  return null;
};

const ST = V.map((s) => s.starts);
const SFX: [number, number, string, number][] = [];
SCENES.forEach((_, i) => SFX.push([i, i === 0 ? 0.1 : -0.35, 'whoosh', 0.22]));
SFX.push(
  [0, 0.2, 'pop', 0.3], [0, ST[0][0] + 0.7, 'pop', 0.3], [0, ST[0][1] + 0.2, 'success', 0.3], [0, ST[0][2] + 1.6, 'pop', 0.3], [0, ST[0][3], 'tick', 0.35], [0, ST[0][3] + 1.1, 'tick', 0.35], [0, ST[0][3] + 2.2, 'tick', 0.35], [0, ST[0][5] + 0.2, 'pop', 0.3],
  [1, 0.4, 'success', 0.3], [1, ST[1][2] + 0.2, 'pop', 0.3], [1, ST[1][2] + 3.0, 'pop', 0.3], [1, ST[1][3], 'tick', 0.35], [1, ST[1][3] + 1.2, 'tick', 0.35], [1, ST[1][3] + 2.4, 'tick', 0.35], [1, ST[1][4] + 0.2, 'pop', 0.3], [1, ST[1][4] + 1.6, 'success', 0.3],
  [2, ST[2][1] - 0.4, 'pop', 0.3], [2, ST[2][1] + 3.0, 'tick', 0.3], [2, ST[2][1] + 4.2, 'tick', 0.3], [2, ST[2][1] + 5.3, 'tick', 0.3], [2, ST[2][2] - 0.2, 'pop', 0.3], [2, ST[2][2] + 1.3, 'tick', 0.3], [2, ST[2][2] + 2.6, 'tick', 0.3], [2, ST[2][3] + 0.2, 'success', 0.35],
  [3, ST[3][1] + 0.2, 'pop', 0.3], [3, ST[3][1] + 1.7, 'pop', 0.3], [3, 4.8, 'whoosh', 0.2],
  [4, ST[4][1], 'whoosh', 0.2], [4, 17.5, 'whoosh', 0.2], [4, ST[4][4] + 0.2, 'pop', 0.3], [4, ST[4][5], 'tick', 0.35], [4, ST[4][5] + 1.1, 'tick', 0.35], [4, ST[4][5] + 2.0, 'tick', 0.35], [4, ST[4][5] + 2.9, 'tick', 0.35], [4, ST[4][6] + 1.2, 'success', 0.35],
  [5, ST[5][1] + 0.1, 'pop', 0.3], [5, ST[5][1] + 1.3, 'pop', 0.3], [5, ST[5][1] + 2.5, 'pop', 0.3],
  [6, ST[6][1] + 0.2, 'pop', 0.3], [6, ST[6][2] + 0.2, 'pop', 0.3], [6, ST[6][3] + 0.1, 'pop', 0.3], [6, ST[6][3] + 0.6, 'tick', 0.4], [6, ST[6][4] + 0.1, 'pop', 0.3], [6, ST[6][4] + 2.6, 'pop', 0.3],
  [7, 0.8, 'pop', 0.3], [7, ST[7][1] + 1.0, 'pop', 0.3], [7, ST[7][2] - 0.2, 'whoosh', 0.2], [7, ST[7][2] + 0.1, 'success', 0.4],
);
Object.entries(SHOTS).forEach(([scene, list]) => {
  const sc = Number(scene.slice(1)) - 1;
  list.forEach((s) => {
    const rate = (s.to - s.from) / s.dur;
    TRACK[s.take].forEach((e) => { if (e.e === 'down' && e.t >= s.from && e.t < s.to) SFX.push([sc, s.at + (e.t - s.from) / rate, 'click', 0.45]); });
  });
});

const Film: React.FC<{ only?: number }> = ({ only }) => (
  <AbsoluteFill style={{ background: C.ink }}>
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
export const TIMING = { START, LEN, voAt: V.map((_, i) => voAt(i)) };
registerRoot(() => (
  <>
    <Composition id="PPT" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
    {SCENES.map((_, i) => (
      <Composition key={i} id={`Part${i + 1}`} component={Film} defaultProps={{ only: i }} durationInFrames={LEN[i]} fps={FPS} width={1920} height={1080} />
    ))}
  </>
));
