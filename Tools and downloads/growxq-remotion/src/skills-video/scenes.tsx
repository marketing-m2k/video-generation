import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, Check, back, card, clamp, inOut, mix, sans, serif, useT } from '../skill-video/ui';
import { Screen } from './screen';

const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', fontFamily: sans, color: C.ink, ...style }}>{children}</div>
);
const Title: React.FC<{ children: React.ReactNode; y?: number; at?: number; until?: number; size?: number }> = ({ children, y = 170, at = 0, until, size = 84 }) => {
  const t = useT();
  const p = t(at, 0.6);
  const out = until === undefined ? 0 : t(until, 0.3, inOut);
  if (out >= 1) return null;
  return <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: serif, fontWeight: 500, fontSize: size, color: C.ink, opacity: p * (1 - out), transform: `translateY(${(1 - p) * 40 - out * 40}px)`, fontVariantNumeric: 'lining-nums' }}>{children}</div>;
};
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, until, children, style, ...r }) => {
  const t = useT();
  const p = t(at, 0.5, back);
  const out = until === undefined ? 0 : t(until, 0.3, inOut);
  if (p <= 0 || out >= 1) return null;
  return <Abs {...r} style={{ ...style, opacity: Math.min(1, p * 1.5) * (1 - out), transform: `scale(${(0.7 + 0.3 * p) * (1 - 0.2 * out)})` }}>{children}</Abs>;
};
const typed = (text: string, p: number) => text.slice(0, Math.round(text.length * p));

/** The carrier of the whole film: one green tile that means "a skill". */
const Tile: React.FC<{ label: string; w?: number; sub?: string; on?: number }> = ({ label, w = 360, sub, on = 1 }) => (
  <div style={{ width: w, height: w * 0.62, borderRadius: 28, background: on > 0.5 ? C.green : C.white, color: on > 0.5 ? C.white : C.ink, border: `3px solid ${on > 0.5 ? C.green : C.line2}`, boxShadow: '0 24px 60px rgba(11,11,12,0.16)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', padding: 20, boxSizing: 'border-box', fontFamily: sans }}>
    <div style={{ fontSize: w * 0.062, fontWeight: 600, letterSpacing: 3, opacity: 0.75 }}>SKILL</div>
    <div style={{ fontFamily: serif, fontSize: w * 0.12, lineHeight: 1.05, fontWeight: 500 }}>{label}</div>
    {sub ? <div style={{ fontSize: w * 0.06, opacity: 0.85 }}>{sub}</div> : null}
  </div>
);

