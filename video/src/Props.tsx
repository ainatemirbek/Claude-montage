import React from 'react';
import {C} from './palette';
import {ScarfPattern, blink} from './Figure';

export const FLOOR = 1390;

// ---------------- Room ----------------
export const Room: React.FC<{night?: boolean; frame: number; windowX?: number; season?: number; showWindow?: boolean}> = ({
	night,
	frame,
	windowX = 700,
	showWindow = true,
}) => {
	const wall = night ? '#C9D2E3' : C.cream;
	const wall2 = night ? '#BAC5DA' : C.cream2;
	const floor = night ? '#C7B7C6' : '#EED6CF';
	return (
		<g>
			<defs>
				<linearGradient id={`wall${night ? 'n' : 'd'}`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={wall} />
					<stop offset="1" stopColor={wall2} />
				</linearGradient>
				<radialGradient id="sunGlow" cx="0.65" cy="0.35" r="0.6">
					<stop offset="0" stopColor="#FFF4DD" stopOpacity={night ? 0 : 0.9} />
					<stop offset="1" stopColor="#FFF4DD" stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect x={0} y={0} width={1080} height={1920} fill={`url(#wall${night ? 'n' : 'd'})`} />
			{/* wall ornament band */}
			<rect x={0} y={FLOOR - 120} width={1080} height={10} fill={night ? '#AEB9D0' : C.blush} opacity={0.6} />
			{Array.from({length: 14}).map((_, i) => (
				<path
					key={i}
					d={`M ${i * 80 + 20} ${FLOOR - 140} q 20 -24 40 0 q -20 -8 -40 0`}
					fill={night ? '#AEB9D0' : C.sage}
					opacity={0.55}
				/>
			))}
			<rect x={0} y={FLOOR - 30} width={1080} height={1920 - FLOOR + 30} fill={floor} />
			<rect x={0} y={FLOOR - 34} width={1080} height={8} fill={night ? '#A99AB0' : C.dustyPink} opacity={0.5} />
			{showWindow && <Window x={windowX} y={420} night={night} frame={frame} />}
			<rect x={0} y={0} width={1080} height={1920} fill="url(#sunGlow)" />
		</g>
	);
};

export const Window: React.FC<{x: number; y: number; night?: boolean; frame: number}> = ({x, y, night, frame}) => {
	const sway = Math.sin(frame / 40) * 4;
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect x={-150} y={0} width={300} height={380} rx={150} ry={150} fill={night ? '#6F86AD' : C.skyBlue} />
			{night ? (
				<g>
					<circle cx={50} cy={110} r={40} fill="#FFF3D6" />
					<circle cx={68} cy={98} r={36} fill="#6F86AD" />
					{[[-80, 90], [-40, 190], [70, 240], [-90, 280], [20, 300]].map(([a, b], i) => (
						<circle key={i} cx={a} cy={b} r={3 + (i % 2)} fill="#FFF3D6" opacity={0.6 + 0.4 * Math.sin(frame / 12 + i)} />
					))}
				</g>
			) : (
				<g>
					<ellipse cx={-50 + ((frame * 0.25) % 300) - 60} cy={120} rx={60} ry={22} fill="#fff" opacity={0.8} />
					<ellipse cx={70 - ((frame * 0.18) % 260) + 80} cy={220} rx={45} ry={16} fill="#fff" opacity={0.7} />
					<path d="M -150 330 Q -60 280 30 320 Q 100 290 150 310 L 150 380 L -150 380 Z" fill={C.sage} />
				</g>
			)}
			<rect x={-150} y={0} width={300} height={380} rx={150} ry={150} fill="none" stroke={C.wood} strokeWidth={14} />
			<line x1={0} y1={6} x2={0} y2={380} stroke={C.wood} strokeWidth={8} />
			<line x1={-150} y1={210} x2={150} y2={210} stroke={C.wood} strokeWidth={8} />
			<rect x={-175} y={378} width={350} height={20} rx={8} fill={C.woodDark} />
			{/* curtains */}
			<path d={`M -190 -30 Q ${-150 + sway} 200 -175 420 L -120 420 Q ${-110 + sway} 200 -130 -30 Z`} fill={C.dustyPink} opacity={0.85} />
			<path d={`M 190 -30 Q ${150 - sway} 200 175 420 L 120 420 Q ${110 - sway} 200 130 -30 Z`} fill={C.dustyPink} opacity={0.85} />
			<rect x={-210} y={-40} width={420} height={14} rx={7} fill={C.woodDark} />
		</g>
	);
};

