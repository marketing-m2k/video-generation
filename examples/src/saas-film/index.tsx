import React from 'react';
import { AbsoluteFill, Audio, Composition, Easing, Img, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';
import { ArrowRight, ArrowUp, BadgeCheck, Bell, BookOpen, Bot, BrainCircuit, Briefcase, Calculator, Calendar, Check, Clock3, Compass, Cpu, Eye, EyeOff, FileText, Globe2, GraduationCap, Lock, Mail, Megaphone, Mic, Plus, Play, Scale, Search, ShieldCheck, Sparkles, Target, TrendingDown, UserPlus, Users, Wrench } from 'lucide-react';
import { C, back, clamp, inOut, mix, sans, serif } from '../skill-video/ui';

// SaaS-style launch film from the owner's script. References: Reference\Ref 2.mp4 and the MSPortal film.
// Music: 100 BPM, bar lines at 0.6 + 2.4k. Illustrated UI with sample data, not product recordings.
const FPS = 30;
const END = 115.5;
const useSec = () => useCurrentFrame() / FPS;
const out = Easing.out(Easing.poly(4));
const into = Easing.in(Easing.poly(4));
const p01 = (t: number, at: number, dur: number, e: (n: number) => number = out) => interpolate(t, [at, at + dur], [0, 1], { ...clamp, easing: e });
const keys = (t: number, k: [number, number][]) => interpolate(t, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });

const GREEN = C.green;
const INK = C.ink;
const MUTE = '#6B7673';

// ---------------- surfaces ----------------
const thick = (n: number, color = '#cfe8e1') => Array.from({ length: n }, (_, i) => `0 ${i + 1}px 0 ${color}`).join(',');
const panel = (depth = 10): React.CSSProperties => ({
  background: 'linear-gradient(160deg,#ffffff 0%,#fbfefd 60%,#f1faf7 100%)',
  border: '1.5px solid rgba(0,166,130,0.22)',
  borderRadius: 30,
  boxShadow: `${thick(depth)}, 0 ${depth + 36}px 80px rgba(8,70,55,0.18), 0 8px 22px rgba(8,70,55,0.08)`,
});

const Backdrop: React.FC = () => {
  const t = useSec();
  const blob = (x: number, y: number, w: number, h: number, a: number, rot: number) => (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: '50%', transform: `rotate(${rot}deg)`, background: `radial-gradient(closest-side, rgba(0,166,130,${a}), rgba(0,166,130,0))` }} />
  );
  const ribbon = (x: number, y: number, w: number, rot: number) => (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, borderRadius: '50%', transform: `rotate(${rot}deg) scaleY(0.62)`, background: 'conic-gradient(from 0deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.95) 18%, rgba(255,255,255,0) 34%, rgba(0,166,130,0.10) 62%, rgba(255,255,255,0) 80%)', filter: 'blur(26px)' }} />
  );
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(135deg,#fdfefd 0%,#eef8f5 55%,#e3f4ee 100%)', overflow: 'hidden' }}>
      {blob(260 + Math.sin(t * 0.35) * 200, 880 - t * 12, 1500, 1100, 0.3, -20)}
      {blob(1700 - t * 30, 180 + Math.cos(t * 0.3) * 120, 1300, 900, 0.24, 25)}
      {blob(1000 + Math.sin(t * 0.22 + 2) * 340, 520, 900, 700, 0.1, 0)}
      {ribbon(420, 300, 1500, -30 + t * 5)}
      {ribbon(1600, 900, 1400, 140 + t * 4)}
    </AbsoluteFill>
  );
};

const Arrow: React.FC<{ x: number; y: number; press?: number; scale?: number }> = ({ x, y, press = 0, scale = 1 }) => (
  <svg width={150} height={150} viewBox="0 0 100 100" style={{ position: 'absolute', left: x - 12 * scale, top: y - 10 * scale, transform: `scale(${scale * (1 - press * 0.18)})`, transformOrigin: '8% 7%', filter: 'drop-shadow(0 14px 18px rgba(4,50,40,0.35))' }}>
    <defs><linearGradient id="cur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#35d6ab" /><stop offset="1" stopColor="#00805f" /></linearGradient></defs>
    <path d="M8 7 L74 39 Q80 43 73 46 L48 52 L37 76 Q34 82 31 75 L8 12 Q6 6 8 7 Z" fill="url(#cur)" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

/** Headline whose words sharpen out of a blur, one after another. */
const Words: React.FC<{ text: string; at: number; size?: number; green?: string[]; step?: number; style?: React.CSSProperties }> = ({ text, at, size = 82, green = [], step = 0.09, style }) => {
  const t = useSec();
  return (
    <div style={{ fontFamily: serif, fontWeight: 600, fontSize: size, lineHeight: 1.08, fontVariantNumeric: 'lining-nums', color: INK, textAlign: 'center', ...style }}>
      {text.split(' ').map((w, i) => {
        const p = p01(t, at + i * step, 0.55);
        return (
          <span key={i} style={{ display: 'inline-block', marginRight: '0.24em', opacity: p, filter: p < 1 ? `blur(${(1 - p) * 18}px)` : undefined, transform: `translateY(${(1 - p) * 34}px)`, color: green.includes(w) ? GREEN : INK, fontStyle: green.includes(w) ? 'italic' : 'normal' }}>{w}</span>
        );
      })}
    </div>
  );
};

// ---------------- 1: the prompt box (0 - 5.4) ----------------
const Q = 'Are you a finance, tax or legal professional practising independently?';
const L1 = 'Are you a finance, tax or legal professional';
const Chip: React.FC<{ icon: React.ElementType; label: string; at: number }> = ({ icon: Icon, label, at }) => {
  const p = p01(useSec(), at, 0.5, back);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 24px', borderRadius: 18, border: '1.5px solid #dbe7e3', background: '#fff', fontFamily: sans, fontSize: 28, fontWeight: 500, color: '#34403d', transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      <Icon size={28} color={GREEN} /> {label}
    </div>
  );
};

