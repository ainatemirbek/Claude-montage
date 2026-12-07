import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing, continueRender, delayRender} from 'remotion';
import {Character, Mood} from './Character';
import {Sky, Land, HouseBack, HouseFront, DoorLeaf, WorldState, WALL_X, GROUND_Y} from './World';
import {BigText, Subtitles, TopPlate, CTA, FONT} from './Texts';
import {TOTAL_SEC} from './data';

// ---------- font loading (Montserrat 900, cyrillic + cyrillic-ext + latin) ----------
const fontHandle = delayRender('fonts');
Promise.all([
  ['montserrat-cyrillic-ext-900-normal.woff2', 'U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F'],
  ['montserrat-cyrillic-900-normal.woff2', 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'],
  ['montserrat-latin-900-normal.woff2', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'],
].map(async ([file, range]) => {
  const ff = new FontFace(FONT, `url(${staticFile(file)}) format('woff2')`, {weight: '900', unicodeRange: range});
  await ff.load();
  document.fonts.add(ff);
})).then(() => continueRender(fontHandle)).catch((e) => { console.error(e); continueRender(fontHandle); });

// ---------- keyframe helper ----------
type K = [number, number][];
const ease = Easing.inOut(Easing.cubic);
function kf(t: number, keys: K): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      if (t1 === t0) return v1;
      return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
}
const speed = (t: number, keys: K) => Math.abs(kf(t + 0.02, keys) - kf(t - 0.02, keys)) / 0.04;
const walkAmt = (t: number, keys: K) => Math.min(1, speed(t, keys) / 250);
const between = (t: number, a: number, b: number) => t >= a && t < b;

function moodAt(t: number, list: [number, Mood][]): Mood {
  let m = list[0][1];
  for (const [s, mm] of list) if (t >= s) m = mm;
  return m;
}

// ---------- timeline ----------
const GUEST_X: K = [[0, 300], [2.24, 300], [2.25, -160], [2.3, -160], [3.25, 300], [16.3, 300], [17.1, 640], [17.74, 640], [17.75, 170]];
const HOST_X: K = [[0, 780], [2.24, 780], [2.25, 1200], [3.5, 1200], [4.35, 780], [16.3, 780], [17.1, 880], [17.74, 880], [17.75, 800], [17.9, 800], [18.75, 530]];
const APA_X: K = [[0, 1220], [6.55, 1220], [7.2, 940], [15.05, 940], [15.8, 1220], [21.75, 1220], [22.45, 860]];

const MOOD_MAIN: [number, Mood][] = [[0, 'surprised'], [2.24, 'happy'], [6.56, 'surprised'], [8.4, 'neutral'], [11.9, 'angry'], [15.0, 'neutral'], [16.2, 'happy']];
const MOOD_APA: [number, Mood][] = [[0, 'angry'], [8.4, 'neutral'], [11.9, 'sad'], [15.0, 'neutral'], [21.7, 'happy']];

const GUEST_ARM: K = [[0, 86], [2.24, 86], [2.25, 6], [4.6, 6], [5.4, 86], [6.6, 86], [6.95, 8], [20.3, 8], [20.6, 44], [21.75, 44], [22.1, 150]];
const HOST_ARM: K = [[0, 86], [2.24, 86], [2.25, 6], [4.7, 6], [5.5, 86], [6.6, 86], [6.95, 8], [16.2, 8], [16.4, 75], [17.0, 75], [17.3, 8], [20.3, 8], [20.6, 44], [21.75, 44], [22.1, 150]];
const APA_ARM: K = [[0, 8], [6.9, 8], [7.15, 135], [8.3, 135], [8.6, 8], [9.8, 8], [10.1, 62], [11.5, 62], [11.8, 8], [22.3, 8], [22.6, 150]];

const SFX: [number, string, number][] = [
  [0.0, 'buzz.wav', 0.8], [0.05, 'pop.wav', 0.9], [0.75, 'pop.wav', 0.8], [2.22, 'whoosh.wav', 0.8],
  [3.35, 'whoosh.wav', 0.4], [4.56, 'pop.wav', 0.7], [6.9, 'buzz.wav', 0.7], [7.15, 'pop.wav', 0.6],
  [9.8, 'pop.wav', 0.8], [12.95, 'thunder.wav', 0.9], [14.2, 'thunder.wav', 0.4], [15.0, 'whoosh.wav', 0.7],
  [15.05, 'pop.wav', 0.7], [16.2, 'ding.wav', 0.7], [17.72, 'whoosh.wav', 0.7], [17.8, 'ding.wav', 0.7],
  [19.0, 'ding.wav', 0.7], [20.6, 'sparkle.wav', 0.8], [21.7, 'sparkle.wav', 0.8], [24.25, 'whoosh.wav', 0.7],
  [24.8, 'pop.wav', 0.9], [25.57, 'pop.wav', 0.9],
];

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // world
  const gloom = kf(t, [[11.8, 0], [12.5, 1], [15.0, 1], [15.6, 0]]);
  const lightning = Math.max(
    t >= 12.95 ? Math.max(0, 1 - (t - 12.95) / 0.35) : 0,
    t >= 14.2 ? Math.max(0, 0.6 - (t - 14.2) / 0.3) : 0,
  );
  const world: WorldState = {
    t,
    gloom,
    doorOpen: kf(t, [[0, 1], [2.24, 1], [2.25, 0], [3.4, 0], [3.95, 1]]),
    thresholdGlow: kf(t, [[0, 1], [2.24, 1], [2.25, 0], [4.5, 0], [4.9, 1], [6.6, 1], [6.9, 0], [8.4, 0], [8.8, 1], [11.6, 1], [11.9, 0]]),
    borderLine: kf(t, [[9.6, 0], [9.9, 1], [11.6, 1], [11.9, 0]]),
    lightning,
    sunHappy: kf(t, [[21.6, 0], [22.0, 1]]),
  };

  // camera
  const zoom = kf(t, [[0, 1.16], [2.24, 1.16], [2.25, 1], [6.5, 1], [7.0, 1.04], [8.4, 1.04], [11.2, 1.1], [11.7, 1], [19.0, 1], [19.6, 1.08], [21.6, 1.08], [22.0, 1]]);
  const camX = kf(t, [[0, 540], [19.0, 540], [19.6, 360], [21.6, 360], [22.0, 540]]);
  const camY = 1150;
  const hookShake = t < 0.5 ? Math.sin(t * 90) * 14 * (1 - t / 0.5) : 0;
  const thunderShake = lightning > 0.2 ? Math.sin(t * 80) * 10 * lightning : 0;
  const shakeX = hookShake + thunderShake;

  const blinkAt = (off: number) => ((t + off) % 3.1) < 0.12;
  const happyJump = between(t, 22.0, 24.3) ? Math.abs(Math.sin((t - 22.0) * 7)) * 34 : 0;
  const shake = between(t, 20.6, 21.75) ? Math.sin(t * 22) * 7 : 0;
  const wave = (off: number) => (t > 22.1 ? Math.sin(t * 9 + off) * 18 : 0);
  const beckon = between(t, 16.4, 17.0) ? Math.sin(t * 16) * 14 : 0;
  const apaScold = between(t, 7.15, 8.3) ? Math.sin(t * 18) * 10 : 0;

  const guestFacing: 1 | -1 = between(t, 13.0, 15.0) ? -1 : 1;
  const hostFacing: 1 | -1 = between(t, 13.0, 15.0) ? 1 : -1;
  const mainMood = moodAt(t, MOOD_MAIN);

  const guest = (
    <Character id="guest" kind="guest" x={kf(t, GUEST_X)} y={GROUND_Y} s={1} facing={guestFacing} mood={mainMood}
      armFront={kf(t, GUEST_ARM) + shake + wave(0)} armBack={t > 22.1 ? 140 + wave(1) : 8}
      walk={t * 13} walkAmt={walkAmt(t, GUEST_X)} blink={blinkAt(0)} jump={happyJump}
      headTilt={between(t, 15.0, 16.2) ? Math.sin(t * 3) * 6 : 0} />
  );
  const host = (
    <Character id="host" kind="host" x={kf(t, HOST_X)} y={GROUND_Y} s={1} facing={hostFacing} mood={mainMood}
      armFront={kf(t, HOST_ARM) - shake + wave(2) + beckon} armBack={t > 22.1 ? 140 + wave(3) : 8}
      walk={t * 13 + 1} walkAmt={walkAmt(t, HOST_X)} blink={blinkAt(1.3)} jump={happyJump * 0.8}
      headTilt={between(t, 15.0, 16.2) ? -Math.sin(t * 3) * 6 : 0} />
  );
  const apa = (
    <Character id="apa" kind="apa" x={kf(t, APA_X)} y={GROUND_Y} s={0.9} facing={-1} mood={moodAt(t, MOOD_APA)}
      armFront={kf(t, APA_ARM) + apaScold + (t > 22.6 ? wave(4) : 0)} armBack={8}
      walk={t * 11} walkAmt={walkAmt(t, APA_X)} blink={blinkAt(2.1)}
      talk={between(t, 6.95, 8.2) ? 0.5 + 0.5 * Math.sin(t * 24) : 0} />
  );

  // who is inside (drawn between back of house and front wall)
  const progress = Math.min(1, t / TOTAL_SEC);

  return (
    <AbsoluteFill style={{backgroundColor: '#5bb8ff'}}>
      <Audio src={staticFile('voice.mp3')} volume={1} />
      <Audio src={staticFile('music.wav')} volume={(f) => (f / fps > 11.8 && f / fps < 15.2 ? 0.06 : 0.12)} />
      {SFX.map(([at, file, vol], i) => (
        <Sequence key={i} from={Math.round(at * fps)} durationInFrames={Math.round(2.2 * fps)}>
          <Audio src={staticFile(file)} volume={vol * 0.7} />
        </Sequence>
      ))}

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${shakeX} 0) translate(540 ${camY}) scale(${zoom}) translate(${-camX} ${-camY})`}>
          <Sky {...world} />
          <Land {...world} />
          <HouseBack {...world} />
          <DoorLeaf {...world} />
          <HouseFront {...world} />
          {apa}
          {host}
          {guest}
          <Effects t={t} />
        </g>
        {/* hook red flash vignette */}
        {t < 0.6 && <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" opacity={1 - t / 0.6} />}
        <defs>
          <radialGradient id="vig" cx="50%" cy="50%" r="75%">
            <stop offset="55%" stopColor="#ff2a2a" stopOpacity={0} />
            <stop offset="100%" stopColor="#ff2a2a" stopOpacity={0.75} />
          </radialGradient>
        </defs>
      </svg>

      <TopPlate progress={progress} />

      <BigText t={t} start={0} end={0.74} lines={['ТОҚТА!']} y={440} size={150} icon="stop" />
      <BigText t={t} start={0.75} end={2.24} lines={['ТАБАЛДЫРЫҚТАН', 'АМАНДАСПА!']} y={420} size={74} second="#ffffff" />
      <BigText t={t} start={6.9} end={8.4} lines={['ҚАТЕ!']} y={440} size={130} icon="cross" color="#ff5a4a" />
      <BigText t={t} start={9.8} end={11.6} lines={['ҮЙДІҢ', 'ШЕКАРАСЫ']} y={430} size={110} second="#ffffff" />
      <BigText t={t} start={12.9} end={15.0} lines={['АРАЗДЫҚ']} y={440} size={130} icon="cross" color="#ff5a4a" />
      <BigText t={t} start={15.05} end={16.15} lines={['АЛ ДҰРЫСЫ', 'ҚАЛАЙ?']} y={420} size={104} second="#ffffff" />
      <BigText t={t} start={16.2} end={17.72} lines={['ҮЙГЕ КІРГІЗ']} y={440} size={100} icon="check" />
      <BigText t={t} start={17.8} end={19.0} lines={['НЕМЕСЕ', 'ДАЛАҒА ШЫҚ']} y={440} size={88} icon="check" color="#ffffff" second="#ffe14a" />
      <BigText t={t} start={19.02} end={21.7} lines={['БІР ЖАҚТА', 'АМАНДАС']} y={440} size={96} icon="check" second="#ffffff" />
      <BigText t={t} start={21.72} end={24.25} lines={['СЫЙЛАСТЫҚ', '+ БІРЛІК']} y={420} size={104} second="#ffffff" />
      <CTA t={t} start1={24.8} start2={25.57} />

      <Subtitles t={t} />
    </AbsoluteFill>
  );
};

// Particles and small labels drawn in world space
const Effects: React.FC<{t: number}> = ({t}) => {
  const items: React.ReactNode[] = [];
  // threshold label
  if (between(t, 4.56, 6.6)) {
    const p = Math.min(1, (t - 4.56) / 0.25);
    items.push(
      <g key="lbl" transform={`translate(${WALL_X} 1250) scale(${p})`}>
        <rect x={-170} y={-40} width={340} height={70} rx={35} fill="#fff" stroke="#111" strokeWidth={6} />
        <text x={0} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#111">ТАБАЛДЫРЫҚ</text>
        <path d={`M-16 34 L16 34 L0 ${86 + Math.sin(t * 10) * 6} Z`} fill="#111" />
      </g>,
    );
  }
  // apa speech bubble
  if (between(t, 7.1, 8.4)) {
    const p = Math.min(1, (t - 7.1) / 0.2);
    items.push(
      <g key="bub" transform={`translate(790 770) scale(${p})`}>
        <path d="M-170 -60 Q-170 -100 -130 -100 L130 -100 Q170 -100 170 -60 L170 10 Q170 50 130 50 L80 50 L110 100 L30 50 L-130 50 Q-170 50 -170 10 Z" fill="#fff" stroke="#111" strokeWidth={6} />
        <text x={0} y={-8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#e23b2e">БОЛМАЙДЫ!</text>
      </g>,
    );
  }
  // anger sparks between the two
  if (between(t, 12.4, 15.0)) {
    const j = Math.sin(t * 30) * 6;
    items.push(
      <g key="zz" transform={`translate(${WALL_X} ${1000 + j})`}>
        <path d="M-40 -60 L0 -20 L-24 0 L30 50 L4 6 L28 -12 Z" fill="#ff3b3b" stroke="#111" strokeWidth={5} />
      </g>,
    );
  }
  // question marks
  if (between(t, 15.05, 16.2)) {
    [[300, 720], [780, 720]].forEach(([qx, qy], i) =>
      items.push(
        <text key={`q${i}`} x={qx} y={qy + Math.sin(t * 8 + i) * 10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110}
          fill="#ffe14a" stroke="#111" strokeWidth={8} paintOrder="stroke">?</text>,
      ),
    );
  }
  // hearts
  if (between(t, 20.6, 24.4)) {
    for (let i = 0; i < 7; i++) {
      const life = (t - 20.6 - i * 0.35) % 2.2;
      if (life < 0) continue;
      const hx = 350 + Math.sin(i * 2.1) * 120 + Math.sin(t * 3 + i) * 14;
      const hy = 1000 - life * 160;
      const op = Math.max(0, 1 - life / 2.2);
      items.push(
        <path key={`h${i}`} transform={`translate(${hx} ${hy}) scale(${1.1 + (i % 3) * 0.25})`} opacity={op}
          d="M0 12 C-24 -4 -18 -26 0 -14 C18 -26 24 -4 0 12 Z" fill="#ff4d6d" stroke="#111" strokeWidth={3} />,
      );
    }
  }
  // sparkles
  if (between(t, 21.7, 28.5)) {
    for (let i = 0; i < 10; i++) {
      const sx = 120 + ((i * 197) % 840);
      const sy = 700 + ((i * 131) % 500);
      const sc = Math.max(0, Math.sin(t * 4 + i * 1.7));
      items.push(
        <path key={`s${i}`} transform={`translate(${sx} ${sy}) scale(${sc * 1.2})`}
          d="M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6 Z" fill="#fff59a" stroke="#e6b422" strokeWidth={2} />,
      );
    }
  }
  return <g>{items}</g>;
};
