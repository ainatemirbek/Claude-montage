import React from 'react';

export const GROUND_Y = 1400;
export const WALL_X = 540; // doorway / threshold centre

const Cloud: React.FC<{x: number; y: number; s: number; dark?: number}> = ({x, y, s, dark = 0}) => {
  const c = dark > 0 ? `rgb(${255 - 150 * dark},${255 - 145 * dark},${255 - 125 * dark})` : '#ffffff';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={18} rx={120} ry={34} fill="#000" opacity={0.06} />
      <circle cx={-60} cy={0} r={42} fill={c} />
      <circle cx={-10} cy={-26} r={56} fill={c} />
      <circle cx={50} cy={-6} r={46} fill={c} />
      <rect x={-102} y={-4} width={196} height={44} rx={22} fill={c} />
      <ellipse cx={-20} cy={-44} rx={26} ry={12} fill="#fff" opacity={0.5 * (1 - dark)} />
    </g>
  );
};

const Tree: React.FC<{x: number; s: number; sway: number}> = ({x, s, sway}) => (
  <g transform={`translate(${x} ${GROUND_Y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={70} ry={12} fill="#1d3b12" opacity={0.25} />
    <path d="M-16 0 L-10 -170 L10 -170 L16 0 Z" fill="#8a5a33" />
    <path d="M4 -170 L10 0 L16 0 L10 -170 Z" fill="#6b4225" />
    <g transform={`rotate(${sway} 0 -170)`}>
      <circle cx={0} cy={-250} r={92} fill="#3f9e43" />
      <circle cx={-60} cy={-200} r={62} fill="#3a933e" />
      <circle cx={62} cy={-205} r={60} fill="#2f8235" />
      <circle cx={-26} cy={-282} r={46} fill="#5cc25a" />
      <circle cx={30} cy={-236} r={20} fill="#e84d4d" />
      <circle cx={-44} cy={-226} r={16} fill="#e84d4d" />
    </g>
  </g>
);

// Small kazakh-style ornament (қошқар мүйіз motif simplified)
const Ornament: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round">
    <path d="M0 10 L0 -6 Q0 -22 -14 -22 Q-26 -22 -26 -10 Q-26 0 -16 0" />
    <path d="M0 -6 Q0 -22 14 -22 Q26 -22 26 -10 Q26 0 16 0" />
  </g>
);

export type WorldState = {
  t: number;
  gloom: number; // 0..1
  doorOpen: number; // 0..1
  thresholdGlow: number; // 0..1
  borderLine: number; // 0..1 vertical boundary line
  lightning: number; // 0..1 flash
  sunHappy: number; // 0..1 extra rays
};

export const Sky: React.FC<WorldState> = ({t, gloom, sunHappy, lightning}) => {
  const top = mix('#5bb8ff', '#4a5568', gloom);
  const bottom = mix('#cdeeff', '#8a94a6', gloom);
  const sunX = 860, sunY = 560;
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
        <radialGradient id="sunG" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fff7c2" />
          <stop offset="70%" stopColor="#ffd23f" />
          <stop offset="100%" stopColor="#ffb21e" />
        </radialGradient>
      </defs>
      <rect x={-400} y={-200} width={1880} height={2300} fill="url(#sky)" />
      {/* sun */}
      <g transform={`translate(${sunX} ${sunY}) rotate(${t * 18})`} opacity={1 - gloom * 0.85}>
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={-7} y={-150 - sunHappy * 30 - Math.sin(t * 6 + i) * 8} width={14} height={40 + sunHappy * 20} rx={7}
            fill="#ffd23f" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <circle cx={sunX} cy={sunY} r={88} fill="url(#sunG)" opacity={1 - gloom * 0.8} />
      <g opacity={1 - gloom}>
        <circle cx={sunX - 28} cy={sunY - 8} r={8} fill="#7a4a10" />
        <circle cx={sunX + 26} cy={sunY - 8} r={8} fill="#7a4a10" />
        <path d={`M${sunX - 28} ${sunY + 24} Q${sunX} ${sunY + 48} ${sunX + 28} ${sunY + 24}`} stroke="#7a4a10" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      {/* drifting clouds */}
      <Cloud x={((t * 22 + 180) % 1400) - 200} y={700} s={0.8} dark={gloom} />
      <Cloud x={((t * 14 + 760) % 1400) - 200} y={780} s={0.6} dark={gloom} />
      {/* storm cloud that covers the sun */}
      <g opacity={gloom}>
        <Cloud x={860 - (1 - gloom) * 400} y={590} s={1.6} dark={1} />
        <Cloud x={600 - (1 - gloom) * 400} y={650} s={1.1} dark={0.9} />
      </g>
      {/* rain */}
      {gloom > 0.3 && (
        <g opacity={(gloom - 0.3) / 0.7 * 0.6} stroke="#cfe3ff" strokeWidth={4} strokeLinecap="round">
          {Array.from({length: 26}).map((_, i) => {
            const rx = (i * 97) % 1080;
            const ry = 680 + (((t * 900 + i * 173) % 760));
            return <line key={i} x1={rx} y1={ry} x2={rx - 10} y2={ry + 34} />;
          })}
        </g>
      )}
      {lightning > 0 && (
        <g>
          <path d="M700 620 L640 760 L690 760 L620 920 L760 720 L700 720 L750 620 Z" fill="#fff59a" stroke="#ffcf3a" strokeWidth={6} opacity={lightning} />
          <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={lightning * 0.35} />
        </g>
      )}
    </g>
  );
};

export const Land: React.FC<WorldState & {inside?: React.ReactNode}> = ({t, gloom, doorOpen, thresholdGlow, borderLine}) => {
  return (
    <g>
      {/* hills */}
      <path d="M-450 1240 Q-200 1150 -50 1240 Q200 1080 460 1220 Q700 1100 1130 1230 L1130 1500 L-450 1500 Z" fill={mix('#7fd16a', '#5b7a55', gloom)} />
      <path d="M-450 1310 Q-200 1250 -50 1310 Q300 1210 620 1300 Q860 1240 1130 1300 L1130 1500 L-450 1500 Z" fill={mix('#63bf55', '#4d6b48', gloom)} />
      <Tree x={120} s={1.05} sway={Math.sin(t * 1.6) * 2} />
      <Tree x={420} s={0.62} sway={Math.sin(t * 1.9 + 1) * 2} />
      {/* ground */}
      <rect x={-400} y={GROUND_Y - 6} width={1880} height={800} fill={mix('#58b84a', '#45663f', gloom)} />
      <rect x={-400} y={GROUND_Y - 6} width={1880} height={20} fill={mix('#7ed36a', '#56784f', gloom)} />
      {/* flowers */}
      {[60, 180, 330, 470, 900, 1010].map((fx, i) => (
        <g key={i} transform={`translate(${fx} ${1690 + (i % 2) * 90})`}>
          <rect x={-2} y={0} width={4} height={30} fill="#2f7a2a" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 10} cy={Math.sin((a * Math.PI) / 180) * 10} r={8} fill={i % 2 ? '#ffffff' : '#ffcf3a'} />
          ))}
          <circle r={6} fill="#ff8a3a" />
        </g>
      ))}
    </g>
  );
};

// Cut-away house: wall with doorway at WALL_X, interior to the right.
export const HouseBack: React.FC<WorldState> = ({gloom}) => (
  <g>
    {/* roof */}
    <path d={`M${WALL_X - 60} 780 L780 590 L1110 780 Z`} fill={mix('#d6533f', '#8c4a40', gloom)} />
    <path d={`M${WALL_X - 60} 780 L780 590 L1110 780 L1080 800 L780 625 L${WALL_X - 30} 800 Z`} fill="#000" opacity={0.15} />
    {/* roof ornament band */}
    <rect x={WALL_X - 40} y={776} width={590} height={26} fill="#f4c542" />
    {Array.from({length: 9}).map((_, i) => <Ornament key={i} x={WALL_X - 6 + i * 64} y={796} s={0.55} c="#b0322a" />)}
    {/* interior back wall */}
    <rect x={WALL_X} y={800} width={480} height={GROUND_Y - 800} fill={mix('#f7e3c2', '#b9ab95', gloom)} />
    <rect x={WALL_X} y={800} width={480} height={GROUND_Y - 800} fill="url(#wallShade)" />
    <defs>
      <linearGradient id="wallShade" x1="0" x2="1">
        <stop offset="0%" stopColor="#000" stopOpacity={0.18} />
        <stop offset="40%" stopColor="#000" stopOpacity={0} />
      </linearGradient>
    </defs>
    {/* wall rug (тұскиіз) */}
    <g transform="translate(800 900)">
      <rect x={-110} y={0} width={220} height={150} rx={10} fill="#b0322a" />
      <rect x={-96} y={14} width={192} height={122} rx={6} fill="none" stroke="#f4c542" strokeWidth={5} />
      <Ornament x={-40} y={82} s={1} c="#f4c542" />
      <Ornament x={40} y={82} s={1} c="#f4c542" />
    </g>
    {/* floor + carpet */}
    <rect x={WALL_X} y={GROUND_Y - 10} width={480} height={30} fill="#b07a45" />
    <path d={`M${WALL_X + 70} ${GROUND_Y + 2} L1000 ${GROUND_Y + 2} L1020 ${GROUND_Y + 22} L${WALL_X + 50} ${GROUND_Y + 22} Z`} fill="#c0392b" />
    {/* outer right wall */}
    <rect x={1010} y={790} width={40} height={GROUND_Y - 780} fill={mix('#e9c48f', '#9c8a70', gloom)} />
  </g>
);

export const HouseFront: React.FC<WorldState> = ({t, doorOpen, thresholdGlow, borderLine, gloom}) => {
  const glow = thresholdGlow * (0.75 + 0.25 * Math.sin(t * 9));
  return (
    <g>
      {/* wall above doorway (lintel) */}
      <rect x={WALL_X - 26} y={790} width={52} height={90} fill={mix('#e9c48f', '#9c8a70', gloom)} />
      <rect x={WALL_X - 34} y={862} width={68} height={22} rx={4} fill="#8a5a33" />
      {/* closed door overlay covering the doorway when shut */}
      {doorOpen < 1 && (
        <rect x={WALL_X - 22} y={884} width={44} height={GROUND_Y - 890} fill="#8a5a33" opacity={1 - doorOpen} />
      )}
      {/* boundary line */}
      {borderLine > 0 && (
        <g opacity={borderLine}>
          <line x1={WALL_X} y1={884} x2={WALL_X} y2={GROUND_Y - 10} stroke="#ffd23f" strokeWidth={10} strokeDasharray="28 20" strokeDashoffset={-t * 80} strokeLinecap="round" />
        </g>
      )}
      {/* threshold (табалдырық) */}
      <g>
        {glow > 0 && <ellipse cx={WALL_X} cy={GROUND_Y + 2} rx={110} ry={34} fill="#ffd23f" opacity={glow * 0.55} />}
        <path d={`M${WALL_X - 50} ${GROUND_Y - 16} L${WALL_X + 50} ${GROUND_Y - 16} L${WALL_X + 58} ${GROUND_Y + 8} L${WALL_X - 58} ${GROUND_Y + 8} Z`}
          fill={glow > 0 ? mix('#9c6538', '#ffcf3a', glow) : '#9c6538'} stroke="#5e3a1f" strokeWidth={4} />
        <line x1={WALL_X - 40} y1={GROUND_Y - 6} x2={WALL_X + 40} y2={GROUND_Y - 6} stroke="#5e3a1f" strokeWidth={2} opacity={0.6} />
      </g>
    </g>
  );
};

export function mix(a: string, b: string, k: number): string {
  const pa = hex(a), pb = hex(b);
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, k))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
function hex(h: string): number[] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const DoorLeaf: React.FC<WorldState> = ({doorOpen}) => {
  const doorW = 150 * (1 - doorOpen) + 34 * doorOpen;
  return (
    <g>
        {/* door leaf, swinging inward */}
      <g>
        <path d={`M${WALL_X + 24} 884 L${WALL_X + 24 + doorW} ${884 + 18 * doorOpen} L${WALL_X + 24 + doorW} ${GROUND_Y - 6 - 18 * doorOpen} L${WALL_X + 24} ${GROUND_Y - 6} Z`}
          fill="#a0673a" stroke="#6b4225" strokeWidth={4} opacity={doorOpen} />
        <circle cx={WALL_X + 24 + doorW - 16} cy={1150} r={7} fill="#f4c542" />
      </g>
    </g>
  );
};
