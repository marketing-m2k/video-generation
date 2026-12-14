import React from 'react';
import { AbsoluteFill, Audio, Composition, Easing, Freeze, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, clamp, sans } from './ui';
import { timeChunks } from './captions.js';

export const FPS = 30;
export type VoScene = { total: number; starts: number[]; lens: number[]; text: string[] };
export type SfxCue = [scene: number, seconds: number, name: string, volume: number];
export type FilmConfig = {
  /** public/<dir>/vo/vo-timing.json */
  vo: Record<string, VoScene>;
  scenes: React.FC[];
  /** seconds of silence before the voice starts in each scene (breath after the push) */
  pre: number[];
  /** seconds held after the voice ends in each scene */
  tail: number[];
  chapters?: { names: string[]; map: number[] };
  /** 'dark' = ink ground, paper text (default). 'light' = paper ground, ink text. */
  theme?: 'dark' | 'light';
  /** extra sound-effect cues (scene index, seconds into the scene's voice timeline, file in public/sfx, volume) */
  sfx?: SfxCue[];
  pushFrames?: number;
};

/**
 * Builds a full film plus one composition per scene (Part1..N). The entry file must call registerRoot(buildFilm(cfg).Root), so a single part can be rendered and reviewed.
 * Scene changes are push slides (no crossfades). Every scene starts `pre` seconds before its voice.
 * Captions are an overlay in their own band; the chapter tracker and logo hide before the end card.
 */
export function buildFilm(cfg: FilmConfig) {
  const { scenes: SCENES, pre: PRE, tail: TAIL, theme = 'dark' } = cfg;
  const PUSH = cfg.pushFrames ?? 18;
  const V = Object.values(cfg.vo);
  const ground = theme === 'dark' ? C.ink : C.paper;
  const fg = theme === 'dark' ? C.paper : C.ink;
  const logo = theme === 'dark' ? 'growxq-logo-on-dark.svg' : 'growxq-logo-on-light.svg';
  const LEN = V.map((s, i) => Math.round((s.total + TAIL[i] + PRE[i]) * FPS));
  const START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
  const TOTAL = LEN.reduce((a, b) => a + b, 0);
  const voAt = (i: number) => START[i] + Math.round(PRE[i] * FPS);

  const Page: React.FC<{ i: number }> = ({ i }) => {
    const f = useCurrentFrame();
    const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
    const inP = i === 0 ? 1 : interpolate(f, [0, PUSH], [0, 1], ease);
    const outP = i === SCENES.length - 1 ? 0 : interpolate(f, [LEN[i], LEN[i] + PUSH], [0, 1], ease);
    const Scene = SCENES[i];
    const pre = Math.round(PRE[i] * FPS);
    return (
      <AbsoluteFill style={{ transform: `translateX(${1920 * (1 - inP - outP)}px)` }}>
        <Sequence from={pre}><Scene /></Sequence>
        {pre && f < pre ? <Freeze frame={0}><Scene /></Freeze> : null}
      </AbsoluteFill>
    );
  };

  const Chrome: React.FC = () => {
    const f = useCurrentFrame();
    const i = Math.max(0, START.filter((s) => s <= f).length - 1);
    const last = V[V.length - 1];
    const endStart = last.starts[last.starts.length - 1];
    const endP = interpolate(f, [voAt(V.length - 1) + (endStart - 0.5) * FPS, voAt(V.length - 1) + (endStart + 0.1) * FPS], [0, 1], clamp);
    if (endP >= 1) return null;
    const ch = cfg.chapters;
    return (
      <div style={{ opacity: 1 - endP }}>
        <Img src={staticFile(logo)} style={{ position: 'absolute', left: 80, top: 36, width: 170 }} />
        {ch ? (
          <div style={{ position: 'absolute', right: 80, top: 36, display: 'flex', gap: 14, fontFamily: sans, fontSize: 24, fontWeight: 600 }}>
            {ch.names.map((c, n) => {
              const on = n === ch.map[i];
              return <div key={c} style={{ padding: '10px 22px', borderRadius: 30, background: on ? C.green : 'transparent', color: on ? C.white : theme === 'dark' ? 'rgba(239,238,231,0.6)' : 'rgba(11,11,12,0.55)', border: `2px solid ${on ? C.green : theme === 'dark' ? 'rgba(239,238,231,0.28)' : 'rgba(11,11,12,0.25)'}` }}>{c}</div>;
            })}
          </div>
        ) : null}
      </div>
    );
  };

  type Cap = [number, number, string];
  const caps: Cap[][] = V.map((s) => s.text.flatMap((txt, k) => timeChunks(txt, s.starts[k], s.lens[k]) as Cap[]));

  const Captions: React.FC = () => {
    const sec = useCurrentFrame() / FPS;
    for (let i = 0; i < V.length; i++) {
      const rel = sec - voAt(i) / FPS;
      const cap = caps[i].find(([a, b]) => rel >= a - 0.02 && rel < b + 0.06);
      if (cap) {
        return (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 52, display: 'flex', justifyContent: 'center' }}>
            <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: theme === 'dark' ? C.ink : C.paper, background: theme === 'dark' ? C.paper : C.ink, borderRadius: 14, padding: '12px 28px', whiteSpace: 'nowrap' }}>{cap[2]}</div>
          </div>
        );
      }
    }
    return null;
  };

  const SFX: SfxCue[] = [];
  SCENES.forEach((_, i) => SFX.push([i, i === 0 ? 0.1 : -0.35, 'whoosh', 0.22]));
  SFX.push(...(cfg.sfx ?? []));

  const Film: React.FC<{ only?: number }> = ({ only }) => (
    <AbsoluteFill style={{ background: ground, color: fg }}>
      <Sequence from={only === undefined ? 0 : -START[only]}>
        {SCENES.map((_, i) => (
          <Sequence key={i} from={START[i]} durationInFrames={LEN[i] + PUSH}><Page i={i} /></Sequence>
        ))}
        <Chrome />
        <Captions />
        {V.map((_, i) => (<Sequence key={`vo${i}`} from={voAt(i)}><Audio src={staticFile(`vo/s${i + 1}.wav`)} /></Sequence>))}
        {SFX.map(([scene, sec, name, volume], i) => (
          <Sequence key={`sfx${i}`} from={voAt(scene) + Math.round(sec * FPS)} durationInFrames={FPS}><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>
        ))}
      </Sequence>
    </AbsoluteFill>
  );

  const Root: React.FC = () => (
    <>
      <Composition id="Film" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
      {SCENES.map((_, i) => (
        <Composition key={i} id={`Part${i + 1}`} component={Film} defaultProps={{ only: i }} durationInFrames={LEN[i]} fps={FPS} width={1920} height={1080} />
      ))}
    </>
  );
  return { Root, START, LEN, TOTAL, voAt };
}
