import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import D from './v3.json';
import {Sky3, Dune3, DSpec, dH, Hero, HEART, Eyes, Dust, Goal3, mixc} from './World';
import {Sign} from '../Sign';
import {clamp, lerp, smooth, mulberry} from '../util';

for (const [w, f] of [[200, 'Inter-ExtraLight'], [300, 'Inter-Light'], [400, 'Inter-Regular'], [500, 'Inter-Regular'], [600, 'Inter-SemiBold'], [700, 'Inter-Bold'], [800, 'Inter-Bold']] as const) {
  loadFont({family: 'InterK', url: staticFile(`fonts/${f}.otf`), weight: String(w)});
}

const FPS = 30;
const GOLD = '#ffc94d';
const K = D.W as Record<string, number>;
const KE = D.WE as Record<string, number>;
const SC = Object.fromEntries(D.scenes.map((s) => [s.id, s])) as Record<string, {id: string; s: number; e: number}>;
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eo = (u: number) => 1 - Math.pow(1 - clamp(u), 3);

// walking kinematics (must match the Traveler gait)
const cadOf = (s: number) => (0.55 + 0.45 * s) / 1.28;
const vOf = (s: number) => (2 * 232 * Math.sin((21 * Math.PI * s) / 180)) / (0.6 / cadOf(s));
const walkAt = (lt: number, s: number) => ({phase: (0.1 + lt * cadOf(s)) % 1, X: lt * vOf(s)});

// dune palettes
const far = (base: number, warm = 0): DSpec => ({base, amps: [[22, 950, 0.3], [10, 420, 1.7]], top: mixc('#4a3784', '#7a4a6a', warm), bottom: mixc('#2a1d55', '#3a2040', warm), rim: '#c7b8ff', rimO: 0.5});
const mid = (base: number, warm = 0): DSpec => ({base, amps: [[34, 1200, 1.1], [14, 520, 0.4]], top: mixc('#2c2058', '#4a2a48', warm), bottom: '#140e30', rim: '#d6c9ff', rimO: 0.45});
const near = (base: number): DSpec => ({base, amps: [[10, 2600, 0.5], [5, 900, 1.2]], top: '#1a1236', bottom: '#08061a', rim: '#e4dbff', rimO: 0.55});
const fore = (base: number): DSpec => ({base, amps: [[46, 760, 0.2], [18, 330, 1.9]], top: '#0d0920', bottom: '#040310', rim: '#8f7fd0', rimO: 0.3});

const Cam: React.FC<{x: number; y: number; z: number; children: React.ReactNode}> = ({x, y, z, children}) => (
  <g transform={`translate(540 960) scale(${z}) translate(${-x} ${-y})`}>{children}</g>
);

const beatAt = (t: number) => {
  const t0 = K['Тыңда'] - 0.25, P = 60 / 64;
  if (t < t0) return 0;
  const k = (t - t0) % P;
  return Math.exp(-k * 9) + (k > 0.2 ? 0.7 * Math.exp(-(k - 0.2) * 9) : 0);
};

// ================= scenes =================
const SceneA: React.FC<{t: number}> = ({t}) => {
  const u = ease(clamp(t / SC.A.e));
  const sc = lerp(3.1, 2.25, u);
  const moon = {x: 545, y: 1020, r: lerp(500, 440, u) * lerp(0.92, 1, eo(t / 0.9))};
  return (
    <g>
      <Sky3 t={t} moon={moon} moonO={eo(t / 0.7)} rays={1.4} />
      <Dust t={t} o={0.7} />
      <Hero id="A" x={lerp(470, 455, u)} y={960 + 480 * sc - 30} sc={sc} t={t} phase={0.1} s={0} posture={0.05} rimW={1.4 / sc * 2} />
      <Dune3 d={fore(1760)} off={t * 20} id="aF" />
    </g>
  );
};

