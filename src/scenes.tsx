import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CalendarIcon, CarIcon, ManualIcon, OilCanIcon, OilDrop } from "./icons";
import { SceneKey, wf } from "./timeline";
import { OilboxIcon, OilboxLogo } from "./logo";
import { Burst, Emoji, FONT, fmt, Guide, INK, Pill, Pop, RED, RED_DARK, Stamp, Title, useCount, useFloat, WHITE, YELLOW } from "./ui";

export type Cue = { f: number; s: "pop" | "click" | "stamp" | "whoosh" | "ding" | "hit"; v?: number };

/* ============================== 1. HOOK ============================== */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const fl = useFloat(8, 0.12);
  // "ТОҚТА!" slams in from huge scale on frame 0
  const slam = interpolate(frame, [0, 6, 9, 12], [3.2, 0.9, 1.06, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Pop delay={3} x={540} y={540 + fl} stiffness={260}>
        <OilCanIcon size={330} />
      </Pop>
      <Pop delay={9} x={815} y={405} rotate={14}>
        <Emoji e="⚠️" size={120} />
      </Pop>
      <Pop delay={12} x={255} y={430} rotate={-14}>
        <Burst size={190}>
          <span style={{ fontSize: 34 }}>НАЗАР</span>
          <span style={{ fontSize: 34 }}>АУДАР!</span>
        </Burst>
      </Pop>
      <div style={{ position: "absolute", left: 540, top: 865, transform: `translate(-50%,-50%) scale(${slam}) rotate(-4deg)` }}>
        <Title size={200} color={YELLOW}>
          ТОҚТА!
        </Title>
      </div>
      <Pop delay={wf("hook", 1) - 2} x={540} y={1055}>
        <Title size={104}>МОТОРЫҢ</Title>
      </Pop>
      <Pop delay={wf("hook", 2) - 2} x={540} y={1185} rotate={-3}>
        <div style={{ background: INK, padding: "8px 34px 18px", borderRadius: 18, transform: "rotate(-3deg)", boxShadow: `0 10px 0 ${RED_DARK}` }}>
          <Title size={100} color={YELLOW} shadow="transparent">
            ЕСКІ МАЙМЕН
          </Title>
        </div>
      </Pop>
      <Pop delay={wf("hook", 4) - 2} x={540} y={1320}>
        <Title size={104}>ЖҮР МЕ?</Title>
      </Pop>
    </AbsoluteFill>
  );
};
export const hookCues = (): Cue[] => [
  { f: 0, s: "hit", v: 0.9 },
  { f: 1, s: "stamp", v: 0.8 },
  { f: 3, s: "pop" },
  { f: 9, s: "pop" },
  { f: 12, s: "pop" },
  { f: wf("hook", 1) - 2, s: "pop" },
  { f: wf("hook", 2) - 2, s: "pop" },
  { f: wf("hook", 4) - 2, s: "pop" },
];

/* ============================= 2. PROBLEM ============================ */
const RedX: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = interpolate(frame - delay, [0, 4, 7], [1.8, 0.95, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < delay) return null;
  return (
    <svg viewBox="0 0 100 100" width={190} height={190} style={{ position: "absolute", left: 820 - 95, top: 500 - 95, transform: `scale(${s})`, overflow: "visible" }}>
      <line x1="12" y1="12" x2={12 + 76 * p} y2={12 + 76 * p} stroke={RED} strokeWidth="16" strokeLinecap="round" />
      <line x1="88" y1="12" x2={88 - 76 * p} y2={12 + 76 * p} stroke={RED} strokeWidth="16" strokeLinecap="round" />
      <line x1="12" y1="12" x2={12 + 76 * p} y2={12 + 76 * p} stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
};

const UpArrow: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const b = Math.abs(Math.sin((frame - delay) * 0.25)) * -10;
  return <span style={{ display: "inline-block", transform: `translateY(${b}px)`, color: RED }}>↑</span>;
};

