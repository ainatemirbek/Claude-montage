import React from 'react';
import {clamp, deg, down, lerp} from './util';

// Proportions (px, before global scale). Feet rest on y = 0.
const THIGH = 118, SHIN = 114, SOLE = 12, TORSO = 150, NECK = 16;
const UPPER = 92, FORE = 84;

type P2 = [number, number];
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];

const easeIO = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

// one leg; p = phase in [0,1): 0 heel strike, 0..0.6 stance, 0.6..1 swing
const legAngles = (p: number, s: number) => {
  const A = deg(21) * s;
  let hip: number, knee: number, pitch: number;
  if (p < 0.6) {
    hip = A * (1 - (2 * p) / 0.6);
    knee = p < 0.45 ? 4 + 12 * Math.sin((Math.PI * p) / 0.45) : 4 + 30 * ((p - 0.45) / 0.15);
    pitch = p < 0.08 ? -12 * (1 - p / 0.08) : p < 0.42 ? 0 : 32 * ((p - 0.42) / 0.18);
  } else {
    const q = (p - 0.6) / 0.4;
    hip = -A + 2 * A * easeIO(q);
    knee = q < 0.3 ? 34 + 28 * Math.sin((Math.PI / 2) * (q / 0.3)) : 4 + 58 * Math.cos((Math.PI / 2) * ((q - 0.3) / 0.7));
    pitch = q < 0.4 ? lerp(32, 4, q / 0.4) : lerp(4, -12, (q - 0.4) / 0.6);
  }
  const ks = Math.min(1, s);
  knee = 3 + (knee - 3) * ks;
  pitch = pitch * ks;
  return {hip, knee: deg(knee), pitch: deg(pitch)};
};

const legPoints = (hipP: P2, p: number, s: number) => {
  const a = legAngles(p, s);
  const knee = add(hipP, down(THIGH, a.hip));
  const shinA = a.hip - a.knee;
  const ankle = add(knee, down(SHIN, shinA));
  const c = Math.cos(a.pitch), sn = Math.sin(a.pitch);
  const rot = (x: number, y: number): P2 => [ankle[0] + x * c - y * sn, ankle[1] + x * sn + y * c];
  const heel = rot(-14, SOLE);
  const toe = rot(40, SOLE);
  const instep = rot(22, 2);
  return {hip: hipP, knee, ankle, heel, toe, instep, hipA: a.hip, low: Math.max(heel[1], toe[1])};
};

export type TravelerProps = {
  phase: number; s: number; posture: number; lost: number; warm: number; t: number;
  strings: {a: number; b: number}[]; heart: number; beat: number;
};
const armEnd = (sh: P2, a: number, e: number): P2 => add(add(sh, down(UPPER, a)), down(FORE + 10, a + e));
const easeOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);

const Strings: React.FC<{anchors: P2[]; strings: {a: number; b: number}[]; t: number}> = ({anchors, strings, t}) => (
  <g>
    {strings.map((st, j) => {
      if (t < st.a) return null;
      const P = anchors[j % anchors.length];
      const top: P2 = [P[0] + [-60, 140, -170, 90, 40, -110, 200, -20][j % 8], -1750];
      const sway = Math.sin(t * 1.3 + j * 1.7) * 18;
      const appear = easeOut((t - st.a) / 0.6);
      const col = '#ffe9b8';
      if (t < st.b) {
        const end: P2 = [lerp(top[0], P[0], appear), lerp(top[1], P[1], appear)];
        const c: P2 = [(top[0] + end[0]) / 2 + sway, (top[1] + end[1]) / 2];
        const d = `M${top} Q${c} ${end}`;
        return (
          <g key={j}>
            <path d={d} stroke={col} strokeWidth={6} opacity={0.14} fill="none" />
            <path d={d} stroke={col} strokeWidth={1.7} opacity={0.85} fill="none" />
            {appear >= 1 ? <circle cx={P[0]} cy={P[1]} r={3.5} fill="#fff6dc" opacity={0.9} /> : null}
          </g>
        );
      }
      const u = (t - st.b) / 0.9;
      if (u > 1.6) return null;
      const B: P2 = [lerp(P[0], top[0], 0.18) + sway * 0.2, lerp(P[1], top[1], 0.18)];
      const up: P2 = [lerp(B[0], top[0], easeOut(u)), lerp(B[1], top[1], easeOut(u))];
      const dn: P2 = [lerp(B[0], P[0] - 26, easeOut(u * 1.3)), lerp(B[1], P[1] + 30, easeOut(u * 1.3))];
      const o = clamp(1 - u);
      const sparks = Array.from({length: 12}, (_, k) => {
        const ang = (k / 12) * Math.PI * 2 + j;
        const v = 90 + ((k * 37) % 60);
        const tt = clamp(u, 0, 1.2);
        return [B[0] + Math.cos(ang) * v * tt, B[1] + Math.sin(ang) * v * tt + 140 * tt * tt] as P2;
      });
      return (
        <g key={j}>
          <path d={`M${top} L${up}`} stroke={col} strokeWidth={1.6} opacity={o * 0.8} fill="none" />
          <path d={`M${P} Q${(P[0] + dn[0]) / 2 - 10},${(P[1] + dn[1]) / 2 + 10} ${dn}`} stroke={col} strokeWidth={1.6} opacity={o * 0.8} fill="none" />
          <circle cx={B[0]} cy={B[1]} r={18 * (1 - clamp(u * 2))} fill="#fff3c8" opacity={0.9 * (1 - clamp(u * 2))} />
          {sparks.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={2.2} fill="#ffd98a" opacity={clamp(1 - u * 1.1)} />)}
        </g>
      );
    })}
  </g>
);

