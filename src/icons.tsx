import React from "react";
import { useCurrentFrame } from "remotion";
import { INK, YELLOW } from "./ui";

/** Dashboard-style oil-pressure warning light (oil can with drip). */
export const OilCanIcon: React.FC<{ size?: number; color?: string; blink?: boolean }> = ({ size = 300, color = YELLOW, blink = true }) => {
  const frame = useCurrentFrame();
  const on = !blink || Math.floor(frame / 6) % 2 === 0;
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: INK, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: on ? `0 0 60px 10px ${color}99, inset 0 0 0 10px ${color}` : `inset 0 0 0 10px #5a4a10`, border: "8px solid #fff" }}>
      <svg viewBox="0 0 120 80" width={size * 0.7} style={{ opacity: on ? 1 : 0.35 }}>
        <g fill={color}>
          {/* body */}
          <path d="M28 30 h46 l26 -10 l4 4 l-24 22 v14 a4 4 0 0 1 -4 4 h-48 a4 4 0 0 1 -4 -4 v-26 a4 4 0 0 1 4 -4z" />
          {/* lid */}
          <rect x="40" y="20" width="18" height="8" rx="2" />
          <rect x="44" y="14" width="10" height="7" rx="2" />
          {/* handle */}
          <path d="M24 34 h-12 a6 6 0 0 0 -6 6 v8 l8 8 h6 v-6 l-6 -6 v-4 h10z" />
          {/* drip */}
          <path d="M110 32 q-5 8 -5 12 a5 5 0 0 0 10 0 q0 -4 -5 -12z" />
        </g>
      </svg>
    </div>
  );
};

/** Oil drop; `dirty` = dark sludge, otherwise fresh golden oil. */
export const OilDrop: React.FC<{ size?: number; dirty?: boolean }> = ({ size = 380, dirty = false }) => {
  const frame = useCurrentFrame();
  const id = dirty ? "dirty" : "clean";
  return (
    <svg viewBox="0 0 100 130" width={size} height={size * 1.3} style={{ overflow: "visible", filter: "drop-shadow(0 18px 0 rgba(0,0,0,0.25))" }}>
      <defs>
        <radialGradient id={`g-${id}`} cx="35%" cy="60%" r="70%">
          {dirty ? (
            <>
              <stop offset="0%" stopColor="#5b3a1a" />
              <stop offset="60%" stopColor="#2a1708" />
              <stop offset="100%" stopColor="#0d0703" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFF3A6" />
              <stop offset="55%" stopColor="#FFC20E" />
              <stop offset="100%" stopColor="#D88A00" />
            </>
          )}
        </radialGradient>
      </defs>
      <path d="M50 4 C50 4 12 58 12 84 a38 38 0 0 0 76 0 C88 58 50 4 50 4z" fill={`url(#g-${id})`} stroke="#fff" strokeWidth="4" />
      <ellipse cx="34" cy="80" rx="7" ry="14" fill="#fff" opacity={dirty ? 0.18 : 0.6} transform="rotate(18 34 80)" />
      {dirty &&
        [0, 1, 2, 3].map((i) => {
          const t = (frame * 0.6 + i * 22) % 50;
          return <circle key={i} cx={40 + ((i * 13) % 30)} cy={112 - t} r={2.5 + (i % 2) * 1.5} fill="#7a5530" opacity={1 - t / 50} />;
        })}
    </svg>
  );
};

/** Calendar sticker with one circled day. */
export const CalendarIcon: React.FC<{ size?: number; circleProgress?: number; label?: string }> = ({ size = 260, circleProgress = 1, label = "МЕРЗІМ" }) => {
  const cells = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 5; c++) cells.push(<rect key={`${r}-${c}`} x={14 + c * 15} y={44 + r * 12} width={11} height={8} rx={2} fill="#E9E2D6" />);
  const circ = 2 * Math.PI * 11;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.25))" }}>
      <rect x="6" y="12" width="88" height="84" rx="10" fill="#fff" />
      <rect x="6" y="12" width="88" height="26" rx="10" fill={INK} />
      <rect x="6" y="28" width="88" height="10" fill={INK} />
      <rect x="24" y="5" width="7" height="16" rx="3" fill="#bbb" />
      <rect x="69" y="5" width="7" height="16" rx="3" fill="#bbb" />
      <text x="50" y="32" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="12" fill={YELLOW}>
        {label}
      </text>
      {cells}
      <circle cx={14 + 3 * 15 + 5.5} cy={44 + 2 * 12 + 4} r={11} fill="none" stroke="#E1121F" strokeWidth="3.5" strokeDasharray={circ} strokeDashoffset={circ * (1 - circleProgress)} strokeLinecap="round" transform={`rotate(-90 ${14 + 3 * 15 + 5.5} ${44 + 2 * 12 + 4})`} />
    </svg>
  );
};

/** Owner's manual booklet. */
export const ManualIcon: React.FC<{ size?: number }> = ({ size = 240 }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.25))" }}>
    <rect x="16" y="8" width="70" height="86" rx="6" fill="#fff" />
    <rect x="16" y="8" width="14" height="86" rx="6" fill={YELLOW} />
    <rect x="38" y="22" width="38" height="7" rx="3" fill={INK} />
    <rect x="38" y="36" width="30" height="5" rx="2.5" fill="#ccc" />
    <rect x="38" y="46" width="34" height="5" rx="2.5" fill="#ccc" />
    <rect x="38" y="56" width="26" height="5" rx="2.5" fill="#ccc" />
    {/* small car outline */}
    <path d="M40 78 l4 -8 h20 l4 8 h4 v6 h-36 v-6z" fill="#E1121F" />
    <circle cx="46" cy="85" r="4" fill={INK} />
    <circle cx="66" cy="85" r="4" fill={INK} />
  </svg>
);

/** Side-view car silhouette. */
export const CarIcon: React.FC<{ size?: number; color?: string; wheelSpin?: number }> = ({ size = 160, color = YELLOW, wheelSpin = 0 }) => (
  <svg viewBox="0 0 120 56" width={size} height={(size * 56) / 120} style={{ overflow: "visible", filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.3))" }}>
    <path d="M8 36 q0 -10 10 -12 l18 -4 l14 -12 h34 l16 14 l12 3 q6 2 6 9 v6 h-110z" fill={color} stroke={INK} strokeWidth="3" />
    <path d="M42 20 l10 -9 h14 v9z M70 11 h12 l10 9 h-22z" fill="#9fd8ff" stroke={INK} strokeWidth="2" />
    {[28, 92].map((cx) => (
      <g key={cx} transform={`rotate(${wheelSpin} ${cx} 44)`}>
        <circle cx={cx} cy="44" r="11" fill={INK} />
        <circle cx={cx} cy="44" r="5" fill="#ddd" />
        <rect x={cx - 1.2} y="34" width="2.4" height="20" fill="#888" />
      </g>
    ))}
  </svg>
);