const SceneB: React.FC<{t: number}> = ({t}) => {
  const lt = t - SC.B.s, len = SC.B.e - SC.B.s;
  const s = D.walk.B, w = walkAt(lt, s), hs = 1.15, X = w.X * hs;
  const signX = 760 - (X - walkAt(len * 0.45, s).X * hs);
  const gy = (x: number) => dH(near(1340), x + X);
  return (
    <Cam x={540} y={lerp(1180, 1160, lt / len)} z={lerp(1.0, 1.08, lt / len)}>
      <Sky3 t={t} moon={{x: 640, y: 1150, r: 420}} rays={1.1} />
      <Dune3 d={far(1225)} off={X * 0.08} id="bA" />
      <Eyes t={t} n={lerp(0, 7, smooth(0.2, len, lt))} y0={1262} y1={1300} size={0.7} />
      <Dune3 d={mid(1285)} off={X * 0.25} id="bB" />
      <Dune3 d={near(1340)} off={X} id="bC" />
      <g transform={`translate(${signX} ${gy(signX) + 4}) scale(0.82)`}><Sign x={0} y={0} n={1} label="КҮТУЛЕР" t={t} lit={1} /></g>
      <Hero id="B" x={440} y={gy(440) + 2} sc={hs} t={t} phase={w.phase} s={s} posture={0.1} />
      <Dust t={t} o={0.6} />
      <Dune3 d={fore(1700)} off={X * 1.8} id="bF" blur={4} />
    </Cam>
  );
};

const ECHO = (() => {
  const r = mulberry(1212);
  return Array.from({length: 16}, (_, i) => ({x: 120 + r() * 840, y: 430 + r() * 560, s: 40 + r() * 80, d: i * 0.17 + r() * 0.1, rot: (r() - 0.5) * 16}));
})();
const SceneC: React.FC<{t: number}> = ({t}) => {
  const lt = t - SC.C.s, len = SC.C.e - SC.C.s;
  const s = D.walk.C, w = walkAt(lt, s), hs = 1.55, X = w.X * hs;
  const signX = 800 - (X - walkAt(len * 0.4, s).X * hs);
  const gy = (x: number) => dH(near(1390), x + X);
  return (
    <Cam x={lerp(520, 560, lt / len)} y={1060} z={lerp(1.12, 1.0, ease(clamp(lt / len)))}>
      <Sky3 t={t} moon={{x: 700, y: 980, r: 380}} rays={1} />
      <Dune3 d={far(1250)} off={X * 0.1} id="cA" />
      <Eyes t={t} n={lerp(7, 16, smooth(0, len, lt))} y0={1270} y1={1330} size={0.8} />
      <Dune3 d={mid(1310)} off={X * 0.3} id="cB" />
      <Dune3 d={near(1390)} off={X} id="cC" />
      <g transform={`translate(${signX} ${gy(signX) + 4}) scale(0.9)`}><Sign x={0} y={0} n={2} label="«ИӘ» ДЕУ" t={t} lit={1} /></g>
      <Hero id="C" x={420} y={gy(420) + 2} sc={hs} t={t} phase={w.phase} s={s} posture={0.05} />
      <Dust t={t} o={0.6} />
      <Dune3 d={fore(1760)} off={X * 1.8} id="cF" blur={5} />
    </Cam>
  );
};
const EchoYes: React.FC<{t: number}> = ({t}) => {
  if (t < SC.C.s || t > SC.C.e + 0.2) return null;
  const t0 = K['«иә»'] - 0.05;
  const no = K['«жоқ»'];
  return (
    <>
      {ECHO.map((e, i) => {
        const lt = t - t0 - e.d;
        if (lt < 0 || lt > 2.6) return null;
        const a = clamp(lt / 0.2) * clamp((2.6 - lt) / 1.2);
        return (
          <div key={i} style={{position: 'absolute', left: e.x - 200, width: 400, top: e.y - lt * 40, textAlign: 'center', fontFamily: 'InterK', fontWeight: 600,
            fontSize: e.s, color: '#efe6ff', opacity: a * 0.75, transform: `rotate(${e.rot}deg) scale(${1 + lt * 0.08})`, textShadow: '0 0 20px rgba(170,140,255,0.8)'}}>иә</div>
        );
      })}
      {t > no - 0.05 && t < no + 1.6 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: 'InterK', fontWeight: 700, fontSize: 64, color: GOLD,
          opacity: clamp((t - no + 0.05) / 0.15) * clamp((no + 1.6 - t) / 1.2),
          transform: `scale(${lerp(1.1, 0.35, eo((t - no) / 1.4))})`, filter: `blur(${clamp((t - no - 0.3) / 1.2) * 6}px)`, textShadow: '0 0 24px rgba(255,190,80,0.8)'}}>жоқ</div>
      ) : null}
    </>
  );
};

