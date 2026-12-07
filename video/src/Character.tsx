import React from 'react';

export type Mood = 'happy' | 'neutral' | 'surprised' | 'angry' | 'sad';
export type Kind = 'guest' | 'host' | 'apa';

export type CharProps = {
  id: string;
  kind: Kind;
  x: number;
  y: number; // feet line
  s?: number;
  facing: 1 | -1;
  mood: Mood;
  armFront: number; // deg, 0 = hanging, 90 = straight forward, 180 = up
  armBack: number;
  walk?: number; // phase in radians, amplitude via walkAmt
  walkAmt?: number; // 0..1
  headTilt?: number;
  jump?: number; // px up
  talk?: number; // 0..1 mouth open
  blink?: boolean;
  lean?: number; // deg
  opacity?: number;
};

const SKIN = '#f3c49f';
const SKIN_D = '#d99b74';

const PALETTE: Record<Kind, {shirt: string; shirtD: string; pants: string; shoe: string}> = {
  guest: {shirt: '#3f86e8', shirtD: '#2558b0', pants: '#2b3556', shoe: '#5a3a26'},
  host: {shirt: '#33b56b', shirtD: '#1f7f49', pants: '#3a3046', shoe: '#2a2a2a'},
  apa: {shirt: '#a33c7a', shirtD: '#6e2152', pants: '#6e2152', shoe: '#3b2a22'},
};

// A realistic-ish hand pointing down from the wrist (origin), thumb on +x side.
const Hand: React.FC<{g: string; open?: number}> = ({g, open = 1}) => {
  const spread = 3 * open;
  const fingers = [
    {x: -12, len: 25, a: spread * 1.5},
    {x: -4, len: 30, a: spread * 0.5},
    {x: 4.5, len: 29, a: -spread * 0.5},
    {x: 12, len: 24, a: -spread * 1.4},
  ];
  return (
    <g>
      {fingers.map((f, i) => (
        <g key={i} transform={`translate(${f.x} 26) rotate(${f.a})`}>
          <rect x={-4.2} y={-4} width={8.4} height={f.len} rx={4.2} fill={`url(#${g})`} stroke={SKIN_D} strokeWidth={1.2} />
          <ellipse cx={0} cy={f.len - 7.5} rx={2.6} ry={2.2} fill="#fbe0cf" opacity={0.85} />
        </g>
      ))}
      {/* thumb */}
      <g transform={`translate(14 8) rotate(${-38 - 10 * open})`}>
        <rect x={-4.8} y={-3} width={9.6} height={24} rx={4.8} fill={`url(#${g})`} stroke={SKIN_D} strokeWidth={1.2} />
        <ellipse cx={0} cy={15} rx={2.8} ry={2.4} fill="#fbe0cf" opacity={0.85} />
      </g>
      {/* palm */}
      <path d="M-17 2 Q-18 30 -12 32 L13 32 Q19 30 17 2 Z" fill={`url(#${g})`} stroke={SKIN_D} strokeWidth={1.4} />
      <path d="M-9 14 Q0 19 9 13" stroke={SKIN_D} strokeWidth={1.3} fill="none" opacity={0.6} />
    </g>
  );
};

const Arm: React.FC<{
  angle: number; sleeve: string; sleeveD: string; skinG: string; back?: boolean; open?: number;
}> = ({angle, sleeve, sleeveD, skinG, back, open}) => (
  <g transform={`rotate(${-angle})`} opacity={back ? 1 : 1}>
    {/* forearm (skin) */}
    <rect x={-14} y={70} width={28} height={78} rx={14} fill={`url(#${skinG})`} stroke={SKIN_D} strokeWidth={1.5} />
    {/* sleeve */}
    <path d="M-20 -8 Q-22 60 -17 92 L17 92 Q22 60 20 -8 Q0 -22 -20 -8 Z" fill={back ? sleeveD : sleeve} stroke={sleeveD} strokeWidth={2} />
    <rect x={-18} y={84} width={36} height={10} rx={5} fill={sleeveD} />
    <g transform="translate(0 142)">
      <Hand g={skinG} open={open} />
    </g>
  </g>
);

