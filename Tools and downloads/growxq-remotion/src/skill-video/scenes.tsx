import React from 'react';
import { Img, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { Box, C, Check, Cursor, Folder, Head, back, card, clamp, inOut, mix, sans, serif, useT } from './ui';

const ASK = 'Use our report format: summary first, then figures, then risks. Plain tone. Check totals.';

// ---------- 1. Hook: the same instruction, typed again and again ----------
export const S1: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const pull = t(2.9, 2.4, inOut);
  const copies = [
    { x: 460, y: 255, at: -0.45, r: 0, day: 'Monday' },
    { x: 540, y: 470, at: 1.9, r: 2, day: 'Wednesday' },
    { x: 390, y: 685, at: 3.4, r: -2.5, day: 'Friday' },
  ];
  const extra = Array.from({ length: 6 }, (_, i) => ({ x: [-190, 1420, -120, 1360, 470, 560][i], y: [200, 240, 720, 700, 100, 830][i], r: [-6, 5, 4, -5, -2, 3][i], at: 3.9 + i * 0.17 }));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${mix(1.14, 0.84, pull)})`, transformOrigin: '960px 540px' }}>
        {extra.map((e, i) => {
          const p = t(e.at, 0.45, back);
          return <Box key={i} x={e.x} y={e.y} w={640} h={150} style={{ ...card, opacity: Math.min(1, p) * 0.75, transform: `rotate(${e.r}deg) scale(${0.7 + 0.3 * p})`, padding: '30px 36px', fontSize: 28, color: C.mute }}>{ASK}</Box>;
        })}
        {copies.map((c, i) => {
          const p = t(c.at, 0.5);
          const chars = Math.floor(interpolate(f, [(c.at + 0.15) * 30, (c.at + (i === 0 ? 1.8 : 1.2)) * 30], [0, ASK.length], clamp));
          return (
            <Box key={c.day} x={c.x} y={c.y} w={1000} h={190} style={{ ...card, opacity: p, transform: `translateX(${(1 - p) * 260}px) rotate(${c.r}deg)`, padding: '24px 40px' }}>
              <div style={{ fontSize: 24, fontWeight: 600, color: C.green, marginBottom: 10 }}>{c.day}</div>
              <div style={{ fontSize: 36, lineHeight: 1.35 }}>{ASK.slice(0, chars)}{chars < ASK.length ? <span style={{ color: C.green }}>|</span> : null}</div>
            </Box>
          );
        })}
      </div>
      {t(4.3, 0.4) > 0 && (
        <Box x={760} y={500} w={400} h={120} style={{ ...card, background: C.ink, border: 'none', color: C.white, fontSize: 56, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${t(4.3, 0.45, back)}) rotate(-3deg)` }}>Again?</Box>
      )}
    </>
  );
};