const SceneD: React.FC<{t: number}> = ({t}) => {
  const lt = t - SC.D.s, len = SC.D.e - SC.D.s;
  const s = D.walk.D, w = walkAt(lt, s), hs = 1.75, X = w.X * hs;
  const gy = (x: number) => dH(near(1405), x + X);
  const signX = 860 - (X - walkAt(len * 0.35, s).X * hs) * 0.3;
  return (
    <g>
      <Cam x={lerp(470, 520, lt / len)} y={lerp(1000, 1040, lt / len)} z={lerp(1.0, 1.1, lt / len)}>
        <Sky3 t={t} moon={{x: 760, y: 820, r: 300}} rays={0.7} />
        <Dune3 d={far(1240)} off={X * 0.1} id="dA" />
        <Dune3 d={mid(1300)} off={X * 0.3} id="dB" />
        <g transform={`translate(${signX} ${dH(mid(1300), signX + X * 0.3) + 4}) scale(0.62)`}><Sign x={0} y={0} n={3} label="ҮНСІЗДІК" t={t} lit={1} /></g>
        <Eyes t={t} n={lerp(16, 30, smooth(0, len * 0.6, lt))} y0={1270} y1={1380} size={1} />
        <Dune3 d={near(1405)} off={X} id="dC" />
        <Hero id="D" x={330} y={gy(330) + 2} sc={hs} t={t} phase={w.phase} s={s} posture={0} />
        <Dust t={t} o={0.4} wind={0.6} />
        <Dune3 d={fore(1790)} off={X * 1.8} id="dF" blur={5} />
      </Cam>
      {/* the voice drains out of the frame: cold desaturation */}
      <rect width={1080} height={1920} fill="#1a2a50" opacity={0.28 * smooth(K['Дауысың'], KE['өшеді'], t)} style={{mixBlendMode: 'color'}} />
    </g>
  );
};
const VoiceFade: React.FC<{t: number}> = ({t}) => {
  if (t < SC.D.s || t > SC.D.e) return null;
  const a = K['Дауысың'] - 0.1, b = KE['өшеді'];
  const letters = 'ДАУЫС'.split('');
  const appear = clamp((t - a) / 0.35);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontFamily: 'InterK', fontWeight: 200, fontSize: 150, letterSpacing: '0.12em', color: '#f2ecff'}}>
      {letters.map((c, i) => {
        const tt = a + 0.5 + (i / letters.length) * (b - a - 0.4);
        const g = clamp((t - tt) / 0.9);
        return (
          <span key={i} style={{display: 'inline-block', opacity: appear * (1 - g) * 0.9, filter: `blur(${g * 14}px)`,
            transform: `translate(${-g * 120}px, ${-g * 60}px) scale(${1 + g * 0.4})`, textShadow: '0 0 30px rgba(170,150,255,0.7)'}}>{c}</span>
        );
      })}
    </div>
  );
};

