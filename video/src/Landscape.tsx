import React from 'react';
import {mulberry, smooth, clamp} from './util';

const W = 1080;

// ---------- static star field (seeded) ----------
type Star = {x: number; y: number; r: number; a: number; w: number; p: number};
const rnd = mulberry(1337);
const STARS: Star[] = [];
for (let i = 0; i < 420; i++) {
  STARS.push({
    x: rnd() * 1700 - 310,
    y: rnd() * 1380 - 300,
    r: rnd() < 0.08 ? 1.6 + rnd() * 1.4 : 0.6 + rnd() * 1.0,
    a: 0.35 + rnd() * 0.65,
    w: 0.6 + rnd() * 2.2,
    p: rnd() * Math.PI * 2,
  });
}
// stars concentrated along the Milky Way band (from lower-left to upper-right)
const BAND: Star[] = [];
for (let i = 0; i < 520; i++) {
  const u = rnd();
  const spread = (rnd() + rnd() + rnd() - 1.5) * 120;
  const bx = -150 + u * 1400;
  const by = 1000 - u * 900;
  // perpendicular offset
  BAND.push({
    x: bx + spread * 0.55,
    y: by + spread * 0.83,
    r: 0.4 + rnd() * 0.8,
    a: 0.25 + rnd() * 0.55,
    w: 0.8 + rnd() * 2,
    p: rnd() * Math.PI * 2,
  });
}

export const Sky: React.FC<{t: number; drift: number; glow: number}> = ({t, drift, glow}) => {
  const bright = 1 + 0.25 * glow;
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070720" />
          <stop offset="0.32" stopColor="#151340" />
          <stop offset="0.52" stopColor="#2b1c5c" />
          <stop offset="0.6" stopColor="#4a2c74" />
          <stop offset="0.66" stopColor="#6d3f86" />
          <stop offset="1" stopColor="#2a1a4a" />
        </linearGradient>
        <filter id="blur40" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="40" />
        </filter>
        <filter id="blur14" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <radialGradient id="moonGlow">
          <stop offset="0" stopColor="#f6f0ff" stopOpacity="0.55" />
          <stop offset="0.25" stopColor="#cfc4ff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#8f7fd8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moonBody" cx="0.42" cy="0.4" r="0.65">
          <stop offset="0" stopColor="#fffdf3" />
          <stop offset="0.7" stopColor="#efe9d6" />
          <stop offset="1" stopColor="#d4cbb3" />
        </radialGradient>
      </defs>
      <rect x={-500} y={-700} width={W + 1000} height={3200} fill="url(#sky)" />
      {/* Milky Way */}
      <g transform={`translate(${-drift * 0.02} 0)`} opacity={0.9}>
        <g transform="rotate(-37 540 560)">
          <ellipse cx={540} cy={560} rx={900} ry={120} fill="#7d6bc9" opacity={0.16} filter="url(#blur40)" />
          <ellipse cx={600} cy={560} rx={620} ry={60} fill="#c8b9ff" opacity={0.14} filter="url(#blur40)" />
          <ellipse cx={420} cy={572} rx={420} ry={26} fill="#120d33" opacity={0.35} filter="url(#blur14)" />
          <ellipse cx={760} cy={548} rx={260} ry={18} fill="#120d33" opacity={0.28} filter="url(#blur14)" />
          <ellipse cx={300} cy={560} rx={200} ry={70} fill="#e7b6d9" opacity={0.08} filter="url(#blur40)" />
        </g>
        {BAND.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#efeaff"
            opacity={clamp(s.a * (0.75 + 0.25 * Math.sin(t * s.w + s.p)) * bright)} />
        ))}
      </g>
      {/* stars */}
      <g transform={`translate(${-drift * 0.03} 0)`}>
        {STARS.map((s, i) => {
          const tw = 0.55 + 0.45 * Math.sin(t * s.w + s.p);
          const o = clamp(s.a * tw * bright);
          return (
            <g key={i}>
              <circle cx={s.x} cy={s.y} r={s.r} fill="#fffaf0" opacity={o} />
              {s.r > 1.9 ? (
                <g opacity={o * 0.6} stroke="#e9e4ff" strokeWidth={0.8}>
                  <line x1={s.x - s.r * 4} y1={s.y} x2={s.x + s.r * 4} y2={s.y} />
                  <line x1={s.x} y1={s.y - s.r * 4} x2={s.x} y2={s.y + s.r * 4} />
                </g>
              ) : null}
            </g>
          );
        })}
      </g>
      {/* Full moon */}
      <g transform={`translate(${200 - drift * 0.015} 455)`}>
        <circle r={330} fill="url(#moonGlow)" />
        <circle r={74} fill="url(#moonBody)" />
        <g fill="#b9b19c" opacity={0.35}>
          <ellipse cx={-20} cy={-18} rx={20} ry={14} />
          <ellipse cx={14} cy={-26} rx={12} ry={9} />
          <ellipse cx={22} cy={8} rx={17} ry={13} />
          <ellipse cx={-10} cy={22} rx={11} ry={8} />
          <ellipse cx={-38} cy={6} rx={8} ry={10} />
        </g>
        <circle r={74} fill="none" stroke="#fffef8" strokeOpacity={0.5} strokeWidth={1.5} />
      </g>
    </g>
  );
};

