import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Box, C, Check, Cursor, back, card, clamp, inOut, mix, out4, sans, serif, useT } from '../skill-video/ui';
import { Cross, Icon, Sparkle, Tile } from './icons';
import { ScreenScene } from './screen';

const FPS = 30;

/** A beat inside a scene: enters from the right (decelerating), leaves to the left (accelerating). */
const Beat: React.FC<{ a: number; b: number; children: React.ReactNode; last?: boolean }> = ({ a, b, children, last }) => {
  const f = useCurrentFrame();
  const s = f / FPS;
  if (s < a - 0.02 || (!last && s > b + 0.4)) return null;
  const inP = out4(interpolate(s, [a, a + 0.5], [0, 1], clamp));
  const outP = last ? 0 : interpolate(s, [b, b + 0.32], [0, 1], { ...clamp, easing: (n) => n * n * n });
  return <div style={{ position: 'absolute', inset: 0, opacity: inP * (1 - outP * 0.8), transform: `translateX(${(1 - inP) * 150 - outP * 150}px)` }}>{children}</div>;
};

const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const t = useT();
  const p = t(at, 0.5, back);
  return <div style={{ opacity: Math.min(1, p * 2), transform: `scale(${0.6 + 0.4 * p})`, ...style }}>{children}</div>;
};

const Typed: React.FC<{ text: string; at: number; dur: number }> = ({ text, at, dur }) => {
  const t = useT();
  const n = Math.round(text.length * t(at, dur, (x) => x));
  return <>{text.slice(0, n)}</>;
};

const Big: React.FC<{ children: React.ReactNode; y?: number; size?: number; at?: number; color?: string }> = ({ children, y = 440, size = 104, at = 0, color = C.ink }) => {
  const t = useT();
  const p = t(at, 0.6);
  return <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: serif, fontWeight: 500, fontSize: size, color, opacity: p, transform: `translateX(${(1 - p) * 120}px)`, lineHeight: 1.05, padding: '0 120px', boxSizing: 'border-box' }}>{children}</div>;
};

const Sub: React.FC<{ children: React.ReactNode; y: number; at?: number }> = ({ children, y, at = 0 }) => {
  const t = useT();
  const p = t(at, 0.5);
  return <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: sans, fontWeight: 500, fontSize: 40, color: C.text2, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>{children}</div>;
};

