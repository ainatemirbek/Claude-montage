import React from "react";
import { FONT, INK, WHITE, YELLOW } from "./ui";

/** Oilbox brand mark: gear with an oil drop on a yellow rounded square (vector redraw of the client logo). */
export const OilboxIcon: React.FC<{ size?: number; bg?: string; fg?: string }> = ({ size = 200, bg = YELLOW, fg = INK }) => {
  const teeth = 10;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = (360 / teeth) * i;
    parts.push(<path key={i} d="M43.5 9 h13 l1.6 9.5 h-16.2z" transform={`rotate(${a} 50 50)`} fill={fg} />);
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <rect x="0" y="0" width="100" height="100" rx="14" fill={bg} />
      {parts}
      <circle cx="50" cy="50" r="33" fill={fg} />
      <circle cx="50" cy="50" r="27" fill={bg} />
      {/* oil drop merging into the bottom of the gear ring */}
      <path d="M50 28 C44 36 34.5 46 34.5 58 C34.5 66 40 72 46 74.5 L46 79 L54 79 L54 74.5 C60 72 65.5 66 65.5 58 C65.5 46 56 36 50 28Z" fill={fg} />
    </svg>
  );
};

/** Full lockup: icon + "Oilbox" + tagline with underline. */
export const OilboxLogo: React.FC<{ height?: number; tagline?: boolean; textColor?: string }> = ({ height = 200, tagline = true, textColor = YELLOW }) => (
  <div style={{ display: "flex", alignItems: "center", gap: height * 0.14 }}>
    <OilboxIcon size={height} />
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: height * 0.72, lineHeight: 0.95, color: textColor, letterSpacing: -height * 0.012 }}>Oilbox</div>
      {tagline && (
        <>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: height * 0.135, color: WHITE, whiteSpace: "nowrap", marginTop: height * 0.06 }}>Май — допускке сай, сервис — адал!</div>
          <div style={{ height: height * 0.03, background: YELLOW, marginTop: height * 0.04, borderRadius: 2 }} />
        </>
      )}
    </div>
  </div>
);
