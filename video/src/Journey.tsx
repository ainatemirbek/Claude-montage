import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import tl from './timeline.json';
import {Sky, ShootingStar, Dune, DuneSpec, duneH, Haze, Goal, Sand, Crowd} from './Landscape';
import {Traveler} from './Traveler';
import {Sign} from './Sign';
import {clamp, lerp, smooth} from './util';

for (const [w, f] of [[200, 'Inter-ExtraLight'], [300, 'Inter-Light'], [400, 'Inter-Regular'], [500, 'Inter-Regular'], [600, 'Inter-SemiBold'], [700, 'Inter-Bold']] as const) {
  loadFont({family: 'InterK', url: staticFile(`fonts/${f}.otf`), weight: String(w)});
}

const FPS = 30;
const HERO_X = 380;
const HERO_SCALE = 1.08;
const GOLD = '#ffc94d';

const FAR: DuneSpec = {base: 1048, speed: 0.06, amps: [[18, 900, 0.3], [10, 430, 1.7], [5, 210, 2.2]], top: '#5b4793', bottom: '#382a66', rim: '#b0a2e8', rimOpacity: 0.45};
const MID: DuneSpec = {base: 1105, speed: 0.15, amps: [[30, 1100, 1.1], [14, 520, 0.4], [6, 260, 3]], top: '#47367c', bottom: '#2a1f52', rim: '#bcaef5', rimOpacity: 0.4};
const NEAR: DuneSpec = {base: 1190, speed: 0.34, amps: [[34, 1300, 2.0], [16, 610, 0.9], [6, 300, 1.4]], top: '#3a2b6a', bottom: '#1f1740', rim: '#cbbcff', rimOpacity: 0.35};
const GROUND: DuneSpec = {base: 1326, speed: 1, amps: [[9, 2600, 0.5], [4, 900, 1.2]], top: '#4c3a7c', bottom: '#1c1436', rim: '#ddd0ff', rimOpacity: 0.35};
const FORE: DuneSpec = {base: 1660, speed: 1.7, amps: [[38, 700, 0.2], [16, 330, 1.9]], top: '#231a44', bottom: '#0c0922', rim: '#9a8ad8', rimOpacity: 0.22};

type Cam = [number, number, number];
const L = tl.lines;
const stopT = L[5].start - 0.5;
// shot list: [start, end, from, to, glide(eased move from previous shot instead of a cut)]
const SHOTS: [number, number, Cam, Cam, boolean][] = [
  [0, 2.3, [410, 842, 2.75], [410, 850, 2.45], false],
  [2.3, L[1].start + 0.2, [410, 850, 2.45], [540, 985, 1.0], true],
  [L[1].start + 0.2, L[2].start, [540, 985, 1.0], [505, 1000, 1.12], false],
  [L[2].start, L[3].start, [440, 1040, 1.55], [455, 1030, 1.68], false],
  [L[3].start, L[4].start, [570, 1000, 1.06], [545, 990, 1.0], false],
  [L[4].start, stopT, [540, 930, 0.9], [540, 915, 0.84], false],
  [stopT, L[6].start - 0.3, [520, 1030, 1.65], [515, 1020, 1.72], false],
  [L[6].start - 0.3, L[8].start, [510, 960, 1.8], [505, 940, 1.9], false],
  [L[8].start, L[9].start, [470, 1000, 1.25], [482, 990, 1.36], false],
  [L[9].start, L[9].words[4].s, [430, 1050, 1.5], [445, 1045, 1.58], false],
  [L[9].words[4].s, tl.finalAt, [445, 1045, 1.58], [560, 990, 1.0], true],
  [tl.finalAt, tl.total + 1, [560, 990, 1.0], [640, 1010, 1.1], false],
];
const camAt = (t: number): Cam => {
  const sh = SHOTS.find((x) => t >= x[0] && t < x[1]) ?? SHOTS[SHOTS.length - 1];
  const u = clamp((t - sh[0]) / (sh[1] - sh[0]));
  const e = sh[4] ? easeInOutCubic(u) : u;
  return [lerp(sh[2][0], sh[3][0], e), lerp(sh[2][1], sh[3][1], e), lerp(sh[2][2], sh[3][2], e)];
};
const HB0 = L[5].start + 0.2, HBP = 60 / 62;
const beatAt = (t: number) => {
  if (t < HB0) return 0;
  const k = (t - HB0) % HBP;
  return Math.exp(-k * 9) + (k > 0.2 ? 0.7 * Math.exp(-(k - 0.2) * 9) : 0);
};