// ---------- 2. The pile collapses into one card, which files into a folder ----------
export const S2: React.FC = () => {
  const t = useT();
  const gather = t(0.1, 1.1, inOut);
  const fileIn = t(3.0, 1.0, inOut);
  const joiner = t(5.9, 0.8);
  const starts = [[-420, -240], [430, -200], [-380, 220], [440, 240], [0, -300], [-40, 300]];
  const items = ['Headings', 'Tone', 'Checks'];
  const shift = joiner * -330;
  return (
    <>
      <Head at={0.9} until={5.75}>A <span style={{ color: C.green }}>skill</span> is a folder of instructions</Head>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${shift}px)` }}>
        <Folder x={680} y={430} w={560} open={Math.min(1, t(2.4, 0.5)) * (1 - t(4.0, 0.5))} />
        {starts.map(([dx, dy], i) => (
          <Box key={i} x={710 + dx * (1 - gather)} y={380 + dy * (1 - gather)} w={500} h={110} style={{ ...card, opacity: 1 - t(1.1, 0.2), transform: `rotate(${(i % 2 ? 6 : -6) * (1 - gather)}deg)`, padding: '34px 36px', fontSize: 28, color: C.mute }}>Use our report format...</Box>
        ))}
        <Box x={750} y={mix(mix(330, 300, t(1.1, 0.6)), 520, fileIn)} w={420} h={300} style={{ ...card, opacity: t(1.0, 0.25) * (1 - t(3.75, 0.25)), padding: '28px 36px', transform: `scale(${mix(1, 0.62, fileIn)})` }}>
          <div style={{ fontFamily: serif, fontSize: 44, marginBottom: 12 }}>Instructions</div>
          {items.map((s, i) => <div key={s} style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 32, marginTop: 14 }}><Check p={t(1.5 + i * 0.25, 0.35, back)} size={34} />{s}</div>)}
        </Box>
        <Folder x={680} y={430} w={560} color={C.green} label="SKILL" open={0} />
        <Box x={560} y={848} w={800} style={{ textAlign: 'center', whiteSpace: 'nowrap', fontSize: 34, fontWeight: 500, color: C.text2, opacity: t(4.1, 0.5) }}>Claude opens it when a task needs it</Box>
      </div>
      <Box x={mix(1960, 1050, joiner)} y={320} w={620} h={500} style={{ ...card, padding: '40px 48px', opacity: t(5.9, 0.2) }}>
        <div style={{ fontFamily: serif, fontSize: 52, lineHeight: 1.1 }}>New joiner's checklist</div>
        {['Use our report headings', 'Keep the tone plain', 'Check every total', 'Flag anything unclear'].map((s, i) => (
          <div key={s} style={{ display: 'flex', gap: 18, alignItems: 'center', fontSize: 34, marginTop: 36, opacity: t(6.3 + i * 0.3, 0.3) }}><Check p={t(6.6 + i * 0.35, 0.35, back)} />{s}</div>
        ))}
      </Box>
    </>
  );
};

// ---------- 3. Inside: SKILL.md ----------
export const S3: React.FC = () => {
  const t = useT();
  const rise = t(0.3, 0.9);
  const parts = [
    { at: 3.35, k: 'Name', v: 'client-summary', y: 130 },
    { at: 4.25, k: 'When to use it', v: 'Drafting a monthly client summary', y: 270 },
    { at: 5.35, k: 'Your steps', v: '1. Our headings   2. Plain tone   3. Check totals', y: 410 },
  ];
  return (
    <>
      <Head>Inside the folder</Head>
      <Folder x={170} y={470} w={420} open={t(0.1, 0.5)} label="SKILL" />
      <Box x={mix(230, 660, rise)} y={mix(560, 300, rise)} w={1100} h={570} style={{ ...card, transform: `scale(${mix(0.3, 1, rise)})`, transformOrigin: 'top left', opacity: t(0.3, 0.2) }}>
        <div style={{ position: 'absolute', left: 48, top: 36, fontSize: 40, fontWeight: 600 }}>SKILL.md</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 104, height: 2, background: C.line }} />
        {parts.map((p, i) => (
          <div key={`ph${i}`} style={{ position: 'absolute', left: 54, top: p.y + 24, opacity: 1 - t(p.at, 0.2) }}>
            <div style={{ width: 190, height: 22, borderRadius: 11, background: C.line2 }} />
            <div style={{ width: [420, 640, 820][i], height: 28, borderRadius: 14, background: C.line, marginTop: 20 }} />
          </div>
        ))}
        {parts.map((p, i) => {
          const a = t(p.at, 0.45);
          const hot = a * (i < 2 ? 1 - t(parts[i + 1].at, 0.3) : 1);
          return (
            <div key={p.k} style={{ position: 'absolute', left: 30, right: 30, top: p.y, height: 124, borderRadius: 18, background: `rgba(0,166,130,${0.13 * hot})`, opacity: a, transform: `translateX(${(1 - a) * 160}px)`, padding: '14px 24px', boxSizing: 'border-box' }}>
              <div style={{ fontSize: 28, fontWeight: 600, color: C.green }}>{p.k}</div>
              <div style={{ fontSize: 38, marginTop: 8, whiteSpace: 'pre' }}>{p.v}</div>
            </div>
          );
        })}
      </Box>
    </>
  );
};

// ---------- 4. Claude reads descriptions, opens only the match ----------
export const S4: React.FC = () => {
  const t = useT();
  const folders = [
    { x: 170, name: 'meeting-notes', d: 'Writing up meetings' },
    { x: 600, name: 'invoice-check', d: 'Checking invoices' },
    { x: 1030, name: 'client-summary', d: 'Monthly client summary' },
    { x: 1460, name: 'contract-review', d: 'Reviewing contracts' },
  ];
  // the reading ring steps across the descriptions, then settles on the match
  const ringX = mix(mix(mix(170, 600, t(1.0, 0.4, inOut)), 1030, t(1.8, 0.4, inOut)), 1030, 1);
  const req = t(2.7, 0.7, inOut);
  const open = t(4.5, 0.6, back);
  return (
    <>
      <Head>It reads the label first</Head>
      {folders.map((f, i) => {
        const p = t(0.15 + i * 0.1, 0.5);
        const match = i === 2;
        const dim = match ? 0 : t(4.4, 0.4);
        return (
          <div key={f.name} style={{ opacity: p * (1 - dim * 0.65) }}>
            <Folder x={f.x} y={400 + (1 - p) * 90 - (match ? open * 40 : 0)} w={290} color={match && open > 0 ? C.green : C.line2} ink={match && open > 0 ? C.white : C.text2} open={match ? Math.min(1, open) : 0} />
            <Box x={f.x - 20} y={650} w={330} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 30, fontWeight: 600 }}>{f.name}</div>
              <div style={{ fontSize: 26, color: C.mute, marginTop: 8 }}>{f.d}</div>
            </Box>
          </div>
        );
      })}
      <Box x={ringX - 30} y={630} w={350} h={130} style={{ border: `5px solid ${C.green}`, borderRadius: 22, opacity: t(0.8, 0.3) }} />
      <Box x={mix(-700, 800, req)} y={mix(790, 790, req)} w={760} h={92} style={{ ...card, borderRadius: 46, fontSize: 34, padding: '24px 40px', opacity: t(2.7, 0.2) }}>Draft this month's client summary</Box>
      {open > 0 && <Box x={1255} y={370} style={{ transform: `scale(${open})` }}><Check p={1} size={76} /></Box>}
    </>
  );
};

// ---------- 5. How to start: SaaS-style screen with camera zoom (illustration) ----------
const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ width: 92, height: 50, borderRadius: 25, background: on > 0.5 ? C.green : C.line2, position: 'relative', flex: 'none' }}>
    <div style={{ position: 'absolute', top: 5, left: 5 + 42 * on, width: 40, height: 40, borderRadius: 20, background: C.white, boxShadow: '0 3px 8px rgba(0,0,0,0.25)' }} />
  </div>
);

type Key = [number, number, number, number]; // second, x, y, scale
const track = (sec: number, keys: Key[]) => {
  const times = keys.map((k) => k[0]);
  const get = (i: 1 | 2 | 3) => interpolate(sec, times, keys.map((k) => k[i]), { ...clamp, easing: inOut });
  return { x: get(1), y: get(2), s: get(3) };
};

// Window coordinates are 1400 x 650. Times are seconds from scene start.
const CLICKS: [number, number, number][] = [
  [2.5, 1253, 253], // code execution toggle
  [4.1, 150, 263], // Customize
  [5.0, 150, 333], // Skills
  [6.7, 1253, 313], // switch a skill on
  [8.3, 1258, 130], // + button
  [9.05, 1245, 226], // Upload a skill
];

export const S5: React.FC = () => {
  const t = useT();
  const sec = useCurrentFrame() / 30;
  const cam = track(sec, [
    [0, 700, 325, 1], [1.1, 700, 325, 1], [2.2, 850, 270, 1.45], [3.1, 850, 270, 1.45], [3.9, 590, 290, 1.35],
    [5.1, 590, 290, 1.35], [6.2, 850, 310, 1.4], [7.3, 850, 310, 1.4], [8.1, 850, 240, 1.45], [9.6, 850, 240, 1.45],
  ]);
  const cur = track(sec, [
    [0, 1560, 780, 1], [1.2, 1560, 780, 1], [2.35, 1253, 253, 1], [3.2, 1253, 253, 1], [4.0, 150, 263, 1], [4.4, 150, 263, 1], [4.9, 150, 333, 1],
    [5.5, 150, 333, 1], [6.55, 1253, 313, 1], [7.3, 1253, 313, 1], [8.2, 1258, 130, 1], [8.5, 1258, 130, 1], [8.95, 1245, 226, 1],
  ]);
  const press = Math.max(...CLICKS.map(([c]) => Math.max(0, 1 - Math.abs(sec - c - 0.07) / 0.13)));
  const page = sec < 4.15 ? 'settings' : 'skills';
  const swipe = sec < 4.15 ? 0 : 1 - t(4.15, 0.4);
  const menu = t(8.4, 0.25, back);
  const spot = page === 'settings' ? t(1.6, 0.5) : t(5.7, 0.5) * (1 - t(7.4, 0.3));
  const spotY = page === 'settings' ? 192 : 285;
  const enter = t(0, 0.6);
  const VW = 1600;
  const VH = 760;
  return (
    <>
      <Box x={160} y={140} w={VW} h={VH} style={{ borderRadius: 28, overflow: 'hidden', background: '#E4E3DA', opacity: enter, transform: `translateY(${(1 - enter) * 70}px)` }}>
        <div style={{ position: 'absolute', left: VW / 2, top: VH / 2, transform: `scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`, transformOrigin: '0 0' }}>
          <Box x={0} y={0} w={1400} h={650} style={{ ...card, borderRadius: 22, overflow: 'hidden' }}>
            <Box x={0} y={0} w={1400} h={58} style={{ background: C.warm, borderBottom: `2px solid ${C.line}` }}>
              {['#E0E1D7', '#CBD0C2', '#899085'].map((c, i) => <div key={c} style={{ position: 'absolute', left: 24 + i * 28, top: 20, width: 16, height: 16, borderRadius: 8, background: c }} />)}
            </Box>
            <Box x={0} y={58} w={300} h={592} style={{ background: C.warm, borderRight: `2px solid ${C.line}` }} />
            {[
              { y: 120, s: 'Settings', on: page === 'settings' && sec < 2.0 },
              { y: 170, s: 'Capabilities', on: page === 'settings' },
              { y: 240, s: 'Customize', on: sec >= 4.15 },
              { y: 310, s: 'Skills', on: sec >= 5.05 },
            ].map((n) => <Box key={n.s} x={22} y={n.y} w={256} h={46} style={{ borderRadius: 12, padding: '8px 18px', fontSize: 25, fontWeight: n.on ? 600 : 400, background: n.on ? C.mint : 'transparent' }}>{n.s}</Box>)}
            <div style={{ position: 'absolute', inset: 0, transform: `translateX(${swipe * 160}px)`, opacity: 1 - swipe * 0.8 }}>
              {page === 'settings' ? (
                <>
                  <Box x={350} y={100} style={{ fontFamily: serif, fontSize: 54 }}>Capabilities</Box>
                  <Box x={350} y={195} w={1000} h={116} style={{ ...card, boxShadow: 'none', borderRadius: 16, padding: '22px 30px' }}>
                    <div style={{ fontSize: 30, fontWeight: 600 }}>Code execution and file creation</div>
                    <div style={{ fontSize: 23, color: C.mute, marginTop: 6 }}>Needed before skills can run</div>
                  </Box>
                  <Box x={1207} y={228}><Toggle on={t(2.55, 0.25, inOut)} /></Box>
                  {[345, 445].map((y) => <Box key={y} x={350} y={y} w={1000} h={78} style={{ borderRadius: 16, background: C.warm }} />)}
                </>
              ) : (
                <>
                  <Box x={350} y={100} style={{ fontFamily: serif, fontSize: 54 }}>Skills</Box>
                  <Box x={1230} y={102} w={56} h={56} style={{ borderRadius: 14, background: C.ink, color: C.white, fontSize: 40, textAlign: 'center', lineHeight: '52px' }}>+</Box>
                  {['PDF', 'client-summary', 'Excel'].map((s, i) => {
                    const y = [195, 285, 375][i];
                    return (
                      <React.Fragment key={s}>
                        <Box x={350} y={y} w={1000} h={74} style={{ ...card, boxShadow: 'none', borderRadius: 16, padding: '18px 30px', fontSize: 30, fontWeight: 600 }}>{s}</Box>
                        <Box x={1207} y={y + 12}><Toggle on={i === 1 ? t(6.75, 0.25, inOut) : i === 0 ? 1 : 0} /></Box>
                      </React.Fragment>
                    );
                  })}
                </>
              )}
            </div>
            <Box x={338} y={spotY - 8} w={1024} h={page === 'settings' ? 138 : 90} style={{ borderRadius: 20, boxShadow: `0 0 0 2000px rgba(11,11,12,${0.22 * spot})`, border: `3px solid rgba(0,166,130,${spot})`, opacity: spot > 0 ? 1 : 0 }} />
            {menu > 0 && (
              <Box x={1010} y={172} w={290} h={172} style={{ ...card, borderRadius: 16, transform: `scale(${menu})`, transformOrigin: 'top right', padding: 12 }}>
                <div style={{ fontSize: 22, color: C.mute, padding: '4px 14px' }}>Create skill</div>
                <div style={{ fontSize: 26, fontWeight: 600, padding: '12px 14px', marginTop: 4, borderRadius: 10, background: sec > 8.85 ? C.mint : 'transparent' }}>Upload a skill</div>
                <div style={{ fontSize: 22, color: C.mute, padding: '6px 14px' }}>ZIP file</div>
              </Box>
            )}
            {CLICKS.map(([c, x, y]) => {
              const r = t(c, 0.5);
              return r > 0 && r < 1 ? <Box key={c} x={x - 60 * r} y={y - 60 * r} w={120 * r} h={120 * r} style={{ borderRadius: '50%', border: `4px solid ${C.green}`, opacity: 1 - r }} /> : null;
            })}
            <Cursor x={cur.x} y={cur.y} press={press} size={52} />
          </Box>
        </div>
      </Box>
      <Box x={1560} y={838} style={{ fontSize: 22, fontWeight: 500, color: C.text2, background: C.white, borderRadius: 10, padding: '8px 16px', opacity: enter }}>Illustration</Box>
    </>
  );
};

// ---------- 6. Worked example ----------
export const S6: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const move = t(5.6, 0.8, inOut);
  const items = [{ s: 'Headings', at: 2.95 }, { s: 'Tone', at: 3.85 }, { s: 'Checks', at: 4.55 }];
  const ask = "Draft March's summary";
  const typed = ask.slice(0, Math.floor(interpolate(f, [6.5 * 30, 7.5 * 30], [0, ask.length], clamp)));
  const rows = [['Summary', 'Revenue up on February. Two invoices overdue.'], ['Figures', 'Revenue 4,20,000   Costs 3,10,000   Net 1,10,000'], ['Risks', 'Follow up overdue invoices before month end.']];
  return (
    <>
      <Head>One monthly job</Head>
      <Box x={mix(650, 120, move)} y={mix(330, 350, move)} w={620} h={470} style={{ ...card, padding: '36px 46px', transform: `scale(${mix(1, 0.82, move)})`, transformOrigin: 'top left' }}>
        <div style={{ fontFamily: serif, fontSize: 54 }}>client-summary</div>
        <div style={{ fontSize: 26, color: C.mute }}>Skill</div>
        {[0, 1, 2].map((i) => <div key={`slot${i}`} style={{ position: 'absolute', left: 46, right: 46, top: 160 + i * 92, height: 68, borderRadius: 16, border: `3px dashed ${C.line2}`, boxSizing: 'border-box', opacity: 1 - t(items[i].at + 0.2, 0.2) }} />)}
        {items.map((it) => {
          const p = t(it.at, 0.45, back);
          return (
            <div key={it.s} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 24, height: 68, borderRadius: 16, background: C.mint, padding: '0 22px', fontSize: 36, fontWeight: 500, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * -150}px)` }}>
              <Check p={t(it.at + 0.25, 0.35, back)} />{it.s}
            </div>
          );
        })}
      </Box>
      <Box x={mix(1990, 700, t(6.1, 0.6))} y={300} w={1100} h={92} style={{ ...card, borderRadius: 46, fontSize: 36, padding: '22px 40px' }}>{typed}<span style={{ color: C.green }}>|</span></Box>
      <Box x={700} y={430} w={1100} h={440} style={{ ...card, padding: '30px 44px', opacity: t(7.5, 0.3), transform: `translateY(${(1 - t(7.5, 0.5)) * 80}px)` }}>
        <div style={{ fontFamily: serif, fontSize: 50, fontVariantNumeric: 'lining-nums' }}>Client summary: March</div>
        {rows.map(([k, v], i) => (
          <div key={k} style={{ marginTop: 22, opacity: t(7.75 + i * 0.3, 0.35) }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: C.green }}>{k}</div>
            <div style={{ fontSize: 31, marginTop: 4, whiteSpace: 'pre' }}>{v}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', right: 30, top: 34, fontSize: 22, color: C.mute }}>Illustration, sample data</div>
      </Box>
    </>
  );
};