export const ShootingStar: React.FC<{t: number}> = ({t}) => {
  const u = smooth(0.35, 1.35, t);
  if (t < 0.3 || t > 1.6) return null;
  const x0 = 800, y0 = 410, x1 = 360, y1 = 610;
  const hx = x0 + (x1 - x0) * u, hy = y0 + (y1 - y0) * u;
  const tail = 180 * Math.sin(Math.PI * clamp(u * 1.1));
  const dx = (x1 - x0), dy = (y1 - y0), L = Math.hypot(dx, dy);
  const tx = hx - (dx / L) * tail, ty = hy - (dy / L) * tail;
  const o = Math.sin(Math.PI * u);
  return (
    <g opacity={o}>
      <defs>
        <linearGradient id="ss" gradientUnits="userSpaceOnUse" x1={tx} y1={ty} x2={hx} y2={hy}>
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
      </defs>
      <line x1={tx} y1={ty} x2={hx} y2={hy} stroke="url(#ss)" strokeWidth={2.4} strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={2.6} fill="#fff" />
    </g>
  );
};

// ---------- dunes ----------
export type DuneSpec = {
  base: number; speed: number; amps: [number, number, number][]; // [amplitude, wavelength, phase]
  top: string; bottom: string; rim: string; rimOpacity: number;
};

export const duneH = (d: DuneSpec, xw: number) => {
  let h = 0;
  for (const [a, wl, p] of d.amps) h += a * Math.sin((2 * Math.PI * xw) / wl + p);
  return d.base - h;
};