/* S1: the same instructions, typed again every month */
export const S1: React.FC = () => {
  const t = useT();
  const sec = useCurrentFrame() / 30;
  const lines: [string, number, number][] = [['Use these headings.', 3.6, 1.3], ['Keep it short.', 5.4, 0.7], ["Tell the client what's still missing.", 6.4, 1.6]];
  const flip = t(8.4, 0.6, inOut);
  const again = sec >= 9.0;
  const fold = t(12.0, 0.8, inOut);
  return (
    <>
      <Title at={0.2} until={11.9}>{again ? 'And next month, again' : 'Explaining it again?'}</Title>
      <div style={{ opacity: 1 - fold, transform: `scale(${1 - 0.6 * fold})`, transformOrigin: '960px 580px', position: 'absolute', inset: 0 }}>
        <Pop at={0.4} x={300} y={330} w={230} h={210} style={{ ...card, overflow: 'hidden', transformOrigin: 'center' }}>
          <div style={{ background: C.ink, color: C.white, fontSize: 30, fontWeight: 600, textAlign: 'center', padding: '12px 0' }}>MONTH</div>
          <div style={{ fontFamily: serif, fontSize: 70, textAlign: 'center', marginTop: 28, transform: `rotateX(${flip < 0.5 ? flip * 180 : (1 - flip) * 180}deg)` }}>{flip < 0.5 ? 'March' : 'April'}</div>
        </Pop>
        <Pop at={0.7} x={590} y={330} w={1030} h={500} style={{ ...card, padding: '44px 52px' }}>
          {lines.map(([line, at, d], i) => {
            const p = again ? t(9.4 + i * 0.55, 0.5, (n) => n) : t(at, d, (n) => n) * (1 - t(8.5, 0.3));
            return (
              <div key={i} style={{ fontSize: 46, fontWeight: 500, minHeight: 100 }}>
                <span style={{ background: p >= 1 ? C.mint : 'transparent', borderRadius: 12, padding: '6px 14px' }}>{typed(line, p)}</span>
              </div>
            );
          })}
          <div style={{ position: 'absolute', right: 36, bottom: 32, width: 74, height: 74, borderRadius: 20, background: C.ink, color: C.white, fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>↑</div>
        </Pop>
      </div>
      <Title at={12.2} y={250} size={92}>What if you only said it once?</Title>
      <Pop at={12.5} x={750} y={500}><Tile label="Say it once" w={420} /></Pop>
    </>
  );
};

/* S2: what a skill is */
export const S2: React.FC = () => {
  const t = useT();
  const move = t(2.2, 0.8, inOut);
  const leave = t(9.5, 0.5, inOut);
  return (
    <>
      <Title at={0.1} until={9.5}>A Claude Skill</Title>
      <Abs x={mix(750, 260, move) - leave * 900} y={400} style={{ opacity: t(0.1, 0.4) }}>
        <Tile label="Monthly client update" w={420} />
      </Abs>
      {[['A set of instructions', 'you save once', 2.6], ['One particular job,', 'done your way', 5.9]].map(([a, b, at], i) => (
        <Pop key={i} at={at as number} until={9.5} x={820} y={380 + i * 200} w={840} style={{ ...card, padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 28 }}>
          <Check p={1} size={62} />
          <div style={{ fontSize: 44, lineHeight: 1.25 }}><b>{a}</b> {b}</div>
        </Pop>
      ))}
      <Title at={9.9} y={190} size={78}>Like training a new colleague</Title>
      <Pop at={10.3} x={300} y={420} w={520} h={310} style={{ ...card, padding: 40, textAlign: 'center' }}>
        <Person color={C.ink} />
        <div style={{ fontSize: 46, fontWeight: 600, marginTop: 14 }}>You show them once</div>
      </Pop>
      <Abs x={880} y={540} style={{ fontSize: 90, color: C.green, opacity: t(14.0, 0.4), transform: `translateX(${(1 - t(14.0, 0.6)) * -60}px)` }}>→</Abs>
      <Pop at={14.6} x={1090} y={420} w={520} h={310} style={{ ...card, padding: 40, textAlign: 'center' }}>
        <Person color={C.green} />
        <div style={{ fontSize: 46, fontWeight: 600, marginTop: 14 }}>After that, you just ask</div>
      </Pop>
    </>
  );
};
const Person: React.FC<{ color: string }> = ({ color }) => (
  <svg width={130} height={130} viewBox="0 0 24 24" fill={color}><circle cx="12" cy="8" r="4.2" /><path d="M3.5 22c0-5 3.8-7.8 8.5-7.8s8.500 2.800 8.500 7.800z" /></svg>
);

/* S3: Claude picks the skill by itself */
const SKILLS = ['Client update', 'Meeting minutes', 'Contract check'];
export const S3: React.FC = () => {
  const t = useT();
  const pick = t(4.2, 0.7, inOut) * (1 - t(8.5, 0.4, inOut));
  const none = t(8.7, 0.4);
  return (
    <>
      <Title at={0.1} until={8.4}>Claude picks the right one</Title>
      <Title at={8.7}>No match? It answers as usual</Title>
      <Pop at={2.4} until={8.4} x={560} y={330} w={800} style={{ background: C.ink, color: C.white, borderRadius: 30, padding: '26px 38px', fontSize: 42, fontWeight: 500, textAlign: 'center' }}>Make the client update</Pop>
      <Pop at={8.8} x={560} y={330} w={800} style={{ background: C.ink, color: C.white, borderRadius: 30, padding: '26px 38px', fontSize: 42, fontWeight: 500, textAlign: 'center' }}>What is a good lunch idea?</Pop>
      {SKILLS.map((s, i) => (
        <Abs key={s} x={300 + i * 460} y={590 - (i === 0 ? pick * 120 : 0)} style={{ opacity: t(0.5 + i * 0.2, 0.4) * (i === 0 ? 1 : 1 - 0.65 * pick) * (1 - 0.65 * none), transform: `scale(${i === 0 ? 1 + 0.08 * pick : 1 - 0.06 * pick})` }}>
          <Tile label={s} w={400} on={i === 0 && pick > 0.2 ? 1 : 0} />
        </Abs>
      ))}
      <Pop at={6.4} until={8.4} x={780} y={478} w={620} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 600 }}><Check p={1} size={56} /> and follows it</Pop>
      <Pop at={9.7} x={760} y={480} w={400} style={{ ...card, borderRadius: 26, padding: '20px 30px', fontSize: 36, textAlign: 'center' }}>A normal answer</Pop>
    </>
  );
};

/* S4: talk to Claude, then the real recording */
export const S4: React.FC = () => (
  <>
    <Title at={0.1} until={3.1} y={400} size={120}>Just talk to Claude</Title>
    <Screen id="s4" from={3.4} to={27.2} />
  </>
);

/* S5: using the skill, all real */
export const S5: React.FC = () => (
  <>
    <Title at={0.1} until={1.5} y={430} size={130}>Next month</Title>
    <Screen id="s5" from={1.6} to={24} />
  </>
);