const Prompt: React.FC = () => {
  const t = useSec();
  const typed = Math.round(interpolate(t, [0.45, 3.0], [0, Q.length], clamp));
  const first = Q.slice(0, Math.min(typed, L1.length));
  const second = Q.slice(L1.length + 1, typed);
  const onSecond = typed > L1.length;
  const caret = <span style={{ display: 'inline-block', width: 4, height: 66, background: GREEN, marginLeft: 4, verticalAlign: '-10px', opacity: t < 3.0 || Math.floor(t * 2.5) % 2 === 0 ? 1 : 0 }} />;

  const enter = p01(t, 0, 0.8);
  const zoom = keys(t, [[0, 1.3], [2.5, 1.28], [3.4, 1.0], [4.4, 1.04]]);
  const panX = keys(t, [[0, 140], [2.5, 130], [3.4, 0]]);
  const panY = keys(t, [[0, 50], [2.5, 30], [3.4, 0]]);
  const click = 4.55;
  const press = Math.max(0, 1 - Math.abs(t - click) / 0.14);
  const sent = t >= click;
  const leave = p01(t, 4.9, 0.5, into);

  const cx = keys(t, [[3.3, 1960], [4.4, 1613]]);
  const cy = keys(t, [[3.3, 1100], [4.4, 718]]);

  return (
    <AbsoluteFill style={{ perspective: 1900, transform: `scale(${1 + leave * 1.6})`, opacity: 1 - p01(t, 5.15, 0.25, into), filter: leave > 0.02 ? `blur(${leave * 26}px)` : undefined }}>
      <AbsoluteFill style={{ transform: `scale(${zoom}) translate(${panX}px, ${panY}px)` }}>
        <div style={{ position: 'absolute', left: 190, top: 300, width: 1540, height: 480, ...panel(14), borderRadius: 44, transform: `rotateX(${mix(22, 0, enter)}deg) rotateY(${keys(t, [[0, -9], [3.3, 0]])}deg) translateY(${(1 - enter) * 220}px)`, opacity: Math.min(1, enter * 1.6) }}>
          <div style={{ position: 'absolute', left: 70, top: 62, fontFamily: sans, fontSize: 56, fontWeight: 500, color: INK, whiteSpace: 'pre', lineHeight: '92px', letterSpacing: -0.6 }}>
            <div>{first}{!onSecond && caret}</div>
            <div>{onSecond && second.includes('indep') ? second.slice(0, second.indexOf('indep')) : second}<span style={{ color: GREEN }}>{second.includes('indep') ? second.slice(second.indexOf('indep')) : ''}</span>{onSecond && caret}</div>
          </div>
          <div style={{ position: 'absolute', left: 60, bottom: 50, display: 'flex', gap: 18, alignItems: 'center' }}>
            <Chip icon={Plus} label="" at={0.3} />
            <Chip icon={Calculator} label="Finance" at={0.7} />
            <Chip icon={Briefcase} label="Tax" at={1.0} />
            <Chip icon={Scale} label="Legal" at={1.3} />
          </div>
          <div style={{ position: 'absolute', right: 160, bottom: 76 }}><Mic size={40} color={MUTE} /></div>
          <div style={{ position: 'absolute', right: 52, bottom: 52, width: 88, height: 88, borderRadius: 44, background: sent ? GREEN : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - press * 0.16})`, boxShadow: sent ? '0 0 0 14px rgba(0,166,130,0.18)' : 'none' }}>
            <ArrowUp size={46} color="#fff" strokeWidth={2.8} />
          </div>
          {sent && <div style={{ position: 'absolute', right: 96 - p01(t, click, 0.6) * 200, bottom: 96 - p01(t, click, 0.6) * 200, width: p01(t, click, 0.6) * 400, height: p01(t, click, 0.6) * 400, borderRadius: '50%', border: `5px solid ${GREEN}`, opacity: 1 - p01(t, click, 0.6) }} />}
        </div>
        {t > 3.3 && <Arrow x={cx} y={cy} press={press} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- 2: everything is loading (5.4 - 10.2) ----------------
const Spinner: React.FC<{ size: number; seed: number }> = ({ size, seed }) => {
  const t = useSec();
  const step = Math.floor((t * 12 + seed) % 10);
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100">
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-4} y={-46} width={8} height={22} rx={4} fill={INK} opacity={0.12 + 0.6 * (((i - step + 10) % 10) / 10)} transform={`rotate(${i * 36})`} />)}
    </svg>
  );
};
const Win: React.FC<{ w: number; h: number; seed: number }> = ({ w, h, seed }) => (
  <div style={{ width: w, height: h, ...panel(9), borderRadius: 24, overflow: 'hidden' }}>
    <div style={{ display: 'flex', gap: 10, padding: '16px 20px', borderBottom: '1.5px solid #e6efec' }}>
      {['#ff6b60', '#ffc02e', '#2fcb52'].map((c) => <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />)}
    </div>
    <div style={{ padding: 24, display: 'flex', gap: 20 }}>
      <div style={{ flex: 1 }}>
        {[0.9, 0.65, 0.8].map((f, i) => <div key={i} style={{ height: 18, width: `${f * 100}%`, borderRadius: 9, background: '#e8efed', marginBottom: 16 }} />)}
      </div>
      <div style={{ width: w * 0.28, height: h * 0.42, borderRadius: 16, background: '#eef4f2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner size={Math.min(86, h * 0.26)} seed={seed} />
      </div>
    </div>
  </div>
);
// [x, y, w, h, depth, ry, rx]
const WINS = [
  [250, 300, 470, 300, -260, 24, 6], [1660, 330, 500, 320, -200, -26, 5], [330, 830, 520, 320, 40, 18, -8],
  [1590, 840, 480, 300, 80, -20, -7], [960, 940, 440, 250, -380, 0, -12], [680, 430, 330, 220, -600, 14, 3], [1270, 440, 340, 230, -650, -14, 3],
] as const;
const Bubble: React.FC<{ x: number; y: number; at: number; label: string; color: string }> = ({ x, y, at, label, color }) => {
  const t = useSec();
  const p = p01(t, at, 0.55, back);
  return (
    <div style={{ position: 'absolute', left: x - 55, top: y - 55 + Math.sin(t * 1.6 + x) * 12, width: 110, height: 110, borderRadius: 55, background: '#fff', transform: `scale(${p})`, boxShadow: `${thick(8, '#d5ebe5')}, 0 26px 40px rgba(8,70,55,0.2)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: sans, fontWeight: 700, fontSize: 32 }}>{label}</div>
    </div>
  );
};
const Clock3D: React.FC<{ at: number }> = ({ at }) => {
  const t = useSec();
  const p = p01(t, at, 0.8, back);
  const spin = Math.pow(Math.max(0, t - at), 1.7) * 90;
  return (
    <div style={{ position: 'absolute', left: 760, top: 420, width: 400, height: 400, transform: `perspective(1400px) scale(${p}) rotateY(${mix(55, -16, p01(t, at, 1.4)) + (t - at) * 3}deg) rotateX(14deg)` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 200, background: '#fff', boxShadow: `${Array.from({ length: 26 }, (_, i) => `${i + 1}px ${i * 0.7}px 0 ${i < 24 ? '#00a682' : '#008568'}`).join(',')}, 40px 70px 80px rgba(8,70,55,0.3)` }} />
      <svg width={400} height={400} viewBox="-200 -200 400 400" style={{ position: 'absolute' }}>
        <circle r={172} fill="none" stroke="#e3efeb" strokeWidth={6} />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-4} y={-164} width={8} height={i % 3 === 0 ? 30 : 16} rx={4} fill={i % 3 === 0 ? INK : '#9fb5af'} transform={`rotate(${i * 30})`} />)}
        <rect x={-9} y={-92} width={18} height={108} rx={9} fill={INK} transform={`rotate(${spin / 12 + 300})`} />
        <rect x={-6} y={-136} width={12} height={158} rx={6} fill={GREEN} transform={`rotate(${spin})`} />
        <circle r={17} fill={INK} /><circle r={6} fill="#fff" />
      </svg>
    </div>
  );
};