export const Plant: React.FC<{x: number; y: number; frame: number; s?: number}> = ({x, y, frame, s = 1}) => {
	const sw = Math.sin(frame / 30) * 2;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{[-40, -15, 10, 35, -25, 25].map((a, i) => (
				<ellipse
					key={i}
					cx={0}
					cy={-120 - (i % 3) * 20}
					rx={18}
					ry={70}
					fill={i % 2 ? C.sage : C.sageDark}
					transform={`rotate(${a + sw} 0 -40)`}
				/>
			))}
			<path d="M -48 -50 L 48 -50 L 36 0 L -36 0 Z" fill={C.rose} />
			<rect x={-54} y={-62} width={108} height={16} rx={6} fill={C.dustyPink} />
		</g>
	);
};

export const Rug: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 420}) => (
	<g transform={`translate(${x} ${y})`}>
		<ellipse cx={0} cy={0} rx={w} ry={52} fill={C.blush} />
		<ellipse cx={0} cy={0} rx={w - 30} ry={38} fill="none" stroke={C.paper} strokeWidth={5} strokeDasharray="14 10" />
		<ellipse cx={0} cy={0} rx={w - 70} ry={24} fill={C.dustyPink} opacity={0.6} />
	</g>
);

// ---------------- Sandyq (Kazakh chest) ----------------
export const Chest: React.FC<{x: number; y: number; open?: number; glow?: number; s?: number}> = ({x, y, open = 0, glow = 0, s = 1}) => {
	const W = 340;
	const H = 200;
	const lidH = 60;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={4} rx={200} ry={16} fill={C.plum} opacity={0.08} />
			{/* inside (visible when open) */}
			{open > 0 && (
				<g>
					<rect x={-W / 2 + 12} y={-H - 18} width={W - 24} height={40} rx={8} fill="#8C6A6E" opacity={open} />
					<circle cx={0} cy={-H - 10} r={120 * glow} fill="#FFF1D2" opacity={0.5 * glow} />
				</g>
			)}
			<rect x={-W / 2} y={-H} width={W} height={H} rx={14} fill={C.woodDark} />
			<rect x={-W / 2 + 14} y={-H + 14} width={W - 28} height={H - 28} rx={10} fill={C.rose} />
			{/* ornament (stylized ram-horn curls) */}
			{[-1, 1].map((sd) => (
				<g key={sd} transform={`translate(${sd * 80} ${-H / 2}) scale(${sd} 1)`}>
					<path d="M 0 30 C -40 30 -50 -20 -20 -30 C 0 -36 10 -16 -6 -10" stroke={C.paper} strokeWidth={7} fill="none" strokeLinecap="round" />
					<path d="M 0 30 C 40 30 50 -20 20 -30 C 0 -36 -10 -16 6 -10" stroke={C.paper} strokeWidth={7} fill="none" strokeLinecap="round" />
				</g>
			))}
			<circle cx={0} cy={-H / 2} r={16} fill={C.gold} />
			<rect x={-W / 2 + 40} y={-H} width={14} height={H} fill={C.gold} opacity={0.8} />
			<rect x={W / 2 - 54} y={-H} width={14} height={H} fill={C.gold} opacity={0.8} />
			{open > 0 && (
				<g opacity={open}>
					<rect x={-W / 2 + 40} y={-H - open * 30} width={14} height={open * 32} fill={C.gold} />
					<rect x={W / 2 - 54} y={-H - open * 30} width={14} height={open * 32} fill={C.gold} />
				</g>
			)}
			{/* lid */}
			<g transform={`translate(0 ${-H - open * 26}) scale(1 ${1 - open * 0.25})`}>
				<path
					d={`M ${-W / 2 - 8} 0 L ${-W / 2 - 8} ${-lidH * (1 - open * 0.45) + 18} Q 0 ${-lidH * (1 - open * 0.45) - 22} ${W / 2 + 8} ${-lidH * (1 - open * 0.45) + 18} L ${W / 2 + 8} 0 Z`}
					fill={C.woodDark}
				/>
				<rect x={-W / 2 + 40} y={-lidH + 14} width={14} height={lidH - 14} fill={C.gold} opacity={0.8 * (1 - open)} />
				<rect x={W / 2 - 54} y={-lidH + 14} width={14} height={lidH - 14} fill={C.gold} opacity={0.8 * (1 - open)} />
			</g>
		</g>
	);
};