const SceneE: React.FC<{t: number}> = ({t}) => {
  const lt = t - SC.E.s, len = SC.E.e - SC.E.s;
  const s0 = D.walk.E, stopAt = K['бірақ'] - SC.E.s;
  const lw = Math.min(lt, stopAt) + Math.max(0, lt - stopAt) * 0; // walk until "бірақ", then stand
  const w = walkAt(lw, s0), hs = 1.0, X = w.X * hs;
  const sAmp = lt < stopAt - 0.6 ? s0 : s0 * clamp((stopAt - lt) / 0.6);
  const ecl = smooth(K['бәріне'] ?? K['бірақ'] - 1.3, SC.E.e, t);
  const dis = smooth(K['бірақ'] + 0.1, KE['жоғалттың'] + 0.9, t);
  const eyesGone = smooth(K['бірақ'] - 0.2, KE['жоғалттың'], t);
  const gy = (x: number) => dH(near(1330), x + X);
  return (
    <Cam x={540} y={lerp(1080, 1040, lt / len)} z={lerp(1.18, 1.02, ease(clamp(lt / len)))}>
      <Sky3 t={t} moon={{x: 560, y: 1010, r: 470}} eclipse={ecl * 0.86} rays={1} dark={0.35 * ecl} />
      <Dune3 d={far(1225)} off={X * 0.1} id="eA" />
      <Eyes t={t} n={34} y0={1235} y1={1300} size={0.7} gone={eyesGone} />
      <Dune3 d={mid(1270)} off={X * 0.3} id="eB" />
      <Dune3 d={near(1330)} off={X} id="eC" />
      <g transform={`translate(${720 - X * 0.0} ${gy(720) + 4}) scale(0.7)`}><Sign x={0} y={0} n={4} label="ЖОҒАЛУ" t={t} lit={1 - 0.6 * dis} /></g>
      <Hero id="E" x={430} y={gy(430) + 2} sc={hs} t={t} phase={w.phase} s={sAmp} posture={0} dissolve={dis} />
      <Dust t={t} o={0.6} wind={1 + 2 * dis} />
      <Dune3 d={fore(1700)} off={X * 1.8} id="eF" blur={4} />
    </Cam>
  );
};

const SceneF: React.FC<{t: number}> = ({t}) => {
  const lt = t - SC.F.s, len = SC.F.e - SC.F.s;
  const hs = 1.35, hx = 430, hy = 1372;
  const signLit = smooth(K['Тоқта'] + 0.05, K['Тоқта'] + 0.35, t);
  const heart = smooth(K['Тыңда'] - 0.3, K['Тыңда'] + 0.5, t);
  const a0 = K['Өз'] - 0.1, aDur = KE['есті'] - a0 + 0.4;
  const dis = 1 - smooth(a0 + 0.3, a0 + aDur, t);
  const hxw = hx + HEART[0] * hs, hyw = hy + HEART[1] * hs;
  const z = lerp(1.0, 1.32, ease(clamp(lt / len)));
  return (
    <Cam x={lerp(560, hxw + 60, ease(clamp(lt / len)))} y={lerp(1060, hyw + 120, ease(clamp(lt / len)))} z={z}>
      <Sky3 t={t} moon={{x: 600, y: 960, r: 430}} eclipse={1} dark={0.85} rays={0} />
      <Dune3 d={{...far(1235), top: '#120c26', bottom: '#07051a', rimO: 0.25}} off={0} id="fA" />
      <Dune3 d={{...mid(1290), top: '#0b0820', bottom: '#050412', rimO: 0.2}} off={0} id="fB" />
      <Dune3 d={{...near(1380), top: '#0a0718', rimO: 0.25}} off={0} id="fC" />
      <g opacity={0.25 + 0.75 * signLit}><g transform={`translate(760 ${dH(near(1380), 760) + 4}) scale(0.85)`}><Sign x={0} y={0} n={5} label="ТОҚТАУ" t={t} lit={signLit} /></g></g>
      <Hero id="F" x={hx} y={dH(near(1380), hx) + 2} sc={hs} t={t} phase={0.1} s={0} posture={smooth(K['Өз'], KE['есті'], t)} dissolve={dis}
        assemble={{t0: a0, dur: aDur, from: HEART}} rim={mixc('#cdbbff', '#ffcf7a', smooth(K['Өз'], KE['есті'], t))} heart={heart} beat={beatAt(t)} />
      <Dust t={t} o={0.35 * heart} wind={0.2} color="#ffd98a" />
    </Cam>
  );
};