const Leg: React.FC<{L: ReturnType<typeof legPoints>; back: boolean}> = ({L, back}) => {
  const trouser = back ? '#15162a' : '#22253f';
  const boot = back ? '#1c130f' : '#33231a';
  const bootHi = back ? '#2a1c15' : '#5a3e2a';
  return (
    <g>
      <path d={`M${L.hip[0]},${L.hip[1]} L${L.knee[0]},${L.knee[1]}`} stroke={trouser} strokeWidth={34} strokeLinecap="round" fill="none" />
      <path d={`M${L.knee[0]},${L.knee[1]} L${L.ankle[0]},${L.ankle[1]}`} stroke={trouser} strokeWidth={27} strokeLinecap="round" fill="none" />
      {/* boot shaft */}
      <path d={`M${L.ankle[0]},${L.ankle[1]} L${lerp(L.ankle[0], L.knee[0], 0.28)},${lerp(L.ankle[1], L.knee[1], 0.28)}`} stroke={boot} strokeWidth={29} strokeLinecap="round" />
      {/* boot foot */}
      <path
        d={`M${L.heel[0]},${L.heel[1]} L${L.toe[0]},${L.toe[1]} Q${L.toe[0] + 2},${L.toe[1] - 14} ${L.instep[0]},${L.instep[1] - 6} L${L.ankle[0] - 12},${L.ankle[1] - 4} Z`}
        fill={boot} stroke={boot} strokeWidth={6} strokeLinejoin="round"
      />
      <path d={`M${L.heel[0]},${L.heel[1]} L${L.toe[0]},${L.toe[1]}`} stroke={bootHi} strokeWidth={3} opacity={0.7} />
    </g>
  );
};

const Arm: React.FC<{sh: P2; a: number; e: number; back: boolean; skin: string}> = ({sh, a, e, back, skin}) => {
  const el = add(sh, down(UPPER, a));
  const wr = add(el, down(FORE, a + e));
  const sleeve = back ? '#1f2648' : '#3a4a82';
  const hand = add(wr, down(12, a + e + 0.2));
  return (
    <g>
      <path d={`M${sh[0]},${sh[1]} L${el[0]},${el[1]} L${wr[0]},${wr[1]}`} stroke={sleeve} strokeWidth={back ? 24 : 26}
        strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx={hand[0]} cy={hand[1]} rx={9} ry={12} transform={`rotate(${(-(a + e) * 180) / Math.PI} ${hand[0]} ${hand[1]})`}
        fill={back ? '#6e4f46' : skin} />
    </g>
  );
};

