import React from 'react';
import {spring, interpolate, useVideoConfig} from 'remotion';
import {CHUNKS} from './data';

export const FONT = 'Montserrat';

const strokeStyle = (w: number, color = '#111'): React.CSSProperties => ({
  WebkitTextStroke: `${w}px ${color}`,
  paintOrder: 'stroke fill',
});

// Big pop-in headline (serif-free, heavy). Lines centred around y.
export const BigText: React.FC<{
  t: number; start: number; end: number; lines: string[]; y: number;
  color?: string; size?: number; icon?: 'check' | 'cross' | 'stop' | null; second?: string;
}> = ({t, start, end, lines, y, color = '#ffe14a', size = 104, icon = null, second}) => {
  const {fps} = useVideoConfig();
  if (t < start || t > end) return null;
  const f = (t - start) * fps;
  const pop = spring({frame: f, fps, config: {damping: 9, stiffness: 180, mass: 0.7}});
  const out = interpolate(t, [end - 0.18, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const wobble = Math.sin(t * 5) * 1.2;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center',
      transform: `translateY(-50%) scale(${pop * out}) rotate(${wobble}deg)`, transformOrigin: 'center center'}}>
      {icon && <Icon kind={icon} t={t - start} />}
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: i === 1 && second ? second : color,
          textAlign: 'center', whiteSpace: 'nowrap', letterSpacing: -1, ...strokeStyle(size * 0.16),
          textShadow: '0 10px 0 rgba(0,0,0,0.25)'}}>{l}</div>
      ))}
    </div>
  );
};

const Icon: React.FC<{kind: 'check' | 'cross' | 'stop'; t: number}> = ({kind, t}) => {
  const c = kind === 'check' ? '#22c55e' : kind === 'cross' ? '#ef4444' : '#ef4444';
  const draw = Math.min(1, t / 0.3);
  return (
    <svg width={150} height={150} viewBox="-75 -75 150 150" style={{marginBottom: 6}}>
      <circle r={66} fill={c} stroke="#111" strokeWidth={8} />
      {kind === 'check' && <path d="M-32 2 L-8 26 L34 -24" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none"
        strokeDasharray={120} strokeDashoffset={120 * (1 - draw)} />}
      {kind === 'cross' && <g stroke="#fff" strokeWidth={16} strokeLinecap="round">
        <line x1={-26} y1={-26} x2={-26 + 52 * draw} y2={-26 + 52 * draw} />
        <line x1={26} y1={-26} x2={26 - 52 * draw} y2={-26 + 52 * draw} />
      </g>}
      {kind === 'stop' && <g>
        {/* raised palm */}
        <rect x={-30} y={-6} width={60} height={42} rx={16} fill="#fff" />
        {[-24, -8, 8, 24].map((fx, i) => <rect key={i} x={fx - 7} y={-44 + Math.abs(i - 1.5) * 5} width={14} height={50} rx={7} fill="#fff" />)}
        <rect x={20} y={-6} width={14} height={38} rx={7} fill="#fff" transform="rotate(-35 27 20)" />
      </g>}
    </svg>
  );
};

// One-line subtitle, 2–3 words, current word highlighted. Bottom edge ~ y=1560.
export const Subtitles: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  let idx = -1;
  for (let i = 0; i < CHUNKS.length; i++) {
    const next = CHUNKS[i + 1];
    const hideAt = next ? next.start : CHUNKS[i].end + 0.6;
    if (t >= CHUNKS[i].start - 0.02 && t < hideAt) idx = i;
  }
  if (idx < 0) return null;
  const ch = CHUNKS[idx];
  const chars = ch.words.map((w) => w.text).join(' ').length;
  const size = Math.min(72, Math.floor(880 / (chars * 0.68)));
  const f = (t - ch.start) * fps;
  const pop = spring({frame: f, fps, config: {damping: 12, stiffness: 220, mass: 0.6}});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 1920 - 1560, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(0,0,0,0.55)', borderRadius: 28, padding: '14px 34px 18px', whiteSpace: 'nowrap', display: 'flex', gap: size * 0.36,
        transform: `scale(${0.85 + 0.15 * pop})`, transformOrigin: 'center bottom', maxWidth: 1000}}>
        {ch.words.map((w, i) => {
          const next = ch.words[i + 1];
          const active = t >= w.start - 0.03 && (next ? t < next.start - 0.03 : true);
          const said = t >= w.start - 0.03;
          return (
            <span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: size, 
              color: active ? '#ffd400' : said ? '#ffffff' : 'rgba(255,255,255,0.75)',
              display: 'inline-block', transform: active ? 'translateY(-4px)' : 'none', ...strokeStyle(size * 0.13)}}>{w.text}</span>
          );
        })}
      </div>
    </div>
  );
};

// Top black-gold plate with title and progress bar.
export const TopPlate: React.FC<{progress: number}> = ({progress}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top: 70, height: 170, borderRadius: 34,
    background: 'linear-gradient(180deg,#1b1b1b,#050505)', border: '6px solid #e6b422',
    boxShadow: '0 12px 28px rgba(0,0,0,0.35), inset 0 0 0 3px #7a5a10', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: 18}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, letterSpacing: 1, whiteSpace: 'nowrap', textAlign: 'center',
      background: 'linear-gradient(180deg,#fff3b0,#e6b422 55%,#b7860b)', WebkitBackgroundClip: 'text', color: 'transparent'}}>
      ТАБАЛДЫРЫҚТАН АМАНДАСПА
    </div>
    <div style={{width: 820, height: 22, borderRadius: 11, background: '#2b2b2b', border: '3px solid #7a5a10', overflow: 'hidden'}}>
      <div style={{width: `${progress * 100}%`, height: '100%', background: 'linear-gradient(90deg,#b7860b,#ffd84a)', borderRadius: 11}} />
    </div>
  </div>
);

// CTA buttons
export const CTA: React.FC<{t: number; start1: number; start2: number}> = ({t, start1, start2}) => {
  const {fps} = useVideoConfig();
  const btn = (start: number, label: string, icon: 'save' | 'send', bg: string) => {
    if (t < start) return null;
    const pop = spring({frame: (t - start) * fps, fps, config: {damping: 8, stiffness: 160, mass: 0.7}});
    const pulse = 1 + 0.04 * Math.sin((t - start) * 7);
    return (
      <div style={{transform: `scale(${pop * pulse})`, display: 'flex', alignItems: 'center', gap: 24, background: bg,
        border: '8px solid #111', borderRadius: 40, padding: '18px 46px 18px 30px', boxShadow: '0 14px 0 rgba(0,0,0,0.3)'}}>
        <svg width={84} height={84} viewBox="0 0 96 96">
          <circle cx={48} cy={48} r={46} fill="#fff" stroke="#111" strokeWidth={5} />
          {icon === 'save'
            ? <path d="M30 22 L66 22 L66 76 L48 62 L30 76 Z" fill="#111" />
            : <path d="M22 50 L76 24 L60 76 L48 56 Z M48 56 L76 24" fill="#111" stroke="#111" strokeWidth={4} strokeLinejoin="round" />}
        </svg>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 68, color: '#fff', whiteSpace: 'nowrap', ...strokeStyle(12)}}>{label}</div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
      {btn(start1, 'САҚТАП ҚОЙ', 'save', '#ffb020')}
      {btn(start2, 'ДОСЫҢА ЖІБЕР', 'send', '#22a7f0')}
    </div>
  );
};