// ---------------- Scarf prop (folded) ----------------
export const FoldedScarf: React.FC<{s?: number; id: string; rot?: number}> = ({s = 1, id, rot = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<defs>
			<ScarfPattern id={id} scale={0.7} />
		</defs>
		<path d="M -60 -36 L 60 -36 L 70 30 L -70 30 Z" fill={`url(#${id})`} stroke={C.rose} strokeWidth={4} strokeLinejoin="round" />
		<path d="M -62 -10 L 64 -10" stroke={C.rose} strokeWidth={3} opacity={0.6} />
		<path d="M -40 30 L -46 52 M -20 30 L -22 54 M 0 30 L 0 54 M 20 30 L 22 54 M 40 30 L 46 52" stroke={C.rose} strokeWidth={3} strokeLinecap="round" />
	</g>
);

// Scarf held loosely / draped (hanging cloth)
export const HangingScarf: React.FC<{s?: number; id: string; frame: number}> = ({s = 1, id, frame}) => {
	const w = Math.sin(frame / 18) * 6;
	return (
		<g transform={`scale(${s})`}>
			<defs>
				<ScarfPattern id={id} scale={0.7} />
			</defs>
			<path
				d={`M -20 -6 Q 10 -14 40 -4 Q ${70 + w} 60 ${50 + w} 130 L ${-40 + w} 150 Q ${-50 + w / 2} 60 -20 -6 Z`}
				fill={`url(#${id})`}
				stroke={C.rose}
				strokeWidth={3.5}
				strokeLinejoin="round"
			/>
		</g>
	);
};

// ---------------- Letter ----------------
export const Letter: React.FC<{s?: number; unfold?: number; rot?: number; lines?: number; text?: React.ReactNode}> = ({
	s = 1,
	unfold = 1,
	rot = 0,
	lines = 6,
}) => {
	const W = 220;
	const H = 280 * (0.35 + 0.65 * unfold);
	return (
		<g transform={`rotate(${rot}) scale(${s})`}>
			<rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={8} fill={C.plum} opacity={0.12} />
			<rect x={-W / 2} y={-H / 2} width={W} height={H} rx={8} fill={C.paper} stroke="#E6D3C2" strokeWidth={3} />
			<line x1={-W / 2} y1={0} x2={W / 2} y2={0} stroke="#E6D3C2" strokeWidth={2} opacity={unfold} />
			{Array.from({length: lines}).map((_, i) => {
				const yy = -H / 2 + 40 + i * ((H - 70) / Math.max(1, lines - 1));
				const len = i === lines - 1 ? 0.55 : 0.85 - (i % 3) * 0.08;
				return (
					<path
						key={i}
						d={`M ${-W / 2 + 26} ${yy} q 12 -6 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0`}
						stroke={C.plum}
						strokeWidth={3}
						fill="none"
						opacity={0.45 * unfold}
						strokeDasharray={`${len * 170} 400`}
						strokeLinecap="round"
					/>
				);
			})}
			<path d={`M ${W / 2 - 50} ${H / 2 - 30} q 10 -12 20 0 q 10 12 20 0`} stroke={C.rose} strokeWidth={3} fill="none" opacity={unfold} />
		</g>
	);
};

// ---------------- Furniture ----------------
export const Chair: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-80} y={-420} width={160} height={250} rx={30} fill={C.wood} />
		<rect x={-60} y={-400} width={120} height={200} rx={22} fill={C.blush} opacity={0.6} />
		<rect x={-100} y={-185} width={200} height={34} rx={14} fill={C.woodDark} />
		<rect x={-88} y={-160} width={18} height={160} rx={8} fill={C.woodDark} />
		<rect x={70} y={-160} width={18} height={160} rx={8} fill={C.woodDark} />
	</g>
);

export const Stool: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-90} y={-170} width={180} height={26} rx={12} fill={C.woodDark} />
		<rect x={-76} y={-150} width={16} height={150} rx={7} fill={C.woodDark} />
		<rect x={60} y={-150} width={16} height={150} rx={7} fill={C.woodDark} />
	</g>
);

export const Lamp: React.FC<{x: number; y: number; frame: number}> = ({x, y, frame}) => {
	const flick = 0.92 + 0.08 * Math.sin(frame / 5) * Math.sin(frame / 13);
	return (
		<g transform={`translate(${x} ${y})`}>
			<defs>
				<radialGradient id="lampGlow">
					<stop offset="0" stopColor="#FFE7B8" stopOpacity={0.85} />
					<stop offset="1" stopColor="#FFE7B8" stopOpacity={0} />
				</radialGradient>
			</defs>
			<circle cx={0} cy={-150} r={340 * flick} fill="url(#lampGlow)" />
			<rect x={-70} y={-110} width={140} height={110} rx={10} fill={C.woodDark} />
			<rect x={-8} y={-200} width={16} height={90} fill={C.gold} />
			<path d="M -60 -190 L 60 -190 L 40 -270 L -40 -270 Z" fill="#FBE3B6" />
		</g>
	);
};