const at = (arr: number[], f: number) => arr[Math.max(0, Math.min(arr.length - 1, f))];
const easeInOutCubic = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

export const Journey: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const X = at(tl.X, frame);
  const s = at(tl.s, frame);
  const phase = at(tl.phase, frame);
  const posture = at(tl.posture, frame);
  const lost = at(tl.lost, frame);
  const lines = tl.lines;
  const finalAt = tl.finalAt;
  const total = tl.total;

  const warm = 0.85 * smooth(lines[9].start, finalAt + 1.2, t);
  const bloom = smooth(finalAt - 0.5, finalAt + 3, t);
  const prog = Math.pow(smooth(0, total, t), 1.6);

  const [cx, cy, cz] = camAt(t);
  const hx = 4 * Math.sin(t * 0.7), hy = 3 * Math.sin(t * 0.53 + 1);
  const crowdO = 1 - smooth(L[4].start, L[4].start + 2.5, t);
  const heart = smooth(L[5].start + 0.1, L[7].start, t) * (1 - 0.35 * smooth(L[8].start, L[8].end, t)) + 0.4 * smooth(L[9].start, tl.finalAt, t);
  const groundY = duneH(GROUND, HERO_X + X);
  const gx = lerp(772, 690, prog);
  const gy = lerp(1050, 1066, prog);

  return (
    <AbsoluteFill style={{backgroundColor: '#070720'}}>
      <Audio src={staticFile('soundtrack.wav')} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <g transform={`translate(${540 + hx} ${960 + hy}) scale(${cz}) translate(${-cx} ${-cy})`}>
          <g>
            <Sky t={t} drift={X} glow={bloom} />
            <ShootingStar t={t - 2.2} />
            <Dune d={FAR} X={X} id="far" />
            <Goal x={gx} y={gy} k={0.12 + 0.55 * prog + 0.35 * bloom} t={t} />
            <Haze y={1075} h={120} color="#b08ad0" o={0.28} />
            <Dune d={MID} X={X} id="mid" />
            <Haze y={1140} h={120} color="#9c7ac8" o={0.18} />
            <Dune d={NEAR} X={X} id="near" />
            <Crowd X={X} d={NEAR} o={crowdO} t={t} />
            <Haze y={1230} h={140} color="#8f6fc0" o={0.14} />
            <Dune d={GROUND} X={X} id="ground" />
            {tl.signs.map((sg) => {
              const sx = sg.wx - X;
              if (sx < -400 || sx > 1500) return null;
              return <g key={sg.n} opacity={smooth(150, 270, sx)}><Sign x={sx} y={duneH(GROUND, sx + X) + 6} n={sg.n} label={sg.label} t={t} lit={1} /></g>;
            })}
            <g transform={`translate(${HERO_X} ${groundY + 3}) scale(${HERO_SCALE})`}>
              <Traveler phase={phase} s={s} posture={posture} lost={lost} warm={warm} t={t} strings={tl.strings} heart={heart} beat={beatAt(t)} />
            </g>
            <Sand t={t} X={X} />
            <Dune d={FORE} X={X} id="fore" />
          </g>
        </g>
        {/* warm bloom from the goal */}
        <defs>
          <radialGradient id="bloom" cx={gx / 1080} cy={gy / 1920} r="0.75">
            <stop offset="0" stopColor="#ffcf86" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#ff9f5a" stopOpacity="0.12" />
            <stop offset="1" stopColor="#ff9f5a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#02010c" stopOpacity="0.7" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#bloom)" opacity={0.15 + 0.6 * bloom} />
        <rect width={1080} height={1920} fill="url(#vig)" />
      </svg>
      <Img src={staticFile(`grain/g${frame % 6}.png`)} style={{position: 'absolute', width: 1080, height: 1920, opacity: 0.08, mixBlendMode: 'overlay'}} />
      <HookText t={t} />
      <Title t={t} />
      <FinalCard t={t} />
      <CTA t={t} />
      <Subtitles t={t} />
      {/* fade in / out */}
      <AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(1 - t / 0.35, smooth(total - 0.9, total, t))}} />
    </AbsoluteFill>
  );
};