export const ProblemScene: React.FC = () => {
  const fl = useFloat(10, 0.1);
  const t1 = wf("problem", 6);
  const t2 = wf("problem", 8);
  return (
    <AbsoluteFill>
      <Pop delay={0} x={540} y={340}>
        <Pill bg={WHITE} color={RED} size={56}>
          <Emoji e="🛢️" size={56} /> ЕСКІ МАЙ
        </Pill>
      </Pop>
      <Pop delay={3} x={470} y={665 + fl}>
        <OilDrop size={300} dirty />
      </Pop>
      <Pop delay={wf("problem", 2) - 2} x={250} y={500} rotate={-10}>
        <Pill size={40}>ҚОЮЛАНАДЫ</Pill>
      </Pop>
      <Pop delay={wf("problem", 3)} x={820} y={500}>
        <Emoji e="🛡️" size={160} />
      </Pop>
      <RedX delay={wf("problem", 5)} />
      <Pop delay={wf("problem", 5) + 3} x={810} y={650} rotate={4}>
        <Pill bg={INK} color={WHITE} size={34}>
          ҚОРҒАМАЙДЫ
        </Pill>
      </Pop>
      <Guide delay={t1 - 6} x1={430} y1={880} x2={300} y2={1040} color={WHITE} dur={8} />
      <Guide delay={t2 - 6} x1={510} y1={880} x2={770} y2={1040} color={WHITE} dur={8} />
      <Pop delay={t1} x={290} y={1135} rotate={-4}>
        <Pill size={60}>
          ҮЙКЕЛІС <UpArrow delay={t1} />
        </Pill>
      </Pop>
      <Pop delay={t2} x={780} y={1135} rotate={4}>
        <Pill size={60}>
          ҚЫЗУ <UpArrow delay={t2} />
        </Pill>
      </Pop>
      <Pop delay={t2 + 6} x={930} y={1030} rotate={12}>
        <Emoji e="🔥" size={100} />
      </Pop>
      <Pop delay={wf("problem", 9)} x={540} y={1295}>
        <Title size={76} color={WHITE}>
          ҚОЗҒАЛТҚЫШ ТОЗАДЫ
        </Title>
      </Pop>
    </AbsoluteFill>
  );
};
export const problemCues = (): Cue[] => [
  { f: 0, s: "pop" },
  { f: 3, s: "pop" },
  { f: wf("problem", 2) - 2, s: "pop" },
  { f: wf("problem", 3), s: "pop" },
  { f: wf("problem", 5), s: "stamp", v: 0.7 },
  { f: wf("problem", 6) - 6, s: "click" },
  { f: wf("problem", 6), s: "pop" },
  { f: wf("problem", 8) - 6, s: "click" },
  { f: wf("problem", 8), s: "pop" },
  { f: wf("problem", 9), s: "pop" },
];

/* ============================= 3. SCHEDULE =========================== */
const Road: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const X0 = 150;
  const X1 = 930; // = 10 000 km
  const xAt = (km: number) => X0 + ((X1 - X0) * km) / 10000;
  const appear = spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 160 } });
  const km = useCount(delay + 6, 40, 10000);
  const carX = xAt(km);
  const zone = spring({ frame: frame - delay - 30, fps, config: { damping: 12 } });
  if (frame < delay) return null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: appear }}>
      {/* road */}
      <div style={{ position: "absolute", left: X0 - 20, top: 1212, width: (X1 - X0 + 40) * appear, height: 26, background: INK, borderRadius: 13 }} />
      <div style={{ position: "absolute", left: X0, top: 1223, width: (X1 - X0) * appear, height: 4, backgroundImage: `repeating-linear-gradient(90deg, ${WHITE} 0 26px, transparent 26px 50px)` }} />
      {/* recommended zone 7–10k */}
      <div style={{ position: "absolute", left: xAt(7000), top: 1206, width: (xAt(10000) - xAt(7000)) * zone, height: 38, background: YELLOW, opacity: 0.9, borderRadius: 10, boxShadow: `0 0 30px ${YELLOW}` }} />
      {[0, 7000, 10000].map((k) => (
        <div key={k} style={{ position: "absolute", left: xAt(k), top: 1255, transform: "translateX(-50%)", fontFamily: FONT, fontWeight: 900, fontSize: 36, color: WHITE, whiteSpace: "nowrap", textShadow: `0 3px 0 ${RED_DARK}` }}>
          {fmt(k)}
        </div>
      ))}
      <div style={{ position: "absolute", left: carX, top: 1160, transform: "translate(-50%,-50%)" }}>
        <CarIcon size={150} wheelSpin={km / 8} />
      </div>
      <div style={{ position: "absolute", left: Math.max(240, Math.min(840, carX)), top: 1085, transform: "translate(-50%,-50%)" }}>
        <Pill bg={WHITE} color={INK} size={34}>
          {fmt(km)} КМ
        </Pill>
      </div>
    </div>
  );
};

