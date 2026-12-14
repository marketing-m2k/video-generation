import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/CormorantGaramond';
import { loadFont as loadSans } from '@remotion/google-fonts/Geist';

export const serif = loadSerif('normal', { weights: ['500'], subsets: ['latin'] }).fontFamily;
export const sans = loadSans('normal', { weights: ['400', '500', '600'], subsets: ['latin'] }).fontFamily;

export const C = {
  green: '#00A682', ink: '#0B0B0C', paper: '#EFEEE7', white: '#FFFFFF', warm: '#F9F8F5',
  text2: '#2E3033', mute: '#62695F', line: '#E0E1D7', line2: '#CBD0C2', mint: '#D9F0E9',
};

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const out4 = Easing.out(Easing.poly(4));
export const back = Easing.out(Easing.back(1.5));
export const inOut = Easing.inOut(Easing.cubic);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** t(at, dur) goes 0 to 1 starting at second `at` of the current Sequence. */
export const useT = () => {
  const f = useCurrentFrame();
  return (at: number, dur = 0.5, easing: (n: number) => number = out4) =>
    interpolate(f, [at * 30, (at + dur) * 30], [0, 1], { ...clamp, easing });
};

export const Box: React.FC<{ x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', fontFamily: sans, color: C.ink, ...style }}>{children}</div>
);

export const card: React.CSSProperties = {
  background: C.white, borderRadius: 24, border: `2px solid ${C.line}`, boxShadow: '0 24px 60px rgba(11,11,12,0.10)',
};

export const Head: React.FC<{ children: React.ReactNode; y?: number; at?: number; until?: number }> = ({ children, y = 160, at = 0, until }) => {
  const t = useT();
  const p = t(at, 0.6);
  const gone = until === undefined ? 0 : t(until, 0.25);
  return (
    <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: serif, fontWeight: 500, fontSize: 80, color: C.ink, opacity: p * (1 - gone), transform: `translateX(${(1 - p) * 120 - gone * 90}px)`, fontVariantNumeric: 'lining-nums' }}>
      {children}
    </div>
  );
};

export const Folder: React.FC<{ x: number; y: number; w: number; open?: number; color?: string; label?: string; ink?: string }> = ({ x, y, w, open = 0, color = C.green, label, ink = C.white }) => {
  const h = w * 0.72;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w * 0.42, height: h * 0.25, background: color, borderRadius: '18px 18px 0 0', filter: 'brightness(0.8)' }} />
      <div style={{ position: 'absolute', left: 0, top: h * 0.14, width: w, height: h * 0.86, background: color, borderRadius: 22, filter: 'brightness(0.8)' }} />
      <div style={{ position: 'absolute', left: 0, top: h * 0.26, width: w, height: h * 0.74, background: color, borderRadius: 22, transformOrigin: 'bottom', transform: `perspective(900px) rotateX(${-34 * open}deg)`, boxShadow: '0 20px 44px rgba(11,11,12,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, fontWeight: 600, fontSize: w * 0.09, color: ink, textAlign: 'center' }}>
        {label}
      </div>
    </div>
  );
};

export const Cursor: React.FC<{ x: number; y: number; press?: number; size?: number }> = ({ x, y, press = 0, size = 66 }) => (
  <svg width={size} height={size * 1.23} viewBox="0 0 22 27" style={{ position: 'absolute', left: x, top: y, transform: `scale(${1 - 0.2 * press})`, transformOrigin: 'top left', filter: 'drop-shadow(0 8px 10px rgba(11,11,12,0.3))', zIndex: 20 }}>
    <path d="M1 1 L1 21 L6.2 16.2 L9.6 24.6 L13.6 23 L10.2 14.8 L17.4 14.4 Z" fill={C.ink} stroke={C.white} strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

export const Check: React.FC<{ p: number; size?: number }> = ({ p, size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${p})`, flex: 'none' }}>
    <circle cx="12" cy="12" r="12" fill={C.green} />
    <path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke={C.white} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
