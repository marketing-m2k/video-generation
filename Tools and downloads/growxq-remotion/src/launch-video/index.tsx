import React from 'react';
import { AbsoluteFill, Audio, Composition, Easing, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';
import vo from './vo-timing.json';
import { Box, C, Check, Cursor, back, clamp, inOut, mix, sans, serif, useT } from '../skill-video/ui';

const FPS = 30;
const END = 75.6;
const at = (n: number) => vo[n - 1].start;
// scene boundaries, in seconds: each starts just before its first sentence
const CUTS = [0, at(3), at(5), at(7), at(9), at(11), at(13), at(15), at(17), at(20)].map((s, i) => (i ? s - 0.22 : 0));
const lenOf = (i: number) => (i + 1 < CUTS.length ? CUTS[i + 1] : END) - CUTS[i];
/** seconds, local to scene i, at which sentence n starts */
const cue = (i: number, n: number) => at(n) - CUTS[i];

const Bg: React.FC<{ c: string; glow?: string; gx?: number; gy?: number }> = ({ c, glow, gx = 50, gy = 40 }) => (
  <AbsoluteFill style={{ background: glow ? `radial-gradient(900px 700px at ${gx}% ${gy}%, ${glow}, transparent 70%), ${c}` : c }} />
);

/** Words that arrive one after another, moving left with the film. */
const Words: React.FC<{ text: string; y: number; at?: number; step?: number; size?: number; color?: string; accent?: string[]; font?: string; x?: number; align?: 'center' | 'left' }> = ({ text, y, at: start = 0, step = 0.1, size = 130, color = C.ink, accent = [], font = serif, x = 0, align = 'center' }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', top: y, left: x, width: align === 'center' ? 1920 : undefined, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: size * 0.24, fontFamily: font, fontSize: size, fontWeight: font === serif ? 500 : 600, lineHeight: 1.1, color, whiteSpace: 'nowrap', fontVariantNumeric: 'lining-nums' }}>
      {text.split(' ').map((w, i) => {
        const p = t(start + i * step, 0.45);
        return <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateX(${(1 - p) * 110}px)`, filter: `blur(${(1 - p) * 10}px)`, color: accent.includes(w) ? C.green : undefined }}>{w}</span>;
      })}
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: C.green, opacity: o, boxShadow: `0 0 ${r * 3}px rgba(0,166,130,0.65)` }} />
);

// ---------- A. Hook ----------
const Hook: React.FC = () => {
  const t = useT();
  const sec = useCurrentFrame() / FPS;
  const second = cue(0, 2);
  const lift = t(second - 0.15, 0.5, inOut);
  return (
    <>
      <Bg c={C.ink} glow="rgba(0,166,130,0.16)" gx={50} gy={72} />
      <div style={{ transform: `translateY(${-lift * 190}px) scale(${mix(1, 0.7, lift)})`, transformOrigin: '960px 380px', opacity: mix(1, 0.45, lift) }}>
        <Words text="You're great at the work." y={320} at={-0.35} color={C.white} accent={['great']} />
      </div>
      <Words text="So why's it still so hard" y={360} at={second} step={0.11} size={120} color={C.white} />
      <Words text="to find your next client?" y={500} at={second + 1.15} step={0.13} size={150} color={C.white} accent={['next', 'client?']} />
      {[0, 1, 2].map((i) => {
        const p = ((sec * 0.75 + i / 3) % 1);
        return <div key={i} style={{ position: 'absolute', left: 960 - p * 260, top: 800 - p * 90, width: p * 520, height: p * 180, border: `3px solid ${C.green}`, borderRadius: '50%', opacity: (1 - p) * t(second + 1.2, 0.5) }} />;
      })}
      <Dot x={mix(-40, 960, t(0.4, 1.4, inOut))} y={800} r={18} />
    </>
  );
};

// ---------- B. Big firms ----------
const BigFirms: React.FC = () => {
  const t = useT();
  const sec = useCurrentFrame() / FPS;
  const you = cue(1, 4);
  const night = t(you, 0.7, inOut);
  const blocks = [{ s: 'Technology', at: 1.55, h: 450 }, { s: 'Network', at: 2.45, h: 540 }, { s: 'Name', at: 3.35, h: 630 }];
  return (
    <>
      <Bg c={C.ink} glow="rgba(255,255,255,0.07)" gy={20} />
      <Words text="Big firms have it all." y={110} at={0.2} size={96} color={C.white} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${mix(1.08, 0.94, t(0.2, 4.2, inOut))}) translateX(${night * 330}px)`, transformOrigin: '960px 900px', opacity: mix(1, 0.3, night) }}>
        {blocks.map((b, i) => {
          const p = t(b.at, 0.65, back);
          return (
            <Box key={b.s} x={420 + i * 380} y={880 - b.h * p} w={300} h={b.h * p} style={{ background: 'linear-gradient(180deg, #3a3d41, #141517)', borderRadius: '22px 22px 0 0', border: '2px solid #4a4d52', overflow: 'hidden' }}>
              {Array.from({ length: 24 }, (_, k) => <div key={k} style={{ position: 'absolute', left: 44 + (k % 3) * 82, top: 110 + Math.floor(k / 3) * 66, width: 46, height: 32, borderRadius: 5, background: (k * 7 + i) % 4 === 0 ? '#8d939b' : '#2c2f33' }} />)}
              <div style={{ position: 'absolute', top: 34, width: '100%', textAlign: 'center', fontSize: 40, fontWeight: 600, color: C.white }}>{b.s}</div>
            </Box>
          );
        })}
      </div>
      <Dot x={mix(250, 300, night)} y={850} r={20} />
      <div style={{ opacity: night }}>
        <Words text="And you?" y={290} at={you} size={110} color={C.white} x={150} align="left" />
        <Words text="Building it all" y={440} at={you + 0.9} size={76} color={C.white} x={150} align="left" />
        <Words text="after hours." y={535} at={you + 1.35} size={100} color={C.white} accent={['after', 'hours.']} x={150} align="left" />
        <Box x={150} y={720} style={{ color: C.white, fontSize: 54, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
          {(() => { const m = Math.floor(interpolate(sec, [you, you + 2.9], [18 * 60 + 5, 23 * 60 + 47], clamp)); return `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} PM`; })()}
        </Box>
      </div>
    </>
  );
};

// ---------- C. Reveal ----------
const Reveal: React.FC = () => {
  const t = useT();
  const burst = t(0, 0.75, Easing.in(Easing.poly(3)));
  const logo = t(0.55, 0.7, back);
  const eco = cue(2, 6);
  const up = t(eco - 0.2, 0.6, inOut);
  return (
    <>
      <Bg c={C.ink} />
      <div style={{ position: 'absolute', left: 960 - 1200 * burst, top: 540 - 1200 * burst, width: 2400 * burst, height: 2400 * burst, borderRadius: '50%', background: C.paper }} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-up * 260}px) scale(${mix(1, 0.55, up)})`, transformOrigin: '960px 480px' }}>
        <Img src={staticFile('growxq-logo-on-light.svg')} style={{ position: 'absolute', left: 960 - 450, top: 385, width: 900, opacity: Math.min(1, logo), transform: `scale(${mix(1.5, 1, logo)})` }} />
      </div>
      <Words text="An ecosystem for" y={400} at={eco} size={100} />
      <div style={{ position: 'absolute', top: 580, width: 1920, display: 'flex', justifyContent: 'center', gap: 44 }}>
        {['Finance', 'Tax', 'Legal'].map((s, i) => {
          const p = t(eco + 1.15 + i * 0.42, 0.45, back);
          return <div key={s} style={{ fontFamily: sans, fontWeight: 600, fontSize: 70, color: C.white, background: i === 1 ? C.green : C.ink, borderRadius: 70, padding: '24px 70px', transform: `translateY(${(1 - p) * 90}px) scale(${p})` }}>{s}</div>;
        })}
      </div>
      <Words text="professionals" y={760} at={eco + 2.6} size={80} />
    </>
  );
};

const Chapter: React.FC<{ n: string; title: string; dark?: boolean }> = ({ n, title, dark }) => {
  const t = useT();
  const move = t(1.25, 0.6, inOut);
  const color = dark ? C.white : C.ink;
  return (
    <div style={{ position: 'absolute', left: mix(960 - (296 + title.length * 58) / 2, 110, move), top: mix(340, 80, move), transform: `scale(${mix(1, 0.46, move)})`, transformOrigin: '0 0', display: 'flex', alignItems: 'center', gap: 46, whiteSpace: 'nowrap' }}>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 200, color: C.green, transform: `translateX(${(1 - t(0.05, 0.45)) * 200}px)`, opacity: t(0.05, 0.3) }}>{n}</div>
      <div style={{ fontFamily: serif, fontWeight: 500, fontSize: 130, color, transform: `translateX(${(1 - t(0.2, 0.5)) * 220}px)`, opacity: t(0.2, 0.35) }}>{title}</div>
    </div>
  );
};

// ---------- D. 01 Get found (real website card) ----------
const Found: React.FC = () => {
  const t = useT();
  const sec = useCurrentFrame() / FPS;
  const body = cue(3, 8);
  const keys = [1.3, body + 0.2, body + 1.3, body + 2.0, body + 3.2, body + 4.2, body + 5.4];
  const cam = (v: number[]) => interpolate(sec, keys, v, { ...clamp, easing: inOut });
  // camera target in the 910 x 680 capture, and scale
  const fx = cam([455, 455, 455, 455, 455, 455, 455]);
  const fy = cam([340, 258, 258, 300, 300, 428, 428]);
  const s = cam([1.05, 1.27, 1.27, 1.27, 1.27, 1.27, 1.29]);
  const click = body + 2.6;
  const press = Math.max(0, 1 - Math.abs(sec - click) / 0.14);
  const enter = t(1.2, 0.7);
  const curX = interpolate(sec, [body + 1.2, body + 2.5], [1000, 755], { ...clamp, easing: inOut });
  const curY = interpolate(sec, [body + 1.2, body + 2.5], [640, 275], { ...clamp, easing: inOut });
  const tags = [{ s: 'Verified profile', at: body + 0.3 }, { s: 'Publish in the Library', at: body + 2.0 }, { s: 'Consultation requests, direct', at: body + 3.7 }];
  return (
    <>
      <Bg c={C.paper} glow="rgba(0,166,130,0.18)" gx={75} gy={60} />
      <Box x={90} y={230} w={1180} h={660} style={{ borderRadius: 34, overflow: 'hidden', background: C.white, boxShadow: '0 40px 90px rgba(11,11,12,0.18)', opacity: enter, transform: `perspective(2200px) rotateY(${mix(18, 0, t(1.2, 1.4))}deg) translateY(${(1 - enter) * 120}px)` }}>
        <div style={{ position: 'absolute', left: 590, top: 330, transform: `scale(${s}) translate(${-fx}px, ${-fy}px)`, transformOrigin: '0 0' }}>
          <Img src={staticFile('screens/found-card.png')} style={{ position: 'absolute', width: 910, height: 680 }} />
          {sec > click && sec < click + 0.5 && <div style={{ position: 'absolute', left: 749 - 80 * t(click, 0.5), top: 269 - 80 * t(click, 0.5), width: 160 * t(click, 0.5), height: 160 * t(click, 0.5), borderRadius: '50%', border: `5px solid ${C.green}`, opacity: 1 - t(click, 0.5) }} />}
          <Cursor x={curX} y={curY} press={press} size={44} />
        </div>
      </Box>
      {tags.map((g, i) => {
        const p = t(g.at, 0.5, back);
        return (
          <Box key={g.s} x={1320} y={330 + i * 165} w={520} h={130} style={{ background: C.white, borderRadius: 26, boxShadow: '0 22px 50px rgba(11,11,12,0.12)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 32px', fontSize: 34, fontWeight: 600, lineHeight: 1.25, opacity: Math.min(1, p), transform: `translateX(${(1 - p) * 260}px)` }}>
            <Check p={t(g.at + 0.2, 0.4, back)} size={52} />{g.s}
          </Box>
        );
      })}
      <Chapter n="01" title="Get found." />
    </>
  );
};

// ---------- E. 02 Keep your fee ----------
const Fee: React.FC = () => {
  const t = useT();
  const sec = useCurrentFrame() / FPS;
  const none = cue(4, 10);
  const value = Math.round(interpolate(sec, [1.3, none + 0.9], [30, 0], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const flood = t(none + 0.95, 0.4, back);
  const show = t(1.2, 0.5);
  return (
    <>
      <Bg c={C.ink} glow="rgba(0,166,130,0.25)" gy={65} />
      <div style={{ position: 'absolute', top: 250, width: 1920, textAlign: 'center', fontFamily: sans, fontWeight: 600, fontSize: 500, lineHeight: 1, letterSpacing: -16, color: value === 0 ? C.green : C.white, opacity: show, transform: `scale(${mix(0.6, 1, show) + 0.08 * Math.sin(Math.PI * Math.min(1, flood))})` }}>{value}%</div>
      <Words text="commission. Your fee stays yours." y={780} at={none + 0.2} size={74} color={C.white} />
      <Chapter n="02" title="Keep your fee." dark />
    </>
  );
};

// ---------- F. 03 AI learning (real website sections) ----------
const Learn: React.FC = () => {
  const t = useT();
  const sec = useCurrentFrame() / FPS;
  const paths = cue(5, 12);
  const head = t(1.15, 0.7);
  const swap = t(paths - 0.2, 0.7, inOut);
  // all five paths in the 2000 x 510 capture first, then in on the lawyer and CA paths
  const zoom = t(paths + 1.1, 0.9, inOut);
  const s = mix(0.86, 1.6, zoom);
  const cx = mix(1000, 798, zoom);
  const cy = mix(255, 313, zoom);
  return (
    <>
      <Bg c={C.paper} glow="rgba(0,166,130,0.2)" gx={25} gy={70} />
      <Box x={210} y={330} w={1500} h={Math.round(1500 * 410 / 1850)} style={{ borderRadius: 30, overflow: 'hidden', boxShadow: '0 40px 90px rgba(11,11,12,0.25)', opacity: head * (1 - swap), transform: `perspective(2000px) rotateX(${mix(24, 0, head)}deg) translateX(${-swap * 600}px)` }}>
        <Img src={staticFile('screens/tech-head.png')} style={{ width: 1500 }} />
      </Box>
      <Box x={90} y={225} w={1740} h={670} style={{ borderRadius: 34, overflow: 'hidden', background: C.white, boxShadow: '0 40px 90px rgba(11,11,12,0.18)', opacity: swap, transform: `translateX(${(1 - swap) * 900}px)` }}>
        <div style={{ position: 'absolute', left: 870 - cx * s, top: 335 - cy * s, transform: `scale(${s})`, transformOrigin: '0 0' }}>
          <Img src={staticFile('screens/paths.png')} style={{ position: 'absolute', width: 2000 }} />
          {[{ x: 410, at: paths + 2.0 }, { x: 811, at: paths + 2.5 }].map((h) => <div key={h.x} style={{ position: 'absolute', left: h.x, top: 138, width: 376, height: 350, borderRadius: 28, border: `5px solid ${C.green}`, boxSizing: 'border-box', opacity: t(h.at, 0.3), transform: `scale(${mix(1.08, 1, t(h.at, 0.35))})` }} />)}
        </div>
      </Box>
      <Chapter n="03" title="AI, made practical." />
    </>
  );
};

// ---------- G. 04 Connect ----------
const NODES = [[300, 360], [520, 700], [760, 300], [980, 780], [420, 520], [820, 560], [180, 660], [1040, 420], [640, 840], [1120, 650]];
const LINKS = [[0, 4], [4, 1], [4, 5], [2, 5], [5, 3], [1, 6], [5, 7], [7, 9], [3, 8], [2, 0], [3, 9]];
const Connect: React.FC = () => {
  const t = useT();
  const sec = useCurrentFrame() / FPS;
  const meet = cue(6, 14);
  const cal = t(meet + 1.7, 0.7);
  const turn = interpolate(sec, [0, 6.6], [-7, 7], clamp);
  return (
    <>
      <Bg c={C.ink} glow="rgba(0,166,130,0.2)" gx={30} />
      <div style={{ position: 'absolute', inset: 0, transform: `perspective(1800px) rotateY(${turn}deg) scale(${mix(1.25, 1, t(0.3, 3.5, inOut))})`, transformOrigin: '650px 560px' }}>
        <svg width={1920} height={1080} style={{ position: 'absolute' }}>
          {[150, 290, 430].map((r) => <circle key={r} cx={650} cy={560} r={r * t(0.9, 1.1)} fill="none" stroke="rgba(0,166,130,0.22)" strokeWidth={2} />)}
          {LINKS.map(([a, b], i) => {
            const p = t(meet - 0.5 + i * 0.14, 0.5);
            return <line key={i} x1={NODES[a][0]} y1={NODES[a][1]} x2={mix(NODES[a][0], NODES[b][0], p)} y2={mix(NODES[a][1], NODES[b][1], p)} stroke={C.green} strokeWidth={3} opacity={p * 0.8} />;
          })}
        </svg>
        {NODES.map(([x, y], i) => {
          const p = t(1.0 + i * 0.13, 0.5, back);
          return (
            <div key={i} style={{ position: 'absolute', left: x - 46, top: y - 46, width: 92, height: 92, borderRadius: 46, background: C.white, transform: `scale(${p})`, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 30, top: 18, width: 32, height: 32, borderRadius: 16, background: C.ink }} />
              <div style={{ position: 'absolute', left: 16, top: 56, width: 60, height: 60, borderRadius: 30, background: i % 3 === 0 ? C.green : C.ink }} />
            </div>
          );
        })}
      </div>
      <Box x={mix(2000, 1240, cal)} y={300} w={580} h={560} style={{ background: C.white, borderRadius: 32, padding: '34px 38px', opacity: t(meet + 1.7, 0.2), boxShadow: '0 40px 90px rgba(0,0,0,0.5)' }}>
        <div style={{ fontFamily: serif, fontSize: 56 }}>Events calendar</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 62px)', gap: 12, marginTop: 24 }}>
          {Array.from({ length: 35 }, (_, i) => {
            const hit = [9, 17, 25].indexOf(i);
            const p = hit < 0 ? 0 : t(meet + 2.3 + hit * 0.3, 0.4, back);
            return <div key={i} style={{ height: 62, borderRadius: 14, background: p > 0 ? C.green : C.paper, transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, p))})` }} />;
          })}
        </div>
      </Box>
      <Chapter n="04" title="Connect." dark />
    </>
  );
};