// ---------- 7. Limits ----------
export const S7: React.FC = () => {
  const t = useT();
  const left = t(3.6, 0.7, inOut);
  const lens = t(0.8, 1.6, inOut);
  const stop = t(5.6, 0.35, back);
  return (
    <>
      <Head until={3.5}>Check the numbers</Head>
      <Head at={3.8}>Add only what you trust</Head>
      <Box x={mix(560, -1100, left)} y={340} w={800} h={450} style={{ ...card, padding: '36px 48px' }}>
        {[['Revenue', '4,20,000'], ['Costs', '3,10,000'], ['Net', '1,10,000']].map(([k, v], i) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 44, padding: '26px 24px', borderRadius: 14, background: i === 2 ? `rgba(0,166,130,${0.16 * t(2.4, 0.4)})` : 'transparent', fontWeight: i === 2 ? 600 : 400 }}>
            <span>{k}</span><span>{v}</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 10, fontSize: 30, color: C.mute, opacity: t(2.9, 0.3) }}><Check p={t(2.9, 0.4, back)} />Checked by you</div>
      </Box>
      {left < 0.5 && <Box x={mix(700, 1150, lens)} y={mix(330, 590, lens)} w={150} h={150} style={{ borderRadius: 75, border: `12px solid ${C.ink}`, opacity: t(0.7, 0.3) }} />}
      {left < 0.5 && <Box x={mix(700, 1150, lens) + 116} y={mix(330, 590, lens) + 138} w={96} h={22} style={{ background: C.ink, borderRadius: 11, transform: 'rotate(45deg)', opacity: t(0.7, 0.3) }} />}
      <div style={{ opacity: left }}>
        <Folder x={mix(2000, 720, t(3.9, 0.9)) - stop * 0} y={390} w={480} color={C.ink} label="Unknown source" />
        <Box x={660} y={790} w={600} style={{ textAlign: 'center', fontSize: 34, color: C.text2, opacity: t(6.0, 0.4) }}>Read what is inside before you add it</Box>
        {stop > 0 && <Box x={1080} y={360} w={240} h={110} style={{ border: `9px solid ${C.green}`, borderRadius: 18, background: C.white, fontSize: 54, fontWeight: 600, textAlign: 'center', lineHeight: '92px', transform: `scale(${mix(2.2, 1, stop)}) rotate(-8deg)` }}>Review</Box>}
      </div>
    </>
  );
};