const Title: React.FC<{t: number}> = ({t}) => {
  const o = smooth(4.4, 5.4, t);
  return (
    <div style={{position: 'absolute', top: 200, left: 90, right: 90, textAlign: 'center', opacity: o,
      fontFamily: 'InterK', fontWeight: 200, color: '#efe9ff', fontSize: 40, lineHeight: 1.35,
      letterSpacing: '0.2em', textShadow: '0 0 18px rgba(150,120,255,0.45)', transform: `translateY(${(1 - o) * 10}px)`}}>
      <div>БӘРІНЕ ҰНАУҒА ТЫРЫСЫП,</div>
      <div>ӨЗІҢДІ ЖОҒАЛТЫП АЛМА</div>
      <div style={{margin: '18px auto 0', width: 120 * o, height: 1, background: 'linear-gradient(90deg, transparent, #ffd27a, transparent)'}} />
    </div>
  );
};

const HookText: React.FC<{t: number}> = ({t}) => {
  const w = L[0].words;
  if (t > 4.9) return null;
  const word = (i: number, txt: string, color: string) => {
    const a = smooth(w[i].s - 0.08, w[i].s + 0.22, t);
    return (
      <span style={{display: 'inline-block', opacity: a, color, transform: `translateY(${(1 - a) * 14}px) scale(${1.12 - 0.12 * a})`,
        textShadow: color === GOLD ? '0 0 30px rgba(255,190,80,0.7)' : '0 0 24px rgba(140,110,255,0.6)', margin: '0 12px'}}>{txt}</span>
    );
  };
  const out1 = 1 - smooth(w[3].s - 0.35, w[3].s - 0.05, t);
  const out2 = 1 - smooth(4.4, 4.9, t);
  const base: React.CSSProperties = {position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', fontFamily: 'InterK', lineHeight: 1.15};
  return (
    <>
      {out1 > 0 ? (
        <div style={{...base, opacity: out1, fontWeight: 300, fontSize: 78, color: '#fff'}}>
          <div>{word(0, 'Бәрінің', '#fff')}</div>
          <div>{word(1, 'көңілінен', '#fff')}{word(2, 'шықтың.', '#fff')}</div>
        </div>
      ) : null}
      {t > w[3].s - 0.1 ? (
        <div style={{...base, opacity: out2, fontWeight: 300, fontSize: 82}}>
          <div>{word(3, 'Ал', '#fff')}{word(4, 'өзің', '#fff')}</div>
          <div style={{fontWeight: 600}}>{word(5, 'бақыттысың', GOLD)}{word(6, 'ба?', GOLD)}</div>
        </div>
      ) : null}
    </>
  );
};

const FinalCard: React.FC<{t: number}> = ({t}) => {
  const a = smooth(tl.finalAt, tl.finalAt + 1.4, t);
  if (a <= 0) return null;
  return (
    <div style={{position: 'absolute', top: 470, left: 80, right: 80, textAlign: 'center', opacity: a,
      transform: `translateY(${(1 - a) * 18}px)`, fontFamily: 'InterK'}}>
      <div style={{fontWeight: 300, fontSize: 66, lineHeight: 1.22, color: '#fff3d6',
        textShadow: '0 0 28px rgba(255,190,100,0.65), 0 2px 8px rgba(0,0,0,0.6)'}}>
        Ең басты көңіл —<br />
        <span style={{color: GOLD, fontWeight: 400}}>өз көңілің.</span>
      </div>
    </div>
  );
};

const BookmarkIcon = () => (
  <svg width={30} height={36} viewBox="0 0 30 36"><path d="M4 2 H26 V34 L15 25 L4 34 Z" fill="none" stroke={GOLD} strokeWidth={3} strokeLinejoin="round" /></svg>
);
const SendIcon = () => (
  <svg width={36} height={34} viewBox="0 0 36 34"><path d="M2 16 L34 2 L24 32 L17 20 Z M17 20 L34 2" fill="none" stroke={GOLD} strokeWidth={3} strokeLinejoin="round" /></svg>
);

const CTA: React.FC<{t: number}> = ({t}) => {
  const L = tl.lines[10];
  const a1 = smooth(tl.ctaAt, tl.ctaAt + 0.7, t);
  const a2 = smooth(L.words[2].s - 0.3, L.words[2].s + 0.4, t);
  if (a1 <= 0) return null;
  const on1 = t >= L.words[0].s - 0.1 && t < L.words[2].s - 0.1;
  const on2 = t >= L.words[2].s - 0.1 && t < L.words[3].e + 0.4;
  const pill = (a: number, on: boolean): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', gap: 16, padding: '20px 34px', borderRadius: 60,
    background: on ? 'rgba(60,36,10,0.78)' : 'rgba(10,8,30,0.72)',
    border: `2px solid ${on ? GOLD : 'rgba(255,201,77,0.55)'}`,
    boxShadow: on ? '0 0 30px rgba(255,190,90,0.45)' : '0 0 12px rgba(0,0,0,0.4)',
    opacity: a, transform: `translateY(${(1 - a) * 16}px) scale(${on ? 1.04 : 1})`,
    color: '#fff6e0', fontFamily: 'InterK', fontWeight: 600, fontSize: 38, whiteSpace: 'nowrap',
  });
  return (
    <div style={{position: 'absolute', top: 680, left: 60, right: 60, display: 'flex', justifyContent: 'center', gap: 28}}>
      <div style={pill(a1, on1)}><BookmarkIcon />Сақтап қой</div>
      <div style={pill(a2, on2)}><SendIcon />Досыңа жібер</div>
    </div>
  );
};

const Subtitles: React.FC<{t: number}> = ({t}) => {
  const ch = tl.subs.find((c) => t >= c.s && t < c.e);
  if (!ch) return null;
  const fade = Math.min(smooth(ch.s, ch.s + 0.12, t), 1 - smooth(ch.e - 0.1, ch.e, t));
  const text = ch.words.map((w) => w.w).join(' ');
  const fs = Math.min(56, 860 / (text.length * 0.6));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 1920 - 1560, display: 'flex', justifyContent: 'center', opacity: fade}}>
      <div style={{background: 'rgba(0,0,0,0.78)', borderRadius: 20, padding: '14px 32px 16px', whiteSpace: 'nowrap',
        fontFamily: 'InterK', fontWeight: 600, fontSize: fs, lineHeight: 1.2, color: '#ffffff', maxWidth: 960}}>
        {ch.words.map((w, i) => {
          const next = ch.words[i + 1];
          const active = t >= w.s - 0.03 && (!next || t < next.s - 0.03);
          return (
            <span key={i} style={{color: active ? GOLD : '#ffffff', textShadow: active ? '0 0 16px rgba(255,201,77,0.55)' : 'none'}}>
              {w.w}{i < ch.words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};
