import React from 'react';
import {C} from './palette';

export type Kind = 'mother' | 'daughter' | 'girl';

export type ArmPose = {a: number; b: number}; // a: upper arm angle (deg, 0 = down, + = toward +x), b: forearm angle (absolute)

type Props = {
	kind: Kind;
	frame: number;
	x: number;
	y: number; // feet line
	s?: number;
	seated?: boolean;
	scarf?: boolean; // mother wears the headscarf
	armL?: ArmPose; // arm on screen-left
	armR?: ArmPose;
	headTilt?: number; // deg
	headNod?: number; // px extra nod amplitude
	smile?: number; // -1 sad .. 1 happy
	eyesClosed?: boolean;
	tears?: number; // 0..1
	holdR?: React.ReactNode; // drawn at right hand
	holdL?: React.ReactNode;
	seed?: number;
	dressColor?: string;
};

const P = {
	adult: {shoulderY: -452, shoulderX: 52, headCY: -548, headR: 60, hemY: -64, hemW: 118, waistY: -318, waistW: 48, L1: 132, L2: 122, armW: 29, legX: 26},
	girl: {shoulderY: -280, shoulderX: 36, headCY: -356, headR: 58, hemY: -118, hemW: 80, waistY: -206, waistW: 36, L1: 84, L2: 78, armW: 21, legX: 17},
};

export const blink = (frame: number, seed = 0) => {
	const period = 96 + (seed % 5) * 13;
	const f = (frame + seed * 31) % period;
	if (f < 3) return 1 - f / 3;
	if (f < 6) return (f - 3) / 3;
	return 1;
};

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (x: number, y: number, ang: number, len: number) => [x + Math.sin(rad(ang)) * len, y + Math.cos(rad(ang)) * len];

export const ScarfPattern: React.FC<{id: string; scale?: number}> = ({id, scale = 1}) => (
	<pattern id={id} width={36 * scale} height={36 * scale} patternUnits="userSpaceOnUse">
		<rect width={36 * scale} height={36 * scale} fill={C.dustyPink} />
		<circle cx={9 * scale} cy={9 * scale} r={4 * scale} fill={C.paper} opacity={0.85} />
		<circle cx={27 * scale} cy={27 * scale} r={4 * scale} fill={C.paper} opacity={0.85} />
		<circle cx={27 * scale} cy={9 * scale} r={2.2 * scale} fill={C.sageDark} opacity={0.8} />
		<circle cx={9 * scale} cy={27 * scale} r={2.2 * scale} fill={C.sageDark} opacity={0.8} />
	</pattern>
);