const Face: React.FC<{mood: Mood; talk: number; blink: boolean; kind: Kind}> = ({mood, talk, blink, kind}) => {
  const eyeRy = mood === 'surprised' ? 20 : 15;
  const eyeRx = mood === 'surprised' ? 14 : 11.5;
  const ey = -440;
  const eyes = [-24, 40];
  const brow = (ex: number, i: number) => {
    const inner = i === 0 ? 1 : -1; // inner side direction toward nose
    let d = '';
    const bx = ex, by = ey - 32;
    if (mood === 'angry') d = `M${bx - 16} ${by - 8 * -inner} L${bx + 16} ${by + 8 * -inner}`;
    else if (mood === 'sad') d = `M${bx - 15} ${by + 6 * -inner} L${bx + 15} ${by - 6 * -inner}`;
    else if (mood === 'surprised') d = `M${bx - 14} ${by - 10} Q${bx} ${by - 22} ${bx + 14} ${by - 10}`;
    else d = `M${bx - 14} ${by - 2} Q${bx} ${by - 10} ${bx + 14} ${by - 2}`;
    return <path key={`b${i}`} d={d} stroke="#3b2414" strokeWidth={6} strokeLinecap="round" fill="none" />;
  };
  const mx = 10, my = -388;
  let mouth: React.ReactNode;
  if (mood === 'happy') {
    const o = 14 + talk * 10;
    mouth = (
      <g>
        <path d={`M${mx - 26} ${my - 4} Q${mx} ${my + o + 12} ${mx + 26} ${my - 4} Z`} fill="#7a2230" stroke="#3b1a14" strokeWidth={3} strokeLinejoin="round" />
        <ellipse cx={mx} cy={my + o * 0.55} rx={11} ry={5} fill="#ff7a8a" />
      </g>
    );
  } else if (mood === 'surprised') {
    mouth = <ellipse cx={mx} cy={my + 4} rx={12 + talk * 4} ry={15 + talk * 6} fill="#7a2230" stroke="#3b1a14" strokeWidth={3} />;
  } else if (mood === 'angry') {
    mouth = talk > 0.05
      ? <path d={`M${mx - 20} ${my + 4} Q${mx} ${my - 8 - talk * 4} ${mx + 20} ${my + 4} Q${mx} ${my + 10 + talk * 14} ${mx - 20} ${my + 4} Z`} fill="#7a2230" stroke="#3b1a14" strokeWidth={3} />
      : <path d={`M${mx - 20} ${my + 8} Q${mx} ${my - 6} ${mx + 20} ${my + 8}`} stroke="#3b1a14" strokeWidth={5} strokeLinecap="round" fill="none" />;
  } else if (mood === 'sad') {
    mouth = <path d={`M${mx - 16} ${my + 8} Q${mx} ${my - 4} ${mx + 16} ${my + 8}`} stroke="#3b1a14" strokeWidth={5} strokeLinecap="round" fill="none" />;
  } else {
    mouth = talk > 0.05
      ? <ellipse cx={mx} cy={my + 2} rx={14} ry={4 + talk * 10} fill="#7a2230" stroke="#3b1a14" strokeWidth={3} />
      : <path d={`M${mx - 16} ${my} Q${mx} ${my + 10} ${mx + 16} ${my}`} stroke="#3b1a14" strokeWidth={5} strokeLinecap="round" fill="none" />;
  }
  return (
    <g>
      {eyes.map((ex, i) => (
        <g key={i}>
          {blink && mood !== 'surprised' ? (
            <path d={`M${ex - 11} ${ey} Q${ex} ${ey + 7} ${ex + 11} ${ey}`} stroke="#2a1a10" strokeWidth={5} strokeLinecap="round" fill="none" />
          ) : (
            <g>
              <ellipse cx={ex} cy={ey} rx={eyeRx} ry={eyeRy} fill="#2a1a10" />
              <circle cx={ex + 4} cy={ey - 6} r={4.5} fill="#fff" />
              <circle cx={ex - 3} cy={ey + 6} r={2} fill="#fff" opacity={0.8} />
            </g>
          )}
          {brow(ex, i)}
        </g>
      ))}
      {/* nose */}
      <path d="M14 -418 Q20 -408 12 -404" stroke={SKIN_D} strokeWidth={4} strokeLinecap="round" fill="none" />
      {/* cheeks */}
      <ellipse cx={-44} cy={-405} rx={15} ry={9} fill="#ff8f8f" opacity={kind === 'apa' ? 0.55 : 0.4} />
      <ellipse cx={64} cy={-405} rx={13} ry={8} fill="#ff8f8f" opacity={kind === 'apa' ? 0.55 : 0.4} />
      {mouth}
    </g>
  );
};

