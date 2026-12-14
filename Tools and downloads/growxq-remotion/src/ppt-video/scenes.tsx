import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import vo from '../../public-ppt/vo/vo-timing.json';
import { C, back, clamp, inOut, mix, out4, sans, serif, useT } from '../skill-video/ui';
import { GROWXQ, Kind, LABEL, MONDAY, Look, Slide, THURSDAY } from './decks';
import { Screen } from './screen';

const ST = (n: number): number[] => (vo as unknown as Record<string, { starts: number[] }>)[`s${n}`].starts;
const AMBER = '#F5A524';
const DK = '#161718';

const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', fontFamily: sans, color: C.paper, ...style }}>{children}</div>
);
const Title: React.FC<{ children: React.ReactNode; y?: number; at?: number; until?: number; size?: number; color?: string }> = ({ children, y = 150, at = 0, until, size = 80, color = C.paper }) => {
  const t = useT();
  const p = t(at, 0.6);
  const out = until === undefined ? 0 : t(until, 0.3, inOut);
  if (out >= 1) return null;
  return <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: serif, fontWeight: 500, fontSize: size, color, opacity: p * (1 - out), transform: `translateY(${(1 - p) * 40 - out * 40}px)`, fontVariantNumeric: 'lining-nums' }}>{children}</div>;
};
const Pop: React.FC<{ at: number; until?: number; x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, until, children, style, ...r }) => {
  const t = useT();
  const p = t(at, 0.5, back);
  const out = until === undefined ? 0 : t(until, 0.3, inOut);
  if (p <= 0 || out >= 1) return null;
  return <Abs {...r} style={{ ...style, opacity: Math.min(1, p * 1.5) * (1 - out), transform: `scale(${(0.7 + 0.3 * p) * (1 - 0.2 * out)})` }}>{children}</Abs>;
};
const paperCard: React.CSSProperties = { background: C.paper, color: C.ink, borderRadius: 24, boxShadow: '0 24px 60px rgba(0,0,0,0.5)' };
const darkCard: React.CSSProperties = { background: DK, border: '2px solid rgba(239,238,231,0.16)', borderRadius: 24 };
const pill = (bg: string, fg: string): React.CSSProperties => ({ background: bg, color: fg, borderRadius: 40, padding: '12px 28px', fontFamily: sans, fontWeight: 600, fontSize: 32, whiteSpace: 'nowrap' });

