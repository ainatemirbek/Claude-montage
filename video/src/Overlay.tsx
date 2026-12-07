import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C} from './palette';
import {CHUNKS} from './words';

export const FPS = 30;
export const FONT = "'Lora', 'Noto Serif', serif";

export const ease = (f: number, a: number, b: number) =>
	interpolate(f, [a, b], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.cubic),
	});

// ---------------- Speech bubble ----------------
type BubbleProps = {
	f: number; // local frame
	from: number; // local frames
	to: number;
	text: string;
	x?: number; // center x
	y?: number; // top y
	tail?: number; // tail x offset from center (px)
	size?: number;
	accent?: string; // substring painted rose
};

export const Bubble: React.FC<BubbleProps> = ({f, from, to, text, x = 540, y = 330, tail = 0, size = 82, accent}) => {
	const inP = ease(f, from, from + 16);
	const outP = ease(f, to - 12, to);
	const o = inP * (1 - outP);
	if (o <= 0.001) return null;
	const sc = 0.86 + 0.14 * inP - 0.04 * outP;
	const float = Math.sin(f / 26) * 5;
	const lines = text.split('\n');
	const renderLine = (ln: string) => {
		if (!accent || !ln.includes(accent)) return ln;
		const [a, b] = ln.split(accent);
		return (
			<>
				{a}
				<span style={{color: C.rose}}>{accent}</span>
				{b}
			</>
		);
	};
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y + float,
				transform: `translate(-50%, 0) scale(${sc})`,
				transformOrigin: `calc(50% + ${tail}px) 100%`,
				opacity: o,
				filter: `blur(${(1 - inP) * 6 + outP * 6}px)`,
			}}
		>
			<div
				style={{
					position: 'relative',
					background: C.paper,
					border: `5px solid ${C.blush}`,
					borderRadius: 64,
					padding: '30px 54px 34px',
					boxShadow: '0 14px 40px rgba(91,58,74,0.16), 0 3px 10px rgba(91,58,74,0.08)',
					fontFamily: FONT,
					fontWeight: 700,
					fontSize: size,
					lineHeight: 1.18,
					color: C.plum,
					textAlign: 'center',
					whiteSpace: 'nowrap',
					maxWidth: 880,
				}}
			>
				{lines.map((ln, i) => (
					<div key={i}>{renderLine(ln)}</div>
				))}
				<svg
					width={70}
					height={56}
					viewBox="0 0 70 56"
					style={{position: 'absolute', left: `calc(50% + ${tail}px - 35px)`, bottom: -48}}
				>
					<path d="M 6 0 L 64 0 L 30 50 Z" fill={C.paper} />
					<path d="M 6 2 L 30 50 L 64 2" fill="none" stroke={C.blush} strokeWidth={5} strokeLinejoin="round" />
				</svg>
			</div>
		</div>
	);
};

// ---------------- Subtitles ----------------
export const Subtitles: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const chunk = CHUNKS.find((c) => t >= c.start && t < c.end);
	if (!chunk) return null;
	const local = (t - chunk.start) * FPS;
	const fadeIn = interpolate(local, [0, 5], [0, 1], {extrapolateRight: 'clamp'});
	const fadeOut = interpolate((chunk.end - t) * FPS, [0, 4], [0, 1], {extrapolateRight: 'clamp', extrapolateLeft: 'clamp'});
	const o = Math.min(fadeIn, fadeOut);
	const activeIdx = chunk.words.findIndex((w, i) => {
		const next = chunk.words[i + 1];
		return t >= w.start - 0.03 && (next ? t < next.start - 0.03 : true);
	});
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 1462,
				height: 98, // bottom edge at y = 1560
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				opacity: o,
				transform: `translateY(${(1 - fadeIn) * 10}px)`,
			}}
		>
			<div
				style={{
					fontFamily: FONT,
					fontWeight: 700,
					fontSize: 66,
					lineHeight: '98px',
					whiteSpace: 'nowrap',
					padding: '0 34px',
					borderRadius: 49,
					background: 'rgba(255,250,242,0.62)',
					color: C.plum,
					textShadow: '0 3px 14px rgba(255,248,236,0.95), 0 2px 5px rgba(91,58,74,0.22)',
					boxShadow: '0 6px 26px rgba(91,58,74,0.10)',
				}}
			>
				{chunk.words.map((w, i) => (
					<span
						key={i}
						style={{
							color: i === activeIdx ? C.deepPink : C.plum,
							marginRight: i < chunk.words.length - 1 ? '0.28em' : 0,
						}}
					>
						{w.text}
					</span>
				))}
			</div>
		</div>
	);
};

// ---------------- CTA ----------------
export const CtaButton: React.FC<{f: number; from: number; label: string; icon: 'save' | 'send'; y: number}> = ({f, from, label, icon, y}) => {
	const p = ease(f, from, from + 18);
	if (p <= 0) return null;
	const pulse = 1 + 0.025 * Math.sin((f - from) / 9);
	return (
		<div
			style={{
				position: 'absolute',
				left: 540,
				top: y,
				transform: `translate(-50%, ${(1 - p) * 30}px) scale(${(0.85 + 0.15 * p) * pulse})`,
				opacity: p,
				filter: `blur(${(1 - p) * 6}px)`,
				display: 'flex',
				alignItems: 'center',
				gap: 26,
				padding: '26px 56px',
				borderRadius: 80,
				background: icon === 'save' ? C.paper : C.deepPink,
				border: `5px solid ${icon === 'save' ? C.blush : '#D94C86'}`,
				boxShadow: '0 16px 40px rgba(91,58,74,0.20)',
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: 70,
				color: icon === 'save' ? C.plum : '#FFF7F2',
				whiteSpace: 'nowrap',
			}}
		>
			<svg width={64} height={64} viewBox="0 0 64 64">
				{icon === 'save' ? (
					<path d="M 16 8 H 48 Q 52 8 52 12 V 58 L 32 44 L 12 58 V 12 Q 12 8 16 8 Z" fill={C.rose} />
				) : (
					<path d="M 6 30 L 58 8 L 44 58 L 32 38 Z M 32 38 L 58 8" fill="#FFF7F2" stroke="#FFF7F2" strokeWidth={3} strokeLinejoin="round" />
				)}
			</svg>
			{label}
		</div>
	);
};