// ---------- H. Join ----------
const Join: React.FC = () => {
  const t = useT();
  const five = cue(7, 16);
  const steps = [{ s: 'Apply', d: 'A few minutes', at: 1.15 }, { s: 'Verify', d: 'Credentials checked', at: 2.7 }, { s: 'Go live', d: 'Your profile', at: 3.9 }];
  const badge = t(five + 0.5, 0.5, back);
  return (
    <>
      <Bg c={C.paper} glow="rgba(0,166,130,0.16)" gy={85} />
      <Words text="Joining is simple." y={150} at={0.15} size={120} accent={['simple.']} />
      <Box x={300} y={497} w={1320 * t(1.3, 3.0, inOut)} h={8} style={{ background: C.green, borderRadius: 4 }} />
      {steps.map((st, i) => {
        const p = t(st.at, 0.55, back);
        return (
          <React.Fragment key={st.s}>
            <Box x={225 + i * 660} y={426} w={150} h={150} style={{ borderRadius: 75, background: p > 0.5 ? C.green : C.line2, color: C.white, fontSize: 64, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${mix(0.7, 1, p)})` }}>{i + 1}</Box>
            <Box x={80 + i * 660} y={610} w={440} style={{ textAlign: 'center', opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 60}px)` }}>
              <div style={{ fontFamily: serif, fontSize: 74 }}>{st.s}</div>
              <div style={{ fontSize: 32, color: C.mute, marginTop: 4 }}>{st.d}</div>
            </Box>
          </React.Fragment>
        );
      })}
      <Box x={560} y={790} w={800} h={96} style={{ background: C.ink, color: C.white, borderRadius: 48, fontSize: 38, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${badge})` }}>For 5+ years of experience</Box>
    </>
  );
};

// ---------- I. Launch offer ----------
const CODE = 'Launch250';
const Offer: React.FC = () => {
  const t = useT();
  const free = cue(8, 18);
  const code = cue(8, 19);
  const flood = t(free - 0.35, 0.55, Easing.in(Easing.poly(3)));
  const six = t(free + 0.15, 0.6, back);
  const up = t(code - 0.35, 0.6, inOut);
  const ticket = t(code - 0.1, 0.6, back);
  return (
    <>
      <Bg c={C.ink} glow="rgba(0,166,130,0.22)" gy={55} />
      <div style={{ opacity: 1 - t(free - 0.3, 0.3) }}>
        <Words text="Now, here's the good part." y={460} at={0.2} step={0.14} size={118} color={C.white} accent={['good', 'part.']} />
      </div>
      <Dot x={960} y={720} r={mix(16, 28, t(0.6, 1.4))} o={1 - flood} />
      <div style={{ position: 'absolute', left: 960 - 1300 * flood, top: 720 - 1300 * flood, width: 2600 * flood, height: 2600 * flood, borderRadius: '50%', background: C.green }} />
      {Array.from({ length: 46 }, (_, i) => {
        const p = t(free + 0.2, 1.8, Easing.out(Easing.cubic));
        const a = i * 2.4;
        const d = 320 + ((i * 137) % 720);
        return <div key={i} style={{ position: 'absolute', left: 960 + Math.cos(a) * d * p, top: 470 + Math.sin(a) * d * 0.6 * p + 240 * p * p, width: 16, height: 28, borderRadius: 4, background: [C.white, C.ink, C.paper][i % 3], transform: `rotate(${a * 60 + p * 540}deg)`, opacity: p > 0 ? 1 - Math.max(0, p - 0.7) * 3.3 : 0 }} />;
      })}
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-up * 230}px) scale(${mix(1, 0.66, up)})`, transformOrigin: '960px 470px', opacity: Math.min(1, six) }}>
        <div style={{ position: 'absolute', top: 240, width: 1920, textAlign: 'center', fontFamily: serif, fontWeight: 500, fontSize: 330, lineHeight: 1.1, color: C.white, fontVariantNumeric: 'lining-nums', transform: `scale(${mix(1.8, 1, six)})` }}>6 months</div>
        <div style={{ position: 'absolute', top: 590, width: 1920, textAlign: 'center', fontFamily: sans, fontWeight: 600, fontSize: 150, letterSpacing: 24, color: C.ink, transform: `translateY(${(1 - t(free + 0.7, 0.5)) * 80}px)`, opacity: t(free + 0.7, 0.4) }}>FREE</div>
      </div>
      <Box x={460} y={560} w={1000} h={300} style={{ background: C.white, borderRadius: 36, transform: `translateY(${(1 - ticket) * 700}px) rotate(${mix(8, -1.5, ticket)}deg)`, boxShadow: '0 40px 90px rgba(11,11,12,0.35)' }}>
        <div style={{ position: 'absolute', top: 30, width: '100%', textAlign: 'center', fontSize: 34, fontWeight: 600, color: C.mute }}>Your launch code</div>
        <div style={{ position: 'absolute', left: 44, right: 44, top: 98, height: 160, border: `5px dashed ${C.green}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 116, fontWeight: 600, letterSpacing: 6 }}>
          {CODE.split('').map((c, i) => <span key={i} style={{ opacity: t(code + 0.5 + i * 0.1, 0.12), transform: `translateY(${(1 - t(code + 0.5 + i * 0.1, 0.3, back)) * 40}px)`, display: 'inline-block' }}>{c}</span>)}
        </div>
        {[-22, 978].map((x) => <div key={x} style={{ position: 'absolute', left: x, top: 128, width: 44, height: 44, borderRadius: 22, background: C.green }} />)}
      </Box>
    </>
  );
};

// ---------- J. End card ----------
const EndCard: React.FC = () => {
  const t = useT();
  const apply = cue(9, 21);
  const logo = t(0.1, 0.7);
  const url = t(apply - 0.1, 0.5, back);
  return (
    <>
      <Bg c={C.paper} glow="rgba(0,166,130,0.2)" gy={30} />
      <Img src={staticFile('growxq-logo-on-light.svg')} style={{ position: 'absolute', left: 960 - 380, top: 200, width: 760, opacity: logo, transform: `translateX(${(1 - logo) * 220}px)` }} />
      <Words text="Where expertise thrives." y={450} at={1.2} step={0.18} size={92} accent={['thrives.']} />
      <Box x={610} y={630} w={700} h={130} style={{ background: C.ink, color: C.white, borderRadius: 65, fontSize: 58, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${url})` }}>growxq.com</Box>
      <Box x={0} y={800} w={1920} style={{ textAlign: 'center', fontSize: 38, fontWeight: 500, color: C.text2, opacity: t(apply + 0.8, 0.5) }}>
        Launch offer: <b style={{ color: C.green }}>6 months free</b> with code <b>{CODE}</b>
      </Box>
    </>
  );
};

