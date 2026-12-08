import React from "react";
import {
  AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { END_FROM, FPS, Scene, TIMED, TOTAL_FRAMES } from "./timeline";
import { FONT, INK, WHITE, YELLOW } from "./ui";
import { OilboxIcon, Wordmark } from "./logo";

const fit = (text: string, base: number, width = 940) => Math.min(base, width / (text.length * 0.76));

/* ---------- caption block ---------- */
const Caption: React.FC<{ lines: string[]; dur: number; hook?: boolean }> = ({ lines, dur, hook }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = interpolate(frame, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: hook ? "center" : "flex-end", alignItems: "center", paddingBottom: hook ? 0 : 330 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: out, transform: `scale(${0.9 + 0.1 * out})` }}>
        {lines.map((l, i) => {
          const s = spring({ frame: frame - 2 - i * 4, fps, config: { damping: 13, stiffness: 170, mass: 0.7 } });
          const hi = i === lines.length - 1;
          const base = hook ? 150 : hi ? 104 : 84;
          const size = fit(l, base, hi ? 880 : 960);
          return (
            <div key={i} style={{
              transform: `translateX(${(1 - s) * (i % 2 ? 260 : -260)}px) rotate(${hi ? -2.5 : 0}deg) scale(${0.6 + 0.4 * s})`,
              opacity: Math.min(1, s * 1.4),
              fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, textTransform: l.includes("Oilbox") ? "none" : "uppercase",
              color: hi ? INK : WHITE,
              background: hi ? YELLOW : "transparent",
              padding: hi ? "10px 30px 14px" : 0,
              borderRadius: hi ? 14 : 0,
              boxShadow: hi ? "0 14px 40px rgba(0,0,0,0.45)" : "none",
              textShadow: hi ? "none" : "0 6px 24px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9)",
              whiteSpace: "nowrap",
            }}>{l}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const StepChip: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });
  return (
    <div style={{
      position: "absolute", right: 60, top: 92, transform: `scale(${s})`, transformOrigin: "right center",
      fontFamily: FONT, fontWeight: 900, fontSize: 44, color: YELLOW, border: `5px solid ${YELLOW}`,
      borderRadius: 999, padding: "8px 30px", background: "rgba(20,22,25,0.55)", letterSpacing: 2,
    }}>{text}</div>
  );
};

/* ---------- one footage scene ---------- */
const ClipScene: React.FC<{ s: Scene & { dur: number }; index: number }> = ({ s, index }) => {
  const frame = useCurrentFrame();
  const punch = interpolate(frame, [0, 7], [1.22, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const drift = interpolate(frame, [0, s.dur], [1.04, 1.12]);
  const blur = interpolate(frame, [0, 5], [10, 0], { extrapolateRight: "clamp" });
  const flash = index === 0 ? 0 : interpolate(frame, [0, 5], [0.45, 0], { extrapolateRight: "clamp" });
  const dx = interpolate(frame, [0, s.dur], index % 2 ? [-18, 18] : [18, -18]);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${punch * drift}) translateX(${dx}px)`, filter: `blur(${blur}px) saturate(1.12) contrast(1.06)` }}>
        <OffthreadVideo src={staticFile(`clips/${s.clip}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.7) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: "white", opacity: flash }} />
      {s.step && <StepChip text={s.step} />}
      <Caption lines={s.lines} dur={s.dur} hook={s.hook} />
    </AbsoluteFill>
  );
};

/* ---------- persistent brand badge ---------- */
const Badge: React.FC = () => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [TIMED[1].from, TIMED[1].from + 10, END_FROM - 4, END_FROM], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 56, top: 80, display: "flex", alignItems: "center", gap: 18, opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
      <OilboxIcon size={96} />
      <div style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.7))" }}><Wordmark size={58} /></div>
    </div>
  );
};