/* S6: more examples */
export const S6: React.FC = () => {
  const t = useT();
  const items: [string, number][] = [['Contract check', 1.8], ['Meeting minutes', 3.4], ['Client reply', 5.2]];
  return (
    <>
      <Title at={0.1}>What else could be a skill?</Title>
      {items.map(([l, at], i) => (
        <Abs key={l} x={300 + i * 460} y={mix(1100, 440, t(at, 0.7))} style={{ transform: `rotate(${(1 - t(at, 0.9)) * (i - 1) * 14}deg)` }}>
          <Tile label={l} w={400} />
        </Abs>
      ))}
      <Pop at={7.6} x={460} y={770} w={1000} style={{ textAlign: 'center', fontSize: 44, fontWeight: 600 }}>Anything you do the same way, again and again</Pop>
      <Pop at={2.2} x={860} y={310} w={200} style={{ textAlign: 'center', fontSize: 28, color: C.mute, border: `2px solid ${C.line2}`, borderRadius: 30, padding: '8px 0' }}>Examples</Pop>
    </>
  );
};

/* S7: two cautions */
const Draw: React.FC<{ d: string; p: number }> = ({ d, p }) => (
  <svg width={190} height={190} viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
  </svg>
);
export const S7: React.FC = () => {
  const t = useT();
  const no = t(10.0, 0.5, back);
  return (
    <>
      <Title at={0.1}>Two things to remember</Title>
      <Pop at={1.6} x={250} y={340} w={680} h={500} style={{ ...card, textAlign: 'center', padding: 44 }}>
        <Draw d="M10.5 3a7.5 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15M16 16l5 5M7.500 10.500l2.200 2.200 4-4" p={t(2.0, 1.4, inOut)} />
        <div style={{ fontFamily: serif, fontSize: 64, marginTop: 20 }}>Read it first</div>
        <div style={{ fontSize: 34, color: C.mute, marginTop: 10 }}>Claude can still get things wrong</div>
      </Pop>
      <Pop at={5.9} x={990} y={340} w={680} h={500} style={{ ...card, textAlign: 'center', padding: 44 }}>
        <Draw d="M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6zM8.500 12l2.500 2.500 4.500-5" p={t(6.2, 1.4, inOut)} />
        <div style={{ fontFamily: serif, fontSize: 64, marginTop: 20 }}>Only trusted skills</div>
        <div style={{ fontSize: 34, marginTop: 14, opacity: t(9.7, 0.4), display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
          No passwords inside <span style={{ letterSpacing: 4 }}>••••••</span>
          <span style={{ width: 54, height: 54, borderRadius: 30, background: C.ink, color: C.white, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, transform: `scale(${no})` }}>✕</span>
        </div>
      </Pop>
    </>
  );
};

/* S8: close and end card */
const Social: React.FC<{ name: 'instagram' | 'linkedin' | 'youtube' }> = ({ name }) => (
  <svg width={74} height={74} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    {name === 'instagram' ? <><rect x="3" y="3" width="18" height="18" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.300" cy="6.700" r="0.700" fill={C.ink} /></> : null}
    {name === 'linkedin' ? <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7.500 10v7M7.500 7.200v.1M11.500 17v-7M11.500 13c0-4 5.500-4 5.500 0v4" /></> : null}
    {name === 'youtube' ? <><rect x="2.500" y="5.500" width="19" height="13" rx="4" /><path d="M10 9l5 3-5 3z" fill={C.ink} /></> : null}
  </svg>
);
export const S8: React.FC = () => {
  const t = useT();
  const sec = useCurrentFrame() / 30;
  const gather = t(3.9, 0.8, inOut);
  return (
    <>
      <Title at={0.1} until={3.6} y={440} size={96}>Explain it once. Use it every time.</Title>
      {sec >= 3.7 && sec < 8.2 ? (
        <>
          <Title at={3.8} until={7.8}>Pick one job this week</Title>
          {['Client update', 'Meeting minutes', 'Contract check'].map((l, i) => (
            <Abs key={l} x={mix(300 + i * 460, 760, t(5.8, 0.9, inOut))} y={mix(900, 440 + i * 14, gather)} style={{ opacity: interpolate(sec, [7.8, 8.15], [1, 0], clamp) }}>
              <Tile label={l} w={400} />
            </Abs>
          ))}
        </>
      ) : null}
      {sec >= 8.1 ? (
        <>
          <Pop at={8.15} x={0} y={300} w={1920} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 52 }}>
            <div style={{ fontFamily: serif, fontWeight: 500, fontSize: 150, lineHeight: 1 }}>Follow</div>
            <Img src={staticFile('growxq-logo-on-light.svg')} style={{ width: 600, marginTop: 14 }} />
          </Pop>
          <Title at={8.7} y={540} size={52}>for the next lesson</Title>
          {(['instagram', 'linkedin', 'youtube'] as const).map((n, i) => (
            <Pop key={n} at={9.1 + i * 0.2} x={795 + i * 130} y={690} w={74}><Social name={n} /></Pop>
          ))}
        </>
      ) : null}
    </>
  );
};