export const Figure: React.FC<Props> = (p) => {
	const {kind, frame} = p;
	const s = p.s ?? 1;
	const seed = p.seed ?? 1;
	const g = kind === 'girl' ? P.girl : P.adult;
	const uid = `${kind}${seed}`;
	const D = p.seated ? 150 : 0; // seated: upper body lowered
	const breath = Math.sin((frame + seed * 20) / 22);
	const bodyScale = 1 + 0.010 * breath;
	const nod = Math.sin((frame + seed * 13) / 34) * (p.headNod ?? 3);
	const tilt = (p.headTilt ?? 0) + Math.sin((frame + seed * 7) / 47) * 1.6;
	const bl = p.eyesClosed ? 0 : blink(frame, seed);

	const dress =
		p.dressColor ?? (kind === 'mother' ? C.sage : kind === 'daughter' ? C.skyBlue : C.blush);
	const dressDark = kind === 'mother' ? C.sageDark : kind === 'daughter' ? C.blue : C.rose;

	const sy = g.shoulderY + D;
	const wy = g.waistY + D;
	const hy = g.headCY + D;
	const r = g.headR;

	const armL = p.armL ?? {a: -12, b: -4};
	const armR = p.armR ?? {a: 12, b: 4};
	const arm = (side: -1 | 1, pose: ArmPose) => {
		const sx = side * (g.shoulderX - 4);
		const shY = sy + 14;
		const [ex, ey] = pt(sx, shY, pose.a, g.L1);
		const [hx, hy2] = pt(ex, ey, pose.b, g.L2);
		return {sx, shY, ex, ey, hx, hy: hy2};
	};
	const AL = arm(-1, armL);
	const AR = arm(1, armR);

	const drawArm = (A: ReturnType<typeof arm>, key: string) => (
		<g key={key}>
			<path
				d={`M ${A.sx} ${A.shY} L ${A.ex} ${A.ey} L ${A.hx} ${A.hy}`}
				stroke={dressDark}
				strokeWidth={g.armW + 4}
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
				opacity={0.55}
			/>
			<path
				d={`M ${A.sx} ${A.shY} L ${A.ex} ${A.ey} L ${A.hx} ${A.hy}`}
				stroke={dress}
				strokeWidth={g.armW}
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>
			<circle cx={A.hx} cy={A.hy} r={g.armW * 0.62} fill={C.skin} stroke={C.skinShade} strokeWidth={2} />
		</g>
	);

	// ---------- legs + skirt ----------
	const legs = p.seated ? (
		<g>
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<rect x={sd * 44 - 11} y={-130} width={22} height={122} rx={10} fill={C.skinShade} />
					<ellipse cx={sd * 46} cy={-8} rx={26} ry={11} fill={C.plum} opacity={0.75} />
				</g>
			))}
		</g>
	) : (
		<g>
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<rect x={sd * g.legX - 9} y={g.hemY - 10} width={18} height={-g.hemY} rx={9} fill={C.skinShade} />
					<ellipse cx={sd * (g.legX + 4)} cy={-6} rx={kind === 'girl' ? 18 : 24} ry={9} fill={C.plum} opacity={0.75} />
				</g>
			))}
		</g>
	);

	const skirtPath = p.seated
		? `M ${-g.waistW} ${wy} C ${-g.waistW - 40} ${wy + 40}, ${-150} ${-190}, ${-138} ${-104} Q 0 ${-86} 138 ${-104} C 150 ${-190}, ${g.waistW + 40} ${wy + 40}, ${g.waistW} ${wy} Z`
		: `M ${-g.waistW} ${wy} C ${-g.waistW - 20} ${wy + 90}, ${-g.hemW + 10} ${g.hemY - 80}, ${-g.hemW} ${g.hemY} Q 0 ${g.hemY + 16} ${g.hemW} ${g.hemY} C ${g.hemW - 10} ${g.hemY - 80}, ${g.waistW + 20} ${wy + 90}, ${g.waistW} ${wy} Z`;
	const bodice = `M ${-g.shoulderX} ${sy + 10} Q ${-g.shoulderX} ${sy - 6} ${-g.shoulderX + 16} ${sy - 8} L ${g.shoulderX - 16} ${sy - 8} Q ${g.shoulderX} ${sy - 6} ${g.shoulderX} ${sy + 10} L ${g.waistW + 2} ${wy + 4} L ${-g.waistW - 2} ${wy + 4} Z`;

	// ---------- head pieces ----------
	const eyeY = hy + 2;
	const eyeDX = r * 0.36;
	const smile = p.smile ?? 0.6;
	const sad = smile < 0;
	const face = (
		<g>
			{/* blush */}
			<circle cx={-r * 0.56} cy={hy + r * 0.3} r={r * 0.17} fill={C.rose} opacity={0.32} />
			<circle cx={r * 0.56} cy={hy + r * 0.3} r={r * 0.17} fill={C.rose} opacity={0.32} />
			{/* brows */}
			{[-1, 1].map((sd) => (
				<path
					key={sd}
					d={
						sad
							? `M ${sd * (eyeDX - 11)} ${eyeY - 22} Q ${sd * eyeDX} ${eyeY - 27} ${sd * (eyeDX + 11)} ${eyeY - 19}`
							: `M ${sd * (eyeDX - 11)} ${eyeY - 20} Q ${sd * eyeDX} ${eyeY - 27} ${sd * (eyeDX + 11)} ${eyeY - 21}`
					}
					stroke={kind === 'girl' ? C.hairDark : kind === 'mother' ? C.hairGrey : C.hairDark}
					strokeWidth={3.5}
					strokeLinecap="round"
					fill="none"
					opacity={0.8}
				/>
			))}
			{/* eyes */}
			{[-1, 1].map((sd) =>
				bl < 0.25 ? (
					<path
						key={sd}
						d={`M ${sd * eyeDX - 8} ${eyeY} Q ${sd * eyeDX} ${eyeY + 6} ${sd * eyeDX + 8} ${eyeY}`}
						stroke={C.ink}
						strokeWidth={3.2}
						strokeLinecap="round"
						fill="none"
					/>
				) : (
					<g key={sd}>
						<ellipse cx={sd * eyeDX} cy={eyeY} rx={6.5} ry={8.5 * bl} fill={C.ink} />
						<circle cx={sd * eyeDX + 2} cy={eyeY - 3 * bl} r={2.2 * bl} fill="#fff" />
					</g>
				),
			)}
			{/* nose */}
			<path d={`M -3 ${hy + 14} Q 0 ${hy + 19} 3 ${hy + 14}`} stroke={C.skinShade} strokeWidth={3} fill="none" strokeLinecap="round" />
			{/* mouth */}
			<path
				d={`M -12 ${hy + 30} Q 0 ${hy + 30 + 11 * smile} 12 ${hy + 30}`}
				stroke={C.rose}
				strokeWidth={3.6}
				strokeLinecap="round"
				fill="none"
			/>
			{p.tears ? (
				<g opacity={p.tears}>
					<path d={`M ${eyeDX + 4} ${eyeY + 12} q -5 10 0 14 q 5 -4 0 -14`} fill={C.skyBlue} />
					<path d={`M ${-eyeDX - 4} ${eyeY + 16} q -5 10 0 14 q 5 -4 0 -14`} fill={C.skyBlue} />
				</g>
			) : null}
		</g>
	);

	const scarfId = `scarf-${uid}`;
	let headBack: React.ReactNode = null;
	let headFront: React.ReactNode = null;
	const wearsScarf = kind === 'mother' ? p.scarf !== false : kind === 'daughter' && p.scarf === true;
	if (wearsScarf) {
		headBack = (
			<path
				d={`M ${-r - 16} ${hy + 6} C ${-r - 26} ${hy - r - 44}, ${r + 26} ${hy - r - 44}, ${r + 16} ${hy + 6} L ${r + 44} ${hy + r + 70} Q 0 ${hy + r + 96} ${-r - 44} ${hy + r + 70} Z`}
				fill={`url(#${scarfId})`}
				stroke={C.rose}
				strokeWidth={3}
			/>
		);
		headFront = (
			<g>
				<path
					d={`M ${-r - 4} ${hy - 2} C ${-r - 2} ${hy - r - 26}, ${r + 2} ${hy - r - 26}, ${r + 4} ${hy - 2} C ${r * 0.62} ${hy - r * 0.62}, ${-r * 0.62} ${hy - r * 0.62}, ${-r - 4} ${hy - 2} Z`}
					fill={`url(#${scarfId})`}
					stroke={C.rose}
					strokeWidth={3}
				/>
				<path
					d={`M ${-r * 0.78} ${hy - r * 0.55} C ${-r * 0.4} ${hy - r * 0.74}, ${r * 0.4} ${hy - r * 0.74}, ${r * 0.78} ${hy - r * 0.55}`}
					stroke={C.sageDark}
					strokeWidth={4}
					fill="none"
					strokeDasharray="2 8"
					strokeLinecap="round"
				/>
				{/* sides framing the cheeks */}
				<path d={`M ${-r - 4} ${hy - 2} Q ${-r + 2} ${hy + r * 0.8} ${-14} ${hy + r + 8} L ${-r - 16} ${hy + r * 0.6} Z`} fill={`url(#${scarfId})`} />
				<path d={`M ${r + 4} ${hy - 2} Q ${r - 2} ${hy + r * 0.8} ${14} ${hy + r + 8} L ${r + 16} ${hy + r * 0.6} Z`} fill={`url(#${scarfId})`} />
				{/* knot */}
				<circle cx={0} cy={hy + r + 10} r={11} fill={C.rose} />
				<path d={`M -4 ${hy + r + 16} L -22 ${hy + r + 48} L 2 ${hy + r + 40} Z`} fill={`url(#${scarfId})`} stroke={C.rose} strokeWidth={2} />
				<path d={`M 4 ${hy + r + 16} L 24 ${hy + r + 44} L 0 ${hy + r + 40} Z`} fill={`url(#${scarfId})`} stroke={C.rose} strokeWidth={2} />
			</g>
		);
	} else if (kind === 'mother') {
		headBack = <circle cx={0} cy={hy - r - 2} r={30} fill={C.hairGrey} />;
		headFront = (
			<path
				d={`M ${-r - 2} ${hy + 4} C ${-r - 4} ${hy - r - 22}, ${r + 4} ${hy - r - 22}, ${r + 2} ${hy + 4} C ${r * 0.7} ${hy - r * 0.55}, 6 ${hy - r * 0.8}, 0 ${hy - r * 0.62} C -6 ${hy - r * 0.8}, ${-r * 0.7} ${hy - r * 0.55}, ${-r - 2} ${hy + 4} Z`}
				fill={C.hairGrey}
			/>
		);
	} else if (kind === 'daughter') {
		headBack = (
			<g>
				<circle cx={6} cy={hy - r - 6} r={32} fill={C.hairDark} />
				<rect x={-r - 10} y={hy - r * 0.6} width={2 * r + 20} height={r * 1.7} rx={r} fill={C.hairDark} />
			</g>
		);
		headFront = (
			<path
				d={`M ${-r - 4} ${hy + 12} C ${-r - 8} ${hy - r - 24}, ${r + 8} ${hy - r - 24}, ${r + 4} ${hy + 12} C ${r * 0.8} ${hy - r * 0.4}, ${r * 0.1} ${hy - r * 0.72}, ${-r * 0.2} ${hy - r * 0.5} C ${-r * 0.5} ${hy - r * 0.35}, ${-r * 0.85} ${hy - r * 0.3}, ${-r - 4} ${hy + 12} Z`}
				fill={C.hairDark}
			/>
		);
	} else {
		headBack = (
			<g>
				{[-1, 1].map((sd) => (
					<g key={sd}>
						<ellipse cx={sd * (r + 16)} cy={hy + 14} rx={19} ry={26} fill={C.hairDark} />
						<circle cx={sd * (r + 4)} cy={hy - 8} r={9} fill={C.rose} />
					</g>
				))}
			</g>
		);
		headFront = (
			<path
				d={`M ${-r - 3} ${hy + 4} C ${-r - 6} ${hy - r - 22}, ${r + 6} ${hy - r - 22}, ${r + 3} ${hy + 4} C ${r * 0.6} ${hy - r * 0.4}, ${r * 0.3} ${hy - r * 0.42}, ${r * 0.15} ${hy - r * 0.5} C 0 ${hy - r * 0.38}, ${-r * 0.4} ${hy - r * 0.36}, ${-r * 0.55} ${hy - r * 0.5} C ${-r * 0.7} ${hy - r * 0.38}, ${-r * 0.9} ${hy - r * 0.3}, ${-r - 3} ${hy + 4} Z`}
				fill={C.hairDark}
			/>
		);
	}

	return (
		<g transform={`translate(${p.x} ${p.y}) scale(${s})`}>
			<defs>
				<ScarfPattern id={scarfId} />
			</defs>
			{/* soft ground shadow */}
			<ellipse cx={0} cy={0} rx={kind === 'girl' ? 80 : 130} ry={14} fill={C.plum} opacity={0.08} />
			{legs}
			<g transform={`translate(0 0) scale(1 ${bodyScale})`}>
				<path d={skirtPath} fill={dress} stroke={dressDark} strokeWidth={3} />
				{!p.seated && (
					<path
						d={`M ${-g.hemW + 6} ${g.hemY - 18} Q 0 ${g.hemY - 2} ${g.hemW - 6} ${g.hemY - 18}`}
						stroke={dressDark}
						strokeWidth={6}
						fill="none"
						strokeDasharray="4 12"
						strokeLinecap="round"
					/>
				)}
				<path d={bodice} fill={dress} stroke={dressDark} strokeWidth={3} strokeLinejoin="round" />
				<rect x={-g.waistW - 3} y={wy - 6} width={2 * g.waistW + 6} height={12} rx={6} fill={dressDark} opacity={0.7} />
				{/* neck */}
				<rect x={-12} y={sy - 36} width={24} height={40} rx={10} fill={C.skinShade} />
				<g transform={`translate(0 ${nod}) rotate(${tilt} 0 ${sy - 10})`}>
					{headBack}
					<circle cx={0} cy={hy} r={r} fill={C.skin} />
					{/* ears */}
					<circle cx={-r + 2} cy={hy + 6} r={9} fill={C.skin} />
					<circle cx={r - 2} cy={hy + 6} r={9} fill={C.skin} />
					{face}
					{headFront}
				</g>
				{drawArm(AL, 'l')}
				{drawArm(AR, 'r')}
				{p.holdR ? <g transform={`translate(${AR.hx} ${AR.hy})`}>{p.holdR}</g> : null}
				{p.holdL ? <g transform={`translate(${AL.hx} ${AL.hy})`}>{p.holdL}</g> : null}
			</g>
		</g>
	);
};