// ---------- 8. Close and end card ----------
export const S8: React.FC = () => {
  const t = useT();
  const gather = t(0.2, 1.4, inOut);
  const end = t(4.4, 0.6);
  const starts = [[-560, -150], [560, -120], [-520, 260], [540, 280], [-80, -230], [90, 330]];
  return (
    <>
      <div style={{ transform: `translateX(${-end * 1900}px)` }}>
        <Head y={170}>Repeating it? <span style={{ color: C.green }}>Make it a skill.</span></Head>
        <Folder x={710} y={420} w={500} label="SKILL" />
        {starts.map(([dx, dy], i) => (
          <Box key={i} x={760 + dx * (1 - gather)} y={520 + dy * (1 - gather)} w={400} h={100} style={{ ...card, padding: '30px 30px', fontSize: 26, color: C.mute, transform: `scale(${1 - 0.7 * gather})`, opacity: 1 - t(1.4, 0.3) }}>Use our report format...</Box>
        ))}
        {t(1.7, 0.4) > 0 && <Box x={1160} y={400}><Check p={t(1.7, 0.45, back)} size={90} /></Box>}
      </div>
      <div style={{ opacity: t(4.4, 0.2), transform: `translateX(${(1 - end) * 700}px)`, fontFamily: sans }}>
        <Img src={staticFile('growxq-logo-on-light.svg')} style={{ position: 'absolute', left: 660, top: 330, width: 600 }} />
        <Box x={0} y={610} w={1920} style={{ textAlign: 'center', fontFamily: serif, fontSize: 70 }}>What will your first skill be?</Box>
      </div>
    </>
  );
};