const SceneG: React.FC<{t: number}> = ({t}) => {
  const lt = t - SC.G.s, len = SC.G.e - SC.G.s;
  const hs = 1.35, hx = 430;
  const ecl = 1 - eo(lt / 0.9);
  const ring = eo(lt / 1.2);
  const gy = dH(near(1380), hx);
  const bnd = smooth(K['Бұл'] - 0.1, K['құрметтеу'] + 0.4, t);
  return (
    <Cam x={540} y={lerp(1060, 1020, ease(clamp(lt / len)))} z={lerp(1.28, 1.05, ease(clamp(lt / len)))}>
      <Sky3 t={t} moon={{x: 600, y: 960, r: 430}} eclipse={ecl} dark={0.85 * ecl} rays={1.5 * (1 - ecl)} />
      <Dune3 d={far(1235)} off={lt * 6} id="gA" />
      <Dune3 d={mid(1290)} off={lt * 14} id="gB" />
      <Dune3 d={near(1380)} off={0} id="gC" />
      <g transform={`translate(800 ${dH(near(1380), 800) + 4}) scale(0.85)`}><Sign x={0} y={0} n={6} label="ШЕКАРА" t={t} lit={1} /></g>
      {/* boundary: a ring of light drawn on the sand around her */}
      <ellipse cx={hx + 10} cy={gy + 6} rx={230} ry={34} fill="none" stroke="#ffd98a" strokeWidth={4} strokeDasharray={`${bnd * 1500} 1500`} opacity={0.9}
        style={{filter: 'drop-shadow(0 0 10px #ffb84d)'}} />
      <Hero id="G" x={hx} y={gy + 2} sc={hs} t={t} phase={0.1} s={0} posture={1} rim="#ffd27a" rimW={1.2} heart={0.6} beat={beatAt(t) * 0.6} />
      {/* shockwave from the heart */}
      <circle cx={hx + HEART[0] * hs} cy={gy + HEART[1] * hs} r={40 + 1500 * ring} fill="none" stroke="#fff0c8" strokeWidth={30 * (1 - ring) + 2} opacity={1 - ring} />
      <Dust t={t} o={0.7} wind={1.5} color="#ffe2a8" />
    </Cam>
  );
};
const NoText: React.FC<{t: number}> = ({t}) => {
  const a = SC.G.s;
  if (t < a - 0.05 || t > a + 2.2) return null;
  const u = clamp((t - a) / 0.35);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: 'InterK', fontWeight: 800, fontSize: 210, letterSpacing: '0.08em',
      color: GOLD, opacity: u * clamp((a + 2.2 - t) / 0.6), transform: `scale(${lerp(1.35, 1, eo(u))})`, textShadow: '0 4px 18px rgba(20,8,40,0.95), 0 0 6px rgba(20,8,40,0.9), 0 0 60px rgba(255,190,80,0.8)', WebkitTextStroke: '2px rgba(60,30,10,0.8)'}}>ЖОҚ</div>
  );
};