export const ScheduleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const fl = useFloat(6, 0.11);
  const cal = interpolate(frame, [wf("schedule", 2) + 6, wf("schedule", 2) + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Pop delay={0} x={540} y={340}>
        <Title size={84}>
          ҚАШАН <span style={{ color: YELLOW }}>АУЫСТЫРУ?</span>
        </Title>
      </Pop>
      <Pop delay={wf("schedule", 1) - 2} x={320} y={575 + fl} rotate={-6}>
        <ManualIcon size={220} />
      </Pop>
      <Pop delay={wf("schedule", 1) + 3} x={320} y={720} rotate={-4}>
        <Pill size={36}>НҰСҚАУЛЫҚ</Pill>
      </Pop>
      <Pop delay={wf("schedule", 2) - 2} x={760} y={575 - fl} rotate={6}>
        <CalendarIcon size={220} circleProgress={cal} />
      </Pop>
      <Pop delay={wf("schedule", 2) + 3} x={760} y={720} rotate={4}>
        <Pill size={36} bg={WHITE} color={RED}>
          МЕРЗІМІНДЕ
        </Pill>
      </Pop>
      <Pop delay={wf("schedule", 6) - 2} x={540} y={880} from={1.8} stiffness={300}>
        <Title size={150} color={YELLOW}>
          7–10 <span style={{ color: WHITE, fontSize: 84 }}>МЫҢ КМ*</span>
        </Title>
      </Pop>
      <Road delay={wf("schedule", 4) - 4} />
      <Pop delay={wf("schedule", 8)} x={540} y={1345}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: WHITE, opacity: 0.92, whiteSpace: "nowrap" }}>*Нақты мерзім — көлігіңіздің нұсқаулығында</div>
      </Pop>
    </AbsoluteFill>
  );
};
export const scheduleCues = (): Cue[] => [
  { f: 0, s: "pop" },
  { f: wf("schedule", 1) - 2, s: "pop" },
  { f: wf("schedule", 2) - 2, s: "pop" },
  { f: wf("schedule", 2) + 8, s: "click" },
  { f: wf("schedule", 4) - 4, s: "whoosh", v: 0.5 },
  { f: wf("schedule", 6) - 2, s: "stamp", v: 0.7 },
  { f: wf("schedule", 4) + 36, s: "ding", v: 0.35 },
  { f: wf("schedule", 8), s: "click" },
];

/* ============================= 4. SERVICE ============================ */
const ITEMS: { text: string; word: number }[] = [
  { text: "Ескі майды ағызу", word: 5 },
  { text: "Май сүзгісін ауыстыру", word: 8 },
  { text: "Жаңа май құю", word: 10 },
  { text: "Деңгейді тексеру", word: 13 },
];

const CheckRow: React.FC<{ i: number; text: string; appear: number; check: number }> = ({ i, text, appear, check }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - appear, fps, config: { damping: 12, stiffness: 200 } });
  const c = spring({ frame: frame - check, fps, config: { damping: 9, stiffness: 260 } });
  const checked = frame >= check;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28, height: 128, opacity: frame < appear ? 0.22 : 0.22 + 0.78 * a, transform: `translateX(${(1 - Math.min(a, 1)) * 40}px)`, borderBottom: i < 3 ? "4px dashed #cfc5b3" : "none" }}>
      <div style={{ width: 70, height: 70, flex: "0 0 70px", borderRadius: 14, border: `6px solid ${INK}`, background: checked ? "#18A558" : "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {checked && (
          <svg viewBox="0 0 40 40" width={54} height={54} style={{ transform: `scale(${c})` }}>
            <path d="M8 21 l8 8 l16 -18" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: INK, textTransform: "uppercase", lineHeight: 1.05, textDecoration: "none" }}>{text}</div>
    </div>
  );
};

const DoneCount: React.FC = () => {
  const frame = useCurrentFrame();
  const n = ITEMS.filter((it) => frame >= wf("service", it.word) + 9).length;
  return <>{n}</>;
};

