import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Figure} from './Figure';
import {Bubble, CtaButton, ease, FONT, FPS} from './Overlay';
import {C} from './palette';
import {
	Bed,
	Chair,
	Chest,
	FallingLeaves,
	FLOOR,
	FoldedScarf,
	Heart,
	Lamp,
	Letter,
	Motes,
	PictureFrame,
	Plant,
	Room,
	Rug,
	Stool,
} from './Props';

type SceneProps = {f: number; dur: number};

// Slow "breathing" camera push-in for every scene
const Cam: React.FC<{f: number; dur: number; children: React.ReactNode; zoom?: number; cx?: number; cy?: number}> = ({
	f,
	dur,
	children,
	zoom = 0.045,
	cx = 540,
	cy = 1000,
}) => {
	const p = f / dur;
	const z = 1 + zoom * p;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
			<g transform={`translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>
		</svg>
	);
};

const sec = (s: number) => s * FPS;
const sway = (f: number, amp: number, period = 40, phase = 0) => Math.sin(f / period + phase) * amp;

// 1 — Hook: mother in her scarf
export const S1: React.FC<SceneProps> = ({f, dur}) => (
	<AbsoluteFill>
		<Cam f={f} dur={dur} zoom={0.06} cy={950}>
			<Room frame={f} windowX={770} />
			<Plant x={180} y={FLOOR} frame={f} s={1.1} />
			<Rug x={540} y={FLOOR + 10} />
			<Motes frame={f} />
			<Figure
				kind="mother"
				frame={f}
				x={520}
				y={FLOOR}
				s={1.12}
				seed={2}
				smile={0.8}
				headTilt={-4}
				armR={{a: -20, b: 172 + sway(f, 5, 14)}}
				armL={{a: -10, b: -6}}
			/>
		</Cam>
		<Bubble f={f} from={3} to={dur + 10} text={'Анамның\nорамалы…'} y={300} tail={-40} size={90} accent="орамалы" />
	</AbsoluteFill>
);

// 2 — Grown daughter holding the scarf, remembering
export const S2: React.FC<SceneProps> = ({f, dur}) => (
	<AbsoluteFill>
		<Cam f={f} dur={dur} cy={980}>
			<Room frame={f} windowX={290} />
			<PictureFrame x={850} y={760} frame={f} />
			<Plant x={900} y={FLOOR} frame={f} s={0.9} />
			<Rug x={540} y={FLOOR + 10} w={380} />
			<Motes frame={f} n={14} />
			<Figure
				kind="daughter"
				frame={f}
				x={520}
				y={FLOOR}
				s={1.1}
				seed={3}
				smile={0.35}
				headTilt={6}
				headNod={4}
				armR={{a: 5, b: -147}}
				armL={{a: -5, b: 147}}
				holdR={<FoldedScarf id="s2scarf" s={0.75} rot={-6 + sway(f, 2, 30)} />}
			/>
		</Cam>
		<Bubble f={f} from={14} to={dur + 10} text={'Кейін ғана\nтүсіндім…'} y={300} tail={-30} accent="түсіндім" />
	</AbsoluteFill>
);

// 3 — Little girl: "old and faded"
export const S3: React.FC<SceneProps> = ({f, dur}) => (
	<AbsoluteFill>
		<Cam f={f} dur={dur}>
			<Room frame={f} windowX={760} />
			<Rug x={540} y={FLOOR + 10} />
			<Motes frame={f} n={10} />
			<Figure
				kind="mother"
				frame={f}
				x={700}
				y={FLOOR}
				s={1.08}
				seed={5}
				smile={0.6}
				headTilt={-6}
				armL={{a: -38 + sway(f, 3, 30), b: -78}}
				armR={{a: 10, b: 4}}
			/>
			<Figure
				kind="girl"
				frame={f}
				x={330 + ease(f, 0, dur) * 20}
				y={FLOOR}
				s={1.28}
				seed={6}
				smile={-0.35}
				headTilt={8}
				armL={{a: -25, b: 30}}
				armR={{a: 25, b: -30}}
			/>
		</Cam>
		<Bubble f={f} from={10} to={dur + 10} text={'Ескі, түссіз…'} y={330} tail={-150} accent="түссіз" />
	</AbsoluteFill>
);

// 4 — Girl puts the scarf in the chest
export const S4: React.FC<SceneProps> = ({f, dur}) => {
	const drop = ease(f, 38, 62);
	const lid = 1 - ease(f, 66, 82);
	return (
		<AbsoluteFill>
			<Cam f={f} dur={dur}>
				<Room frame={f} windowX={300} />
				<Plant x={930} y={FLOOR} frame={f} s={0.85} />
				<Chest x={650} y={FLOOR} open={lid} glow={lid * 0.4} />
				{drop > 0 && drop < 1 && (
					<g transform={`translate(${612 + drop * 40} ${1110 + drop * 110})`} opacity={1 - drop * 0.9}>
						<FoldedScarf id="s4scarfB" s={0.7} rot={drop * 12} />
					</g>
				)}
				<Figure
					kind="girl"
					frame={f}
					x={350}
					y={FLOOR}
					s={1.28}
					seed={7}
					smile={-0.1}
					headTilt={10}
					armR={{a: 68 - drop * 18, b: 82 - drop * 30}}
					armL={{a: -14, b: -6}}
					holdR={drop === 0 ? <FoldedScarf id="s4scarfA" s={0.55} rot={6} /> : undefined}
				/>
			</Cam>
			<Bubble f={f} from={14} to={dur + 10} text={'Сандыққа салып,\nұмытып кеттім…'} y={300} tail={-120} size={76} accent="ұмытып" />
		</AbsoluteFill>
	);
};

// 5 — Mother only smiled
export const S5: React.FC<SceneProps> = ({f, dur}) => {
	const pat = ease(f, 12, 40);
	return (
		<AbsoluteFill>
			<Cam f={f} dur={dur}>
				<Room frame={f} windowX={790} />
				<Rug x={520} y={FLOOR + 10} />
				<Motes frame={f} n={16} />
				{[0, 1, 2].map((i) => {
					const t = ((f + i * 30) % 90) / 90;
					return <Heart key={i} x={500 + i * 60 + Math.sin(f / 15 + i) * 14} y={800 - t * 160} s={0.9} o={Math.sin(t * Math.PI) * 0.8} />;
				})}
				<Figure
					kind="girl"
					frame={f}
					x={365}
					y={FLOOR}
					s={1.25}
					seed={8}
					smile={0.5}
					headTilt={-4 * pat}
					armL={{a: -14, b: -6}}
					armR={{a: 14, b: 6}}
				/>
				<Figure
					kind="mother"
					frame={f}
					x={640}
					y={FLOOR}
					s={1.1}
					seed={9}
					smile={1}
					eyesClosed={f > 30 && f < 95}
					headTilt={-8 * pat}
					headNod={6}
					armL={{a: -20 - 50 * pat, b: -20 - 120 * pat + sway(f, 4 * pat, 8)}}
					armR={{a: 10, b: 4}}
				/>
			</Cam>
			<Bubble f={f} from={8} to={dur + 10} text={'Анам тек\nжымиып қойды'} y={300} tail={80} accent="жымиып" />
		</AbsoluteFill>
	);
};

// 6 — Years passed
export const S6: React.FC<SceneProps> = ({f, dur}) => {
	const dim = ease(f, 0, dur);
	return (
		<AbsoluteFill>
			<Cam f={f} dur={dur} zoom={0.07} cy={900}>
				<Room frame={f} windowX={790} />
				<PictureFrame x={400} y={820} frame={f} />
				<Chair x={790} y={FLOOR} />
				<Chest x={400} y={FLOOR} />
				<Motes frame={f} n={24} color="#FFF1D8" />
				<FallingLeaves frame={f + 40} />
				<rect x={0} y={0} width={1080} height={1920} fill="#B9C3D9" opacity={0.18 * dim} />
			</Cam>
			<Bubble f={f} from={20} to={dur + 10} text={'Жылдар өтті…'} y={340} />
		</AbsoluteFill>
	);
};

// 7 — Opening the chest, a letter falls out
export const S7: React.FC<SceneProps> = ({f, dur}) => {
	const open = ease(f, 6, 34);
	const fly = ease(f, 82, 118);
	return (
		<AbsoluteFill>
			<Cam f={f} dur={dur} cy={1100}>
				<Room frame={f} windowX={290} />
				<Chest x={700} y={FLOOR} open={open} glow={open} />
				<g transform={`translate(700 ${1170 - open * 40})`}>
					<FoldedScarf id="s7scarf" s={0.85} />
				</g>
				{f > 70 && (
					<g transform={`translate(${700 - fly * 150} ${1140 - Math.sin(fly * Math.PI) * 150 - fly * 20})`}>
						<Letter s={0.55 + fly * 0.2} unfold={0} rot={20 - fly * 30 + sway(f, 4, 10)} lines={3} />
					</g>
				)}
				<Motes frame={f} n={12} area={[560, 900, 300, 300]} />
				<Figure
					kind="daughter"
					frame={f}
					x={340}
					y={FLOOR}
					s={1.1}
					seed={10}
					smile={0.1 - fly * 0.2}
					headTilt={10}
					armR={{a: 60 - fly * 10, b: 76 - fly * 40}}
					armL={{a: -12, b: -4}}
				/>
			</Cam>
			<Bubble f={f} from={70} to={dur + 10} text={'Бір хат…'} y={330} size={92} tail={-60} />
		</AbsoluteFill>
	);
};

// 8 — The letter (close-up, real words)
export const S8: React.FC<SceneProps> = ({f, dur}) => {
	const un = ease(f, 0, 22);
	const lineO = (i: number) => ease(f, 14 + i * 14, 30 + i * 14);
	const lines = ['Қызым бүгін', 'қатты ауырды.', 'Түні бойы', 'ұйықтамадым…'];
	return (
		<AbsoluteFill>
			<Cam f={f} dur={dur} zoom={0.05}>
				<rect x={0} y={0} width={1080} height={1920} fill={C.cream2} />
				<circle cx={540} cy={950} r={600} fill="#FFF3DD" opacity={0.8} />
				<Motes frame={f} n={20} />
				<g transform="translate(140 1300)" opacity={0.9}>
					<FoldedScarf id="s8scarf" s={1.2} rot={-12} />
				</g>
			</Cam>
			<div
				style={{
					position: 'absolute',
					left: 540,
					top: 600,
					width: 700,
					height: 820 * (0.4 + 0.6 * un),
					transform: `translate(-50%, 0) rotate(${-2 + Math.sin(f / 30)}deg)`,
					background: C.paper,
					borderRadius: 18,
					border: '3px solid #E9D6C4',
					boxShadow: '0 24px 60px rgba(91,58,74,0.18)',
					overflow: 'hidden',
					backgroundImage: 'repeating-linear-gradient(transparent 0 118px, rgba(169,196,220,0.45) 118px 121px)',
					backgroundPosition: '0 40px',
				}}
			>
				<div style={{padding: '70px 64px', fontFamily: FONT, fontSize: 70, lineHeight: '121px', color: C.plum, fontWeight: 500}}>
					{lines.map((l, i) => (
						<div key={i} style={{opacity: lineO(i), transform: `translateX(${(1 - lineO(i)) * -16}px)`}}>
							{l}
						</div>
					))}
				</div>
			</div>
			<Bubble f={f} from={6} to={dur + 10} text={'Анамның хаты'} y={330} size={78} />
		</AbsoluteFill>
	);
};

// 9 — Flashback night: mother at the bedside, praying
export const S9: React.FC<SceneProps> = ({f, dur}) => {
	const pray = ease(f, sec(3.1), sec(3.9));
	return (
		<AbsoluteFill>
			<Cam f={f} dur={dur} zoom={0.06} cy={1150}>
				<Room night frame={f} windowX={300} />
				<Lamp x={940} y={FLOOR} frame={f} />
				<Bed x={480} y={FLOOR} frame={f} />
				<Stool x={640} y={FLOOR} />
				<Figure
					kind="mother"
					frame={f}
					x={640}
					y={FLOOR}
					s={1.05}
					seed={11}
					seated
					smile={-0.5}
					headTilt={-8 + pray * 4}
					eyesClosed={pray > 0.5}
					headNod={2}
					armL={{a: -50 + pray * 45, b: -60 + pray * 207}}
					armR={{a: 10 - pray * 5, b: 6 - pray * 153}}
				/>
			</Cam>
			<Bubble f={f} from={6} to={sec(3)} text={'Түні бойы\nұйықтамадым'} y={300} tail={60} accent="ұйықтамадым" size={78} />
			<Bubble f={f} from={sec(3.3)} to={dur + 10} text={'Тек балам\nаман болсын'} y={300} tail={60} accent="аман болсын" size={86} />
		</AbsoluteFill>
	);
};

// 10 — Mother wipes the hot forehead with this scarf
export const S10: React.FC<SceneProps> = ({f, dur}) => {
	const wipe = sway(f, 6, 7);
	return (
		<AbsoluteFill>
			<Cam f={f} dur={dur} zoom={0.07} cx={420} cy={1150}>
				<Room night frame={f} windowX={300} />
				<Lamp x={940} y={FLOOR} frame={f} />
				<Bed x={480} y={FLOOR} frame={f} />
				<Stool x={600} y={FLOOR} />
				<Figure
					kind="mother"
					frame={f}
					x={600}
					y={FLOOR}
					s={1.05}
					seed={12}
					seated
					scarf={false}
					smile={0.3}
					headTilt={-12}
					armL={{a: -95, b: -70 + wipe}}
					armR={{a: 10, b: 6}}
					holdL={<g transform="translate(-6 -22)"><FoldedScarf id="s10scarf" s={0.42} rot={-20 + wipe} /></g>}
				/>
				<Motes frame={f} n={10} color="#FFE7B8" area={[200, 900, 700, 300]} />
			</Cam>
			<Bubble f={f} from={10} to={dur + 10} text={'Осы орамалмен…'} y={330} tail={-60} accent="орамалмен" />
		</AbsoluteFill>
	);
};

// 11 — Now the scarf is her treasure
export const S11: React.FC<SceneProps> = ({f, dur}) => {
	const glow = ease(f, 0, 30);
	return (
		<AbsoluteFill>
			<Cam f={f} dur={dur} zoom={0.06} cy={980}>
				<Room frame={f} windowX={770} />
				<circle cx={540} cy={1000} r={420 * glow} fill="#FFF1D6" opacity={0.6} />
				<Plant x={170} y={FLOOR} frame={f} />
				<Rug x={540} y={FLOOR + 10} w={380} />
				{[0, 1, 2, 3, 4].map((i) => {
					const t = ((f + i * 22) % 110) / 110;
					return (
						<Heart
							key={i}
							x={380 + i * 80 + Math.sin(f / 18 + i) * 16}
							y={900 - t * 220}
							s={0.7 + (i % 2) * 0.3}
							color={i % 2 ? C.rose : C.dustyPink}
							o={Math.sin(t * Math.PI) * 0.85 * glow}
						/>
					);
				})}
				<Motes frame={f} n={20} color="#FFF0CC" />
				<Figure
					kind="daughter"
					frame={f}
					x={540}
					y={FLOOR}
					s={1.12}
					seed={13}
					scarf
					smile={0.9}
					eyesClosed
					headTilt={5}
					headNod={5}
					armR={{a: 5, b: -147}}
					armL={{a: -5, b: 147}}
				/>
			</Cam>
			<Bubble f={f} from={10} to={dur + 10} text={'Ең қымбат\nқазынам'} y={300} accent="қазынам" size={88} />
		</AbsoluteFill>
	);
};

// 12 — Hug + CTA
export const S12: React.FC<SceneProps> = ({f, dur}) => {
	const near = ease(f, 0, 50);
	const hug = ease(f, 20, 60);
	return (
		<AbsoluteFill>
			<Cam f={f} dur={dur} zoom={0.03} cy={1100}>
				<Room frame={f} windowX={300} />
				<Plant x={920} y={FLOOR} frame={f} s={0.9} />
				<Rug x={540} y={FLOOR + 10} />
				<circle cx={540} cy={1050} r={380} fill="#FFF1D6" opacity={0.5} />
				<Motes frame={f} n={16} color="#FFF0CC" />
				<Figure
					kind="daughter"
					frame={f}
					x={420 + near * 50}
					y={FLOOR}
					s={1.1}
					seed={14}
					scarf
					smile={0.9}
					headTilt={8 * hug}
					headNod={4}
					armR={{a: 12 + hug * 48, b: 4 + hug * 76}}
					armL={{a: -12, b: -4}}
				/>
				<Figure
					kind="girl"
					frame={f}
					x={720 - near * 60}
					y={FLOOR}
					s={1.25}
					seed={15}
					smile={1}
					eyesClosed={hug > 0.8}
					headTilt={-8 * hug}
					armL={{a: -12 - hug * 60, b: -4 - hug * 70}}
					armR={{a: 12, b: 4}}
				/>
				{[0, 1, 2].map((i) => {
					const t = ((f + i * 30) % 90) / 90;
					return <Heart key={i} x={540 + (i - 1) * 50} y={760 - t * 140} s={0.8} o={Math.sin(t * Math.PI) * 0.8 * hug} />;
				})}
			</Cam>
			<Bubble f={f} from={4} to={sec(2.0)} text={'Анаңды бүгін\nқұшақта'} y={300} accent="құшақта" size={84} />
			<CtaButton f={f} from={sec(2.15)} label="Сақтап қой" icon="save" y={300} />
			<CtaButton f={f} from={sec(3.35)} label="Досыңа жібер" icon="send" y={470} />
		</AbsoluteFill>
	);
};

// Scene timeline (seconds), aligned to the narration
export const TIMELINE: {from: number; to: number; C: React.FC<SceneProps>}[] = [
	{from: 0, to: 3.7, C: S1},
	{from: 3.7, to: 8.2, C: S2},
	{from: 8.2, to: 11.9, C: S3},
	{from: 11.9, to: 15.6, C: S4},
	{from: 15.6, to: 19.7, C: S5},
	{from: 19.7, to: 23.9, C: S6},
	{from: 23.9, to: 28.2, C: S7},
	{from: 28.2, to: 31.5, C: S8},
	{from: 31.5, to: 40.3, C: S9},
	{from: 40.3, to: 46.5, C: S10},
	{from: 46.5, to: 51.1, C: S11},
	{from: 51.1, to: 58.5, C: S12},
];

export const TOTAL_SEC = 58.5;
export {interpolate};
