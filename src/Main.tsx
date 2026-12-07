import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Cue, SCENE_COMPONENTS } from "./scenes";
import { OilboxLogo } from "./logo";
import { SCENES, SUB_GROUPS, TOTAL_FRAMES } from "./timeline";
import { FONT, INK, RED, RED_DARK, WHITE, YELLOW } from "./ui";

/* ---------------- fonts (Montserrat 900, Cyrillic + Cyrillic-ext covers all Kazakh letters) ---------------- */
const RANGES: [string, string][] = [
  ["cyrillic-ext", "U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F"],
  ["cyrillic", "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116"],
  ["latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"],
];
const FACES: [string, string, string][] = ["900", "700"].flatMap((w) => RANGES.map(([sub, r]) => [`montserrat-${sub}-${w}-normal.woff2`, r, w] as [string, string, string]));
const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(
      FACES.map(([file, range, weight]) => {
        const f = new FontFace("Montserrat", `url(${staticFile(`fonts/${file}`)}) format('woff2')`, { weight, unicodeRange: range });
        document.fonts.add(f);
        return f.load();
      }),
    )
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [handle]);
};

/* ---------------- background ---------------- */
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const rays = new Array(18).fill(0).map((_, i) => `rgba(255,255,255,${i % 2 ? 0 : 0.07}) ${i * 20}deg ${(i + 1) * 20}deg`).join(",");
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #FF2A2F 0%, ${RED} 45%, #A80713 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 540 - 1400, top: 860 - 1400, width: 2800, height: 2800, background: `conic-gradient(${rays})`, transform: `rotate(${frame * 0.35}deg)` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.13) 22%, transparent 24%)", backgroundSize: "34px 34px", backgroundPosition: `${frame * 0.6}px ${frame * 0.6}px`, maskImage: "linear-gradient(180deg, #000 0%, transparent 30%, transparent 70%, #000 100%)" }} />
      {/* floating shapes */}
      {new Array(14).fill(0).map((_, i) => {
        const x = (i * 211) % 1080;
        const y = (1920 + 200 - ((frame * (1.2 + (i % 4) * 0.5) + i * 160) % 2300)) - 100;
        const sz = 14 + (i % 3) * 10;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz, borderRadius: i % 2 ? "50%" : 4, background: i % 3 === 0 ? YELLOW : "rgba(255,255,255,0.55)", transform: `rotate(${frame * 2 + i * 30}deg)`, opacity: 0.55 }} />;
      })}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 220px rgba(60,0,0,0.55)" }} />
    </AbsoluteFill>
  );
};

