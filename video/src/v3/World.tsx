import React from 'react';
import {clamp, mulberry, smooth, lerp} from '../util';
import {SilTraveler} from './SilTraveler';

export const W = 1080;

// ---------------- sky with giant moon, eclipse, god-rays ----------------
const rnd = mulberry(77);
const STARS = Array.from({length: 520}, () => ({
  x: rnd() * 1800 - 360, y: rnd() * 1700 - 300, r: rnd() < 0.07 ? 1.8 + rnd() * 1.6 : 0.5 + rnd() * 1.1,
  a: 0.3 + rnd() * 0.7, w: 0.7 + rnd() * 2.5, p: rnd() * 6.28,
}));
const BAND = Array.from({length: 700}, () => {
  const u = rnd(), sp = (rnd() + rnd() + rnd() - 1.5) * 150;
  return {x: -300 + u * 1700 + sp * 0.6, y: 1150 - u * 1300 + sp * 0.8, r: 0.4 + rnd() * 0.9, a: 0.2 + rnd() * 0.6, w: 1 + rnd() * 2, p: rnd() * 6.28};
});

export type MoonP = {x: number; y: number; r: number};

export const Sky3: React.FC<{t: number; moon: MoonP; eclipse?: number; dark?: number; warm?: number; rays?: number; moonO?: number}> = ({
  t, moon, eclipse = 0, dark = 0, warm = 0, rays = 1, moonO = 1,
}) => {
  const starA = 1 + 0.8 * dark;
  const lit = 1 - 0.85 * dark;
  return (
    <g>
      <defs>
        <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04031a" />
          <stop offset="0.35" stopColor="#120c3c" />
          <stop offset="0.55" stopColor={mixc('#2c1960', '#5a2a5e', warm)} />
          <stop offset="0.66" stopColor={mixc('#5b2d80', '#d0704a', warm)} />
          <stop offset="0.72" stopColor={mixc('#3a1f5e', '#7a3a4e', warm)} />
          <stop offset="1" stopColor="#0d0820" />
        </linearGradient>
        <radialGradient id="mglow">
          <stop offset="0" stopColor="#f3ecff" stopOpacity="0.7" />
          <stop offset="0.35" stopColor="#b9a6ff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#6a52c8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mbody" cx="0.45" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#fffdf2" />
          <stop offset="0.75" stopColor="#efe8d4" />
          <stop offset="1" stopColor="#cfc4aa" />
        </radialGradient>
        <filter id="b30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
        <filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
        <clipPath id="moonClip"><circle cx={moon.x} cy={moon.y} r={moon.r} /></clipPath>
      </defs>
      <rect x={-600} y={-800} width={W + 1200} height={3600} fill="url(#sky3)" />
      <rect x={-600} y={-800} width={W + 1200} height={3600} fill="#000" opacity={0.6 * dark} />
      {/* milky way */}
      <g opacity={0.9}>
        <g transform="rotate(-50 540 500)">
          <ellipse cx={540} cy={500} rx={1100} ry={150} fill="#8c78e0" opacity={0.18} filter="url(#b30)" />
          <ellipse cx={600} cy={500} rx={700} ry={70} fill="#d8ccff" opacity={0.16} filter="url(#b30)" />
          <ellipse cx={460} cy={512} rx={480} ry={24} fill="#0c0828" opacity={0.4} filter="url(#b8)" />
        </g>
        {BAND.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#efeaff" opacity={clamp(s.a * (0.7 + 0.3 * Math.sin(t * s.w + s.p)) * starA)} />)}
      </g>
      {STARS.map((s, i) => {
        const o = clamp(s.a * (0.5 + 0.5 * Math.sin(t * s.w + s.p)) * starA);
        return (
          <g key={i}>
            <circle cx={s.x} cy={s.y} r={s.r} fill="#fffaf0" opacity={o} />
            {s.r > 2.4 ? <path d={`M${s.x - s.r * 5},${s.y} H${s.x + s.r * 5} M${s.x},${s.y - s.r * 5} V${s.y + s.r * 5}`} stroke="#e8e2ff" strokeWidth={0.8} opacity={o * 0.6} /> : null}
          </g>
        );
      })}
      {/* moon */}
      <g opacity={moonO}>
        <circle cx={moon.x} cy={moon.y} r={moon.r * 3.2} fill="url(#mglow)" opacity={lit * (1 - 0.8 * eclipse)} />
        {rays > 0 ? (
          <g opacity={0.09 * rays * lit * (1 - eclipse)}>
            {Array.from({length: 14}, (_, i) => {
              const a = (i / 14) * Math.PI * 2 + t * 0.05;
              const L = moon.r * 5, w = 0.07 + 0.04 * Math.sin(i * 3.1);
              return <path key={i} d={`M${moon.x},${moon.y} L${moon.x + Math.cos(a - w) * L},${moon.y + Math.sin(a - w) * L} L${moon.x + Math.cos(a + w) * L},${moon.y + Math.sin(a + w) * L} Z`} fill="#d9ccff" />;
            })}
          </g>
        ) : null}
        <circle cx={moon.x} cy={moon.y} r={moon.r} fill="url(#mbody)" opacity={lit} />
        <g clipPath="url(#moonClip)" fill="#a99f88" opacity={lit}>
          <g opacity={0.16} filter="url(#b8)">
          <ellipse cx={moon.x - moon.r * 0.28} cy={moon.y - moon.r * 0.22} rx={moon.r * 0.26} ry={moon.r * 0.18} />
          <ellipse cx={moon.x + moon.r * 0.2} cy={moon.y - moon.r * 0.34} rx={moon.r * 0.15} ry={moon.r * 0.11} />
          <ellipse cx={moon.x + moon.r * 0.3} cy={moon.y + moon.r * 0.12} rx={moon.r * 0.23} ry={moon.r * 0.17} />
          <ellipse cx={moon.x - moon.r * 0.12} cy={moon.y + moon.r * 0.32} rx={moon.r * 0.14} ry={moon.r * 0.1} />
          <ellipse cx={moon.x - moon.r * 0.5} cy={moon.y + moon.r * 0.08} rx={moon.r * 0.1} ry={moon.r * 0.14} />
          </g>
          {/* eclipse shadow disk */}
          <circle cx={moon.x + moon.r * 2.05 * (1 - eclipse)} cy={moon.y - moon.r * 0.3 * (1 - eclipse)} r={moon.r * 1.02} fill="#06040e" opacity={1} />
        </g>
        {eclipse > 0.9 ? (
          <g opacity={(eclipse - 0.9) * 10}>
            <circle cx={moon.x} cy={moon.y} r={moon.r * 1.04} fill="none" stroke="#efe6ff" strokeWidth={5} filter="url(#b8)" />
            <circle cx={moon.x} cy={moon.y} r={moon.r * 1.01} fill="none" stroke="#fff" strokeWidth={2} />
            <circle cx={moon.x} cy={moon.y} r={moon.r * 1.25} fill="none" stroke="#b8a4ff" strokeWidth={30} opacity={0.18} filter="url(#b30)" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

// ---------------- dunes ----------------
export type DSpec = {base: number; amps: [number, number, number][]; top: string; bottom: string; rim: string; rimO: number};
export const dH = (d: DSpec, xw: number) => d.base - d.amps.reduce((h, [a, wl, p]) => h + a * Math.sin((2 * Math.PI * xw) / wl + p), 0);
export const Dune3: React.FC<{d: DSpec; off: number; id: string; blur?: number}> = ({d, off, id, blur = 0}) => {
  const pts: string[] = [];
  for (let x = -420; x <= W + 420; x += 10) pts.push(`${x},${dH(d, x + off).toFixed(1)}`);
  const top = pts.join(' L');
  return (
    <g filter={blur ? `url(#db${id})` : undefined}>
      <defs>
        <linearGradient id={`g3${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={d.top} />
          <stop offset="0.3" stopColor={d.bottom} />
          <stop offset="1" stopColor={d.bottom} />
        </linearGradient>
        {blur ? <filter id={`db${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter> : null}
      </defs>
      <path d={`M-420,2600 L${top} L${W + 420},2600 Z`} fill={`url(#g3${id})`} />
      <path d={`M${top}`} fill="none" stroke={d.rim} strokeOpacity={d.rimO} strokeWidth={2.2} />
    </g>
  );
};

// ---------------- the hero: backlit silhouette with rim light, dissolve into sand ----------------
const rp = mulberry(5150);
const PARTS = Array.from({length: 320}, () => {
  const y = -rp() * 500;
  const half = y < -430 ? 26 : y < -150 ? 34 : 30;
  return {x: (rp() * 2 - 1) * half + (y < -430 ? 4 : 0), y, v: 0.28 + rp() * 0.44, sp: 0.6 + rp() * 1.0, dy: rp(), c: rp()};
});

export type HeroP = {
  x: number; y: number; sc: number; t: number; phase: number; s: number; posture: number;
  dissolve?: number; // 0 visible .. 1 gone
  assemble?: {t0: number; dur: number; from: [number, number]}; // particles flowing from a point (local)
  rim?: string; rimW?: number; heart?: number; beat?: number; id: string;
};

export const Hero: React.FC<HeroP> = ({x, y, sc, t, phase, s, posture, dissolve = 0, assemble, rim = '#cdbbff', rimW = 1, heart = 0, beat = 0, id}) => {
  const p = lerp(0.22, 0.8, clamp(dissolve));
  const inter = 0.5 - 8 * p;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <defs>
        <filter id={`rim${id}`} x="-60%" y="-30%" width="220%" height="160%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={2.2 * rimW} result="d" />
          <feGaussianBlur in="d" stdDeviation={3.5 * rimW} result="b" />
          <feFlood floodColor={rim} floodOpacity="0.95" />
          <feComposite in2="b" operator="in" result="glow" />
          <feGaussianBlur in="d" stdDeviation={14 * rimW} result="b2" />
          <feFlood floodColor={rim} floodOpacity="0.35" />
          <feComposite in2="b2" operator="in" result="halo" />
          <feMerge><feMergeNode in="halo" /><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id={`nz${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0" />
          <feComponentTransfer><feFuncA type="linear" slope="8" intercept={inter} /></feComponentTransfer>
        </filter>
        <mask id={`mk${id}`} maskUnits="userSpaceOnUse" x={-260} y={-620} width={520} height={680}>
          <rect x={-260} y={-620} width={520} height={680} fill="#fff" filter={`url(#nz${id})`} />
        </mask>
      </defs>
      {dissolve < 0.999 ? (
        <g filter={`url(#rim${id})`} mask={dissolve > 0.001 ? `url(#mk${id})` : undefined}>
          <SilTraveler phase={phase} s={s} posture={posture} lost={0} warm={0} t={t} strings={[]} heart={0} beat={0} />
        </g>
      ) : null}
      {/* sand particles leaving the body */}
      {dissolve > 0.001 && !assemble
        ? PARTS.map((q, i) => {
            const startP = (q.v - 0.22) / 0.58;
            const tau = (clamp(dissolve) - startP) * 3.2;
            if (tau <= 0 || tau > 2.4) return null;
            const px = q.x - 260 * q.sp * tau - 40 * tau * tau;
            const py = q.y - 70 * q.dy * tau + 14 * Math.sin(tau * 4 + i);
            return <circle key={i} cx={px} cy={py} r={1.6 + q.c * 1.6} fill={q.c > 0.6 ? '#ffd58a' : '#d8ccff'} opacity={clamp(1 - tau / 2.4) * 0.9} />;
          })
        : null}
      {assemble
        ? PARTS.map((q, i) => {
            const u = clamp((t - assemble.t0 - q.v * assemble.dur * 0.7) / (assemble.dur * 0.45));
            if (u <= 0 || u >= 1) return null;
            const e = 1 - Math.pow(1 - u, 2);
            const fx = assemble.from[0] + Math.cos(i * 2.4) * 30 * (1 - e), fy = assemble.from[1] + Math.sin(i * 1.7) * 30 * (1 - e);
            return <circle key={i} cx={lerp(fx, q.x, e)} cy={lerp(fy, q.y, e)} r={1.8 + q.c * 1.4} fill="#ffd78e" opacity={0.95 * Math.sin(Math.PI * u)} />;
          })
        : null}
      {heart > 0.01 ? (
        <g>
          <defs>
            <radialGradient id={`hg${id}`}>
              <stop offset="0" stopColor="#fff3cc" stopOpacity="1" />
              <stop offset="0.22" stopColor="#ffc457" stopOpacity="0.6" />
              <stop offset="1" stopColor="#ff8a3c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={HEART[0]} cy={HEART[1]} r={(110 + 90 * beat) * (0.5 + 0.7 * heart)} fill={`url(#hg${id})`} opacity={clamp(heart * (0.7 + 0.5 * beat))} />
          <circle cx={HEART[0]} cy={HEART[1]} r={34 + 220 * (1 - clamp(beat))} fill="none" stroke="#ffd27a" strokeWidth={2.5} opacity={heart * clamp(beat) * 0.8} />
          <circle cx={HEART[0]} cy={HEART[1]} r={6 + 6 * beat} fill="#fffbe8" opacity={heart} />
        </g>
      ) : null}
    </g>
  );
};
export const HEART: [number, number] = [18, -318];

// ---------------- watching eyes in the dark ----------------
const re = mulberry(909);
export const EYES = Array.from({length: 40}, () => ({x: 40 + re() * 1000, y: 0, d: re(), k: re(), b: re() * 6}));
export const Eyes: React.FC<{t: number; n: number; y0: number; y1: number; o?: number; size?: number; gone?: number}> = ({t, n, y0, y1, o = 1, size = 1, gone = 0}) => (
  <g opacity={o}>
    <defs>
      <radialGradient id="eyeG"><stop offset="0" stopColor="#fff2c2" /><stop offset="0.4" stopColor="#ffcf6e" stopOpacity="0.8" /><stop offset="1" stopColor="#ff9f3c" stopOpacity="0" /></radialGradient>
    </defs>
    {EYES.map((e, i) => {
      const vis = clamp(n - i) * (1 - clamp(gone * 40 - (39 - i)));
      if (vis <= 0) return null;
      const y = lerp(y0, y1, e.d);
      const s = (0.6 + e.d * 0.9) * size;
      const blink = Math.abs(Math.sin(t * 0.9 + e.b)) < 0.06 ? 0.1 : 1;
      return (
        <g key={i} transform={`translate(${e.x} ${y}) scale(${s})`} opacity={vis * (0.55 + 0.45 * e.k)}>
          <ellipse cx={-9} cy={0} rx={10} ry={8 * blink} fill="url(#eyeG)" />
          <ellipse cx={9} cy={0} rx={10} ry={8 * blink} fill="url(#eyeG)" />
          <ellipse cx={-9} cy={0} rx={2.4} ry={2.2 * blink} fill="#fff8e0" />
          <ellipse cx={9} cy={0} rx={2.4} ry={2.2 * blink} fill="#fff8e0" />
        </g>
      );
    })}
  </g>
);

// ---------------- dust motes in the light ----------------
const rd = mulberry(31);
const DUST = Array.from({length: 70}, () => ({x: rd() * 1300 - 100, y: rd() * 1900, v: 30 + rd() * 90, r: 0.8 + rd() * 1.8, p: rd() * 6}));
export const Dust: React.FC<{t: number; o?: number; wind?: number; color?: string}> = ({t, o = 1, wind = 1, color = '#e6dcff'}) => (
  <g opacity={o}>
    {DUST.map((d, i) => {
      const x = ((((d.x - t * d.v * wind * 3) % 1300) + 1300) % 1300) - 110;
      const y = d.y + Math.sin(t * 0.8 + d.p) * 30;
      return <circle key={i} cx={x} cy={y} r={d.r} fill={color} opacity={0.25 + 0.35 * Math.sin(t * 1.3 + d.p) ** 2} />;
    })}
  </g>
);

export const Goal3: React.FC<{x: number; y: number; k: number; t: number}> = ({x, y, k, t}) => {
  const pulse = 1 + 0.05 * Math.sin(t * 1.8);
  return (
    <g>
      <defs>
        <radialGradient id="g3glow">
          <stop offset="0" stopColor="#fff6dc" stopOpacity="1" />
          <stop offset="0.1" stopColor="#ffd98c" stopOpacity="0.75" />
          <stop offset="0.35" stopColor="#ff9f55" stopOpacity="0.25" />
          <stop offset="1" stopColor="#c0504a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g3pil" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffe5a8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffe5a8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx={x} cy={y} r={(140 + 900 * k) * pulse} fill="url(#g3glow)" />
      <rect x={x - 3 - 10 * k} y={y - 600} width={6 + 20 * k} height={600} fill="url(#g3pil)" opacity={0.5 + 0.4 * k} />
      <ellipse cx={x} cy={y} rx={220 + 500 * k} ry={3 + 5 * k} fill="#ffe8b8" opacity={0.5} />
      <circle cx={x} cy={y} r={(9 + 40 * k) * pulse} fill="#fffaf0" />
    </g>
  );
};

export function mixc(a: string, b: string, k: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp(k)).toString(16).padStart(2, '0')).join('')}`;
}
export {smooth};