const SceneH: React.FC<{t: number}> = ({t}) => {
  const lt = t - SC.H.s, len = SC.H.e - SC.H.s;
  const s = D.walk.H, w = walkAt(lt, s), hs = 1.45, X = w.X * hs;
  const gy = (x: number) => dH(near(1390), x + X);
  const signX = 760 - (X - walkAt(len * 0.4, s).X * hs);
  const warm = smooth(SC.H.s, SC.H.e + 2, t);
  return (
    <Cam x={lerp(520, 560, lt / len)} y={lerp(1080, 1060, lt / len)} z={lerp(1.08, 1.18, lt / len)}>
      <Sky3 t={t} moon={{x: 230, y: 560, r: 170}} rays={0.6} warm={warm * 0.6} />
      <Goal3 x={820} y={1215} k={0.15 + 0.35 * smooth(SC.H.s, SC.H.e, t)} t={t} />
      <Dune3 d={far(1235, warm)} off={X * 0.12} id="hA" />
      <Dune3 d={mid(1300, warm)} off={X * 0.35} id="hB" />
      <Dune3 d={near(1390)} off={X} id="hC" />
      <g transform={`translate(${signX} ${gy(signX) + 4}) scale(0.9)`}><Sign x={0} y={0} n={7} label="АДАЛДЫҚ" t={t} lit={1} /></g>
      <Hero id="H" x={400} y={gy(400) + 2} sc={hs} t={t} phase={w.phase} s={s} posture={1} rim={mixc('#d9c8ff', '#ffc978', warm)} heart={0.45} beat={0.3} />
      <Dust t={t} o={0.7} wind={2} color="#ffe6b8" />
      <Dune3 d={fore(1730)} off={X * 2.2} id="hF" blur={7} />
    </Cam>
  );
};

const SceneI: React.FC<{t: number}> = ({t}) => {
  const lt = t - SC.I.s, len = SC.I.e - SC.I.s;
  const hs = 1.2, hx = 360;
  const gy = dH(near(1360), hx);
  const k = 0.5 + 0.5 * eo(lt / 3);
  return (
    <Cam x={lerp(600, 560, ease(clamp(lt / len)))} y={lerp(1060, 1000, ease(clamp(lt / len)))} z={lerp(1.2, 1.0, ease(clamp(lt / 6)))}>
      <Sky3 t={t} moon={{x: 170, y: 1040, r: 120}} rays={0.4} warm={0.75} />
      <Goal3 x={760} y={1200} k={k} t={t} />
      <Dune3 d={far(1225, 0.8)} off={lt * 4} id="iA" />
      <Dune3 d={mid(1290, 0.8)} off={lt * 8} id="iB" />
      <Dune3 d={near(1360)} off={0} id="iC" />
      <Hero id="I" x={hx} y={gy + 2} sc={hs} t={t} phase={0.1} s={0} posture={1} rim="#ffcf7a" rimW={1.3} heart={0.8} beat={0.25 + 0.25 * Math.sin(t * 3)} />
      <Dust t={t} o={0.8} wind={0.5} color="#ffe6b8" />
    </Cam>
  );
};

// ================= overlays =================
const HookText: React.FC<{t: number}> = ({t}) => {
  if (t > SC.A.e + 0.1) return null;
  const ws = D.words;
  const word = (i: number, color: string, big = false) => {
    const a = smooth(ws[i].s - 0.08, ws[i].s + 0.2, t);
    return (
      <span style={{display: 'inline-block', margin: '0 12px', opacity: a, color, transform: `translateY(${(1 - a) * 16}px) scale(${1.15 - 0.15 * a})`,
        filter: `blur(${(1 - a) * 8}px)`, textShadow: color === GOLD ? '0 0 34px rgba(255,190,80,0.8)' : '0 0 26px rgba(150,120,255,0.7)', fontWeight: big ? 700 : 300}}>
        {ws[i].w.replace('...', '').replace('?', '')}{i === 6 ? '?' : ''}
      </span>
    );
  };
  const out1 = 1 - smooth(K['Ал'] - 0.35, K['Ал'] - 0.05, t);
  const out2 = 1 - smooth(SC.A.e - 0.4, SC.A.e, t);
  const base: React.CSSProperties = {position: 'absolute', left: 50, right: 50, top: 240, textAlign: 'center', fontFamily: 'InterK', lineHeight: 1.12};
  return (
    <>
      {out1 > 0 ? (
        <div style={{...base, opacity: out1, fontSize: 84, color: '#fff'}}>
          <div>{word(0, '#fff')}</div><div>{word(1, '#fff')}{word(2, '#fff')}</div>
        </div>
      ) : null}
      {t > K['Ал'] - 0.1 ? (
        <div style={{...base, opacity: out2, fontSize: 88}}>
          <div>{word(3, '#fff')}{word(4, '#fff')}</div>
          <div style={{fontSize: 96}}>{word(5, GOLD, true)}{word(6, GOLD, true)}</div>
        </div>
      ) : null}
    </>
  );
};

