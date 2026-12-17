import React from 'react';

// Wooden signpost with a small lantern lighting the plank.
export const Sign: React.FC<{x: number; y: number; n: number; label: string; t: number; lit: number}> = ({x, y, n, label, t, lit}) => {
  const w = Math.max(330, label.length * 34 + 96);
  const top = y - 650;
  const plankY = y - 640;
  const flick = 0.92 + 0.05 * Math.sin(t * 9 + n) + 0.03 * Math.sin(t * 23 + n * 2);
  const L = lit * flick;
  return (
    <g>
      <defs>
        <radialGradient id={`lant${n}`}>
          <stop offset="0" stopColor="#ffe6a8" stopOpacity={0.75 * L} />
          <stop offset="0.3" stopColor="#ffb85c" stopOpacity={0.28 * L} />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`plank${n}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b4529" />
          <stop offset="1" stopColor="#3a2516" />
        </linearGradient>
      </defs>
      {/* shadow of the post */}
      <ellipse cx={x + 40} cy={y + 2} rx={60} ry={6} fill="#0b0720" opacity={0.45} />
      {/* post */}
      <rect x={x - 8} y={top} width={16} height={650} rx={4} fill="#2e1d12" />
      <rect x={x + 2} y={top} width={4} height={650} fill="#5b3c24" opacity={0.6} />
      {/* glow */}
      <circle cx={x} cy={top - 4} r={300} fill={`url(#lant${n})`} />
      {/* plank */}
      <g>
        <rect x={x - w / 2} y={plankY} width={w} height={112} rx={10} fill={`url(#plank${n})`} stroke="#22150c" strokeWidth={3} />
        <rect x={x - w / 2 + 8} y={plankY + 8} width={w - 16} height={96} rx={7} fill="none" stroke="#d9a060" strokeOpacity={0.35 * L} strokeWidth={1.5} />
        <text x={x} y={plankY + 34} textAnchor="middle" fontFamily="InterK" fontWeight={500} fontSize={20}
          letterSpacing={5} fill="#f3d9a8" opacity={0.75}>{`${n}-КЕЗЕҢ`}</text>
        <text x={x} y={plankY + 86} textAnchor="middle" fontFamily="InterK" fontWeight={600} fontSize={44}
          letterSpacing={3} fill="#fff1d2" style={{filter: `drop-shadow(0 0 ${8 * L}px rgba(255,190,100,0.75))`}}>{label}</text>
      </g>
      {/* lantern on top */}
      <g transform={`translate(${x} ${top - 6})`}>
        <rect x={-13} y={-30} width={26} height={34} rx={5} fill="#2b1b10" />
        <rect x={-9} y={-26} width={18} height={26} rx={3} fill="#ffd27a" opacity={0.6 + 0.4 * L} />
        <circle cx={0} cy={-13} r={4} fill="#fff7dc" />
        <path d="M-15,-30 L0,-42 L15,-30 Z" fill="#2b1b10" />
      </g>
    </g>
  );
};