export const Character: React.FC<CharProps> = (p) => {
  const {id, kind, x, y, s = 1, facing, mood, armFront, armBack, walk = 0, walkAmt = 0,
    headTilt = 0, jump = 0, talk = 0, blink = false, lean = 0, opacity = 1} = p;
  const pal = PALETTE[kind];
  const g = (n: string) => `${id}-${n}`;
  const legSwing = Math.sin(walk) * 24 * walkAmt;
  const bob = Math.abs(Math.cos(walk)) * 8 * walkAmt;
  const isApa = kind === 'apa';

  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} opacity={opacity}>
      <defs>
        <radialGradient id={g('skin')} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffe2cc" />
          <stop offset="60%" stopColor={SKIN} />
          <stop offset="100%" stopColor="#dfa27b" />
        </radialGradient>
        <linearGradient id={g('shirt')} x1="0" x2="1">
          <stop offset="0%" stopColor={pal.shirt} />
          <stop offset="100%" stopColor={pal.shirtD} />
        </linearGradient>
        <linearGradient id={g('pants')} x1="0" x2="1">
          <stop offset="0%" stopColor={pal.pants} />
          <stop offset="100%" stopColor="#151a2c" />
        </linearGradient>
      </defs>
      {/* ground shadow (unaffected by jump) */}
      <ellipse cx={0} cy={4} rx={95 - jump * 0.3} ry={16} fill="#1d3b12" opacity={0.28} />
      <g transform={`translate(0 ${-jump - bob}) rotate(${lean} 0 -150)`}>
        {/* legs */}
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 26} -150) rotate(${side * legSwing})`}>
            <rect x={-19} y={0} width={38} height={isApa ? 140 : 142} rx={17} fill={`url(#${g('pants')})`} />
            <path d={`M-20 128 Q-22 152 0 154 L36 154 Q44 152 40 140 Q30 128 18 128 Z`} fill={pal.shoe} />
            <ellipse cx={10} cy={133} rx={14} ry={4} fill="#fff" opacity={0.18} />
          </g>
        ))}
        {/* back arm (behind torso) */}
        <g transform="translate(-44 -306)">
          <Arm angle={armBack} sleeve={pal.shirt} sleeveD={pal.shirtD} skinG={g('skin')} back />
        </g>
        {/* torso */}
        {isApa ? (
          <g>
            <path d="M-62 -330 Q-70 -330 -78 -250 L-104 -60 Q-104 -44 -86 -44 L86 -44 Q104 -44 104 -60 L78 -250 Q70 -330 62 -330 Z" fill={`url(#${g('shirt')})`} />
            {/* camisole (камзол) with ornament */}
            <path d="M-60 -330 L-70 -200 L-30 -196 L0 -300 L30 -196 L70 -200 L60 -330 Z" fill="#2c3b8f" />
            <path d="M-60 -70 Q0 -50 60 -70" stroke="#f4c542" strokeWidth={6} fill="none" />
            <path d="M-90 -100 Q0 -80 90 -100" stroke="#f4c542" strokeWidth={4} fill="none" opacity={0.7} />
          </g>
        ) : (
          <g>
            <path d="M-60 -330 Q-76 -326 -78 -280 L-74 -150 Q-74 -132 -56 -132 L56 -132 Q74 -132 74 -150 L78 -280 Q76 -326 60 -330 Z" fill={`url(#${g('shirt')})`} />
            {kind === 'host' ? (
              <g>
                {/* vest */}
                <path d="M-64 -326 L-72 -150 Q-72 -136 -56 -136 L-14 -136 L-8 -300 Z" fill="#c78a1f" />
                <path d="M64 -326 L72 -150 Q72 -136 56 -136 L14 -136 L8 -300 Z" fill="#a8701a" />
                <path d="M-48 -200 l8 -10 l8 10 l-8 10 Z M40 -200 l8 -10 l8 10 l-8 10 Z" fill="#7a3d0e" />
              </g>
            ) : (
              <g>
                <path d="M-18 -330 L0 -300 L18 -330 Z" fill="#fff" />
                <rect x={-74} y={-170} width={148} height={16} rx={6} fill="#6b3a1c" />
                <rect x={-10} y={-172} width={20} height={20} rx={4} fill="#f4c542" />
              </g>
            )}
          </g>
        )}
        {/* neck */}
        <rect x={-18} y={-350} width={36} height={30} rx={10} fill={SKIN_D} />
        {/* head */}
        <g transform={`rotate(${headTilt} 0 -350)`}>
          {/* ears */}
          <ellipse cx={-92} cy={-425} rx={16} ry={22} fill={SKIN} stroke={SKIN_D} strokeWidth={2} />
          <circle cx={0} cy={-430} r={100} fill={`url(#${g('skin')})`} />
          {kind === 'host' && (
            <g>
              <path d="M-100 -432 Q-104 -540 0 -536 Q96 -536 102 -452 Q72 -486 30 -490 Q-30 -498 -70 -470 Q-86 -456 -100 -432 Z" fill="#231812" />
              {/* tubeteika (skullcap) */}
              <path d="M-66 -508 Q0 -566 66 -508 Q0 -520 -66 -508 Z" fill="#1d2a6b" />
              <path d="M-50 -520 Q0 -556 50 -520" stroke="#f4c542" strokeWidth={4} fill="none" />
            </g>
          )}
          {kind === 'guest' && (
            <g>
              {/* hair at sides */}
              <path d="M-100 -420 Q-102 -480 -70 -500 L-60 -470 Q-80 -455 -88 -420 Z" fill="#2a1c14" />
              {/* ақ қалпақ (white felt hat) */}
              <path d="M-74 -486 Q-60 -600 6 -606 Q70 -600 78 -486 Z" fill="#f7f3ea" stroke="#d8cfbd" strokeWidth={3} />
              <path d="M-108 -488 Q-112 -470 -90 -470 L94 -470 Q114 -470 110 -488 Q4 -510 -108 -488 Z" fill="#1d1d1d" />
              <path d="M-80 -480 q10 -8 20 0 q10 8 20 0 q10 -8 20 0 q10 8 20 0 q10 -8 20 0 q10 8 20 0 q10 -8 20 0" stroke="#f4c542" strokeWidth={3} fill="none" />
              <path d="M6 -606 L6 -620" stroke="#1d1d1d" strokeWidth={6} strokeLinecap="round" />
            </g>
          )}
          {isApa && (
            <g>
              {/* орамал (white headscarf) */}
              <path d="M-112 -410 Q-120 -548 0 -548 Q120 -548 112 -410 Q100 -370 84 -350 L60 -360 Q86 -400 84 -440 Q70 -510 0 -510 Q-70 -510 -84 -440 Q-86 -400 -60 -360 L-84 -350 Q-100 -370 -112 -410 Z" fill="#fbfbf7" stroke="#d6d6cf" strokeWidth={3} />
              <path d="M-84 -350 Q-70 -320 -40 -334 L-60 -360 Z M84 -350 Q70 -320 40 -334 L60 -360 Z" fill="#fbfbf7" stroke="#d6d6cf" strokeWidth={3} />
              <path d="M-78 -500 Q0 -528 78 -500" stroke="#d6d6cf" strokeWidth={3} fill="none" />
            </g>
          )}
          <Face mood={mood} talk={talk} blink={blink} kind={kind} />
        </g>
        {/* front arm */}
        <g transform="translate(46 -306)">
          <Arm angle={armFront} sleeve={pal.shirt} sleeveD={pal.shirtD} skinG={g('skin')} />
        </g>
      </g>
    </g>
  );
};
