import React from "react";
import { FONT, INK, YELLOW } from "./ui";

/** Gear + oil drop mark, in the colours of the Oilbox brand. */
export const OilboxIcon: React.FC<{ size?: number; bg?: string; fg?: string }> = ({ size = 200, bg = YELLOW, fg = INK }) => {
  const teeth = 10;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <rect x="0" y="0" width="100" height="100" rx="16" fill={bg} />
      {Array.from({ length: teeth }).map((_, i) => (
        <path key={i} d="M43.5 9 h13 l1.6 9.5 h-16.2z" transform={`rotate(${(360 / teeth) * i} 50 50)`} fill={fg} />
      ))}
      <circle cx="50" cy="50" r="33" fill={fg} />
      <circle cx="50" cy="50" r="27" fill={bg} />
      <path d="M50 28 C44 36 34.5 46 34.5 58 C34.5 66 40 72 46 74.5 L46 79 L54 79 L54 74.5 C60 72 65.5 66 65.5 58 C65.5 46 56 36 50 28Z" fill={fg} />
    </svg>
  );
};

export const Wordmark: React.FC<{ size: number; color?: string }> = ({ size, color = YELLOW }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, letterSpacing: -size * 0.015, lineHeight: 1 }}>Oilbox</div>
);
