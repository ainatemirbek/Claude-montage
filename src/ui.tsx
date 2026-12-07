import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const RED = "#E1121F";
export const RED_DARK = "#8E0610";
export const YELLOW = "#FFD60A";
export const WHITE = "#FFFFFF";
export const INK = "#1A0A0C";
export const FONT = "'Montserrat', sans-serif";
export const EMOJI = "'Noto Color Emoji', sans-serif";

/** Springy 0→1 value with overshoot, starting at `delay` frames. */
export const usePop = (delay = 0, stiffness = 210, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { stiffness, damping, mass: 0.7 } });
};

type PopProps = {
  delay?: number;
  x: number; // center x (px)
  y: number; // center y (px)
  rotate?: number;
  from?: number; // initial scale
  children: React.ReactNode;
  style?: React.CSSProperties;
  stiffness?: number;
  damping?: number;
  slideX?: number;
  slideY?: number;
};

/** Absolutely-positioned element that pops in with a spring (scale + slight rotation). */
export const Pop: React.FC<PopProps> = ({ delay = 0, x, y, rotate = 0, from = 0, children, style, stiffness, damping, slideX = 0, slideY = 0 }) => {
  const frame = useCurrentFrame();
  const p = usePop(delay, stiffness, damping);
  if (frame < delay) return null;
  const s = from + (1 - from) * p;
  const r = rotate + (1 - p) * -14;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) translate(${(1 - p) * slideX}px, ${(1 - p) * slideY}px) scale(${s}) rotate(${r}deg)`,
        opacity: Math.min(1, p * 3),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Gentle idle float so nothing on screen is ever fully static. */
export const useFloat = (amp = 6, speed = 0.08, phase = 0) => {
  const frame = useCurrentFrame();
  return Math.sin(frame * speed + phase) * amp;
};

export const Title: React.FC<{ children: React.ReactNode; size?: number; color?: string; shadow?: string; style?: React.CSSProperties }> = ({
  children,
  size = 96,
  color = WHITE,
  shadow = RED_DARK,
  style,
}) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1.02,
      color,
      textTransform: "uppercase",
      textAlign: "center",
      whiteSpace: "nowrap",
      letterSpacing: -1,
      textShadow: `0 ${Math.round(size / 14)}px 0 ${shadow}, 0 ${Math.round(size / 7)}px 24px rgba(0,0,0,0.25)`,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; style?: React.CSSProperties }> = ({
  children,
  bg = YELLOW,
  color = INK,
  size = 44,
  style,
}) => (
  <div
    style={{
      background: bg,
      color,
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      padding: `${size * 0.32}px ${size * 0.7}px`,
      borderRadius: size,
      whiteSpace: "nowrap",
      textTransform: "uppercase",
      boxShadow: `0 ${size / 6}px 0 rgba(0,0,0,0.28)`,
      display: "flex",
      alignItems: "center",
      gap: size * 0.3,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Emoji: React.FC<{ e: string; size?: number; style?: React.CSSProperties }> = ({ e, size = 80, style }) => (
  <span style={{ fontFamily: EMOJI, fontSize: size, lineHeight: 1, ...style }}>{e}</span>
);

/** Starburst badge (sticker) with text. */
export const Burst: React.FC<{ size?: number; color?: string; children: React.ReactNode; spin?: boolean }> = ({ size = 240, color = YELLOW, children, spin = true }) => {
  const frame = useCurrentFrame();
  const pts: string[] = [];
  const n = 16;
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? 50 : 41;
    const a = (Math.PI * i) / n;
    pts.push(`${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`);
  }
  return (
    <div style={{ width: size, height: size, position: "relative" }}>
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: "absolute", transform: `rotate(${spin ? frame * 0.8 : 0}deg)`, filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.25))" }}>
        <polygon points={pts.join(" ")} fill={color} />
        <circle cx="50" cy="50" r="35" fill="none" stroke={INK} strokeWidth="1.2" strokeDasharray="2 2" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily: FONT, fontWeight: 900, color: INK, textAlign: "center", lineHeight: 1 }}>
        {children}
      </div>
    </div>
  );
};

/** Ink stamp that slams onto the surface. */
export const Stamp: React.FC<{ delay: number; x: number; y: number; text: string; rotate?: number; color?: string; size?: number }> = ({ delay, x, y, text, rotate = -12, color = "#D0101C", size = 66 }) => {
  const frame = useCurrentFrame();
  if (frame < delay) return null;
  const t = frame - delay;
  const scale = interpolate(t, [0, 5, 8, 11], [2.6, 0.92, 1.04, 1], { extrapolateRight: "clamp" });
  const op = interpolate(t, [0, 3], [0, 0.92], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`,
        opacity: op,
        border: `9px solid ${color}`,
        outline: `3px solid ${color}`,
        outlineOffset: 6,
        borderRadius: 18,
        padding: "10px 30px",
        color,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        whiteSpace: "nowrap",
        letterSpacing: 2,
        background: "rgba(251,246,234,0.88)",
        maskImage: "radial-gradient(circle at 30% 40%, #000 55%, rgba(0,0,0,0.75) 75%, #000 90%)",
      }}
    >
      {text}
    </div>
  );
};

/** Dashed guide line drawn progressively from (x1,y1) to (x2,y2). */
export const Guide: React.FC<{ delay: number; x1: number; y1: number; x2: number; y2: number; color?: string; dur?: number; arrow?: boolean }> = ({
  delay,
  x1,
  y1,
  x2,
  y2,
  color = WHITE,
  dur = 10,
  arrow = true,
}) => {
  const frame = useCurrentFrame();
  if (frame < delay) return null;
  const p = interpolate(frame - delay, [0, dur], [0, 1], { extrapolateRight: "clamp" });
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={7} strokeDasharray="4 16" strokeLinecap="round" />
      <circle cx={x1} cy={y1} r={11} fill={color} />
      {arrow && p > 0.1 && <polygon points="0,-17 28,0 0,17" fill={color} transform={`translate(${ex},${ey}) rotate(${ang})`} />}
    </svg>
  );
};

/** Animated number counter. */
export const useCount = (delay: number, dur: number, to: number, from = 0) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eased = 1 - Math.pow(1 - p, 3);
  return Math.round(from + (to - from) * eased);
};

export const fmt = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
