import React from 'react';
import { C, back, inOut, sans, useT } from './ui';

/** Absolutely positioned box in the film's text colour. */
export const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, color = C.paper, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', fontFamily: sans, color, ...style }}>{children}</div>
);

/** Pop-in object: scales up with a small overshoot, optional exit at `until`. */
export const Pop: React.FC<{ at: number; until?: number; x: number; y: number; w?: number; h?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, until, children, style, ...r }) => {
  const t = useT();
  const p = t(at, 0.5, back);
  const out = until === undefined ? 0 : t(until, 0.3, inOut);
  if (p <= 0 || out >= 1) return null;
  return <Abs {...r} style={{ ...style, opacity: Math.min(1, p * 1.5) * (1 - out), transform: `scale(${(0.7 + 0.3 * p) * (1 - 0.2 * out)})` }}>{children}</Abs>;
};

export const pill = (bg: string, fg: string): React.CSSProperties => ({ background: bg, color: fg, borderRadius: 40, padding: '12px 28px', fontFamily: sans, fontWeight: 600, fontSize: 32, whiteSpace: 'nowrap' });

export const Tick: React.FC<{ p: number; size?: number }> = ({ p, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${p})`, flex: 'none' }}>
    <circle cx="12" cy="12" r="12" fill={C.green} />
    <path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke={C.white} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** One-colour social glyphs for the end card (drawn here, no third-party artwork). Links go in the video description. */
export const Social: React.FC<{ name: 'instagram' | 'linkedin' | 'youtube'; color?: string; size?: number }> = ({ name, color = C.paper, size = 74 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    {name === 'instagram' ? <><rect x="3" y="3" width="18" height="18" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.3" cy="6.7" r="0.7" fill={color} /></> : null}
    {name === 'linkedin' ? <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7.5 10v7M7.5 7.2v.1M11.5 17v-7M11.5 13c0-4 5.5-4 5.5 0v4" /></> : null}
    {name === 'youtube' ? <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9l5 3-5 3z" fill={color} /></> : null}
  </svg>
);