export const Traveler: React.FC<TravelerProps> = ({phase, s, posture, lost, warm, t, strings, heart, beat}) => {
  const u = posture;
  // gait
  const pF = phase % 1;
  const pB = (phase + 0.5) % 1;
  let legF = legPoints([0, 0], pF, s);
  let legB = legPoints([0, 0], pB, s);
  const hipY = -Math.max(legF.low, legB.low);
  legF = legPoints([0, hipY], pF, s);
  legB = legPoints([0, hipY], pB, s);
  const hip: P2 = [0, hipY];

  // torso lean: burdened -> upright
  const lean = deg(lerp(9, 3, u) + 1.5 * s * Math.sin(phase * Math.PI * 4));
  const sh: P2 = add(hip, [TORSO * Math.sin(lean), -TORSO * Math.cos(lean)]);
  const neck: P2 = add(sh, [NECK * Math.sin(lean), -NECK * Math.cos(lean)]);
  const headTilt = lerp(17, -5, u); // degrees, + = looking down

  // arms swing opposite to legs
  const swing = lerp(0.55, 0.85, u);
  const armF = -legB.hipA * swing * 1.0 + deg(3);
  const armB = -legF.hipA * swing * 1.0 + deg(3);
  const elbowF = deg(14 + 16 * s * clamp(0.5 + armF * 2));
  const elbowB = deg(14 + 16 * s * clamp(0.5 + armB * 2));
  const shF = add(sh, [6, 6]);
  const shB = add(sh, [-6, 4]);

  // coat follows thighs
  const kF = legF.knee[0] > legB.knee[0] ? legF : legB;
  const kB = kF === legF ? legB : legF;
  const hemF: P2 = [lerp(hip[0], kF.knee[0], 1.02) + 16, lerp(hip[1], kF.knee[1], 0.98)];
  const flutter = 6 * Math.sin(t * 3.1) + 3 * Math.sin(t * 7.3);
  const hemB: P2 = [lerp(hip[0], kB.knee[0], 1.02) - 22 - flutter, lerp(hip[1], kB.knee[1], 0.95) - 4];
  const cos = Math.cos(lean), sin = Math.sin(lean);
  const T = (x: number, y: number): P2 => [hip[0] + x * cos - y * sin, hip[1] + x * sin + y * cos]; // torso frame
  const coat = [
    T(-26, -TORSO + 6), T(-30, -TORSO * 0.55), T(-27, -6),
  ];
  const coatF = [T(24, -TORSO + 8), T(28, -TORSO * 0.6), T(24, -8)];
  const coatPath = `M${coat[0]} Q${coat[1]} ${coat[2]} L${hemB} Q${(hemB[0] + hemF[0]) / 2},${Math.max(hemB[1], hemF[1]) + 8} ${hemF}
    L${coatF[2]} Q${coatF[1]} ${coatF[0]} Q${T(0, -TORSO - 12)} ${coat[0]} Z`;

  // head frame
  const hRot = (lean * 180) / Math.PI + headTilt;

  // scarf tail (identity colour), flutters behind
  const sc: P2 = add(neck, [-8, 8]);
  const tail: P2[] = [];
  const tailB: P2[] = [];
  const N = 9;
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    const wave = Math.sin(t * 5.2 - k * 5.5) * (4 + 16 * k) + Math.sin(t * 2.3 - k * 3) * 6 * k;
    const x = sc[0] - k * 120 - 10 * k * s;
    const y = sc[1] + k * 34 + wave;
    const w = lerp(13, 7, k);
    tail.push([x, y - w]);
    tailB.push([x, y + w]);
  }
  const tailPath = `M${tail.map((p) => p.join(',')).join(' L')} L${tailB.reverse().map((p) => p.join(',')).join(' L')} Z`;

  // braid hanging behind the head
  const nape = add(neck, [-14, -14]);
  const braid: P2[] = [];
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    braid.push([nape[0] - 6 - 10 * k + Math.sin(t * 3 - k * 2) * 3 * k - 6 * k * u, nape[1] + i * 15]);
  }

  const headTop: P2 = add(neck, [66 * Math.sin(deg(hRot)), -66 * Math.cos(deg(hRot))]);
  const anchors: P2[] = [
    armEnd(shF, armF, elbowF), armEnd(shB, armB, elbowB), headTop, add(sh, [4, 2]),
    kF.knee, T(-24, -TORSO * 0.6), kB.knee, add(neck, [10, 0]),
  ];
  const chest = T(16, -TORSO * 0.68);
  const skin = warm > 0.05 ? mix('#b98a72', '#e0a77c', warm) : '#b98a72';
  const desat = 1 - lost * 0.85;

  return (
    <g>
      <defs>
        <filter id="lostF">
          <feColorMatrix type="saturate" values={String(desat)} />
        </filter>
        <linearGradient id="coatG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1b2144" />
          <stop offset="0.6" stopColor="#2f3d72" />
          <stop offset="1" stopColor={mix('#5a6fb0', '#c49a6a', warm)} />
        </linearGradient>
        <radialGradient id="heartG">
          <stop offset="0" stopColor="#fff1c4" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#ffc35e" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff8a3c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="scarfG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8f5a1e" />
          <stop offset="1" stopColor="#e3ad4a" />
        </linearGradient>
      </defs>
      {/* ground shadow, cast to the right by the moon */}
      <ellipse cx={70} cy={2} rx={130} ry={11} fill="#0b0720" opacity={0.5} />
      <g filter="url(#lostF)" opacity={1 - 0.28 * lost}>
        <path d={tailPath} fill="url(#scarfG)" opacity={0.95} />
        <Arm sh={shB} a={armB} e={elbowB} back skin={skin} />
        <Leg L={legB} back />
        <Leg L={legF} back={false} />
        <path d={coatPath} fill="url(#coatG)" stroke="#11152e" strokeWidth={1.5} />
        {/* belt + coat seam */}
        <path d={`M${T(-28, -58)} L${T(27, -60)}`} stroke="#141833" strokeWidth={7} strokeLinecap="round" />
        <path d={`M${T(22, -TORSO + 10)} L${T(22, -8)}`} stroke="#4b5c96" strokeWidth={1.5} opacity={0.5} />
        {/* satchel strap across the body */}
        <path d={`M${T(-22, -TORSO + 10)} L${T(20, -40)}`} stroke="#4a3122" strokeWidth={6} strokeLinecap="round" />
        {/* braid */}
        {braid.map((b, i) => (
          <ellipse key={i} cx={b[0]} cy={b[1]} rx={8 - i * 0.5} ry={10} fill="#140f14" />
        ))}
        {/* head */}
        <g transform={`translate(${neck[0]} ${neck[1]}) rotate(${hRot})`}>
          <rect x={-8} y={-14} width={17} height={22} rx={6} fill={skin} />
          {/* face */}
          <path d="M-22,-40 Q-24,-66 2,-68 Q24,-68 27,-48 L28,-40 L35,-31 L28,-28 L29,-22 Q27,-12 19,-9 L10,-8 Q-4,-6 -12,-14 Z" fill={skin} />
          {/* eye, brow, lips */}
          <path d="M14,-38 q5,-2 8,0" stroke="#2a1b1b" strokeWidth={2} strokeLinecap="round" fill="none" />
          <path d="M13,-44 q6,-4 11,-1" stroke="#1a1214" strokeWidth={2} strokeLinecap="round" fill="none" />
          <path d="M24,-19 q2,1 4,0" stroke="#7a4a44" strokeWidth={2} strokeLinecap="round" fill="none" />
          {/* hair */}
          <path d="M-26,-30 Q-32,-70 2,-74 Q30,-74 30,-50 Q20,-60 6,-56 Q-2,-46 -6,-30 Q-10,-14 -20,-10 Q-30,-18 -26,-30 Z" fill="#140f14" />
          <path d="M2,-73 Q22,-72 29,-54" stroke="#3a2d4a" strokeWidth={2} fill="none" opacity={0.8} />
        </g>
        {/* scarf wrap around neck */}
        <path d={`M${add(neck, [-15, 2])} Q${add(neck, [0, 16])} ${add(neck, [16, 4])} L${add(neck, [14, -6])} Q${add(neck, [0, 4])} ${add(neck, [-14, -8])} Z`}
          fill="#d49a3c" stroke="#a8722a" strokeWidth={2} />
        <Arm sh={shF} a={armF} e={elbowF} back={false} skin={skin} />
      </g>
      {heart > 0.01 ? (
        <g>
          <circle cx={chest[0]} cy={chest[1]} r={(90 + 80 * beat) * (0.6 + 0.6 * heart)} fill="url(#heartG)" opacity={Math.min(1, heart * (0.75 + 0.5 * beat))} />
          <circle cx={chest[0]} cy={chest[1]} r={30 + 150 * (1 - Math.min(1, beat))} fill="none" stroke="#ffd27a" strokeWidth={2.5} opacity={heart * Math.min(1, beat) * 0.8} />
          <circle cx={chest[0]} cy={chest[1]} r={5 + 4 * beat * heart} fill="#fff4d6" opacity={heart} />
        </g>
      ) : null}
      <Strings anchors={anchors} strings={strings} t={t} />
    </g>
  );
};

function mix(a: string, b: string, k: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp(k)));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