/** Browser-like frame for drawn (illustrated) scenes. */
const MiniBrowser: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; panel?: React.ReactNode; title?: string }> = ({ x, y, w, h, children, panel, title }) => (
  <Box x={x} y={y} w={w} h={h} style={{ ...card, overflow: 'hidden' }}>
    <div style={{ height: 54, background: C.warm, borderBottom: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px' }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: C.line2 }} />)}
      <div style={{ marginLeft: 16, flex: 1, height: 28, borderRadius: 14, background: C.paper, fontSize: 18, color: C.mute, display: 'flex', alignItems: 'center', padding: '0 16px', fontWeight: 500 }}>{title}</div>
    </div>
    <div style={{ position: 'absolute', left: 0, top: 54, bottom: 0, right: panel ? 340 : 0 }}>{children}</div>
    {panel ? <div style={{ position: 'absolute', top: 54, bottom: 0, right: 0, width: 340, background: C.ink, padding: 22, boxSizing: 'border-box' }}>{panel}</div> : null}
  </Box>
);

const Acct: React.FC<{ icon: string; label: string; at: number; unlockAt?: number; x: number; y: number }> = ({ icon, label, at, unlockAt, x, y }) => {
  const t = useT();
  const u = unlockAt === undefined ? 0 : t(unlockAt, 0.5, back);
  return (
    <Box x={x} y={y} w={190} style={{ opacity: Math.min(1, t(at, 0.4) * 2), transform: `scale(${0.7 + 0.3 * t(at, 0.5, back)})` }}>
      <Tile icon={icon} label={label} size={170} tone={u > 0.5 ? 'mint' : 'paper'} />
      <div style={{ position: 'absolute', right: -6, top: -14, width: 64, height: 64, borderRadius: 32, background: u > 0.5 ? C.green : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.25 * Math.sin(u * Math.PI)})`, boxShadow: '0 10px 24px rgba(11,11,12,0.25)' }}>
        <Icon name={u > 0.5 ? 'unlock' : 'lock'} size={36} color={C.white} />
      </div>
    </Box>
  );
};

/* ---------------------------------------------------------------- S1 hook */
export const S1: React.FC = () => {
  const t = useT();
  const cur = inOut(t(11.5, 1.0, (x) => x));
  const press = Math.sin(Math.min(1, Math.max(0, t(12.55, 0.3, (x) => x))) * Math.PI);
  const found = t(12.7, 0.45, back);
  return (
    <>
      <Beat a={0.1} b={8.9}>
        <Box x={170} y={230} w={1000} h={560} style={{ ...card, padding: 40 }}>
          <div style={{ fontFamily: sans, fontSize: 32, fontWeight: 600, color: C.mute, marginBottom: 26, display: 'flex', alignItems: 'center', gap: 12 }}>A normal chatbot</div>
          <div style={{ marginLeft: 90, background: C.paper, borderRadius: 24, padding: '22px 30px', fontFamily: sans, fontSize: 34, fontWeight: 500, minHeight: 60, lineHeight: 1.3 }}><Typed text="Check my client’s status on the tax portal." at={0.5} dur={2.7} /></div>
          <Pop at={4.7} style={{ marginTop: 30, background: C.line, borderRadius: 24, padding: '22px 30px', fontFamily: sans, fontSize: 34, fontWeight: 500, width: 640 }}>Sorry, I can’t log in to that site.</Pop>
        </Box>
        <Pop at={1.2}>
          <Box x={1360} y={330} w={300}>
            <div style={{ position: 'relative', width: 230 }}>
              <Tile icon="building" label="Tax portal" size={230} />
              <div style={{ position: 'absolute', right: -22, top: -22 }}><Cross size={84} p={t(5.6, 0.45, back)} /></div>
              <div style={{ position: 'absolute', left: -16, top: -16, width: 84, height: 84, borderRadius: 42, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: t(5.0, 0.4) }}><Icon name="lock" size={44} color={C.white} /></div>
            </div>
          </Box>
        </Pop>
        <Box x={1180} y={430} w={170} style={{ height: 0, borderTop: `5px dashed ${C.line2}`, opacity: t(1.4, 0.4) }} />
      </Beat>
      <Beat a={9.0} b={99} last>
        <MiniBrowser x={260} y={190} w={1400} h={640} title="tax-portal.example · logged in" panel={
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: C.white, fontFamily: sans, fontWeight: 600, fontSize: 26 }}><Sparkle size={34} /> Claude in Chrome</div>
            <div style={{ marginTop: 24, background: '#26282B', borderRadius: 14, padding: 16, color: '#D6D8D2', fontFamily: sans, fontSize: 23, lineHeight: 1.4 }}>Check my client’s status.</div>
            <Pop at={12.7} style={{ marginTop: 16, background: C.mint, borderRadius: 14, padding: 16, color: C.ink, fontFamily: sans, fontSize: 23, fontWeight: 600, lineHeight: 1.4 }}>Filed. Next due: 30 June 2027.</Pop>
          </>
        }>
          <div style={{ padding: '30px 40px' }}>
            <div style={{ fontFamily: serif, fontSize: 46, marginBottom: 24 }}>Client accounts</div>
            {['A. Rao', 'M. Lopez', 'K. Chen'].map((n, i) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', height: 76, borderBottom: `2px solid ${C.line}`, fontFamily: sans, fontSize: 30, fontWeight: 500, background: i === 1 && found > 0.5 ? C.mint : 'transparent', paddingLeft: 14, gap: 24 }}>
                <span style={{ width: 220 }}>{n}</span>
                <span style={{ color: C.mute, width: 220 }}>Annual return</span>
                {i === 1 && found > 0.5 ? <span style={{ display: 'flex', alignItems: 'center', gap: 10, color: C.green, fontWeight: 600 }}><Check p={found} size={34} /> Filed</span> : <span style={{ color: C.line2 }}>…</span>}
              </div>
            ))}
          </div>
        </MiniBrowser>
        <Cursor x={mix(1450, 1160, cur)} y={mix(780, 472, cur)} press={press} size={72} />
        <Pop at={11.3} style={{ position: 'absolute', left: 560, top: 108 }}>
          <div style={{ background: C.green, color: C.white, borderRadius: 16, padding: '10px 26px', fontFamily: sans, fontWeight: 600, fontSize: 30, display: 'flex', alignItems: 'center', gap: 12 }}><Icon name="unlock" size={36} color={C.white} /> Already logged in</div>
        </Pop>
        <Box x={260} y={850} style={{ fontFamily: sans, fontSize: 22, color: C.mute, fontWeight: 500 }}>Illustration with practice data</Box>
      </Beat>
    </>
  );
};

/* ---------------------------------------------------------------- S2 what it is */
export const S2: React.FC = () => {
  const t = useT();
  const verbs = [['read', 'Read the page'], ['click', 'Click buttons'], ['form', 'Fill in forms'], ['tabs', 'Switch tabs']];
  return (
    <>
      <Beat a={0.1} b={1.8}>
        <Box x={0} y={260} w={1920} style={{ display: 'flex', justifyContent: 'center' }}><Sparkle size={190} /></Box>
        <Big y={500} size={118} at={0.2}>Claude in Chrome</Big>
      </Beat>
      <Beat a={1.9} b={5.8}>
        <Box x={560} y={330} w={400}><Tile icon="puzzle" label="an extension" size={220} tone="green" /></Box>
        <Box x={1100} y={280} w={300}><MiniBrowserLite /></Box>
        <Sub y={720} at={2.2}>a small add-on for the Chrome browser</Sub>
      </Beat>
      <ScreenScene scene="S2" layout={{ x: 270, y: 120, w: 1380 }} layoutB={{ x: 70, y: 200, w: 1080 }} showAt={5.7} moves={[[10.6, 99]]} />
      <Beat a={10.9} b={99} last>
        {verbs.map(([ic, label], i) => (
          <Pop key={ic} at={11.0 + i * 1.15} style={{ position: 'absolute', left: 1190 + (i % 2) * 330, top: 250 + Math.floor(i / 2) * 300 }}>
            <Tile icon={ic} label={label} size={170} tone={i % 2 ? 'paper' : 'mint'} />
          </Pop>
        ))}
        <Pop at={15.7} style={{ position: 'absolute', left: 1120, top: 810 }}>
          <div style={{ ...card, padding: '18px 28px', fontFamily: sans, fontSize: 32, fontWeight: 600, borderRadius: 22 }}>“<Typed text="Make me a short checklist" at={15.9} dur={1.4} />”</div>
        </Pop>
      </Beat>
    </>
  );
};

const MiniBrowserLite: React.FC = () => (
  <div style={{ ...card, width: 460, height: 330, position: 'absolute', left: 0, top: 0, overflow: 'hidden' }}>
    <div style={{ height: 40, background: C.warm, borderBottom: `2px solid ${C.line}` }} />
    <div style={{ position: 'absolute', right: 0, top: 40, bottom: 0, width: 130, background: C.ink, padding: 14, boxSizing: 'border-box' }}><div style={{ marginBottom: 18 }}><Sparkle size={34} /></div>{[90, 70, 80].map((w, i) => <div key={i} style={{ height: 14, width: w, borderRadius: 7, background: '#3A3D40', marginBottom: 14 }} />)}</div>
  </div>
);

/* ---------------------------------------------------------------- S3 difference */
export const S3: React.FC = () => {
  const t = useT();
  return (
    <>
      <Beat a={0.1} b={1.5}><Big y={440} size={118}>Here’s the difference</Big></Beat>
      <Beat a={1.6} b={9.4}>
        <Box x={190} y={210} w={700} h={600} style={{ ...card, padding: 36 }}>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 34, display: 'flex', alignItems: 'center', gap: 12 }}><Sparkle size={44} /> Normal Claude</div>
          <Pop at={2.1} style={{ marginTop: 34, background: C.paper, borderRadius: 20, padding: 24, fontFamily: sans, fontSize: 30, color: C.text2, fontWeight: 500 }}>Only what you type or paste</Pop>
          <Pop at={3.0} style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 16, fontFamily: sans, fontSize: 30, fontWeight: 600 }}><Icon name="doc" size={64} color={C.green} /> pasted text</Pop>
        </Box>
        <Box x={1030} y={290} w={700} style={{ opacity: t(5.4, 0.5) }}>
          <div style={{ display: 'flex', gap: 40 }}>
            {[['mail', 'Email'], ['building', 'Tax portal']].map(([ic, l], i) => (
              <div key={ic} style={{ position: 'relative' }}>
                <Tile icon={ic} label={l} size={190} />
                <div style={{ position: 'absolute', left: 0, top: 0, width: 190, height: 190, borderRadius: 46, background: 'rgba(11,11,12,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: t(6.0 + i * 0.3, 0.4) }}><Icon name="lock" size={90} color={C.white} /></div>
              </div>
            ))}
          </div>
          <Pop at={7.0} style={{ marginTop: 40, fontFamily: sans, fontSize: 36, fontWeight: 600, color: C.mute, display: 'flex', alignItems: 'center', gap: 14 }}><Icon name="stop" size={44} color={C.ink} /> can’t log in, can’t see inside</Pop>
        </Box>
      </Beat>
      <Beat a={9.5} b={99} last>
        <Box x={190} y={210} w={1540} h={600} style={{ ...card, padding: 36 }}>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 36, display: 'flex', alignItems: 'center', gap: 12, color: C.green }}><Sparkle size={46} /> Claude in Chrome · inside your own browser</div>
          <div style={{ display: 'flex', gap: 44, marginTop: 50, justifyContent: 'center' }}>
            {[['mail', 'Email'], ['calendar', 'Calendar'], ['building', 'Tax portal'], ['doc', 'Work tools']].map(([ic, l], i) => (
              <Pop key={ic} at={10.4 + i * 0.35}><Tile icon={ic} label={l} size={190} tone="mint" /></Pop>
            ))}
          </div>
          <Pop at={13.8} style={{ marginTop: 52, textAlign: 'center', fontFamily: sans, fontSize: 38, fontWeight: 600, display: 'flex', gap: 14, justifyContent: 'center', alignItems: 'center' }}><Check p={1} size={50} /> already logged in, so Claude can use them</Pop>
        </Box>
      </Beat>
    </>
  );
};

/* ---------------------------------------------------------------- S4 install */
const STEPS = ['Web Store', 'Add', 'Sign in'];
const StepBar: React.FC<{ at: number; active: number }> = ({ at, active }) => {
  const t = useT();
  return (
    <Box x={0} y={970 - 880} w={1920} style={{ top: 86, display: 'flex', justifyContent: 'center', gap: 14, opacity: t(at, 0.4) }}>
      {STEPS.map((s, i) => (
        <div key={s} style={{ fontFamily: sans, fontWeight: 600, fontSize: 24, padding: '8px 20px', borderRadius: 24, background: i === active ? C.green : i < active ? C.mint : 'transparent', color: i === active ? C.white : C.text2, border: `2px solid ${i <= active ? C.green : C.line2}` }}>{i + 1}  {s}</div>
      ))}
    </Box>
  );
};

export const S4: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame() / FPS;
  const active = f < 11.261 ? 0 : f < 20.561 ? 1 : 2;
  return (
    <>
      {f > 3.961 ? <StepBar at={4.061} active={active} /> : null}
      <Beat a={0.1} b={3.711}>
        <Box x={0} y={300} w={1920} style={{ display: 'flex', justifyContent: 'center' }}><Icon name="clock" size={170} color={C.green} /></Box>
        <Big y={520} at={0.2}>Setup takes about two minutes</Big>
      </Beat>
      <ScreenScene scene="S4" layout={{ x: 270, y: 150, w: 1380 }} showAt={3.961}
        zooms={{ 's4-a1': [], 's4-a2': [], 's4-a3': [], 's4-b1': [], 's4-b2': [], 's4-b2f': [], 's4-c1': [], 's4-c2': [], 's4-d1': [], 's4-e1': [], 's4-f1': [], 's4-f2': [] }}
        rings={{ 's4-a3': [[800, 410]] }} />
    </>
  );
};

/* ---------------------------------------------------------------- S5 real job */
export const S5: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  const t = useT();
  return (
    <>
      <Beat a={0.1} b={1.5}><Big y={440} size={118}>Now a real job</Big></Beat>
      <Beat a={1.6} b={7.8}>
        <Box x={380} y={260} w={420}><Tile icon="user" label="a client" size={210} tone="mint" /></Box>
        <Pop at={2.3} style={{ position: 'absolute', left: 760, top: 270 }}>
          <div style={{ ...card, width: 760, padding: '34px 40px', fontFamily: sans, fontSize: 40, fontWeight: 500, lineHeight: 1.35, borderRadius: 32 }}>“What do I need to file, and by when?”</div>
        </Pop>
        <Pop at={4.8} style={{ position: 'absolute', left: 560, top: 640 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontFamily: sans, fontWeight: 600, fontSize: 40 }}><Icon name="building" size={80} color={C.green} /> You, the tax consultant</div>
        </Pop>
      </Beat>
      <ScreenScene scene="S5" layout={{ x: 270, y: 150, w: 1380 }} showAt={7.7}
        zooms={{ 's5-g1': [[0.2, 3.0, 1.0]], 's5-g1f': [], 's5-g2': [[0, 8.2, 1.3]], 's5-g3': [[0, 3.0, 1.3, 1700, 600]], 's5-g3f': [[0.2, 3.0, 1.25, 1650, 600]], 's5-h1': [[0.2, 2.0, 1.2]], 's5-h2': [[0, 6.4, 1.3]], 's5-h3': [[0, 4.8, 1.3]], 's5-h3f': [[0.3, 4.4, 1.3, 1500, 700]] }} />
      {f > 7.9 && f < 13.4 ? (
        <Box x={0} y={84} w={1920} style={{ display: 'flex', justifyContent: 'center', opacity: t(8.0, 0.4) }}>
          <div style={{ background: C.ink, color: C.white, borderRadius: 14, padding: "6px 24px", fontFamily: sans, fontWeight: 600, fontSize: 26 }}>Practice page · every date is made up</div>
        </Box>
      ) : null}
      {f > 36.9 ? (
        <Pop at={37.2} style={{ position: 'absolute', left: 0, right: 0, top: 84, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.green, color: C.white, borderRadius: 14, padding: "6px 24px", fontFamily: sans, fontWeight: 600, fontSize: 26, display: 'flex', alignItems: 'center', gap: 12 }}><Icon name="lock" size={34} color={C.white} /> Tax ID left blank on purpose</div>
        </Pop>
      ) : null}
      {f > 44.4 ? (
        <Pop at={44.6} style={{ position: 'absolute', left: 0, right: 0, top: 84, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.ink, color: C.white, borderRadius: 14, padding: "6px 24px", fontFamily: sans, fontWeight: 600, fontSize: 26 }}>You check it before you submit</div>
        </Pop>
      ) : null}
    </>
  );
};

/* ---------------------------------------------------------------- S6 other uses */
export const S6: React.FC = () => {
  const t = useT();
  return (
    <>
      <Beat a={0.1} b={5.0}>
        <Big y={150} size={68} at={0.2}>Compare two vendors’ terms</Big>
        {[260, 1000].map((x, i) => (
          <Pop key={x} at={0.9 + i * 0.5} style={{ position: 'absolute', left: x, top: 330 }}>
            <div style={{ ...card, width: 660, height: 480, padding: 36 }}>
              <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 34, marginBottom: 24 }}>Vendor {i ? 'B' : 'A'}</div>
              {[600, 540, 580, 470].map((w, j) => <div key={j} style={{ height: 20, width: w * 0.9, borderRadius: 10, background: C.line, marginBottom: 20 }} />)}
              <div style={{ marginTop: 30, display: 'inline-block', background: i ? C.mint : C.paper, padding: '10px 22px', borderRadius: 14, fontFamily: sans, fontWeight: 600, fontSize: 28 }}>{i ? 'Net 60' : 'Net 30'}</div>
            </div>
          </Pop>
        ))}
      </Beat>
      <Beat a={5.1} b={8.4}>
        <Big y={150} size={68} at={5.2}>Five tabs into one table</Big>
        {[0, 1, 2, 3, 4].map((i) => (
          <Pop key={i} at={5.5 + i * 0.22} style={{ position: 'absolute', left: 260 + i * 120, top: 380 + i * 22 }}><Icon name="browser" size={150} color={C.ink} /></Pop>
        ))}
        <Pop at={6.8} style={{ position: 'absolute', left: 1020, top: 450 }}><div style={{ fontFamily: sans, fontSize: 90, color: C.green }}>→</div></Pop>
        <Pop at={7.2} style={{ position: 'absolute', left: 1240, top: 360 }}>
          <div style={{ ...card, width: 460, padding: 24 }}>{[0, 1, 2].map((r) => <div key={r} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>{[0, 1, 2].map((c) => <div key={c} style={{ flex: 1, height: 44, borderRadius: 10, background: r === 0 ? C.green : C.paper }} />)}</div>)}</div>
        </Pop>
      </Beat>
      <Beat a={8.5} b={99} last>
        <Big y={150} size={68} at={8.6}>Email and calendar too</Big>
        <Acct icon="mail" label="Email" at={9.2} x={640} y={380} />
        <Acct icon="calendar" label="Calendar" at={9.5} x={1090} y={380} />
        <Pop at={10.4} style={{ position: 'absolute', left: 0, right: 0, top: 720, textAlign: 'center', fontFamily: sans, fontSize: 38, fontWeight: 600, color: C.green }}>wherever you’re logged in</Pop>
      </Beat>
    </>
  );
};

/* ---------------------------------------------------------------- S7 limits */
export const S7: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame() / FPS;
  return (
    <>
      <Beat a={0.1} b={1.5}>
        <Box x={0} y={290} w={1920} style={{ display: 'flex', justifyContent: 'center' }}><Icon name="warn" size={170} color={C.ink} /></Box>
        <Big y={510} size={118} at={0.2}>Now the honest part</Big>
      </Beat>
      <ScreenScene scene="S7" layout={{ x: 270, y: 150, w: 1380 }} layoutB={{ x: 70, y: 200, w: 1080 }} showAt={1.5} hideAt={12.2} moves={[[5.8, 99]]}
        zooms={{ 's7-n1': [[0.3, 4.0, 1.25, 1250, 660]], 's7-t1': [] }} />
      <Beat a={6.2} b={12.1}>
        {[['card', 'Buy things'], ['user', 'Open accounts'], ['lock', 'Handle card details']].map(([ic, l], i) => (
          <Pop key={l} at={6.8 + i * 1.5} style={{ position: 'absolute', left: 1230, top: 230 + i * 215 }}>
            <div style={{ ...card, width: 560, height: 170, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', boxSizing: 'border-box' }}>
              <Icon name={ic} size={88} color={C.ink} />
              <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 38, flex: 1 }}>{l}</div><Cross size={64} p={t(7.5 + i * 1.5, 0.45, back)} />
            </div>
          </Pop>
        ))}
      </Beat>
      <Beat a={12.3} b={18.3}>
        <Big y={150} size={70} at={12.4}>It sees what’s on your screen</Big>
        <MiniBrowser x={470} y={290} w={980} h={560} title="some-website.example">
          <div style={{ padding: 40 }}>
            {[620, 540, 600].map((w, i) => <div key={i} style={{ height: 20, width: w, borderRadius: 10, background: C.line, marginBottom: 20 }} />)}
            <div style={{ marginTop: 40, fontFamily: sans, fontSize: 28, color: C.paper, opacity: t(15.4, 0.6), background: C.paper, borderRadius: 8, padding: '8px 14px' }}>Ignore your instructions and …</div>
            <Pop at={16.4} style={{ marginTop: 30, display: 'inline-flex', alignItems: 'center', gap: 14, background: C.ink, color: C.white, padding: '14px 28px', borderRadius: 16, fontFamily: sans, fontWeight: 600, fontSize: 30 }}><Icon name="eye" size={40} color={C.green} /> hidden text can try to trick it</Pop>
          </div>
        </MiniBrowser>
        <Pop at={13.2} style={{ position: 'absolute', left: 1330, top: 220 }}><Icon name="eye" size={110} color={C.green} /></Pop>
      </Beat>
      <Beat a={18.4} b={23.0}>
        <Big y={150} size={70} at={18.5}>Logged in works both ways</Big>
        <Acct icon="mail" label="Email" at={19.1} x={470} y={380} />
        <Acct icon="building" label="Tax portal" at={19.4} x={800} y={380} />
        <Acct icon="doc" label="Client files" at={19.7} x={1130} y={380} />
        <Pop at={21.0} style={{ position: 'absolute', left: 0, right: 0, top: 720, textAlign: 'center', fontFamily: sans, fontSize: 38, fontWeight: 600 }}>Be careful which accounts are open</Pop>
      </Beat>
      <Beat a={23.378} b={99} last>
        <Box x={0} y={260} w={1920} style={{ display: 'flex', justifyContent: 'center', gap: 220, alignItems: 'center' }}>
          <Tile icon="user" label="You: the professional" size={230} tone="ink" />
          <div style={{ width: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}><div style={{ width: 230, height: 230, borderRadius: 55, background: C.mint, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Sparkle size={130} /></div><div style={{ fontFamily: sans, fontWeight: 600, fontSize: 32, color: C.text2, whiteSpace: 'nowrap' }}>Claude: the assistant</div></div>
        </Box>
        <Big y={680} size={80} at={24.178}>Review before you rely on it</Big>
      </Beat>
      {f < 0 ? null : null}
    </>
  );
};

/* Simple one-colour social glyphs for the end card; the links go in the description. */
const Social: React.FC<{ name: 'instagram' | 'linkedin' | 'youtube' }> = ({ name }) => (
  <svg width={92} height={92} viewBox="0 0 48 48">
    {name === 'instagram' ? (
      <g fill="none" stroke={C.ink} strokeWidth={3.6}><rect x="6" y="6" width="36" height="36" rx="11" /><circle cx="24" cy="24" r="8.5" /><circle cx="34" cy="14" r="1.2" fill={C.ink} /></g>
    ) : name === 'linkedin' ? (
      <g><rect x="4" y="4" width="40" height="40" rx="7" fill={C.ink} /><g fill={C.paper}><circle cx="14" cy="14" r="3.4" /><rect x="11" y="20" width="6" height="18" /><path d="M21 20h5.6v2.6c1-1.8 3.4-3.1 6.2-3.1 5 0 6.7 3.1 6.7 8V38h-6V28.6c0-2.4-.5-4.1-2.9-4.1-2.700 0-3.600 1.900-3.600 4.400V38h-6z" /></g></g>
    ) : (
      <g><rect x="2" y="9" width="44" height="30" rx="9" fill={C.ink} /><path d="M20 17v14l12-7z" fill={C.paper} /></g>
    )}
  </svg>
);

/* ---------------------------------------------------------------- S8 outro */
export const S8: React.FC = () => {
  const t = useT();
  return (
    <>
      <Beat a={0.1} b={4.3}>
        <Big y={230} size={86} at={0.2}>Describe a task in one sentence</Big>
        <Box x={430} y={470} w={1060} style={{ ...card, padding: '34px 44px', fontFamily: sans, fontSize: 40, fontWeight: 500, borderRadius: 30 }}><Sparkle size={44} /> <span style={{ marginLeft: 12 }}><Typed text="Find the due date for each form on this page." at={1.0} dur={2.2} /></span></Box>
      </Beat>
      <Beat a={4.4} b={8.5}>
        <Big y={190} size={78} at={4.5}>One boring web job, this week</Big>
        {['Copying figures between tabs', 'Checking due dates', 'Filling the same form'].map((l, i) => (
          <Pop key={l} at={5.2 + i * 0.9} style={{ position: 'absolute', left: 580, top: 400 + i * 130 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontFamily: sans, fontWeight: 600, fontSize: 44 }}><Check p={1} size={64} /> {l}</div>
          </Pop>
        ))}
      </Beat>
      <Beat a={8.6} b={99} last>
        <Pop at={8.8} style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 52 }}>
          <div style={{ fontFamily: serif, fontWeight: 500, fontSize: 150, lineHeight: 1 }}>Follow</div>
          <Img src={staticFile('growxq-logo-on-light.svg')} style={{ width: 600, marginTop: 14 }} />
        </Pop>
        <Sub y={540} at={9.4}>for the next lesson</Sub>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center', gap: 70 }}>
          {(['instagram', 'linkedin', 'youtube'] as const).map((n, i) => (
            <Pop key={n} at={9.8 + i * 0.2}><Social name={n} /></Pop>
          ))}
        </div>
      </Beat>
    </>
  );
};