const Title: React.FC<{t: number}> = ({t}) => {
  const o = smooth(SC.B.s + 0.1, SC.B.s + 0.9, t) * (1 - 0.6 * smooth(SC.G.s - 0.05, SC.G.s + 0.1, t) * (1 - smooth(SC.G.s + 2.2, SC.G.s + 2.8, t)));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', top: 190, left: 90, right: 90, textAlign: 'center', opacity: o, fontFamily: 'InterK', fontWeight: 300, color: '#f2edff',
      fontSize: 38, lineHeight: 1.4, letterSpacing: '0.22em', textShadow: '0 0 16px rgba(0,0,0,0.9), 0 0 24px rgba(150,120,255,0.5)'}}>
      <div>БӘРІНЕ ҰНАУҒА ТЫРЫСЫП,</div>
      <div>ӨЗІҢДІ ЖОҒАЛТЫП АЛМА</div>
      <div style={{margin: '16px auto 0', width: 140, height: 1.5, background: 'linear-gradient(90deg, transparent, #ffd27a, transparent)'}} />
    </div>
  );
};

const FinalCard: React.FC<{t: number}> = ({t}) => {
  const a = smooth(SC.I.s + 0.3, SC.I.s + 1.5, t);
  if (a <= 0) return null;
  return (
    <div style={{position: 'absolute', top: 430, left: 70, right: 70, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 20}px)`, fontFamily: 'InterK',
      fontWeight: 300, fontSize: 70, lineHeight: 1.2, color: '#fff4dc', textShadow: '0 0 30px rgba(255,170,80,0.7), 0 2px 10px rgba(0,0,0,0.8)'}}>
      Ең басты көңіл —<br /><span style={{color: GOLD, fontWeight: 600}}>өз көңілің.</span>
    </div>
  );
};

const CTA: React.FC<{t: number}> = ({t}) => {
  const a1 = smooth(K['Сақтап'] - 0.4, K['Сақтап'] + 0.2, t);
  const a2 = smooth(K['Досыңа'] - 0.3, K['Досыңа'] + 0.3, t);
  if (a1 <= 0) return null;
  const on1 = t >= K['Сақтап'] - 0.1 && t < K['Досыңа'] - 0.1;
  const on2 = t >= K['Досыңа'] - 0.1;
  const pill = (a: number, on: boolean): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', gap: 16, padding: '22px 34px', borderRadius: 60, whiteSpace: 'nowrap',
    background: on ? 'rgba(70,40,10,0.82)' : 'rgba(12,8,30,0.75)', border: `2px solid ${on ? GOLD : 'rgba(255,201,77,0.5)'}`,
    boxShadow: on ? '0 0 36px rgba(255,190,90,0.55)' : '0 0 12px rgba(0,0,0,0.5)', opacity: a,
    transform: `translateY(${(1 - a) * 24}px) scale(${on ? 1.05 : 1})`, color: '#fff6e0', fontFamily: 'InterK', fontWeight: 600, fontSize: 40,
  });
  return (
    <div style={{position: 'absolute', top: 1600, left: 50, right: 50, display: 'flex', justifyContent: 'center', gap: 26}}>
      <div style={pill(a1, on1)}>
        <svg width={30} height={36} viewBox="0 0 30 36"><path d="M4 2 H26 V34 L15 25 L4 34 Z" fill="none" stroke={GOLD} strokeWidth={3} strokeLinejoin="round" /></svg>Сақтап қой
      </div>
      <div style={pill(a2, on2)}>
        <svg width={36} height={34} viewBox="0 0 36 34"><path d="M2 16 L34 2 L24 32 L17 20 Z M17 20 L34 2" fill="none" stroke={GOLD} strokeWidth={3} strokeLinejoin="round" /></svg>Досыңа жібер
      </div>
    </div>
  );
};

const Subtitles: React.FC<{t: number}> = ({t}) => {
  const ch = D.subs.find((c) => t >= c.s && t < c.e);
  if (!ch) return null;
  const fade = Math.min(smooth(ch.s, ch.s + 0.1, t), 1 - smooth(ch.e - 0.1, ch.e, t));
  const text = ch.words.map((w) => w.w).join(' ');
  const fs = Math.min(58, 880 / (text.length * 0.6));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 1920 - 1560, display: 'flex', justifyContent: 'center', opacity: fade,
      transform: `translateY(${(1 - fade) * 8}px)`}}>
      <div style={{background: 'rgba(0,0,0,0.8)', borderRadius: 20, padding: '14px 32px 16px', whiteSpace: 'nowrap', fontFamily: 'InterK', fontWeight: 600,
        fontSize: fs, lineHeight: 1.2, color: '#fff'}}>
        {ch.words.map((w, i) => {
          const next = ch.words[i + 1];
          const active = t >= w.s - 0.03 && (!next || t < next.s - 0.03);
          return (
            <span key={i} style={{color: active ? GOLD : '#fff', textShadow: active ? '0 0 16px rgba(255,201,77,0.6)' : 'none'}}>
              {w.w}{i < ch.words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// light flash on cuts
const Flash: React.FC<{t: number}> = ({t}) => {
  let o = 0;
  for (const s of D.scenes) {
    if (s.id === 'A' || s.id === 'F') continue;
    const k = s.id === 'G' ? 0.85 : 0.28;
    const d = t - s.s;
    if (d > -0.07 && d < 0.4) o = Math.max(o, k * (d < 0 ? (d + 0.07) / 0.07 : Math.exp(-d * 9)));
  }
  return o > 0 ? <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #fff4dc 0%, #e9c27a 40%, rgba(180,120,255,0.6) 100%)', opacity: o}} /> : null;
};

export const JourneyV3: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cur = D.scenes.find((s) => t >= s.s && t < s.e)?.id ?? 'I';
  const S: Record<string, React.FC<{t: number}>> = {A: SceneA, B: SceneB, C: SceneC, D: SceneD, E: SceneE, F: SceneF, G: SceneG, H: SceneH, I: SceneI};
  const Scene = S[cur];
  return (
    <AbsoluteFill style={{backgroundColor: '#04030f'}}>
      <Audio src={staticFile('v3/soundtrack.wav')} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <Scene t={t} />
        <defs>
          <radialGradient id="vig3" cx="0.5" cy="0.48" r="0.78">
            <stop offset="0.5" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#02010a" stopOpacity="0.8" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#vig3)" />
      </svg>
      <Img src={staticFile(`grain/g${frame % 6}.png`)} style={{position: 'absolute', width: 1080, height: 1920, opacity: 0.09, mixBlendMode: 'overlay'}} />
      <HookText t={t} />
      <EchoYes t={t} />
      <VoiceFade t={t} />
      <NoText t={t} />
      <Title t={t} />
      <FinalCard t={t} />
      <CTA t={t} />
      <Subtitles t={t} />
      <Flash t={t} />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: Math.max(1 - t / 0.3, smooth(D.total - 1.0, D.total, t))}} />
    </AbsoluteFill>
  );
};
