import React from 'react';
import { Img, staticFile } from 'remotion';
import { C } from '../skill-video/ui';

// One drawn icon set, one stroke style (rounded, 2.6 on a 48 grid). Brand-neutral: no third-party logos.
const P: Record<string, React.ReactNode> = {
  mail: (<><rect x="6" y="11" width="36" height="26" rx="4" /><path d="M7 14 L24 27 L41 14" /></>),
  calendar: (<><rect x="7" y="10" width="34" height="31" rx="4" /><path d="M7 19H41 M16 6V14 M32 6V14" /><circle cx="17" cy="28" r="1.8" fill="currentColor" /><circle cx="24" cy="28" r="1.8" fill="currentColor" /><circle cx="31" cy="28" r="1.8" fill="currentColor" /><circle cx="17" cy="34" r="1.8" fill="currentColor" /></>),
  doc: (<><path d="M12 5H28L38 15V43H12Z" /><path d="M28 5V15H38" /><path d="M18 24H32 M18 30H32 M18 36H27" /></>),
  building: (<><path d="M6 20L24 8L42 20Z" /><path d="M11 24V37 M20 24V37 M28 24V37 M37 24V37 M6 41H42" /></>),
  lock: (<><rect x="10" y="21" width="28" height="21" rx="4" /><path d="M16 21V15a8 8 0 0 1 16 0V21" /><circle cx="24" cy="31" r="2.6" fill="currentColor" /></>),
  unlock: (<><rect x="10" y="21" width="28" height="21" rx="4" /><path d="M16 21V15a8 8 0 0 1 15-3.5" /><circle cx="24" cy="31" r="2.6" fill="currentColor" /></>),
  key: (<><circle cx="16" cy="24" r="8" /><path d="M24 24H42 M36 24V30 M42 24V29" /></>),
  shield: (<><path d="M24 5L40 11V23C40 33 33 40 24 43C15 40 8 33 8 23V11Z" /><path d="M17 24L22 29L31 19" /></>),
  gate: (<><path d="M8 42V12 M40 42V12 M8 12H40" /><path d="M16 12V42 M24 12V42 M32 12V42" strokeDasharray="3 4" /><rect x="19" y="26" width="10" height="8" rx="2" /></>),
  eye: (<><path d="M4 24C10 14 17 10 24 10S38 14 44 24C38 34 31 38 24 38S10 34 4 24Z" /><circle cx="24" cy="24" r="6" /></>),
  tabs: (<><rect x="5" y="16" width="30" height="24" rx="3" /><path d="M5 23H35 M13 16V10H43V32H35" /></>),
  form: (<><rect x="8" y="6" width="32" height="36" rx="4" /><path d="M15 16H33 M15 24H33 M15 32H25" /></>),
  pencil: (<><path d="M9 39L11 30L31 10L38 17L18 37Z" /><path d="M27 14L34 21" /></>),
  read: (<><circle cx="21" cy="21" r="12" /><path d="M30 30L41 41" /><path d="M15 18H27 M15 24H23" /></>),
  click: (<><path d="M14 8V35L21 29L26 41L31 39L26 27H36Z" /><path d="M8 8L4 4 M20 4V9 M8 18H3" /></>),
  puzzle: (<><path d="M9 18H18a4 4 0 1 1 8 0H35V26a4 4 0 1 0 0 8V41H26a4 4 0 1 0-8 0H9V33a4 4 0 1 1 0-8Z" /></>),
  laptop: (<><rect x="9" y="10" width="30" height="22" rx="3" /><path d="M4 38H44" /></>),
  phone: (<><rect x="14" y="5" width="20" height="38" rx="4" /><path d="M21 37H27" /></>),
  browser: (<><rect x="4" y="9" width="40" height="30" rx="4" /><path d="M4 18H44" /><circle cx="10" cy="13.5" r="1.4" fill="currentColor" /><circle cx="15" cy="13.5" r="1.4" fill="currentColor" /></>),
  user: (<><circle cx="24" cy="17" r="8" /><path d="M8 42C9 32 16 28 24 28S39 32 40 42" /></>),
  warn: (<><path d="M24 6L44 40H4Z" /><path d="M24 18V28" /><circle cx="24" cy="34" r="1.8" fill="currentColor" /></>),
  ghost: (<><rect x="8" y="6" width="32" height="36" rx="4" /><path d="M15 16H33 M15 24H33 M15 32H25" strokeDasharray="2 5" /></>),
  stop: (<><rect x="10" y="10" width="28" height="28" rx="5" /></>),
  card: (<><rect x="5" y="11" width="38" height="26" rx="4" /><path d="M5 19H43 M11 29H21" /></>),
  check: (<><path d="M9 25L20 36L40 13" /></>),
  clock: (<><circle cx="24" cy="24" r="17" /><path d="M24 14V24L31 28" /></>),
  spark: (<><path d="M24 4V16 M24 32V44 M4 24H16 M32 24H44 M10 10L18 18 M30 30L38 38 M38 10L30 18 M18 30L10 38" /></>),
  download: (<><path d="M24 6V30 M14 22L24 32L34 22 M8 40H40" /></>),
  x: (<><path d="M13 13L35 35 M35 13L13 35" /></>),
  slash: (<><path d="M8 8L40 40" /></>),
};

export const Icon: React.FC<{ name: keyof typeof P | string; size?: number; color?: string; stroke?: number; style?: React.CSSProperties; draw?: number }> = ({ name, size = 64, color = C.ink, stroke = 2.6, style, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ color, flex: 'none', ...style }} pathLength={1}>
    <g style={{ opacity: Math.min(1, draw * 3) }}>{P[name]}</g>
  </svg>
);

/** Rounded tile holding an icon, used for accounts, steps and verbs. */
export const Tile: React.FC<{ icon: string; label?: string; size?: number; tone?: 'paper' | 'green' | 'ink' | 'mint'; scale?: number; style?: React.CSSProperties }> = ({ icon, label, size = 150, tone = 'paper', scale = 1, style }) => {
  const bg = tone === 'green' ? C.green : tone === 'ink' ? C.ink : tone === 'mint' ? C.mint : C.white;
  const fg = tone === 'paper' || tone === 'mint' ? C.ink : C.white;
  return (
    <div style={{ width: size, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${scale})`, ...style }}>
      <div style={{ width: size, height: size, borderRadius: size * 0.24, background: bg, border: tone === 'paper' ? `2px solid ${C.line}` : 'none', boxShadow: '0 20px 44px rgba(11,11,12,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={size * 0.5} color={fg} />
      </div>
      {label ? <div style={{ fontFamily: 'Geist, sans-serif', fontWeight: 600, fontSize: 32, color: C.text2, whiteSpace: 'nowrap' }}>{label}</div> : null}
    </div>
  );
};

/** The Claude symbol (owner-supplied file). Only where Claude is being talked about, never as filler. */
export const Sparkle: React.FC<{ size?: number }> = ({ size = 80 }) => (
  <Img src={staticFile('claude-logo.png')} style={{ width: size, height: size, flex: 'none' }} />
);

/** Small round "no" badge placed on the corner of a faded tile (replaces strike-through lines). */
export const Cross: React.FC<{ size?: number; p?: number; style?: React.CSSProperties }> = ({ size = 72, p = 1, style }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: '0 10px 24px rgba(11,11,12,0.25)', ...style }}>
    <Icon name="x" size={size * 0.52} color={C.white} stroke={3.6} />
  </div>
);