const Receipt: React.FC = () => {
  const zig: string[] = [];
  const W = 780;
  const teeth = 26;
  for (let i = 0; i <= teeth; i++) zig.push(`${(i / teeth) * 100}% ${i % 2 === 0 ? 100 : 97.6}%`);
  const clip = `polygon(0 0, 100% 0, ${zig.reverse().join(", ")})`;
  return (
    <div style={{ width: W, height: 1040, position: "relative", filter: "drop-shadow(0 24px 0 rgba(0,0,0,0.28))" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: clip, background: "#FBF6EA" }}>
        {/* paper texture */}
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.5, mixBlendMode: "multiply" }}>
          <filter id="paper">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" />
            <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0 0.38  0 0 0 0.35 0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#paper)" />
        </svg>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.06), transparent 12%, transparent 85%, rgba(0,0,0,0.05))" }} />
        <div style={{ position: "relative", padding: "44px 56px 0" }}>
          <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 900, color: INK }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 40, color: INK }}>
              <OilboxIcon size={52} /> Oilbox
            </div>
            <div style={{ fontSize: 56, marginTop: 8 }}>МАЙ АУЫСТЫРУ</div>
            <div style={{ fontSize: 30, letterSpacing: 4, color: RED, marginTop: 6 }}>ЖҰМЫС ТІЗІМІ</div>
          </div>
          <div style={{ borderTop: `5px dashed ${INK}`, margin: "30px 0 8px" }} />
          {ITEMS.map((it, i) => (
            <CheckRow key={i} i={i} text={it.text} appear={wf("service", it.word) - 5} check={wf("service", it.word) + 9} />
          ))}
          <div style={{ borderTop: `5px dashed ${INK}`, margin: "14px 0 18px" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: INK }}>
            <span>БАРЛЫҒЫ:</span>
            <span>
              <DoneCount /> / 4
            </span>
          </div>
          {/* barcode */}
          <div style={{ marginTop: 30, height: 70, backgroundImage: `repeating-linear-gradient(90deg, ${INK} 0 4px, transparent 4px 7px, ${INK} 7px 9px, transparent 9px 15px, ${INK} 15px 21px, transparent 21px 24px)`, opacity: 0.85 }} />
        </div>
      </div>
    </div>
  );
};

export const ServiceScene: React.FC = () => {
  const fl = useFloat(4, 0.09);
  const stampAt = wf("service", 14) + 14;
  return (
    <AbsoluteFill>
      <Pop delay={0} x={540} y={820 + fl} from={0.5} slideY={500} stiffness={170} damping={13}>
        <Receipt />
      </Pop>
      <Pop delay={wf("service", 2)} x={895} y={285} rotate={14}>
        <Burst size={180}>
          <span style={{ fontSize: 30 }}>БІР</span>
          <span style={{ fontSize: 40 }}>САПАРДА</span>
        </Burst>
      </Pop>
      <Pop delay={wf("service", 1)} x={190} y={360} rotate={-14}>
        <Emoji e="🔧" size={110} />
      </Pop>
      <Stamp delay={stampAt} x={560} y={930} text="ОРЫНДАЛДЫ" rotate={-11} size={82} color="#0E8C45" />
    </AbsoluteFill>
  );
};
export const serviceCues = (): Cue[] => [
  { f: 0, s: "whoosh", v: 0.6 },
  { f: wf("service", 1), s: "pop" },
  { f: wf("service", 2), s: "pop" },
  ...ITEMS.flatMap((it) => [
    { f: wf("service", it.word) - 5, s: "pop" as const, v: 0.6 },
    { f: wf("service", it.word) + 9, s: "click" as const },
  ]),
  { f: wf("service", 14) + 14, s: "stamp" },
];

