import React from 'react';
import { AbsoluteFill, Audio, Composition, Easing, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';
import timing from './timing.json';
import { C, clamp, sans } from './ui';
import { S1, S2, S3, S4, S5, S6, S7, S8 } from './scenes';

const FPS = 30;
const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8];
const LEN = timing.scenes.map((s, i) => Math.round((s.vo + s.tail + (i === 0 ? timing.lead : 0)) * FPS));
const START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = LEN.reduce((a, b) => a + b, 0);
const voAt = (i: number) => START[i] + (i === 0 ? Math.round(timing.lead * FPS) : 0);

// [scene, second in scene, sound, volume]
const SFX: [number, number, string, number][] = [
  [0, 0.1, 'whoosh', 0.25], [0, 1.9, 'pop', 0.3], [0, 3.4, 'pop', 0.3], [0, 4.3, 'pop', 0.45],
  [1, 0.1, 'whoosh', 0.3], [1, 3.75, 'pop', 0.35], [1, 5.9, 'whoosh', 0.25],
  [2, 0.3, 'whoosh', 0.25], [2, 3.35, 'tick', 0.4], [2, 4.25, 'tick', 0.4], [2, 5.35, 'tick', 0.4],
  [3, 2.7, 'whoosh', 0.25], [3, 4.5, 'success', 0.35],
  [4, 2.5, 'click', 0.5], [4, 4.1, 'click', 0.5], [4, 5.0, 'click', 0.5], [4, 6.7, 'click', 0.5], [4, 8.3, 'click', 0.5], [4, 9.05, 'click', 0.5],
  [5, 2.95, 'pop', 0.3], [5, 3.85, 'pop', 0.3], [5, 4.55, 'pop', 0.3], [5, 7.5, 'success', 0.35],
  [6, 2.9, 'tick', 0.45], [6, 3.7, 'whoosh', 0.25], [6, 5.6, 'pop', 0.45],
  [7, 0.2, 'whoosh', 0.25], [7, 1.7, 'success', 0.35], [7, 4.4, 'whoosh', 0.25],
];

/** Cut-the-curve to the left: leave accelerating, arrive decelerating, no overlap. */
const Seam: React.FC<{ len: number; first: boolean; last: boolean; children: React.ReactNode }> = ({ len, first, last, children }) => {
  const f = useCurrentFrame();
  const inX = first ? 0 : interpolate(f, [0, 12], [230, 0], { ...clamp, easing: Easing.out(Easing.poly(4)) });
  const inO = first ? 1 : interpolate(f, [0, 4], [0.35, 1], clamp);
  const outX = last ? 0 : interpolate(f, [len - 10, len], [0, -230], { ...clamp, easing: Easing.in(Easing.poly(4)) });
  const outO = last ? 1 : interpolate(f, [len - 6, len], [1, 0.25], clamp);
  return <AbsoluteFill style={{ transform: `translateX(${inX + outX}px)`, opacity: inO * outO }}>{children}</AbsoluteFill>;
};

const CHAPTERS = ['What', 'How', 'Use', 'Limits'];
const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.max(0, START.filter((s) => s <= f).length - 1);
  const chapter = timing.scenes[i].chapter;
  const endCard = f >= START[7] + 4.4 * FPS;
  if (endCard) return null;
  return (
    <>
      <Img src={staticFile('growxq-logo-on-light.svg')} style={{ position: 'absolute', left: 80, top: 52, width: 170 }} />
      <div style={{ position: 'absolute', right: 80, top: 52, display: 'flex', gap: 14, fontFamily: sans, fontSize: 24, fontWeight: 600 }}>
        {CHAPTERS.map((c, n) => (
          <div key={c} style={{ padding: '10px 22px', borderRadius: 30, background: n === chapter ? C.ink : 'transparent', color: n === chapter ? C.white : C.mute, border: `2px solid ${n === chapter ? C.ink : C.line2}` }}>{c}</div>
        ))}
      </div>
    </>
  );
};

const Captions: React.FC = () => {
  const sec = useCurrentFrame() / FPS;
  for (const [i, s] of timing.scenes.entries()) {
    const rel = sec - voAt(i) / FPS;
    const cap = (s.caps as [number, number, string][]).find(([a, b]) => rel >= a && rel < b);
    if (cap) {
      return (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 58, display: 'flex', justifyContent: 'center' }}>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: C.white, background: C.ink, borderRadius: 14, padding: '12px 28px', whiteSpace: 'nowrap' }}>{cap[2]}</div>
        </div>
      );
    }
  }
  return null;
};

const Film: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    {SCENES.map((Scene, i) => (
      <Sequence key={i} from={START[i]} durationInFrames={LEN[i]}>
        <Seam len={LEN[i]} first={i === 0} last={i === SCENES.length - 1}>
          <Scene />
        </Seam>
      </Sequence>
    ))}
    <Chrome />
    <Captions />
    {timing.scenes.map((_, i) => (
      <Sequence key={`vo${i}`} from={voAt(i)}>
        <Audio src={staticFile(`vo/s${i + 1}.wav`)} />
      </Sequence>
    ))}
    {SFX.map(([scene, sec, name, volume], i) => (
      <Sequence key={`sfx${i}`} from={START[scene] + Math.round(sec * FPS)} durationInFrames={FPS}>
        <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

registerRoot(() => <Composition id="Skill" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />);