const SCENES = [Hook, BigFirms, Reveal, Found, Fee, Learn, Connect, Join, Offer, EndCard];

/** Leave to the left accelerating, arrive from the right decelerating. Reveal and offer land with a push instead. */
const Seam: React.FC<{ i: number; len: number; children: React.ReactNode }> = ({ i, len, children }) => {
  const f = useCurrentFrame();
  const n = Math.round(len * FPS);
  const push = i === 2;
  const inX = i === 0 || push ? 0 : interpolate(f, [0, 11], [260, 0], { ...clamp, easing: Easing.out(Easing.poly(4)) });
  const last = i === SCENES.length - 1;
  const nextPush = i === 1;
  const outP = last ? 0 : interpolate(f, [n - 9, n], [0, 1], { ...clamp, easing: Easing.in(Easing.poly(4)) });
  return <AbsoluteFill style={{ transform: nextPush ? `scale(${1 + 0.25 * outP})` : `translateX(${inX - 260 * outP}px)` }}>{children}</AbsoluteFill>;
};

// captions: what is heard, written the way it should be read
const CAPS: Record<number, string[]> = {
  1: ["You're great at the work."], 2: ["So why's it still so hard to find your next client?"],
  3: ['Big firms have it all.', 'The technology, the network, the name.'], 4: ["And you? You're building all of that after hours."],
  5: ['Meet GrowXQ.'], 6: ["It's an ecosystem for finance, tax and legal professionals."], 7: ['First, you get found.'],
  8: ["Your profile's verified,", 'you can publish in the Library,', 'and consultation requests come straight to you.'],
  9: ['Second, you keep your fee.'], 10: ['We take no cut. None.'], 11: ["Third, there's AI, without the overwhelm."],
  12: ['You get learning paths picked for the kind of work you do.'], 13: ["And you're not doing this alone."],
  14: ['Meet verified peers, and find your events in one calendar.'],
  15: ["Joining's simple. Apply in a few minutes,", 'and our team checks your credentials.'],
  16: ["It's for professionals with five years of experience or more."], 17: ["Now, here's the good part."],
  18: ["We're launching, so your first six months are free."], 19: ['Just use the code, Launch250.'],
  20: ['GrowXQ. Where expertise thrives.'], 21: ['Come and apply at growxq.com.'],
};
export const captionList = () => vo.flatMap((l) => {
  const parts = CAPS[l.n];
  const total = parts.join('').length;
  let a = l.start;
  return parts.map((text) => {
    const d = (l.duration * text.length) / total;
    const row = { from: a, to: a + d + 0.1, text };
    a += d;
    return row;
  });
});