/* ============================= 5. BENEFIT ============================ */
const BenefitCard: React.FC<{ emoji: string; a: string; b: string; delay: number; y: number; side: 1 | -1 }> = ({ emoji, a, b, delay, y, side }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 190 } });
  const chk = spring({ frame: frame - delay - 8, fps, config: { damping: 8, stiffness: 260 } });
  if (frame < delay) return null;
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) translateX(${(1 - p) * 900 * side}px) rotate(${(1 - p) * 8 * side}deg)` }}>
      <div style={{ width: 840, height: 196, background: WHITE, borderRadius: 34, display: "flex", alignItems: "center", gap: 34, padding: "0 36px", boxSizing: "border-box", boxShadow: `0 14px 0 ${RED_DARK}` }}>
        <div style={{ width: 140, height: 140, borderRadius: "50%", background: YELLOW, display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 140px" }}>
          <Emoji e={emoji} size={84} />
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, lineHeight: 1.02, textTransform: "uppercase" }}>
          <div style={{ fontSize: 50, color: "#6a5d5f" }}>{a}</div>
          <div style={{ fontSize: 72, color: RED }}>{b}</div>
        </div>
        <div style={{ marginLeft: "auto", transform: `scale(${chk})` }}>
          <Emoji e="✅" size={72} />
        </div>
      </div>
    </div>
  );
};

export const BenefitScene: React.FC = () => {
  const fl = useFloat(8, 0.12);
  return (
    <AbsoluteFill>
      <Pop delay={0} x={540} y={345} from={1.6} stiffness={280}>
        <Title size={120} color={YELLOW}>
          НӘТИЖЕСІ:
        </Title>
      </Pop>
      <BenefitCard emoji="🤫" a="Мотор" b="тыныш" delay={wf("benefit", 1) - 3} y={560} side={-1} />
      <BenefitCard emoji="🛣️" a="Жүріс" b="тегіс" delay={wf("benefit", 3) - 3} y={800} side={1} />
      <BenefitCard emoji="🚗" a="Көлігің" b="сенімді" delay={wf("benefit", 5) - 3} y={1040} side={-1} />
      <Pop delay={wf("benefit", 6)} x={790} y={1255 + fl} rotate={10}>
        <Burst size={200}>
          <span style={{ fontSize: 32 }}>ЖАҢА</span>
          <span style={{ fontSize: 46 }}>МАЙ</span>
        </Burst>
      </Pop>
      <Pop delay={wf("benefit", 6) + 4} x={300} y={1250 - fl} rotate={-12}>
        <Emoji e="✨" size={110} />
      </Pop>
    </AbsoluteFill>
  );
};
export const benefitCues = (): Cue[] => [
  { f: 0, s: "stamp", v: 0.6 },
  { f: wf("benefit", 1) - 3, s: "whoosh", v: 0.5 },
  { f: wf("benefit", 1) + 5, s: "pop" },
  { f: wf("benefit", 3) - 3, s: "whoosh", v: 0.5 },
  { f: wf("benefit", 3) + 5, s: "pop" },
  { f: wf("benefit", 5) - 3, s: "whoosh", v: 0.5 },
  { f: wf("benefit", 5) + 5, s: "pop" },
  { f: wf("benefit", 6), s: "pop" },
];

/* =============================== 6. CTA ============================== */
const Button: React.FC<{ delay: number; press: number; y: number; bg: string; color: string; children: React.ReactNode; pulse?: boolean }> = ({ delay, press, y, bg, color, children, pulse }) => {
  const frame = useCurrentFrame();
  const pressed = interpolate(frame - press, [0, 3, 8], [1, 0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pul = pulse && frame > press + 8 ? 1 + Math.sin((frame - press) * 0.3) * 0.035 : 1;
  const ring = interpolate(frame - press, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Pop delay={delay} x={540} y={y} stiffness={240}>
      <div style={{ position: "relative", transform: `scale(${pressed * pul})` }}>
        {frame >= press && ring < 1 && (
          <div style={{ position: "absolute", inset: -20 * ring, borderRadius: 120, border: `8px solid ${bg}`, opacity: 1 - ring }} />
        )}
        <div style={{ width: 860, height: 178, borderRadius: 100, background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, fontFamily: FONT, fontWeight: 900, fontSize: 72, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: `0 ${frame >= press && frame < press + 4 ? 4 : 14}px 0 rgba(0,0,0,0.32)` }}>
          {children}
        </div>
      </div>
    </Pop>
  );
};

const Hand: React.FC<{ appear: number; taps: { f: number; y: number }[] }> = ({ appear, taps }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < appear) return null;
  // move between tap targets
  let y = taps[0].y;
  for (let i = 1; i < taps.length; i++) {
    const p = spring({ frame: frame - (taps[i].f - 12), fps, config: { damping: 14, stiffness: 140 } });
    y = y + (taps[i].y - y) * p;
  }
  const tap = taps.reduce((acc, t) => acc + interpolate(frame - t.f, [-4, 0, 5], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0);
  const a = spring({ frame: frame - appear, fps, config: { damping: 12 } });
  return (
    <div style={{ position: "absolute", left: 905, top: y + 60, transform: `translate(-50%,-30%) scale(${a * (1 - tap * 0.15)}) rotate(-18deg) translateY(${tap * 20}px)` }}>
      <Emoji e="👆" size={150} />
    </div>
  );
};

const Confetti: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const t = frame - start;
  const colors = [YELLOW, WHITE, "#FF8A00", "#18A558"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(60).fill(0).map((_, i) => {
        const ang = (i * 137.5 * Math.PI) / 180;
        const sp = 18 + (i % 7) * 4;
        const x = 540 + Math.cos(ang) * sp * t;
        const y = 860 + Math.sin(ang) * sp * t + 0.9 * t * t;
        const op = interpolate(t, [0, 30, 45], [1, 1, 0], { extrapolateRight: "clamp" });
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, background: colors[i % 4], transform: `rotate(${t * (8 + i)}deg)`, opacity: op, borderRadius: 4 }} />;
      })}
    </AbsoluteFill>
  );
};

export const CtaScene: React.FC = () => {
  const fl = useFloat(10, 0.1);
  const b1 = wf("cta", 1) - 6;
  const tap1 = wf("cta", 2);
  const b2 = wf("cta", 3) - 4;
  const tap2 = wf("cta", 5) + 2;
  return (
    <AbsoluteFill>
      <Pop delay={0} x={540} y={430 + fl * 0.5} from={0.3} stiffness={230}>
        <div style={{ background: INK, borderRadius: 40, padding: "30px 40px 34px", border: `5px solid ${YELLOW}`, boxShadow: `0 16px 0 ${RED_DARK}, 0 0 60px rgba(255,214,10,0.35)` }}>
          <OilboxLogo height={170} />
        </div>
      </Pop>
      <Pop delay={2} x={540} y={680} from={1.7} stiffness={280}>
        <Title size={96}>
          МАЙ <span style={{ color: YELLOW }}>АУЫСТЫРУ</span>
        </Title>
      </Pop>
      <Button delay={b1} press={tap1} y={880} bg={YELLOW} color={INK} pulse>
        <Emoji e="🛒" size={70} /> ТАПСЫРЫС БЕРУ
      </Button>
      <Button delay={b2} press={tap2} y={1120} bg={WHITE} color={RED}>
        <Emoji e="📲" size={70} /> ДОСЫҢА ЖІБЕР
      </Button>
      <Hand appear={b1 + 4} taps={[{ f: tap1, y: 880 }, { f: tap2, y: 1120 }]} />
      <Pop delay={wf("cta", 6)} x={540} y={1310}>
        <Title size={46} style={{ opacity: 0.95 }}>
          КӨЛІГІҢЕ КҮТІМ — ҚАЗІР
        </Title>
      </Pop>
      <Confetti start={tap1} />
    </AbsoluteFill>
  );
};
export const ctaCues = (): Cue[] => [
  { f: 0, s: "pop" },
  { f: 2, s: "stamp", v: 0.6 },
  { f: 4, s: "pop", v: 0.6 },
  { f: wf("cta", 1) - 6, s: "pop" },
  { f: wf("cta", 2), s: "click" },
  { f: wf("cta", 2), s: "ding", v: 0.6 },
  { f: wf("cta", 3) - 4, s: "pop" },
  { f: wf("cta", 5) + 2, s: "click" },
  { f: wf("cta", 6), s: "pop", v: 0.6 },
];

export const SCENE_COMPONENTS: Record<SceneKey, { C: React.FC; cues: () => Cue[] }> = {
  hook: { C: HookScene, cues: hookCues },
  problem: { C: ProblemScene, cues: problemCues },
  schedule: { C: ScheduleScene, cues: scheduleCues },
  service: { C: ServiceScene, cues: serviceCues },
  benefit: { C: BenefitScene, cues: benefitCues },
  cta: { C: CtaScene, cues: ctaCues },
};