const Tile: React.FC<{ label: string; w?: number; dashed?: boolean; fill?: number }> = ({ label, w = 420, dashed, fill = 1 }) => (
  <div style={{ width: w, height: w * 0.62, borderRadius: 28, background: dashed ? 'transparent' : `rgba(0,166,130,${fill})`, color: C.white, border: dashed ? `4px dashed rgba(239,238,231,0.5)` : `4px solid ${C.green}`, boxShadow: dashed ? 'none' : '0 24px 60px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', padding: 20, boxSizing: 'border-box', fontFamily: sans }}>
    <div style={{ fontSize: w * 0.06, fontWeight: 600, letterSpacing: 4, opacity: 0.8 }}>{dashed ? '?' : 'SKILL'}</div>
    <div style={{ fontFamily: serif, fontSize: w * 0.115, lineHeight: 1.05, fontWeight: 500, color: dashed ? C.paper : C.white }}>{label}</div>
  </div>
);
const Tick: React.FC<{ p: number; size?: number }> = ({ p, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${p})`, flex: 'none' }}>
    <circle cx="12" cy="12" r="12" fill={C.green} />
    <path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke={C.white} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- S1 hook: Monday vs Thursday (illustration) ---------- */
const SW = 290, X0 = 560, GAP = 22;
const Row: React.FC<{ y: number; look: Look; kinds: Kind[]; at: number; tag: string; tagAt: number; dim?: number; check?: number }> = ({ y, look, kinds, at, tag, tagAt, dim = 0, check = 0 }) => {
  const t = useT();
  const tg = t(tagAt, 0.5, back);
  return (
    <div style={{ opacity: 1 - dim * 0.6 }}>
      <Abs x={150} y={y + 20} w={330} style={{ ...paperCard, padding: '22px 26px', opacity: tg, transform: `scale(${0.8 + 0.2 * tg})`, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ fontFamily: serif, fontSize: 56, fontWeight: 500 }}>{tag}</div>
        <div style={{ marginLeft: 'auto' }}><Tick p={check} size={44} /></div>
      </Abs>
      {kinds.map((k, i) => {
        const p = t(at + i * 0.2, 0.55, back);
        return (
          <div key={i} style={{ opacity: Math.min(1, p * 1.6) }}>
            <Slide kind={k} look={look} w={SW} x={X0 + i * (SW + GAP) + (1 - p) * 260} y={y} />
            <Abs x={X0 + i * (SW + GAP)} y={y + 172} w={SW} style={{ fontSize: 24, color: 'rgba(239,238,231,0.75)', textAlign: 'center', fontWeight: 500 }}>{LABEL[k]}</Abs>
          </div>
        );
      })}
    </div>
  );
};
export const S1: React.FC = () => {
  const t = useT();
  const s = ST(1);
  const dim = t(s[4], 0.5);
  const gone = t(s[5] - 0.1, 0.6, inOut);
  return (
    <>
      <Pop at={0.2} x={400} y={128} w={1120} style={{ ...paperCard, borderRadius: 22, padding: '18px 30px', fontSize: 32, fontWeight: 500, textAlign: 'center' }}>
        "Make the quarterly review deck from these notes."
      </Pop>
      <div style={{ opacity: 1 - gone, transform: `scale(${1 - 0.25 * gone})`, transformOrigin: '960px 540px', position: 'absolute', inset: 0 }}>
        <Row y={245} look={MONDAY} kinds={['title', 'summary', 'agenda', 'next']} at={s[0] + 1.0} tag="Monday" tagAt={s[0] + 0.7} check={t(s[1] + 0.2, 0.4, back)} dim={dim} />
        <Row y={610} look={THURSDAY} kinds={['title', 'agenda', 'body', 'body']} at={s[2] + 2.0} tag="Thursday" tagAt={s[2] + 1.6} dim={dim} />
        {[['Different fonts', 0], ['Different colors', 1.1], ['Different order', 2.2]].map(([l, d], i) => (
          <Pop key={i} at={s[3] + (d as number)} x={[520, 880, 1250][i]} y={500} style={{ ...pill(AMBER, C.ink), opacity: Math.max(0, 1 - dim * 3) }}>{l}</Pop>
        ))}
      </div>
      <Pop at={s[4] + 0.7} until={s[5] - 0.1} x={800} y={440} w={400} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <Img src={staticFile('claude-logo.png')} style={{ width: 110, height: 110 }} />
        <div style={{ fontFamily: serif, fontSize: 110, color: C.paper }}>?</div>
      </Pop>
      <Pop at={s[5] + 0.2} x={750} y={500}><Tile label="Your company's way" w={420} dashed /></Pop>
    </>
  );
};

/* ---------- S2 what a skill is ---------- */
export const S2: React.FC = () => {
  const t = useT();
  const s = ST(2);
  const fill = t(0.2, 0.7);
  const move = t(s[2], 0.9, inOut);
  const leave = t(s[4] - 0.2, 0.8, inOut);
  return (
    <>
      <Title at={s[1]} until={s[4] - 0.2}>A Claude skill</Title>
      <Abs x={mix(750, 150, move)} y={mix(500, 330, move)} style={{ opacity: 1 - leave }}>
        <Tile label={fill < 0.45 ? "Your company's way" : 'Company decks'} w={mix(420, 360, move)} fill={fill} dashed={fill < 0.2} />
      </Abs>
      <Pop at={s[2] + 0.2} until={s[4] - 0.2} x={600} y={290} w={1160} h={600} style={{ ...paperCard, padding: '34px 44px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ fontFamily: serif, fontSize: 52, fontWeight: 500 }}>Instructions</div>
          <div style={{ ...pill(C.green, C.white), fontSize: 26, marginLeft: 'auto', opacity: t(s[2] + 3.0, 0.4, back), transform: `scale(${t(s[2] + 3.0, 0.4, back)})` }}>Saved once</div>
        </div>
        {[['Colors', s[3] + 0.0], ['Fonts', s[3] + 1.2], ['Slide order', s[3] + 2.4]].map(([l, at], i) => {
          const p = t(at as number, 0.5, back);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 30, opacity: p, transform: `translateX(${(1 - p) * 60}px)`, height: 110 }}>
              <div style={{ width: 210, fontSize: 36, fontWeight: 600 }}>{l as string}</div>
              {i === 0 ? [C.green, C.ink, C.paper, C.white].map((c) => <div key={c} style={{ width: 84, height: 84, borderRadius: 42, background: c, border: '3px solid #bdbdb4' }} />) : null}
              {i === 1 ? <><div style={{ fontFamily: serif, fontSize: 70 }}>Aa <span style={{ fontSize: 26, fontFamily: sans }}>Cormorant Garamond</span></div><div style={{ fontFamily: sans, fontSize: 60, marginLeft: 20 }}>Aa <span style={{ fontSize: 26 }}>Geist</span></div></> : null}
              {i === 2 ? ['Title', 'Agenda', 'Summary', 'Body', 'Next steps', 'Thanks'].map((n, k) => <div key={n} style={{ ...pill(C.ink, C.paper), fontSize: 24, padding: '10px 16px' }}>{k + 1} {n}</div>) : null}
            </div>
          );
        })}
      </Pop>
      <Pop at={s[4] + 0.2} x={520} y={380} w={900} style={{ ...darkCard, padding: '40px 50px', display: 'flex', alignItems: 'center', gap: 36 }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: serif, fontSize: 90, color: C.white }}>N</div>
        <div>
          <div style={{ fontFamily: serif, fontSize: 64, color: C.paper }}>New colleague</div>
          <div style={{ fontSize: 34, color: 'rgba(239,238,231,0.75)', marginTop: 6 }}>Week one · gets the instructions</div>
        </div>
        <div style={{ marginLeft: 'auto' }}><Tick p={t(s[4] + 1.6, 0.4, back)} size={70} /></div>
      </Pop>
    </>
  );
};

/* ---------- S3 the difference ---------- */
export const S3: React.FC = () => {
  const t = useT();
  const s = ST(3);
  const step = (l: string, at: number, color = C.paper, ink = C.ink) => <Pop at={at} x={0} y={0} style={{ position: 'relative', left: 0, top: 0, ...pill(color, ink), fontSize: 34, width: 'fit-content' }}>{l}</Pop>;
  return (
    <>
      <Title at={0.1} y={120} size={72}>The difference</Title>
      <Pop at={s[1] - 0.4} x={120} y={260} w={800} h={560} style={{ ...darkCard, padding: '34px 44px' }}>
        <div style={{ fontFamily: serif, fontSize: 60, color: 'rgba(239,238,231,0.85)' }}>Without a skill</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 30 }}>
          <div style={{ ...pill('#2B2D2F', C.paper), fontSize: 34, width: 'fit-content', opacity: t(s[1] + 0.1, 0.4) }}>Every chat starts from zero</div>
          <div style={{ ...pill(C.paper, C.ink), width: 'fit-content', opacity: t(s[1] + 3.0, 0.4), transform: `translateX(${(1 - t(s[1] + 3.0, 0.4)) * 40}px)` }}>You explain</div>
          <div style={{ ...pill(AMBER, C.ink), width: 'fit-content', opacity: t(s[1] + 4.2, 0.4), transform: `translateX(${(1 - t(s[1] + 4.2, 0.4)) * 40}px)` }}>Claude guesses</div>
          <div style={{ ...pill(C.paper, C.ink), width: 'fit-content', opacity: t(s[1] + 5.3, 0.4), transform: `translateX(${(1 - t(s[1] + 5.3, 0.4)) * 40}px)` }}>You fix</div>
        </div>
        <div style={{ position: 'absolute', right: 40, bottom: 34, fontSize: 30, color: AMBER, fontWeight: 600, opacity: t(s[1] + 6.0, 0.4) }}>↻ next chat: zero again</div>
      </Pop>
      <Pop at={s[2] - 0.2} x={1000} y={260} w={800} h={560} style={{ ...darkCard, border: `3px solid ${C.green}`, padding: '34px 44px' }}>
        <div style={{ fontFamily: serif, fontSize: 60, color: C.paper }}>With a skill</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 30 }}>
          <div style={{ ...pill(C.green, C.white), width: 'fit-content', opacity: t(s[2] + 0.2, 0.4) }}>Skill saved</div>
          <div style={{ ...pill(C.paper, C.ink), width: 'fit-content', opacity: t(s[2] + 1.3, 0.4), transform: `translateX(${(1 - t(s[2] + 1.3, 0.4)) * 40}px)` }}>Claude reads it first</div>
          <div style={{ ...pill(C.paper, C.ink), width: 'fit-content', opacity: t(s[2] + 2.6, 0.4), transform: `translateX(${(1 - t(s[2] + 2.6, 0.4)) * 40}px)` }}>Deck follows it</div>
        </div>
        <div style={{ position: 'absolute', right: 40, bottom: 34, display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, color: C.green, fontWeight: 600, opacity: t(s[3] + 0.2, 0.4) }}><Tick p={t(s[3] + 0.2, 0.4, back)} size={46} />Automatic</div>
      </Pop>
    </>
  );
};

/* ---------- S4 make one (screen take) ---------- */
const STEPS: [number, string][] = [[4.8, '1  Ask for a skill'], [10.9, '2  Answer its questions'], [16.8, '3  Paste your company rules'], [24.2, '4  Claude writes it'], [26.9, '5  Read it'], [41.4, '6  Save it']];
export const S4: React.FC = () => {
  const t = useT();
  const s = ST(4);
  const sec = useCurrentFrame() / 30;
  const idx = STEPS.reduce((n, [a], i) => (sec >= a ? i : n), 0);
  const since = sec - STEPS[idx][0];
  const stepP = sec < 4.8 ? 0 : interpolate(since, [0, 0.4], [0, 1], clamp);
  const intro = 1 - t(4.6, 0.5, inOut);
  return (
    <>
      <div style={{ opacity: intro, position: 'absolute', inset: 0 }}>
        <Title at={s[0]} y={140} size={84}>Make one by talking</Title>
        <Pop at={s[1] + 0.2} x={420} y={400} w={500} style={{ ...paperCard, padding: '30px 40px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'monospace', fontSize: 80, fontWeight: 700, position: 'relative', display: 'inline-block' }}>{'</>'}
            <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 10, background: '#E5484D', borderRadius: 5, transform: `scaleX(${t(s[1] + 0.9, 0.35)})`, transformOrigin: 'left' }} />
          </div>
          <div style={{ fontSize: 34, fontWeight: 600, marginTop: 6 }}>No code</div>
        </Pop>
        <Pop at={s[1] + 1.5} x={1000} y={400} w={500} style={{ ...pill(C.green, C.white), borderRadius: 40, padding: '30px 40px', textAlign: 'center', fontSize: 50, fontFamily: serif }}>"Just talk"</Pop>
      </div>
      {sec >= 4.4 ? (
        <div style={{ position: 'absolute', top: 92, width: '100%', display: 'flex', justifyContent: 'center', opacity: stepP, transform: `translateY(${(1 - stepP) * 14}px)` }}>
          <div style={{ ...pill(C.paper, C.ink), fontSize: 30, padding: '8px 26px' }}>{STEPS[idx][1]}</div>
        </div>
      ) : null}
      <Screen id="s4" from={4.8} to={46.55} />
    </>
  );
};

/* ---------- S5 use it (screen take + illustration) ---------- */
const GRID: Kind[] = ['title', 'agenda', 'summary', 'body', 'next', 'thanks'];
export const S5: React.FC = () => {
  const t = useT();
  const s = ST(5);
  const gx = 285, gw = 430, gg = 30;
  return (
    <>
      <Screen id="s5" from={0.6} to={17.2} exit={16.9} />
      <Pop at={17.5} x={1440} y={120} style={{ ...pill('rgba(239,238,231,0.14)', C.paper), fontSize: 26, border: '2px solid rgba(239,238,231,0.35)' }}>Illustration: example output</Pop>
      {GRID.map((k, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        const at = s[4] + 0.1 + i * 0.22;
        const p = t(at, 0.55, back);
        const x = gx + col * (gw + gg), y = 190 + row * 310;
        const ring = t(s[5] + 0.1, 0.5);
        return (
          <div key={k} style={{ opacity: Math.min(1, p * 1.6) }}>
            <Slide kind={k} look={GROWXQ} w={gw} x={x} y={y + (1 - p) * 90} style={{ outline: `${5 * ring}px solid ${C.green}`, outlineOffset: 2 }} />
            <Abs x={x} y={y + 252} w={gw} style={{ textAlign: 'center', fontSize: 26, fontWeight: 600, color: C.paper }}>
              <span style={{ background: C.green, color: C.white, borderRadius: 14, padding: '2px 12px', marginRight: 10, opacity: t(s[5] + 2.8 + i * 0.12, 0.3) }}>{i + 1}</span>{LABEL[k]}
            </Abs>
          </div>
        );
      })}
      {[['Colors', s[5] + 0.0], ['Fonts', s[5] + 1.1], ['Logo', s[5] + 2.0], ['Slide order', s[5] + 2.9]].map(([l, at], i) => (
        <Pop key={i} at={at as number} x={[285, 470, 625, 770][i]} y={852} style={{ ...pill(C.green, C.white), fontSize: 28, padding: '8px 22px' }}>{l as string}</Pop>
      ))}
      <Pop at={s[6] + 0.1} x={285} y={120} style={{ ...pill(C.paper, C.ink), fontSize: 28 }}>Next week</Pop>
      <Pop at={s[6] + 1.2} x={1160} y={852} style={{ ...pill(C.paper, C.ink), fontSize: 28, display: 'flex', gap: 12, alignItems: 'center', padding: '8px 22px' }}><Tick p={1} size={32} />Same structure</Pop>
    </>
  );
};

/* ---------- S6 what else ---------- */
export const S6: React.FC = () => {
  const t = useT();
  const s = ST(6);
  const items = ['Client proposals', 'Board updates', 'Training material'];
  const join = t(s[2] + 0.2, 0.9, inOut);
  return (
    <>
      <Title at={0.1} y={160}>Not only decks</Title>
      {items.map((l, i) => (
        <Pop key={l} at={s[1] + 0.1 + i * 1.2} x={210 + i * 570} y={430}>
          <Tile label={l} w={500} />
        </Pop>
      ))}
    </>
  );
};

/* ---------- S7 honest part ---------- */
export const S7: React.FC = () => {
  const t = useT();
  const s = ST(7);
  return (
    <>
      <Title at={0.1} y={130} size={76}>The honest part</Title>
      <Pop at={s[1] + 0.2} x={170} y={300} w={460} h={470} style={{ ...paperCard, padding: '34px', textAlign: 'center' }}>
        <div style={{ fontFamily: serif, fontSize: 130, marginTop: 50, fontVariantNumeric: 'lining-nums' }}>4.2M</div>
        <div style={{ fontSize: 34, fontWeight: 600, marginTop: 6 }}>Check the numbers</div>
        <svg width="150" height="150" viewBox="0 0 24 24" style={{ position: 'absolute', right: 16, bottom: 14, transform: `translate(${(1 - t(s[1] + 0.8, 0.6, back)) * 80}px, ${(1 - t(s[1] + 0.8, 0.6, back)) * 60}px)`, opacity: t(s[1] + 0.8, 0.3) }}><circle cx="10" cy="10" r="6.5" fill="rgba(0,166,130,0.14)" stroke={C.green} strokeWidth="2" /><path d="M15 15 L21 21" stroke={C.green} strokeWidth="2.6" strokeLinecap="round" /></svg>
      </Pop>
      <Pop at={s[2] + 0.2} x={730} y={300} w={460} h={470} style={{ ...paperCard, padding: '34px', textAlign: 'center' }}>
        <svg width="190" height="220" viewBox="0 0 24 28" style={{ marginTop: 34 }}>
          <path d="M12 1 L22 5 V13 C22 19 17 24 12 27 C7 24 2 19 2 13 V5 Z" fill={C.green} />
          <path d="M7.5 13.5l3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ fontSize: 34, fontWeight: 600, marginTop: 14 }}>Skills from people you trust</div>
      </Pop>
      <Pop at={s[3] + 0.1} x={1290} y={300} w={460} h={470} style={{ ...paperCard, padding: '34px', textAlign: 'center' }}>
        <div style={{ fontSize: 110, marginTop: 40, letterSpacing: 6, position: 'relative', display: 'inline-block' }}>••••
          <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 12, background: '#E5484D', borderRadius: 6, transform: `rotate(-8deg) scaleX(${t(s[3] + 0.6, 0.35)})` }} />
        </div>
        <div style={{ fontSize: 34, fontWeight: 600, marginTop: 40 }}>No passwords in a skill</div>
      </Pop>
      <Pop at={s[4] + 0.1} x={470} y={810} style={{ ...pill(C.green, C.white), fontSize: 34 }}>Skill = consistency</Pop>
      <Pop at={s[4] + 2.6} x={1000} y={810} style={{ ...pill(C.paper, C.ink), fontSize: 34 }}>Judgment = you</Pop>
    </>
  );
};

/* One-colour social glyphs for the end card (same drawing as the first Claude Skills film). */
const Social: React.FC<{ name: 'instagram' | 'linkedin' | 'youtube' }> = ({ name }) => (
  <svg width={74} height={74} viewBox="0 0 24 24" fill="none" stroke={C.paper} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    {name === 'instagram' ? <><rect x="3" y="3" width="18" height="18" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.3" cy="6.7" r="0.7" fill={C.paper} /></> : null}
    {name === 'linkedin' ? <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7.5 10v7M7.5 7.2v.1M11.5 17v-7M11.5 13c0-4 5.5-4 5.5 0v4" /></> : null}
    {name === 'youtube' ? <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9l5 3-5 3z" fill={C.paper} /></> : null}
  </svg>
);

/* ---------- S8 close ---------- */
export const S8: React.FC = () => {
  const t = useT();
  const s = ST(8);
  const gather = t(s[1] + 0.2, 0.9, inOut);
  const end = t(s[2] - 0.2, 0.7, inOut);
  return (
    <>
      <div style={{ opacity: 1 - end, position: 'absolute', inset: 0 }}>
        <Title at={0.1} y={150} size={76}>Fixed the same slide twice?</Title>
        {[0, 1].map((i) => (
          <Pop key={i} at={0.8 + i * 1.6} x={mix(460 + i * 520, 760, gather)} y={mix(380, 330, gather)}>
            <Slide kind={i === 0 ? 'summary' : 'body'} look={i === 0 ? MONDAY : THURSDAY} w={440} />
          </Pop>
        ))}
        <Pop at={s[0] + 2.8} x={mix(1180, 770, gather)} y={mix(660, 600, gather)}>
          <Tile label="Teach it once" w={380} />
        </Pop>
        <Pop at={s[1] + 1.0} x={690} y={868} style={pill(C.green, C.white)}>Your first skill, this week</Pop>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: end, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <Img src={staticFile('growxq-logo-on-dark.svg')} style={{ width: 560, transform: `scale(${0.9 + 0.1 * end})` }} />
        <div style={{ fontFamily: serif, fontSize: 64, color: C.paper }}>Follow GrowXQ for the next lesson</div>
        <div style={{ display: 'flex', gap: 56 }}>
          {(['instagram', 'linkedin', 'youtube'] as const).map((n, i) => (
            <div key={n} style={{ opacity: t(s[2] + 0.3 + i * 0.2, 0.4), transform: `translateY(${(1 - t(s[2] + 0.3 + i * 0.2, 0.4)) * 18}px)` }}><Social name={n} /></div>
          ))}
        </div>
      </div>
    </>
  );
};