export const PictureFrame: React.FC<{x: number; y: number; frame: number}> = ({x, y, frame}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-80} y={-100} width={160} height={200} rx={14} fill={C.wood} />
		<rect x={-64} y={-84} width={128} height={168} rx={8} fill={C.mint} />
		<circle cx={0} cy={-14} r={34} fill={C.skin} />
		<defs>
			<ScarfPattern id="pfScarf" scale={0.5} />
		</defs>
		<path d="M -38 -14 C -40 -64 40 -64 38 -14 C 24 -38 -24 -38 -38 -14 Z" fill="url(#pfScarf)" />
		<path d="M -36 -12 Q -30 30 0 26 Q 30 30 36 -12 L 50 84 L -50 84 Z" fill="url(#pfScarf)" opacity={0.95} />
		<path d={`M -12 -12 q 4 ${blink(frame, 4) > 0.3 ? 4 : 1} 8 0 M 4 -12 q 4 4 8 0`} stroke={C.ink} strokeWidth={2.5} fill="none" />
		<path d="M -9 4 Q 0 11 9 4" stroke={C.rose} strokeWidth={2.5} fill="none" />
	</g>
);

export const Bed: React.FC<{x: number; y: number; frame: number; flushed?: boolean; eyesClosed?: boolean}> = ({x, y, frame, flushed = true}) => {
	const breath = Math.sin(frame / 20) * 3;
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect x={-300} y={-330} width={40} height={330} rx={16} fill={C.woodDark} />
			<rect x={260} y={-200} width={36} height={200} rx={14} fill={C.woodDark} />
			<rect x={-290} y={-150} width={570} height={80} rx={20} fill={C.wood} />
			{/* pillow + head */}
			<ellipse cx={-180} cy={-200} rx={90} ry={44} fill={C.paper} />
			<g transform={`translate(-170 -228)`}>
				<ellipse cx={-36} cy={12} rx={18} ry={24} fill={C.hairDark} />
				<circle cx={0} cy={0} r={52} fill={C.skin} />
				<path d="M -55 6 C -58 -60 58 -60 55 6 C 30 -26 -30 -26 -55 6 Z" fill={C.hairDark} />
				<path d="M -26 8 q 8 6 16 0 M 12 8 q 8 6 16 0" stroke={C.ink} strokeWidth={3.2} fill="none" strokeLinecap="round" />
				{flushed && (
					<g>
						<circle cx={-30} cy={24} r={12} fill={C.rose} opacity={0.55} />
						<circle cx={32} cy={24} r={12} fill={C.rose} opacity={0.55} />
					</g>
				)}
				<path d="M -8 34 Q 0 30 8 34" stroke={C.rose} strokeWidth={3} fill="none" strokeLinecap="round" />
			</g>
			{/* blanket */}
			<path
				d={`M -220 ${-170 - breath} Q 20 ${-220 - breath} 260 -170 L 270 -110 Q 0 -96 -240 -110 Z`}
				fill={C.skyBlue}
				stroke={C.blue}
				strokeWidth={4}
			/>
			<path d={`M -200 ${-160 - breath} Q 20 ${-205 - breath} 250 -162`} stroke={C.paper} strokeWidth={6} fill="none" strokeDasharray="10 14" strokeLinecap="round" />
		</g>
	);
};

// ---------------- Ambient ----------------
export const Motes: React.FC<{frame: number; n?: number; color?: string; area?: [number, number, number, number]}> = ({
	frame,
	n = 18,
	color = '#FFF6E0',
	area = [120, 300, 840, 1100],
}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const sx = area[0] + ((i * 397) % area[2]);
			const sy = area[1] + ((i * 683) % area[3]);
			const x = sx + Math.sin(frame / (40 + i * 3) + i) * 24;
			const y = sy - ((frame * (0.25 + (i % 4) * 0.08)) % 220) + 110;
			const o = 0.35 + 0.35 * Math.sin(frame / 25 + i * 1.7);
			return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 2} fill={color} opacity={o} />;
		})}
	</g>
);

export const Heart: React.FC<{x: number; y: number; s?: number; color?: string; o?: number}> = ({x, y, s = 1, color = C.rose, o = 1}) => (
	<path
		transform={`translate(${x} ${y}) scale(${s})`}
		d="M 0 12 C -30 -10 -22 -34 -6 -30 C 0 -28 0 -22 0 -20 C 0 -22 0 -28 6 -30 C 22 -34 30 -10 0 12 Z"
		fill={color}
		opacity={o}
	/>
);

export const FallingLeaves: React.FC<{frame: number}> = ({frame}) => (
	<g>
		{Array.from({length: 10}).map((_, i) => {
			const x = 140 + ((i * 251) % 800) + Math.sin(frame / 20 + i) * 40;
			const y = ((frame * (1.4 + (i % 3) * 0.4) + i * 170) % 1300) + 200;
			const colors = [C.dustyPink, C.sage, C.gold, C.blush];
			return (
				<ellipse
					key={i}
					cx={x}
					cy={y}
					rx={14}
					ry={7}
					fill={colors[i % 4]}
					opacity={0.75}
					transform={`rotate(${frame * 2 + i * 40} ${x} ${y})`}
				/>
			);
		})}
	</g>
);