export const Dune: React.FC<{d: DuneSpec; X: number; id: string}> = ({d, X, id}) => {
  const off = X * d.speed;
  const pts: string[] = [];
  for (let x = -360; x <= W + 360; x += 8) pts.push(`${x},${duneH(d, x + off).toFixed(1)}`);
  const top = pts.join(' L');
  return (
    <g>
      <defs>
        <linearGradient id={`dg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={d.top} />
          <stop offset="0.35" stopColor={d.bottom} />
          <stop offset="1" stopColor={d.bottom} />
        </linearGradient>
      </defs>
      <path d={`M-360,2400 L${top} L${W + 360},2400 Z`} fill={`url(#dg-${id})`} />
      <path d={`M${top}`} fill="none" stroke={d.rim} strokeOpacity={d.rimOpacity} strokeWidth={2} />
    </g>
  );
};

export const Haze: React.FC<{y: number; h: number; color: string; o: number}> = ({y, h, color, o}) => (
  <g>
    <defs>
      <linearGradient id={`hz${y}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity="0" />
        <stop offset="0.5" stopColor={color} stopOpacity={o} />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x={-400} y={y - h / 2} width={W + 800} height={h} fill={`url(#hz${y})`} />
  </g>
);

// ---------- glowing goal on the horizon ----------
export const Goal: React.FC<{x: number; y: number; k: number; t: number}> = ({x, y, k, t}) => {
  const pulse = 1 + 0.06 * Math.sin(t * 1.6);
  const R = (90 + 520 * k) * pulse;
  return (
    <g>
      <defs>
        <radialGradient id="goalGlow">
          <stop offset="0" stopColor="#fff3cf" stopOpacity="0.95" />
          <stop offset="0.12" stopColor="#ffd27a" stopOpacity="0.6" />
          <stop offset="0.4" stopColor="#f0a24a" stopOpacity="0.18" />
          <stop offset="1" stopColor="#d07a3a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pillar" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffe2a0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe2a0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx={x} cy={y} r={R} fill="url(#goalGlow)" />
      <rect x={x - (2 + 6 * k)} y={y - 230 - 150 * k} width={4 + 12 * k} height={230 + 150 * k}
        fill="url(#pillar)" opacity={0.55 + 0.3 * k} />
      <ellipse cx={x} cy={y} rx={140 + 300 * k} ry={2.5 + 3 * k} fill="#ffe7b0" opacity={0.35 + 0.2 * k} />
      <circle cx={x} cy={y} r={(6 + 26 * k) * pulse} fill="#fffaf0" />
    </g>
  );
};

// ---------- wind-blown sand ----------
const rs = mulberry(99);
const GRAINS = Array.from({length: 46}, () => ({
  x: rs() * 1200, y: 1180 + rs() * 380, v: 120 + rs() * 260, r: 0.8 + rs() * 1.4, a: 0.15 + rs() * 0.35, p: rs() * 6,
}));
export const Sand: React.FC<{t: number; X: number}> = ({t, X}) => (
  <g>
    {GRAINS.map((g, i) => {
      const x = ((((g.x - t * g.v - X * 1.1) % 1240) + 1240) % 1240) - 80;
      const y = g.y + 10 * Math.sin(t * 2 + g.p);
      return <circle key={i} cx={x} cy={y} r={g.r} fill="#e9d9ff" opacity={g.a} />;
    })}
  </g>
);

// ---------- the crowd: dark silhouettes of "the others" watching from the dunes ----------
const rc = mulberry(4242);
const CROWD = Array.from({length: 26}, (_, i) => ({
  wx: 700 + i * 170 + rc() * 90, h: 62 + rc() * 40, lean: (rc() - 0.5) * 6, w: 0.85 + rc() * 0.3, eye: rc() < 0.6,
}));
export const Crowd: React.FC<{X: number; d: DuneSpec; o: number; t: number}> = ({X, d, o, t}) => {
  if (o <= 0.001) return null;
  const off = X * d.speed;
  return (
    <g opacity={o}>
      {CROWD.map((c, i) => {
        const sx = c.wx - off;
        if (sx < -400 || sx > 1480) return null;
        const gy = duneH(d, sx + off) + 4;
        const h = c.h, w = h * 0.3 * c.w;
        return (
          <g key={i} transform={`translate(${sx} ${gy}) rotate(${c.lean})`}>
            <path d={`M${-w / 2},0 L${-w * 0.42},${-h * 0.62} Q0,${-h * 0.74} ${w * 0.42},${-h * 0.62} L${w / 2},0 Z`} fill="#120c28" />
            <circle cx={0} cy={-h * 0.78} r={h * 0.11} fill="#120c28" />
            {c.eye ? <circle cx={-h * 0.04} cy={-h * 0.79} r={1.6} fill="#ffd9a0" opacity={0.55 + 0.35 * Math.sin(t * 2 + i)} /> : null}
            <path d={`M${w * 0.42},${-h * 0.62} L${w / 2},0`} stroke="#8b78d0" strokeOpacity={0.35} strokeWidth={1.2} />
          </g>
        );
      })}
    </g>
  );
};