/* ---------------- scene transition wrapper (whip-zoom in, quick punch out) ---------------- */
const SceneWrap: React.FC<{ frames: number; children: React.ReactNode; first?: boolean }> = ({ frames, children, first }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = first ? 1 : spring({ frame, fps, config: { damping: 15, stiffness: 220 } });
  const outP = interpolate(frame, [frames - 5, frames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = (1.18 - 0.18 * inP) * (1 + outP * 0.12);
  const rot = (1 - inP) * 4;
  const blur = (1 - inP) * 10 + outP * 8;
  return <AbsoluteFill style={{ transform: `scale(${scale}) rotate(${rot}deg)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity: 1 - outP * 0.6 }}>{children}</AbsoluteFill>;
};

const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 5], [0.55, 0], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: WHITE, opacity: o, pointerEvents: "none" }} />;
};

/* ---------------- persistent top tag + progress ---------------- */
const TopBar: React.FC = () => {
  const frame = useCurrentFrame();
  const show = 6;
  const hide = SCENES[5].from;
  const p = interpolate(frame, [show, show + 8, hide - 4, hide], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = spring({ frame: frame - show, fps: 30, config: { damping: 10, stiffness: 220 } });
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 165, transform: `translate(-50%,-50%) scale(${s * (0.6 + 0.4 * p)})`, opacity: p, filter: "drop-shadow(0 6px 0 rgba(90,0,8,0.55)) drop-shadow(0 0 18px rgba(0,0,0,0.25))" }}>
        <OilboxLogo height={84} tagline={false} />
      </div>
      <div style={{ position: "absolute", left: 140, top: 1680, width: 800, height: 10, borderRadius: 5, background: "rgba(0,0,0,0.25)" }}>
        <div style={{ width: `${(frame / TOTAL_FRAMES) * 100}%`, height: "100%", borderRadius: 5, background: YELLOW }} />
      </div>
    </>
  );
};

/* ---------------- subtitles: 2–3 words, spoken word in yellow, bottom edge at y≈1560 ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = SUB_GROUPS.find((x) => frame >= x.start && frame < x.end);
  if (!g) return null;
  const pop = spring({ frame: frame - g.start, fps, config: { damping: 10, stiffness: 260 } });
  let active = -1;
  g.words.forEach((w, i) => {
    if (frame >= Math.floor(w.start)) active = i;
  });
  const chars = g.words.reduce((a, w) => a + w.w.length + 1, 0);
  const size = Math.min(70, Math.floor(840 / (chars * 0.8)));
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: 1440, height: 120, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div style={{ transform: `scale(${0.7 + 0.3 * pop})`, transformOrigin: "50% 100%", display: "flex", gap: Math.round(size * 0.42), padding: "10px 26px 14px", borderRadius: 26, background: "rgba(40,0,4,0.55)", whiteSpace: "nowrap" }}>
        {g.words.map((w, i) => (
          <span
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1.15,
              textTransform: "uppercase",
              color: i === active ? YELLOW : WHITE,
              transform: i === active ? "scale(1.08)" : "scale(1)",
              display: "inline-block",
              textShadow: `0 4px 0 ${RED_DARK}`,
            }}
          >
            {w.w}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ---------------- camera shake on impact cues ---------------- */
const useShake = (impacts: number[]) => {
  const frame = useCurrentFrame();
  let dx = 0;
  let dy = 0;
  for (const f of impacts) {
    const t = frame - f;
    if (t >= 0 && t < 10) {
      const a = (1 - t / 10) * 14;
      dx += Math.sin(t * 2.7) * a;
      dy += Math.cos(t * 3.3) * a;
    }
  }
  return { dx, dy };
};

const SFX_FILES: Record<Cue["s"], string> = { pop: "pop", click: "click", stamp: "stamp", whoosh: "whoosh", ding: "ding", hit: "hit" };
const SFX_VOL: Record<Cue["s"], number> = { pop: 0.32, click: 0.38, stamp: 0.55, whoosh: 0.28, ding: 0.3, hit: 0.7 };

/* music ducks under the narrator so every word stays clear */
const SPEECH = SCENES.map((s) => [s.from + s.words[0].s * 30 - 4, s.from + s.words[s.words.length - 1].e * 30 + 4]);
const musicVolume = (f: number) => {
  const speaking = SPEECH.some(([a, b]) => f >= a && f <= b);
  const dist = Math.min(...SPEECH.map(([a, b]) => (f < a ? a - f : f > b ? f - b : 0)));
  const base = speaking ? 0.09 : 0.09 + Math.min(1, dist / 6) * 0.09;
  const fadeIn = Math.min(1, f / 8);
  const fadeOut = Math.min(1, (TOTAL_FRAMES - f) / 30);
  return base * fadeIn * fadeOut;
};

export const Main: React.FC = () => {
  useFonts();
  const cues: Cue[] = [];
  SCENES.forEach((s, i) => {
    if (i > 0) cues.push({ f: s.from - 4, s: "whoosh", v: 0.55 });
    SCENE_COMPONENTS[s.key].cues().forEach((c) => cues.push({ ...c, f: Math.max(0, s.from + c.f) }));
  });
  const impacts = cues.filter((c) => c.s === "stamp" || c.s === "hit").map((c) => c.f);
  const { dx, dy } = useShake(impacts);

  return (
    <AbsoluteFill style={{ background: RED }}>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px)` }}>
        {SCENES.map((s, i) => {
          const { C } = SCENE_COMPONENTS[s.key];
          return (
            <Sequence key={s.key} from={s.from} durationInFrames={s.frames} name={s.key}>
              <SceneWrap frames={i === SCENES.length - 1 ? s.frames + 100 : s.frames} first={i === 0}>
                <C />
              </SceneWrap>
              <Flash />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <TopBar />
      <Subtitles />

      {/* audio */}
      <Audio src={staticFile("audio/music.wav")} volume={musicVolume} />
      {SCENES.map((s) => (
        <Sequence key={`v-${s.key}`} from={s.from} durationInFrames={Math.ceil(s.duration * 30) + 2}>
          <Audio src={staticFile(`audio/${s.key}.wav`)} volume={1.15} />
        </Sequence>
      ))}
      {cues.map((c, i) => (
        <Sequence key={`sfx-${i}`} from={c.f} durationInFrames={40}>
          <Audio src={staticFile(`audio/${SFX_FILES[c.s]}.wav`)} volume={(c.v ?? 1) * SFX_VOL[c.s]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