const Captions: React.FC = () => {
  const sec = useCurrentFrame() / FPS;
  const cap = captionList().find((c) => sec >= c.from && sec < c.to);
  if (!cap) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center' }}>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 38, color: C.white, background: 'rgba(11,11,12,0.9)', borderRadius: 14, padding: '11px 28px', whiteSpace: 'nowrap', border: '1px solid rgba(255,255,255,0.18)' }}>{cap.text}</div>
    </div>
  );
};

// [scene, second in scene, sound, volume]
const SFX: [number, number, string, number][] = [
  [0, 0.05, 'whoosh', 0.3], [0, cue(0, 2), 'whoosh', 0.3], [1, 1.55, 'impact', 0.3], [1, 2.45, 'impact', 0.32], [1, 3.35, 'impact', 0.36],
  [2, 0.55, 'impact', 0.5], [2, cue(2, 6) + 1.15, 'pop', 0.3], [2, cue(2, 6) + 1.57, 'pop', 0.3], [2, cue(2, 6) + 1.99, 'pop', 0.3],
  [3, 0.05, 'whoosh', 0.35], [3, cue(3, 8) + 0.3, 'tick', 0.4], [3, cue(3, 8) + 2.6, 'click', 0.55], [3, cue(3, 8) + 3.7, 'pop', 0.35],
  [4, 0.05, 'whoosh', 0.35], [4, cue(4, 10) + 0.95, 'impact', 0.45],
  [5, 0.05, 'whoosh', 0.35], [5, cue(5, 12) - 0.2, 'whoosh', 0.3],
  [6, 0.05, 'whoosh', 0.35], [6, cue(6, 14) + 1.7, 'whoosh', 0.3], [6, cue(6, 14) + 2.3, 'tick', 0.4], [6, cue(6, 14) + 2.6, 'tick', 0.4], [6, cue(6, 14) + 2.9, 'tick', 0.4],
  [7, 1.15, 'pop', 0.35], [7, 2.7, 'pop', 0.35], [7, 3.9, 'success', 0.35],
  [8, cue(8, 18) - 1.2, 'riser', 0.3], [8, cue(8, 18) + 0.15, 'impact', 0.5], [8, cue(8, 19) + 0.5, 'tick', 0.5], [8, cue(8, 19) + 1.4, 'success', 0.45],
  [9, 0.05, 'whoosh', 0.3], [9, cue(9, 21) - 0.1, 'pop', 0.35],
];

const Film: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    {SCENES.map((Scene, i) => (
      <Sequence key={i} from={Math.round(CUTS[i] * FPS)} durationInFrames={Math.round(((i + 1 < CUTS.length ? CUTS[i + 1] : END)) * FPS) - Math.round(CUTS[i] * FPS)}>
        <Seam i={i} len={lenOf(i)}><Scene /></Seam>
      </Sequence>
    ))}
    <Captions />
    <Audio src={staticFile('vo.wav')} />
    {SFX.map(([scene, sec, name, volume], i) => (
      <Sequence key={i} from={Math.max(0, Math.round((CUTS[scene] + sec) * FPS))} durationInFrames={45}>
        <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

registerRoot(() => <Composition id="Launch" component={Film} durationInFrames={Math.round(END * FPS)} fps={FPS} width={1920} height={1080} />);