const Stuck: React.FC = () => {
  const t = useSec();
  const leave = p01(t, 9.75, 0.45, into);
  const camZ = mix(0.92, 1.06, p01(t, 5.4, 4.8, Easing.linear));
  return (
    <AbsoluteFill style={{ transform: `scale(${camZ})` }}>
      {WINS.map(([x, y, w, h, z, ry, rx], i) => {
        const p = p01(t, 5.15 + i * 0.07, 0.9);
        const ax = (x - 960) * leave * 2.4;
        const ay = (y - 540) * leave * 2.4;
        return (
          <div key={i} style={{ position: 'absolute', left: x - w / 2, top: y - h / 2 + Math.sin(t * 0.9 + i * 1.7) * 14, transform: `perspective(1600px) translate3d(${ax}px, ${ay}px, ${mix(-1800, z, p)}px) rotateY(${ry}deg) rotateX(${rx}deg)`, opacity: Math.min(1, p * 1.5) * (1 - leave), filter: `blur(${(z < -400 ? 4 : 0) + leave * 14 + (1 - p) * 10}px)` }}>
            <Win w={w} h={h} seed={i * 3} />
          </div>
        );
      })}
      <div style={{ opacity: 1 - leave, transform: `scale(${1 + leave * 1.1})`, position: 'absolute', inset: 0, filter: leave > 0.02 ? `blur(${leave * 18}px)` : undefined }}>
        <Clock3D at={5.5} />
        <Bubble x={585} y={645} at={6.4} label="CA" color="#00a682" />
        <Bubble x={1345} y={610} at={6.7} label="TX" color="#1f6f8b" />
        <Bubble x={1275} y={865} at={7.0} label="LW" color="#0b0b0c" />
        <div style={{ position: 'absolute', left: 260, top: 92, width: 1400, padding: '34px 40px 42px', ...panel(10), opacity: p01(t, 5.55, 0.5), transform: `translateY(${(1 - p01(t, 5.55, 0.7)) * -80}px)` }}>
          <Words text="Have you ever wondered what's really" at={5.75} size={84} />
          <Words text="holding your practice back?" at={6.35} size={96} green={['holding', 'your', 'practice', 'back?']} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 3: visibility (10.2 - 15) ----------------
const Coin: React.FC<{ x: number; y: number; at: number; icon: React.ElementType; size?: number; color?: string }> = ({ x, y, at, icon: Icon, size = 150, color = GREEN }) => {
  const t = useSec();
  const p = p01(t, at, 0.6, back);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 + Math.sin(t * 1.4 + y) * 10, width: size, height: size, borderRadius: size, background: '#fff', transform: `scale(${p}) perspective(900px) rotateY(${mix(180, -18, p01(t, at, 1.1))}deg)`, boxShadow: `${Array.from({ length: 14 }, (_, i) => `${i * 0.8}px ${i * 0.6}px 0 ${color}`).join(',')}, 22px 34px 44px rgba(8,70,55,0.24)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={size * 0.46} color={color} strokeWidth={2.2} />
    </div>
  );
};

const Visibility: React.FC = () => {
  const t = useSec();
  const p = p01(t, 10.2, 0.9);
  const views = Math.round(interpolate(t, [11.0, 12.9], [128, 0], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const line = p01(t, 11.1, 1.8, inOut);
  const zero = p01(t, 12.9, 0.4, back);
  const cam = keys(t, [[10.2, 1], [12.9, 1.02], [14.0, 1.12], [15.0, 1.14]]);
  const camX = keys(t, [[12.9, 0], [14.0, 70]]);
  const camY = keys(t, [[12.9, 0], [14.0, -30]]);
  const curX = keys(t, [[11.2, 1850], [12.4, 1060], [13.4, 760]]);
  const curY = keys(t, [[11.2, 1120], [12.4, 800], [13.4, 770]]);
  const pts = Array.from({ length: 40 }, (_, i) => {
    const u = i / 39;
    return `${u * 700},${30 + Math.pow(u, 1.6) * 130 + Math.sin(i * 1.9) * 14 * (1 - u)}`;
  }).join(' ');
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 82 }}>
        <Words text="Is it the lack of visibility?" at={10.35} size={118} green={['visibility?']} />
      </div>
      <AbsoluteFill style={{ transform: `scale(${cam}) translate(${camX}px, ${camY}px)` }}>
      <div style={{ position: 'absolute', left: 390, top: 330, width: 1140, height: 610, ...panel(16), borderRadius: 38, transform: `perspective(1900px) translate3d(0, ${(1 - p) * 300}px, ${(1 - p) * -900}px) rotateY(${mix(34, -9, p) + (t - 11.1) * 1.1}deg) rotateX(${mix(26, 6, p)}deg)`, opacity: Math.min(1, p * 1.6), filter: p < 0.95 ? `blur(${(1 - p) * 14}px)` : undefined }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '38px 52px 26px', borderBottom: '1.5px solid #e6efec' }}>
          <div style={{ width: 118, height: 118, borderRadius: 59, background: 'linear-gradient(145deg,#d9e4e1,#b9cbc6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Users size={56} color="#fff" /></div>
          <div style={{ flex: 1, fontFamily: sans }}>
            <div style={{ fontSize: 44, fontWeight: 700, color: INK }}>Your practice</div>
            <div style={{ fontSize: 28, color: MUTE, marginTop: 6 }}>Independent finance, tax or legal professional</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: sans, fontSize: 26, fontWeight: 600, color: '#9a5a00', background: '#fff3dc', borderRadius: 14, padding: '12px 22px' }}><Search size={26} /> Hard to find</div>
        </div>
        <div style={{ display: 'flex', padding: '34px 52px', gap: 44 }}>
          <div style={{ width: 270, fontFamily: sans }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 28, color: MUTE }}><Eye size={30} /> Profile views</div>
            <div style={{ fontSize: 190, fontWeight: 700, color: views === 0 ? '#d9534f' : INK, lineHeight: 1.1, transform: `scale(${1 + Math.max(0, 1 - Math.abs(t - 13.05) / 0.2) * 0.12})`, transformOrigin: 'left center', fontVariantNumeric: 'tabular-nums' }}>{views}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 28, color: '#d9534f', fontWeight: 600, opacity: zero }}><TrendingDown size={30} /> this week</div>
          </div>
          <svg width={720} height={280} viewBox="-10 0 720 200" preserveAspectRatio="none">
            {[40, 90, 140, 190].map((y) => <line key={y} x1={0} x2={700} y1={y} y2={y} stroke="#edf3f1" strokeWidth={2} />)}
            <polyline points={pts} pathLength={1} fill="none" stroke={GREEN} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - line} />
          </svg>
        </div>
      </div>
      <Coin x={330} y={430} at={11.4} icon={EyeOff} size={176} />
      <Coin x={1610} y={500} at={11.8} icon={Search} size={140} />
      <Coin x={1530} y={900} at={12.2} icon={Clock3} size={112} />
      <Coin x={360} y={900} at={12.5} icon={Sparkles} size={104} />
      {t > 11.2 && t < 14.4 && <Arrow x={curX} y={curY} scale={0.9} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- shared by the later scenes ----------------
/** Every scene arrives from depth and leaves past the camera: one forward push for the whole film. */
const Scene: React.FC<{ a: number; b: number; enter?: boolean; exit?: boolean; push?: number; children: React.ReactNode }> = ({ a, b, enter = true, exit = true, push = 0.035, children }) => {
  const t = useSec();
  const i = enter ? p01(t, a, 0.6) : 1;
  const o = exit ? p01(t, b - 0.38, 0.38, into) : 0;
  const drift = 1 + interpolate(t, [a, b], [0, push], clamp);
  const blur = (1 - i) * 16 + o * 22;
  return (
    <AbsoluteFill style={{ transform: `scale(${mix(0.8, 1, i) * drift * (1 + o * 0.7)})`, opacity: Math.min(1, i * 1.5) * (1 - o), filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; at: number; ry?: number; rx?: number; depth?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, at, ry = 0, rx = 0, depth = 12, style, children }) => {
  const t = useSec();
  const p = p01(t, at, 0.8);
  if (t < at) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...panel(depth), transform: `perspective(1800px) translate3d(0, ${(1 - p) * 160}px, ${(1 - p) * -500}px) rotateY(${ry + (1 - p) * 30}deg) rotateX(${rx + (1 - p) * 18}deg)`, opacity: Math.min(1, p * 1.8), fontFamily: sans, color: INK, ...style }}>
      {children}
    </div>
  );
};

const Head: React.FC<{ y: number; at: number; text: string; size?: number; green?: string }> = ({ y, at, text, size = 92, green = '' }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y }}><Words text={text} at={at} size={size} green={green.split(' ')} step={0.07} /></div>
);

const Bar: React.FC<{ w: number | string; h?: number; c?: string; style?: React.CSSProperties }> = ({ w, h = 18, c = '#e8efed', style }) => <div style={{ width: w, height: h, borderRadius: h, background: c, ...style }} />;

const Avatar: React.FC<{ label: string; size?: number; color?: string }> = ({ label, size = 72, color = GREEN }) => (
  <div style={{ width: size, height: size, borderRadius: size, background: color, color: '#fff', fontFamily: sans, fontWeight: 700, fontSize: size * 0.36, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{label}</div>
);

const Tick: React.FC<{ at: number; text: string; size?: number }> = ({ at, text, size = 40 }) => {
  const t = useSec();
  const p = p01(t, at, 0.55);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontFamily: sans, fontSize: size, fontWeight: 500, color: INK, opacity: p, transform: `translateX(${(1 - p) * -60}px)`, marginBottom: 30 }}>
      <div style={{ width: size * 1.25, height: size * 1.25, borderRadius: size, background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: `scale(${p01(t, at, 0.5, back)})` }}><Check size={size * 0.8} color="#fff" strokeWidth={3.4} /></div>
      {text}
    </div>
  );
};

const typedText = (t: number, text: string, at: number, cps = 24) => text.slice(0, Math.max(0, Math.round((t - at) * cps)));

// ---------------- 4: reaching people (15 - 18.6) ----------------
const Reaching: React.FC = () => {
  const t = useSec();
  const people = [[330, 470, 'CF'], [1590, 450, 'GC'], [300, 860, 'SM'], [1620, 850, 'HR'], [960, 960, 'FO']] as const;
  return (
    <Scene a={15} b={18.6}>
      <Head y={90} at={15.15} text="The difficulty of reaching the right people?" green="the right people?" size={96} />
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        {people.map(([x, y], i) => {
          const p = p01(t, 15.7 + i * 0.18, 0.9, inOut);
          return <line key={i} x1={960} y1={620} x2={mix(960, x, p * 0.72)} y2={mix(620, y, p * 0.72)} stroke={GREEN} strokeWidth={5} strokeDasharray="4 18" strokeDashoffset={-t * 40} strokeLinecap="round" />;
        })}
      </svg>
      <Card x={650} y={440} w={620} h={360} at={15.2} rx={5}>
        <div style={{ padding: '34px 40px', display: 'flex', justifyContent: 'space-between', fontSize: 32, fontWeight: 700, borderBottom: '1.5px solid #e6efec' }}><span>Enquiries</span><span style={{ color: MUTE, fontWeight: 500 }}>This month</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 44 }}>
          <Mail size={92} color="#b6c9c4" strokeWidth={1.5} />
          <div style={{ fontSize: 40, fontWeight: 600, marginTop: 18 }}>No new messages</div>
        </div>
      </Card>
      {people.map(([x, y, label], i) => (
        <div key={label} style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: 70, background: '#fff', boxShadow: `${thick(9, '#d5ebe5')}, 0 26px 40px rgba(8,70,55,0.2)`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p01(t, 15.4 + i * 0.12, 0.55, back)}) translateY(${Math.sin(t * 1.5 + i) * 10}px)` }}>
          <Avatar label={label} size={106} color="#a9bcb7" />
        </div>
      ))}
    </Scene>
  );
};

