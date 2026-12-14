import React from 'react';
import { Img, staticFile } from 'remotion';
import { loadFont as loadPlayfair } from '@remotion/google-fonts/PlayfairDisplay';
import { loadFont as loadMontserrat } from '@remotion/google-fonts/Montserrat';
import { loadFont as loadSlab } from '@remotion/google-fonts/RobotoSlab';
import { loadFont as loadOswald } from '@remotion/google-fonts/Oswald';
import { loadFont as loadPacifico } from '@remotion/google-fonts/Pacifico';
import { C, sans, serif } from '../skill-video/ui';

const playfair = loadPlayfair('normal', { weights: ['700'], subsets: ['latin'] }).fontFamily;
const montserrat = loadMontserrat('normal', { weights: ['400', '800'], subsets: ['latin'] }).fontFamily;
const slab = loadSlab('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;
const oswald = loadOswald('normal', { weights: ['500'], subsets: ['latin'] }).fontFamily;
const pacifico = loadPacifico('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;

export type Kind = 'title' | 'agenda' | 'summary' | 'body' | 'next' | 'thanks';
export type Look = { name: string; head: string; body: string; bg: (k: Kind) => string; fg: (k: Kind) => string; accent: string; align: 'left' | 'center'; logo?: boolean; weight?: number };

/** Random looks: what you get with no skill. */
export const MONDAY: Look = { name: 'monday', head: playfair, body: slab, bg: (k) => (k === 'title' || k === 'thanks' ? '#14213D' : '#FDF6E3'), fg: (k) => (k === 'title' || k === 'thanks' ? '#FCA311' : '#14213D'), accent: '#FCA311', align: 'center' };
export const THURSDAY: Look = { name: 'thursday', head: montserrat, body: oswald, bg: (k) => (k === 'title' ? '#FF4D6D' : k === 'agenda' ? '#FFFFFF' : '#FFF0F3'), fg: (k) => (k === 'title' ? '#FFFFFF' : '#2B2D42'), accent: '#7209B7', align: 'left', weight: 800 };
export const PACI: Look = { name: 'other', head: pacifico, body: montserrat, bg: () => '#E0F2F1', fg: () => '#004D40', accent: '#FF8F00', align: 'center' };
/** The GrowXQ look the skill enforces. */
export const GROWXQ: Look = { name: 'growxq', head: serif, body: sans, bg: (k) => (k === 'title' || k === 'thanks' ? C.ink : k === 'summary' || k === 'next' ? C.white : C.paper), fg: (k) => (k === 'title' || k === 'thanks' ? C.paper : C.ink), accent: C.green, align: 'left', logo: true, weight: 500 };

export const LABEL: Record<Kind, string> = { title: 'Title', agenda: 'Agenda', summary: 'Summary', body: 'Body', next: 'Next steps', thanks: 'Thank you' };

const W = 960, H = 540;

/** One 16:9 slide drawn at 960x540, scaled to `w` wide. */
export const Slide: React.FC<{ kind: Kind; look: Look; w: number; x?: number; y?: number; style?: React.CSSProperties }> = ({ kind, look, w, x = 0, y = 0, style }) => {
  const s = w / W;
  const bg = look.bg(kind), fg = look.fg(kind), ac = look.accent;
  const center = look.align === 'center';
  const dark = kind === 'title' || kind === 'thanks';
  const head = (t: string, size = 56) => (
    <div style={{ fontFamily: look.head, fontWeight: look.weight ?? 700, fontSize: size, lineHeight: 1.08, color: fg, textAlign: look.align, fontVariantNumeric: 'lining-nums' }}>{t}</div>
  );
  const bodyStyle: React.CSSProperties = { fontFamily: look.body, fontSize: 42, color: fg, textAlign: look.align };
  let inner: React.ReactNode = null;
  if (kind === 'title') inner = (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 170, display: 'flex', flexDirection: 'column', gap: 22, alignItems: center ? 'center' : 'flex-start' }}>
      {head('Q3 Quarterly Review', 84)}
      <div style={{ ...bodyStyle, opacity: 0.8, fontSize: 44 }}>Northwind Advisory</div>
      <div style={{ width: 120, height: 8, borderRadius: 4, background: ac }} />
    </div>
  );
  if (kind === 'agenda') inner = (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 90, display: 'flex', flexDirection: 'column', gap: 26, alignItems: center ? 'center' : 'flex-start' }}>
      {head('Agenda', 70)}
      {['Results', 'Clients', 'Risks', 'Next quarter'].map((t, i) => (
        <div key={t} style={{ ...bodyStyle, display: 'flex', gap: 18, alignItems: 'center' }}><span style={{ color: ac, fontWeight: 700 }}>{i + 1}</span>{t}</div>
      ))}
    </div>
  );
  if (kind === 'summary') inner = (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 80, display: 'flex', flexDirection: 'column', gap: 40, alignItems: center ? 'center' : 'flex-start' }}>
      {head('Revenue grew 8% to 4.2M', 56)}
      <div style={{ display: 'flex', gap: 40 }}>
        {[['4.2M', 'Revenue'], ['+8%', 'vs Q2'], ['31%', 'Margin']].map(([n, l]) => (
          <div key={l} style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: look.head, fontWeight: look.weight ?? 700, fontSize: 84, color: ac, fontVariantNumeric: 'lining-nums' }}>{n}</div>
            <div style={{ ...bodyStyle, fontSize: 34, opacity: 0.8, textAlign: 'center' }}>{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
  if (kind === 'body') inner = (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 96, display: 'flex', flexDirection: 'column', gap: 26, alignItems: center ? 'center' : 'flex-start' }}>
      {head('Net +2 clients', 60)}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 36, height: 290 }}>
        {[['Won', 3, 200], ['Lost', 1, 70], ['Net', 2, 130]].map(([l, n, h]) => (
          <div key={l as string} style={{ textAlign: 'center' }}>
            <div style={{ width: 120, height: h as number, background: l === 'Lost' ? fg : ac, borderRadius: 10, opacity: l === 'Lost' ? 0.55 : 1 }} />
            <div style={{ ...bodyStyle, fontSize: 32, textAlign: 'center', marginTop: 8 }}>{l as string} {n as number}</div>
          </div>
        ))}
      </div>
    </div>
  );
  if (kind === 'next') inner = (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 100, display: 'flex', flexDirection: 'column', gap: 34, alignItems: center ? 'center' : 'flex-start' }}>
      {head('Next steps', 64)}
      {['Launch tax advisory', 'Hire two analysts', 'Chase late payments'].map((t) => (
        <div key={t} style={{ ...bodyStyle, display: 'flex', gap: 16, alignItems: 'center' }}><span style={{ width: 16, height: 16, borderRadius: 8, background: ac, display: 'inline-block' }} />{t}</div>
      ))}
    </div>
  );
  if (kind === 'thanks') inner = (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 200, display: 'flex', flexDirection: 'column', gap: 20, alignItems: center ? 'center' : 'flex-start' }}>
      {head('Thank you', 96)}
      <div style={{ ...bodyStyle, opacity: 0.8 }}>Questions?</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: w * (H / W), borderRadius: Math.max(6, 14 * s), overflow: 'hidden', boxShadow: '0 14px 34px rgba(0,0,0,0.45)', ...style }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${s})`, transformOrigin: 'top left', background: bg }}>
        {look.name === 'growxq' ? <div style={{ position: 'absolute', left: 0, top: 0, width: 14, height: H, background: ac }} /> : null}
        {look.name === 'monday' ? <div style={{ position: 'absolute', right: 0, top: 0, width: W, height: 10, background: ac }} /> : null}
        {look.name === 'thursday' && kind !== 'title' ? <div style={{ position: 'absolute', right: 40, bottom: 30, width: 90, height: 90, borderRadius: 45, background: ac, opacity: 0.9 }} /> : null}
        {look.logo ? <Img src={staticFile(dark ? 'growxq-logo-on-dark.svg' : 'growxq-logo-on-light.svg')} style={{ position: 'absolute', left: 50, top: 34, width: 150 }} /> : null}
        {inner}
      </div>
    </div>
  );
};