/* ---------- end card ---------- */
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (d: number, k = 160) => spring({ frame: frame - d, fps, config: { damping: 12, stiffness: k } });
  const pulse = 1 + 0.045 * Math.sin((frame / fps) * Math.PI * 2 * 1.05);
  const spin = interpolate(sp(0, 90), [0, 1], [-140, 0]);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <AbsoluteFill style={{ transform: `scale(${1.25 + frame * 0.0015})`, filter: "blur(16px) brightness(0.38) saturate(1.2)" }}>
        <OffthreadVideo src={staticFile("clips/s14_endbg.mp4")} muted playbackRate={0.45} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "white", opacity: interpolate(frame, [0, 6], [0.6, 0], { extrapolateRight: "clamp" }) }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 22, paddingBottom: 0 }}>
        <div style={{ transform: `scale(${sp(0, 120)}) rotate(${spin}deg)` }}><OilboxIcon size={210} /></div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: -10 }}>
          <div style={{ transform: `scale(${sp(6)})`, filter: "drop-shadow(0 8px 26px rgba(0,0,0,0.6))" }}><Wordmark size={190} /></div>
          <div style={{ opacity: sp(9), fontFamily: FONT, fontWeight: 700, fontSize: 44, color: WHITE, marginTop: 6, whiteSpace: "nowrap" }}>Масло по допуску, Сервис по совести!</div>
          <div style={{ height: 8, width: 840 * Math.min(1, Math.max(0, sp(10, 90))), background: YELLOW, borderRadius: 4, marginTop: 14 }} />
        </div>
        <div style={{ opacity: sp(11), transform: `translateY(${(1 - sp(11)) * 40}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 50, color: WHITE, letterSpacing: 3, textTransform: "uppercase", marginTop: 10 }}>Пункт замены масла</div>
        <div style={{ opacity: sp(15), transform: `translateY(${(1 - sp(15)) * 40}px)`, fontFamily: FONT, fontWeight: 700, fontSize: 46, color: YELLOW }}>Май ауыстыру орталығы</div>
        <div style={{
          marginTop: 26, opacity: sp(19), transform: `translateY(${(1 - sp(19)) * 40}px)`,
          display: "flex", alignItems: "center", gap: 22, background: "rgba(20,22,25,0.6)",
          border: `4px solid ${YELLOW}`, borderRadius: 28, padding: "20px 38px",
        }}>
          <svg viewBox="0 0 24 24" width={84} height={84}>
            <path d="M12 2C8 2 5 5.1 5 9c0 5.3 7 13 7 13s7-7.7 7-13c0-3.9-3-7-7-7z" fill={YELLOW} />
            <circle cx="12" cy="9" r="2.8" fill={INK} />
          </svg>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: WHITE, lineHeight: 1.05 }}>ул. Шоссейная, 3</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: YELLOW, lineHeight: 1.05 }}>с. Енбекши</div>
          </div>
        </div>
        <div style={{ opacity: sp(22), transform: `translateY(${(1 - sp(22)) * 40}px)`, display: "flex", alignItems: "center", gap: 18 }}>
          <svg viewBox="0 0 24 24" width={64} height={64}>
            <circle cx="12" cy="12" r="12" fill={YELLOW} />
            <path d="M8.6 5.8l1.6 2.9c.2.4.1.9-.2 1.2l-1 .9c.7 1.5 1.8 2.6 3.3 3.3l.9-1c.3-.3.8-.4 1.2-.2l2.9 1.6c.4.2.6.7.4 1.1l-.6 1.6c-.3.7-1 1.1-1.8 1-4.9-.6-8.7-4.4-9.3-9.3-.1-.8.3-1.5 1-1.8l1.6-.6c.4-.2.9 0 1.1.4z" fill={INK} />
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: WHITE, letterSpacing: 1, whiteSpace: "nowrap", textShadow: "0 6px 20px rgba(0,0,0,0.7)" }}>+7 747 500 55 26</div>
        </div>
        <div style={{ marginTop: 14, transform: `scale(${sp(27) * pulse})`, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: INK, background: YELLOW, borderRadius: 999, padding: "26px 64px", boxShadow: "0 18px 50px rgba(245,194,26,0.35)", textTransform: "uppercase" }}>Ждём вас!</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const musicVol = (f: number) => 0.6 * interpolate(f, [0, 8, TOTAL_FRAMES - 40, TOTAL_FRAMES - 2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  void frame;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {TIMED.map((s, i) => (
        <Sequence key={s.clip} from={s.from} durationInFrames={s.dur} premountFor={FPS}>
          <ClipScene s={s} index={i} />
        </Sequence>
      ))}
      <Sequence from={END_FROM} premountFor={FPS}><EndCard /></Sequence>
      <Badge />
      <Audio src={staticFile("audio/music.wav")} volume={musicVol} />
      {TIMED.map((s) => s.sfx && (
        <Sequence key={`sfx-${s.clip}`} from={s.from} durationInFrames={45}>
          <Audio src={staticFile(`audio/${s.sfx}.wav`)} volume={s.sfx === "whoosh" ? 0.5 : 0.7} />
        </Sequence>
      ))}
      <Sequence from={END_FROM} durationInFrames={60}><Audio src={staticFile("audio/hit.wav")} volume={0.8} /></Sequence>
      <Sequence from={END_FROM + 22} durationInFrames={40}><Audio src={staticFile("audio/ding.wav")} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