// ---------------- 5: resources (18.6 - 23.4) ----------------
const Locked: React.FC = () => {
  const t = useSec();
  const items = [[Cpu, 'Technology'], [BookOpen, 'Resources'], [Target, 'Opportunities']] as const;
  return (
    <Scene a={18.6} b={23.4}>
      <Head y={90} at={18.75} text="Access to technology, resources and opportunities" size={84} />
      <Head y={205} at={19.3} text="that larger firms take for granted?" green="larger firms take for granted?" size={90} />
      {items.map(([Icon, label], i) => {
        const at = 19.0 + i * 0.35;
        const shake = Math.max(0, 1 - Math.abs(t - (20.8 + i * 0.3)) / 0.22) * Math.sin(t * 60) * 18;
        return (
          <Card key={label} x={225 + i * 520 + shake} y={440} w={430} h={470} at={at} ry={(1 - i) * 13} rx={4}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 52 }}>
              <Icon size={120} color="#9fb5af" strokeWidth={1.5} />
              <div style={{ fontSize: 44, fontWeight: 700, margin: '26px 0 26px' }}>{label}</div>
              <Bar w={280} style={{ marginBottom: 16 }} />
              <Bar w={210} />
              <div style={{ marginTop: 38, width: 104, height: 104, borderRadius: 52, background: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p01(t, 20.8 + i * 0.3, 0.5, back)})` }}><Lock size={52} color="#fff" /></div>
            </div>
          </Card>
        );
      })}
    </Scene>
  );
};

// ---------------- 6: large firms (23.4 - 31.8) ----------------
const Firms: React.FC = () => {
  const t = useSec();
  const second = p01(t, 27.5, 0.8, inOut);
  const orbit = [Bot, BrainCircuit, Globe2, Users, Cpu, Bot, Globe2, BrainCircuit, Users, Cpu];
  const nodes = orbit.map((Icon, i) => {
    const a = (i / orbit.length) * Math.PI * 2 + (t - 23.4) * 0.28;
    return { Icon, i, x: 960 + Math.cos(a) * 690, y: 640 + Math.sin(a) * 230, s: 0.72 + 0.38 * (Math.sin(a) + 1) / 2, front: Math.sin(a) > 0 };
  });
  const coin = (n: (typeof nodes)[number]) => {
    const size = 160 * n.s * p01(t, 23.5 + n.i * 0.09, 0.6, back);
    return (
      <div key={n.i} style={{ position: 'absolute', left: n.x - size / 2, top: n.y - size / 2, width: size, height: size, borderRadius: size, background: '#fff', boxShadow: `${thick(10, '#33444a')}, 0 30px 44px rgba(8,40,40,0.28)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <n.Icon size={size * 0.5} color={INK} strokeWidth={1.8} />
      </div>
    );
  };
  return (
    <Scene a={23.4} b={31.8}>
      {t < 27.6 ? (
        <>
          <Head y={80} at={23.55} text="Large firms are building AI-powered workforces" green="AI-powered workforces" size={88} />
          <Head y={190} at={24.3} text="and leveraging global networks." green="global networks." size={88} />
        </>
      ) : (
        <>
          <Head y={80} at={27.65} text="So how do independent practitioners" size={92} />
          <Head y={190} at={28.1} text="stay ahead?" green="stay ahead?" size={112} />
        </>
      )}
      <AbsoluteFill style={{ transform: `scale(${1 - second * 0.12}) translateY(${second * 30}px)` }}>
        <svg width={1920} height={1080} style={{ position: 'absolute' }}>
          <ellipse cx={960} cy={640} rx={690} ry={230} fill="none" stroke="rgba(11,11,12,0.18)" strokeWidth={3} />
          {nodes.map((n, i) => <line key={i} x1={n.x} y1={n.y} x2={nodes[(i + 3) % nodes.length].x} y2={nodes[(i + 3) % nodes.length].y} stroke="rgba(11,11,12,0.12)" strokeWidth={2} />)}
        </svg>
        {nodes.filter((n) => !n.front).map(coin)}
        <div style={{ position: 'absolute', left: 760, top: 440, width: 400, height: 400, borderRadius: 200, background: 'radial-gradient(circle at 35% 30%, #4b6168, #14201f 70%)', boxShadow: '0 50px 90px rgba(8,40,40,0.4)', transform: `scale(${p01(t, 23.4, 0.9, back) * (1 - second * 0.2)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Globe2 size={300} color="rgba(255,255,255,0.8)" strokeWidth={0.7} />
        </div>
        {nodes.filter((n) => n.front).map(coin)}
        <div style={{ position: 'absolute', left: 800, top: 930, width: 320, padding: '18px 24px', ...panel(8), display: 'flex', gap: 18, alignItems: 'center', transform: `scale(${p01(t, 28.4, 0.6, back) * 1.1})` }}>
          <Avatar label="YOU" size={74} />
          <div style={{ fontFamily: sans, fontSize: 28, fontWeight: 700, color: INK }}>Your practice</div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

// ---------------- 7: access (31.8 - 36.6) ----------------
const Access: React.FC = () => {
  const t = useSec();
  const click = 36.25;
  const press = Math.max(0, 1 - Math.abs(t - click) / 0.14);
  const near = p01(t, 33.2, 2.6, inOut);
  const grow = p01(t, 36.3, 0.3, into);
  return (
    <Scene a={31.8} b={36.6} exit={false} push={0.1}>
      <Head y={235} at={32.1} text="The answer is access." green="access." size={176} />
      <div style={{ position: 'absolute', left: 690, top: 610, width: 540, height: 160, borderRadius: 80, background: `linear-gradient(135deg,#17c49c,${GREEN} 55%,#007a5e)`, boxShadow: `${thick(14, '#006a52')}, 0 0 0 ${p01(t, 33.6, 1.2) * 26}px rgba(0,166,130,0.14), 0 50px 80px rgba(0,100,76,0.35)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, color: '#fff', fontFamily: sans, fontSize: 60, fontWeight: 700, transform: `translateY(${press * 12}px) scale(${p01(t, 32.9, 0.7, back) * (1 + grow * 14)})` }}>
        <span style={{ opacity: 1 - grow * 3 }}>Get access</span>
        <ArrowRight size={56} style={{ opacity: 1 - grow * 3 }} />
      </div>
      {t > 33.2 && t < 36.35 && <Arrow x={mix(1750, 1105, near)} y={mix(1100, 705, near)} press={press} />}
    </Scene>
  );
};

// ---------------- 8: GrowXQ arrives (36.6 - 41.4) ----------------
const Logo: React.FC<{ y: number; w: number; at: number }> = ({ y, w, at }) => {
  const t = useSec();
  const p = p01(t, at, 0.8, back);
  return (
    <div style={{ position: 'absolute', left: 960 - w / 2 - 70, top: y, width: w + 140, height: w / (299 / 61) + 120, ...panel(18), background: '#000', borderRadius: 54, overflow: 'hidden', transform: `perspective(1600px) rotateX(${mix(60, 0, p01(t, at, 1.0))}deg) scale(${p})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* the owner's animated logo: Brand assets\logos\logo animation.mp4 */}
      <Sequence from={Math.round(at * FPS)} layout="none">
        <OffthreadVideo muted src={staticFile('logo-anim.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </Sequence>
    </div>
  );
};
const Arrival: React.FC = () => (
  <Scene a={36.6} b={41.4} enter={false} push={0.06}>
    <Logo y={250} w={880} at={36.65} />
    <Head y={730} at={37.9} text="And that's where GrowXQ comes in." green="comes in." size={88} />
  </Scene>
);

// ---------------- 9: what is GrowXQ (41.4 - 49.2) ----------------
const SIX = [
  { s: 'Technology', icon: Cpu }, { s: 'Training', icon: GraduationCap }, { s: 'Networking', icon: Users },
  { s: 'Learning', icon: BookOpen }, { s: 'Tools', icon: Wrench }, { s: 'Reach', icon: Megaphone },
];
const Dashboard: React.FC = () => {
  const t = useSec();
  const tilt = p01(t, 41.4, 5, inOut);
  return (
    <Scene a={41.4} b={49.2}>
      <Head y={62} at={41.55} text="What is GrowXQ?" size={58} />
      <Head y={140} at={42.2} text="A growth ecosystem for practitioners," size={88} />
      <Head y={248} at={43.1} text="built by practitioners." green="built by practitioners." size={96} />
      <div style={{ position: 'absolute', inset: 0, transform: `perspective(2200px) rotateX(${mix(24, 7, tilt)}deg)`, transformOrigin: '50% 70%' }}>
        <Card x={260} y={420} w={1400} h={600} at={42.0} depth={16}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 36px', borderBottom: '1.5px solid #e6efec' }}>
            <Img src={staticFile('growxq-logo-on-light.svg')} style={{ width: 230 }} />
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', color: MUTE, fontSize: 24, background: '#f1f6f4', borderRadius: 14, padding: '12px 26px', width: 440 }}><Search size={26} /> Search practitioners</div>
            <Avatar label="YOU" size={58} />
          </div>
          <div style={{ display: 'flex' }}>
            <div style={{ width: 300, padding: '28px 24px', borderRight: '1.5px solid #e6efec' }}>
              {SIX.map(({ s, icon: Icon }, i) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '13px 16px', borderRadius: 14, marginBottom: 6, background: i === 0 ? 'rgba(0,166,130,0.12)' : 'transparent', fontSize: 27, fontWeight: 600, opacity: p01(t, 43.0 + i * 0.16, 0.4), transform: `translateX(${(1 - p01(t, 43.0 + i * 0.16, 0.5)) * -50}px)` }}><Icon size={29} color={GREEN} /> {s}</div>
              ))}
            </div>
            <div style={{ flex: 1, padding: 30, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
              {['AM', 'RK', 'JS', 'NP', 'LD', 'SV'].map((n, i) => {
                const p = p01(t, 44.0 + i * 0.2, 0.6, back);
                return (
                  <div key={n} style={{ height: 200, borderRadius: 22, border: '1.5px solid #e1ece9', background: '#fff', padding: 24, transform: `scale(${p})`, boxShadow: '0 14px 26px rgba(8,70,55,0.08)' }}>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                      <Avatar label={n} size={64} color={[GREEN, '#1f6f8b', INK][i % 3]} />
                      <div><Bar w={150} c="#cfdcd8" /><Bar w={100} h={14} style={{ marginTop: 12 }} /></div>
                    </div>
                    <Bar w="100%" h={14} style={{ marginTop: 28 }} />
                    <Bar w="70%" h={14} style={{ marginTop: 12 }} />
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </Scene>
  );
};

// ---------------- 10: six solutions (49.2 - 64.2) ----------------
const Mini: React.FC<{ k: number; at: number }> = ({ k, at }) => {
  const t = useSec();
  const q = (i: number) => p01(t, at + 0.15 + i * 0.12, 0.5);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, padding: '16px 20px', borderRadius: 18, border: '1.5px solid #e1ece9', background: '#fff', marginBottom: 16 };
  if (k === 0) return <div>{['AI research assistant', 'Document drafting', 'Workflow automation'].map((s, i) => <div key={s} style={{ ...row, opacity: q(i), transform: `translateY(${(1 - q(i)) * 30}px)`, fontSize: 30, fontWeight: 600 }}><Bot size={38} color={GREEN} />{s}</div>)}</div>;
  if (k === 1) return <div>{['Practice growth', 'AI for professionals', 'Client advisory'].map((s, i) => <div key={s} style={{ ...row, display: 'block' }}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, fontWeight: 600 }}><span>{s}</span><Play size={28} color={GREEN} /></div><div style={{ height: 14, borderRadius: 7, background: '#e8efed', marginTop: 14 }}><div style={{ width: `${[80, 55, 30][i] * p01(t, at + 0.2 + i * 0.12, 1.1)}%`, height: 14, borderRadius: 7, background: GREEN }} /></div></div>)}</div>;
  if (k === 2) return <div>{[['AM', 'Corporate law'], ['RK', 'International tax'], ['JS', 'Transaction advisory']].map(([n, s], i) => <div key={n} style={{ ...row, opacity: q(i), transform: `translateX(${(1 - q(i)) * 60}px)` }}><Avatar label={n} size={58} /><span style={{ flex: 1, fontSize: 28, fontWeight: 600 }}>{s}</span><span style={{ fontSize: 24, fontWeight: 700, color: '#fff', background: GREEN, borderRadius: 12, padding: '10px 20px' }}>Connect</span></div>)}</div>;
  if (k === 3) return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>{['Articles', 'Events', 'Insights', 'Updates'].map((s, i) => <div key={s} style={{ ...row, display: 'block', margin: 0, transform: `scale(${p01(t, at + 0.15 + i * 0.1, 0.5, back)})` }}><div style={{ height: 70, borderRadius: 12, background: 'linear-gradient(135deg,#c9ebe1,#e9f6f2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FileText size={34} color={GREEN} /></div><div style={{ fontSize: 28, fontWeight: 600, marginTop: 12 }}>{s}</div></div>)}</div>;
  if (k === 4) return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>{[FileText, Calendar, ShieldCheck, Mail, Search, Wrench].map((I, i) => <div key={i} style={{ height: 130, borderRadius: 22, background: '#fff', border: '1.5px solid #e1ece9', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p01(t, at + 0.15 + i * 0.08, 0.5, back)})` }}><I size={56} color={GREEN} strokeWidth={1.7} /></div>)}</div>;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, height: 300, paddingTop: 10 }}>
      {[70, 110, 150, 210, 280].map((h, i) => <div key={h} style={{ flex: 1, height: h * p01(t, at + 0.15 + i * 0.1, 0.7), borderRadius: 14, background: i === 4 ? GREEN : '#bfe3d9' }} />)}
    </div>
  );
};
const SolutionPanel: React.FC<{ k: number; at: number }> = ({ k, at }) => {
  const { s, icon: Icon } = SIX[k];
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '26px 36px', borderBottom: '1.5px solid #e6efec', fontSize: 40, fontWeight: 700 }}><Icon size={44} color={GREEN} /> {s}</div>
      <div style={{ padding: 30 }}><Mini k={k} at={at} /></div>
    </>
  );
};
const Solutions: React.FC = () => {
  const t = useSec();
  const wall = t >= 61.2;
  const k = Math.max(0, Math.min(5, Math.floor((t - 50.4) / 1.8)));
  const spin = (t - 61.2) * 24 + p01(t, 61.2, 1.4) * 60;
  return (
    <Scene a={49.2} b={64.2} push={0.02}>
      <Head y={70} at={49.35} text="One platform, six solutions." green="six solutions." size={108} />
      {!wall && SIX.map(({ s, icon: Icon }, i) => {
        const on = i === k && t >= 50.4;
        const p = p01(t, 49.5 + i * 0.1, 0.6, back);
        return (
          <div key={s} style={{ position: 'absolute', left: 135 + i * 285, top: 250, width: 240, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${p * (on ? 1.14 : 1)}) translateY(${on ? -8 : 0}px)`, fontFamily: sans }}>
            <div style={{ width: 142, height: 142, borderRadius: 71, background: on ? GREEN : '#fff', boxShadow: `${thick(11, on ? '#007a5e' : '#cfe8e1')}, 0 26px 36px rgba(8,70,55,0.2)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={68} color={on ? '#fff' : GREEN} /></div>
            <div style={{ fontSize: 36, fontWeight: 700, color: on ? GREEN : INK, marginTop: 30 }}>{s}</div>
          </div>
        );
      })}
      {!wall && t >= 50.4 && (
        <Card key={k} x={560} y={540} w={800} h={470} at={50.4 + k * 1.8} ry={k % 2 ? -9 : 9} rx={4}>
          <SolutionPanel k={k} at={50.4 + k * 1.8} />
        </Card>
      )}
      {wall && SIX.map((_, i) => {
        const a = ((i * 60 + spin) * Math.PI) / 180;
        const z = Math.cos(a);
        const p = p01(t, 61.2 + i * 0.05, 0.7);
        return (
          <div key={i} style={{ position: 'absolute', left: 960 - 330, top: 400, width: 660, height: 470, ...panel(12), fontFamily: sans, color: INK, zIndex: Math.round(z * 100) + 200, opacity: p, filter: z < 0.4 ? `blur(${(0.4 - z) * 3}px)` : undefined, transform: `perspective(2400px) translate3d(${Math.sin(a) * 790 * p}px, ${z * 40}px, ${(z - 1) * 430}px) rotateY(${Math.sin(a) * 38}deg)` }}>
            <SolutionPanel k={i} at={0} />
          </div>
        );
      })}
    </Scene>
  );
};

// ---------------- 11: two ways in (64.2 - 70.2) ----------------
const TwoWays: React.FC = () => {
  const t = useSec();
  const flip = p01(t, 67.0, 0.45, inOut);
  const toggle = (label: string, on: boolean) => <div style={{ width: 600, textAlign: 'center', fontFamily: sans, fontSize: 46, fontWeight: 700, color: on ? '#fff' : INK, position: 'relative' }}>{label}</div>;
  return (
    <Scene a={64.2} b={70.2}>
      <Head y={90} at={64.35} text="There's more than one way to be part of GrowXQ." green="more than one way" size={86} />
      <div style={{ position: 'absolute', left: 340, top: 330, width: 1240, height: 150, ...panel(12), borderRadius: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p01(t, 64.9, 0.6, back)})` }}>
        <div style={{ position: 'absolute', top: 14, left: 14 + flip * 612, width: 600, height: 122, borderRadius: 64, background: flip > 0.5 ? INK : GREEN }} />
        {toggle('Find expertise', flip < 0.5)}
        {toggle('Offer expertise', flip >= 0.5)}
      </div>
      <Card x={400} y={590} w={500} h={250} at={65.3} ry={12}>
        <div style={{ padding: 34, textAlign: 'center' }}><Search size={80} color={GREEN} /><div style={{ fontSize: 40, fontWeight: 700, marginTop: 14 }}>As a user</div></div>
      </Card>
      <Card x={1020} y={590} w={500} h={250} at={65.6} ry={-12}>
        <div style={{ padding: 34, textAlign: 'center' }}><BadgeCheck size={80} color={GREEN} /><div style={{ fontSize: 40, fontWeight: 700, marginTop: 14 }}>As a member</div></div>
      </Card>
      <Head y={920} at={67.4} text="There's a place for you." green="place for you." size={92} />
      {t > 65.9 && t < 68.2 && <Arrow x={mix(1500, 1260, p01(t, 65.9, 0.9, inOut))} y={mix(900, 420, p01(t, 65.9, 0.9, inOut))} press={Math.max(0, 1 - Math.abs(t - 67.0) / 0.14)} />}
    </Scene>
  );
};

// ---------------- 12: as a user (70.2 - 81) ----------------
const AsUser: React.FC = () => {
  const t = useSec();
  const done = t >= 73.0;
  const field = (label: string, value: string, at: number) => (
    <div style={{ marginBottom: 22 }}>
      <div style={{ fontSize: 24, color: MUTE, marginBottom: 8 }}>{label}</div>
      <div style={{ height: 70, borderRadius: 16, border: `2px solid ${t > at && t < at + 0.9 ? GREEN : '#dbe7e3'}`, display: 'flex', alignItems: 'center', padding: '0 22px', fontSize: 30, background: '#fff' }}>{typedText(t, value, at)}</div>
    </div>
  );
  return (
    <Scene a={70.2} b={81}>
      <div style={{ position: 'absolute', left: 130, top: 120, fontFamily: sans, fontSize: 34, fontWeight: 700, letterSpacing: 7, color: GREEN, opacity: p01(t, 70.35, 0.5) }}>AS A USER</div>
      <div style={{ position: 'absolute', left: 130, top: 190, width: 1000 }}>
        <Words text="Create your free account." at={70.5} size={80} green={['free', 'account.']} style={{ textAlign: 'left' }} />
      </div>
      <div style={{ position: 'absolute', left: 130, top: 420 }}>
        <Tick at={73.5} text="Connect with expert peers" />
        <Tick at={75.2} text="Explore the network" />
        <Tick at={76.9} text="Learn from the community" />
      </div>
      <Card x={1130} y={190} w={650} h={640} at={70.5} ry={-11} rx={3}>
        {!done ? (
          <div style={{ padding: 46 }}>
            <div style={{ fontSize: 40, fontWeight: 700, marginBottom: 30 }}>Create account</div>
            {field('Full name', 'Your name', 71.0)}
            {field('Email', 'you@yourfirm.com', 71.6)}
            {field('Profession', 'Tax advisor', 72.35)}
            <div style={{ marginTop: 12, height: 80, borderRadius: 40, background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, transform: `scale(${1 - Math.max(0, 1 - Math.abs(t - 72.9) / 0.12) * 0.07})` }}>Sign up free</div>
          </div>
        ) : (
          <div style={{ padding: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 34, fontWeight: 700, marginBottom: 28, color: GREEN }}><BadgeCheck size={46} /> You're in</div>
            {[['AM', 'Corporate law', UserPlus, 73.5], ['RK', 'International tax', UserPlus, 73.9], ['JS', 'Finance advisory', Compass, 75.2], ['', 'Article: this week in tax', BookOpen, 76.9], ['', 'Community discussion', Users, 77.4]].map(([n, s, I, at]) => {
              const Icon = I as React.ElementType;
              const p = p01(t, at as number, 0.55);
              return (
                <div key={s as string} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '14px 18px', borderRadius: 18, border: '1.5px solid #e1ece9', background: '#fff', marginBottom: 14, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
                  {n ? <Avatar label={n as string} size={54} /> : <div style={{ width: 54, height: 54, borderRadius: 14, background: 'rgba(0,166,130,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={30} color={GREEN} /></div>}
                  <span style={{ flex: 1, fontSize: 28, fontWeight: 600 }}>{s as string}</span>
                  {n ? <Icon size={34} color={GREEN} /> : null}
                </div>
              );
            })}
          </div>
        )}
      </Card>
      {t > 72.2 && t < 73.1 && <Arrow x={mix(1900, 1560, p01(t, 72.2, 0.6, inOut))} y={mix(1000, 750, p01(t, 72.2, 0.6, inOut))} press={Math.max(0, 1 - Math.abs(t - 72.9) / 0.12)} />}
    </Scene>
  );
};

// ---------------- 13: as a member (81 - 93) ----------------
const AsMember: React.FC = () => {
  const t = useSec();
  return (
    <Scene a={81} b={93}>
      <div style={{ position: 'absolute', left: 130, top: 105, fontFamily: sans, fontSize: 34, fontWeight: 700, letterSpacing: 7, color: GREEN, opacity: p01(t, 81.15, 0.5) }}>AS A MEMBER</div>
      <div style={{ position: 'absolute', left: 130, top: 170, width: 1040 }}>
        <Words text="Just $49 a month." at={81.3} size={118} green={['$49']} style={{ textAlign: 'left', fontVariantNumeric: 'lining-nums' }} />
        <div style={{ fontFamily: sans, fontSize: 36, color: MUTE, marginTop: 6, opacity: p01(t, 82.1, 0.5) }}>billed yearly</div>
      </div>
      <div style={{ position: 'absolute', left: 130, top: 480 }}>
        <Tick at={83.2} text="Unlock the full platform" />
        <Tick at={84.9} text="Showcase your expertise" />
        <Tick at={86.8} text="Receive direct consultation requests" />
        <div style={{ fontFamily: sans, fontSize: 40, fontWeight: 500, color: INK, marginLeft: 72, marginTop: -22, opacity: p01(t, 87.2, 0.5) }}>from users across the globe</div>
      </div>
      <Card x={1160} y={150} w={620} h={330} at={83.6} ry={-12} rx={3}>
        <div style={{ height: 110, borderRadius: '30px 30px 0 0', background: `linear-gradient(135deg,${GREEN},#17c49c)` }} />
        <div style={{ display: 'flex', gap: 24, padding: '0 36px', marginTop: -54, alignItems: 'flex-end' }}>
          <div style={{ border: '6px solid #fff', borderRadius: 70 }}><Avatar label="YOU" size={108} color={INK} /></div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#fff', background: INK, borderRadius: 14, padding: '8px 18px', opacity: p01(t, 84.9, 0.4), transform: `scale(${p01(t, 84.9, 0.5, back)})` }}>Member</div>
        </div>
        <div style={{ padding: '18px 36px' }}>
          <div style={{ fontSize: 40, fontWeight: 700 }}>Your practice</div>
          <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
            {['Tax', 'Advisory', 'Compliance'].map((s, i) => <span key={s} style={{ fontSize: 25, fontWeight: 600, color: GREEN, background: 'rgba(0,166,130,0.12)', borderRadius: 20, padding: '9px 20px', transform: `scale(${p01(t, 85.1 + i * 0.18, 0.5, back)})` }}>{s}</span>)}
          </div>
        </div>
      </Card>
      {['London', 'Dubai', 'Singapore'].map((city, i) => {
        const at = 87.2 + i * 0.75;
        const p = p01(t, at, 0.75);
        if (t < at) return null;
        return (
          <div key={city} style={{ position: 'absolute', left: 1160 + (i % 2) * 30, top: 530 + i * 152, width: 620, padding: '22px 28px', ...panel(8), display: 'flex', gap: 22, alignItems: 'center', fontFamily: sans, color: INK, opacity: p, transform: `translate(${(1 - p) * 500}px, ${(1 - p) * -120}px) scale(${mix(0.7, 1, p)})` }}>
            <div style={{ width: 74, height: 74, borderRadius: 37, background: 'rgba(0,166,130,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bell size={38} color={GREEN} /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 32, fontWeight: 700 }}>New consultation request</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 25, color: MUTE, marginTop: 4 }}><Globe2 size={24} /> {city}</div>
            </div>
          </div>
        );
      })}
    </Scene>
  );
};

// ---------------- 14: the cohort (93 - 97.8) ----------------
const Cohort: React.FC = () => {
  const t = useSec();
  return (
    <Scene a={93} b={97.8} push={0.07}>
      <Head y={170} at={93.15} text="And here's your opportunity to get in early!" size={72} />
      <Head y={330} at={93.9} text="GrowXQ is opening its" size={104} />
      <Head y={470} at={94.4} text="Early Access Cohort." green="Early Access Cohort." size={168} />
      {Array.from({ length: 9 }, (_, i) => {
        const p = p01(t, 94.4 + i * 0.14, 0.7);
        return (
          <div key={i} style={{ position: 'absolute', left: mix(2100, 400 + i * 128, p), top: 790 + Math.sin(t * 4 - i * 0.6) * 12, width: 110, height: 110, borderRadius: 55, background: '#fff', boxShadow: `${thick(8, '#cfe8e1')}, 0 22px 30px rgba(8,70,55,0.18)`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p }}>
            <Avatar label={['CA', 'TX', 'LW', 'CF', 'GC', 'CS', 'FA', 'VC', 'YOU'][i]} size={84} color={i === 8 ? INK : GREEN} />
          </div>
        );
      })}
    </Scene>
  );
};

// ---------------- 15: the offer (97.8 - 105) ----------------
const Offer: React.FC = () => {
  const t = useSec();
  const code = typedText(t, 'EARLY250', 98.6, 8);
  const click = 100.1;
  const applied = t >= click;
  const price = Math.round(interpolate(t, [click, click + 0.6], [49, 0], clamp));
  return (
    <Scene a={97.8} b={105}>
      <Head y={70} at={97.95} text="Apply the coupon code EARLY250" green="EARLY250" size={92} />
      <Card x={510} y={250} w={900} h={430} at={98.0} rx={3}>
        <div style={{ padding: '38px 50px' }}>
          <div style={{ fontSize: 30, color: MUTE, marginBottom: 14 }}>Coupon code</div>
          <div style={{ display: 'flex', gap: 20 }}>
            <div style={{ flex: 1, height: 104, borderRadius: 20, border: `3px ${applied ? 'solid' : 'dashed'} ${GREEN}`, display: 'flex', alignItems: 'center', padding: '0 30px', fontSize: 58, fontWeight: 700, letterSpacing: 8 }}>{code}</div>
            <div style={{ width: 220, height: 104, borderRadius: 20, background: applied ? GREEN : INK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 36, fontWeight: 700, transform: `scale(${1 - Math.max(0, 1 - Math.abs(t - click) / 0.13) * 0.08})` }}>{applied ? <><Check size={40} strokeWidth={3.4} /> Applied</> : 'Apply'}</div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 54, borderTop: '2px solid #e6efec', paddingTop: 30 }}>
            <span style={{ fontSize: 40, fontWeight: 600 }}>Due today</span>
            <span style={{ fontSize: 140, fontWeight: 700, color: applied ? GREEN : INK, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>${price}</span>
          </div>
        </div>
      </Card>
      <Head y={750} at={100.8} text="Your first SIX MONTHS absolutely FREE," green="SIX MONTHS FREE," size={94} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', fontFamily: sans, fontSize: 44, color: INK, opacity: p01(t, 101.7, 0.6) }}>with no upfront payment at sign-up.</div>
      {t > 99.3 && t < 100.8 && <Arrow x={mix(1750, 1300, p01(t, 99.3, 0.7, inOut))} y={mix(900, 385, p01(t, 99.3, 0.7, inOut))} press={Math.max(0, 1 - Math.abs(t - click) / 0.13)} />}
      {Array.from({ length: 80 }, (_, i) => {
        const p = p01(t, click, 2.2);
        if (p <= 0 || p >= 1) return null;
        const a = i * 2.39996;
        const d = 300 + (i % 9) * 85;
        return <div key={i} style={{ position: 'absolute', left: 960 + Math.cos(a) * d * p * 1.5, top: 480 + Math.sin(a) * d * p * 0.8 + 460 * p * p, width: 14 + (i % 3) * 5, height: 24, borderRadius: 5, background: [GREEN, '#17c49c', INK, '#9adcca'][i % 4], transform: `rotate(${i * 40 + t * 300}deg)`, opacity: 1 - p01(t, click + 1.4, 0.8) }} />;
      })}
    </Scene>
  );
};

// ---------------- 16: go (105 - 109.8) and 17: end card (109.8 - 115.5) ----------------
const Waiting: React.FC = () => {
  const t = useSec();
  const click = 109.45;
  const press = Math.max(0, 1 - Math.abs(t - click) / 0.13);
  const near = p01(t, 107.6, 1.6, inOut);
  return (
    <Scene a={105} b={109.8} exit={false} push={0.07}>
      <Head y={250} at={105.15} text="So, what are you waiting for?" size={138} />
      <div style={{ position: 'absolute', left: 680, top: 560, width: 560, height: 160, borderRadius: 80, background: `linear-gradient(135deg,#17c49c,${GREEN} 55%,#007a5e)`, boxShadow: `${thick(14, '#006a52')}, 0 50px 80px rgba(0,100,76,0.35)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, color: '#fff', fontFamily: sans, fontSize: 60, fontWeight: 700, transform: `translateY(${press * 12}px) scale(${p01(t, 106.7, 0.7, back)})` }}>Go explore! <ArrowRight size={56} /></div>
      {t > 107.6 && <Arrow x={mix(1750, 1120, near)} y={mix(1100, 660, near)} press={press} />}
    </Scene>
  );
};
const EndCard: React.FC = () => {
  const t = useSec();
  return (
    <Scene a={109.8} b={115.5} enter={false} exit={false} push={0.04}>
      <Logo y={120} w={860} at={109.85} />
      <Head y={535} at={110.7} text="Grow exponentially, with GrowXQ." green="exponentially," size={100} />
      <div style={{ position: 'absolute', left: 690, top: 720, width: 540, height: 118, borderRadius: 60, background: INK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, fontSize: 56, fontWeight: 600, transform: `scale(${p01(t, 111.5, 0.6, back)})`, boxShadow: '0 30px 50px rgba(8,40,30,0.25)' }}>growxq.com</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', fontFamily: sans, fontSize: 44, color: INK, opacity: p01(t, 112.1, 0.6) }}><b style={{ color: GREEN }}>First six months free</b> with code <b>EARLY250</b></div>
    </Scene>
  );
};

// ---------------- ring wipe used at the big change ----------------
const Ring: React.FC<{ at: number }> = ({ at }) => {
  const t = useSec();
  const p = p01(t, at - 0.3, 0.75, Easing.inOut(Easing.cubic));
  if (p <= 0 || p >= 1) return null;
  const d = mix(80, 3000, p);
  return <div style={{ position: 'absolute', left: 960 - d / 2, top: 540 - d / 2, width: d, height: d, borderRadius: '50%', border: `${mix(30, 130, Math.sin(p * Math.PI))}px solid ${GREEN}`, borderTopColor: 'transparent', transform: `rotate(${p * 260}deg)`, opacity: 1 - Math.max(0, p - 0.75) * 4 }} />;
};

const SFX: [number, string, number][] = [
  ...Array.from({ length: 17 }, (_, i): [number, string, number] => [0.45 + i * 0.15, 'tick', 0.16]),
  [4.55, 'click', 0.7], [5.0, 'whoosh', 0.35], [6.4, 'pop', 0.25], [6.7, 'pop', 0.22], [7.0, 'pop', 0.2],
  [9.7, 'whoosh', 0.4], [10.2, 'impact', 0.45], [11.4, 'pop', 0.25], [11.8, 'pop', 0.2], [12.9, 'click', 0.5],
  // a whoosh on every scene change
  ...[14.7, 18.3, 23.1, 31.5, 41.1, 48.9, 63.9, 69.9, 80.7, 92.7, 97.5, 104.7].map((s): [number, string, number] => [s, 'whoosh', 0.28]),
  [15.5, 'pop', 0.25], [20.8, 'click', 0.45], [21.1, 'click', 0.45], [21.4, 'click', 0.45], [23.5, 'impact', 0.3], [28.4, 'pop', 0.3],
  [32.9, 'pop', 0.3], [35.2, 'riser', 0.35], [36.25, 'click', 0.8], [36.6, 'impact', 0.55], [36.8, 'success', 0.3],
  ...Array.from({ length: 6 }, (_, i): [number, string, number] => [44.0 + i * 0.2, 'tick', 0.22]),
  ...Array.from({ length: 6 }, (_, i): [number, string, number] => [50.4 + i * 1.8, 'pop', 0.32]), [61.2, 'whoosh', 0.35],
  [65.3, 'pop', 0.25], [65.6, 'pop', 0.25], [67.0, 'click', 0.6],
  ...Array.from({ length: 9 }, (_, i): [number, string, number] => [71.0 + i * 0.2, 'tick', 0.15]),
  [72.9, 'click', 0.6], [73.1, 'success', 0.25], [73.5, 'pop', 0.22], [75.2, 'pop', 0.22], [76.9, 'pop', 0.22],
  [83.2, 'click', 0.3], [84.9, 'click', 0.3], [86.8, 'click', 0.3], [87.2, 'success', 0.25], [87.95, 'pop', 0.3], [88.7, 'pop', 0.3],
  ...Array.from({ length: 8 }, (_, i): [number, string, number] => [98.6 + i * 0.125, 'tick', 0.28]),
  [100.1, 'click', 0.7], [100.2, 'success', 0.45], [106.7, 'pop', 0.3], [108.6, 'riser', 0.3], [109.45, 'click', 0.8], [109.8, 'impact', 0.55], [111.5, 'pop', 0.3],
];

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const total = Math.round(END * FPS);
  return (
    <AbsoluteFill style={{ fontFamily: sans }}>
      <Backdrop />
      {t < 5.4 && <Prompt />}
      {t >= 5.15 && t < 10.2 && <Stuck />}
      {t >= 10.2 && t < 15 && <Scene a={10.2} b={15} enter={false} push={0}><Visibility /></Scene>}
      {([[15, 18.6, Reaching], [18.6, 23.4, Locked], [23.4, 31.8, Firms], [31.8, 36.6, Access], [36.6, 41.4, Arrival], [41.4, 49.2, Dashboard], [49.2, 64.2, Solutions], [64.2, 70.2, TwoWays], [70.2, 81, AsUser], [81, 93, AsMember], [93, 97.8, Cohort], [97.8, 105, Offer], [105, 109.8, Waiting], [109.8, END + 1, EndCard]] as [number, number, React.FC][]).map(([a, b, S]) => (t >= a && t < b ? <S key={a} /> : null))}
      <Ring at={10.2} />
      <Ring at={36.6} />
      <Ring at={109.8} />
      <Img src={staticFile('grain.png')} style={{ position: 'absolute', width: 1960, height: 1120, left: -((f * 13) % 40), top: -((f * 7) % 40), opacity: 0.035, mixBlendMode: 'overlay' }} />
      <Audio src={staticFile('music-edit.wav')} volume={(x) => interpolate(x, [0, 6, total - 40, total - 1], [0, 1, 1, 0], clamp)} />
      {SFX.map(([sec, name, volume], i) => (
        <Sequence key={i} from={Math.round(sec * FPS)} durationInFrames={45}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

registerRoot(() => <Composition id="Saas" component={Film} durationInFrames={Math.round(END * FPS)} fps={FPS} width={1920} height={1080} />);
