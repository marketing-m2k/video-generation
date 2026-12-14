// Scene components. Replace the placeholder graphics with authored motion (object choreography, camera moves, kinetic type).
// Rules that apply here: no crossfades, no idle wobble, narrated objects stay fully in frame, hold text 2.5-3 s after it settles.
import React from 'react';
import { Img, staticFile } from 'remotion';
import vo from '../../public-__SLUG__/vo/vo-timing.json';
import { C, inOut, serif, useT } from '../lib/ui';
import { Pop, Social, pill } from '../lib/blocks';

const ST = (n: number): number[] => (vo as unknown as Record<string, { starts: number[] }>)[`s${n}`].starts;

const Title: React.FC<{ children: React.ReactNode; y?: number; at?: number; size?: number }> = ({ children, y = 150, at = 0, size = 80 }) => {
  const t = useT();
  const p = t(at, 0.6);
  return <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: serif, fontWeight: 500, fontSize: size, color: C.paper, opacity: p, transform: `translateY(${(1 - p) * 40}px)`, fontVariantNumeric: 'lining-nums' }}>{children}</div>;
};

export const S1: React.FC = () => {
  const s = ST(1);
  return (
    <>
      <Title at={0.1}>The familiar problem</Title>
      <Pop at={s[0] + 0.3} x={420} y={420} style={pill(C.paper, C.ink)}>Placeholder card</Pop>
      <Pop at={s[1] + 0.3} x={1000} y={420} style={pill(C.green, C.white)}>The belief break</Pop>
    </>
  );
};
export const S2: React.FC = () => <Title at={0.1}>What it is</Title>;
export const S3: React.FC = () => <Title at={0.1}>How to start</Title>;

/** End card: logo, follow line, social glyphs. Music keeps playing under it. */
export const S4: React.FC = () => {
  const t = useT();
  const s = ST(4);
  const end = t(s[2] - 0.2, 0.7, inOut);
  return (
    <>
      <div style={{ opacity: 1 - end, position: 'absolute', inset: 0 }}><Title at={0.1}>The honest part</Title></div>
      <div style={{ position: 'absolute', inset: 0, opacity: end, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <Img src={staticFile('growxq-logo-on-dark.svg')} style={{ width: 560, transform: `scale(${0.9 + 0.1 * end})` }} />
        <div style={{ fontFamily: serif, fontSize: 64, color: C.paper }}>Follow GrowXQ for the next lesson</div>
        <div style={{ display: 'flex', gap: 56 }}>
          {(['instagram', 'linkedin', 'youtube'] as const).map((n, i) => {
            const p = t(s[2] + 0.3 + i * 0.2, 0.4);
            return <div key={n} style={{ opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}><Social name={n} /></div>;
          })}
        </div>
      </div>
    </>
  );
};
