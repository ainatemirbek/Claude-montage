import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {C} from './palette';
import {FPS, Subtitles} from './Overlay';
import {TIMELINE, TOTAL_SEC} from './Scenes';

const XF = 10; // half-length of the soft blur cross-dissolve, frames

const SceneSlot: React.FC<{i: number}> = ({i}) => {
	const frame = useCurrentFrame(); // local to the Sequence
	const sc = TIMELINE[i];
	const start = Math.round(sc.from * FPS);
	const end = Math.round(sc.to * FPS);
	const seqStart = Math.max(0, start - XF);
	const g = frame + seqStart; // global frame
	const f = g - start; // scene-local frame
	const dur = end - start;
	const isFirst = i === 0;
	const isLast = i === TIMELINE.length - 1;
	const inP = isFirst ? 1 : interpolate(g, [start - XF, start + XF], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const outP = isLast ? 0 : interpolate(g, [end - XF, end + XF], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const openBlur = isFirst ? interpolate(g, [0, 14], [7, 0], {extrapolateRight: 'clamp'}) : 0;
	const blur = (1 - inP) * 16 + outP * 16 + openBlur;
	return (
		<AbsoluteFill style={{opacity: inP, filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined}}>
			<sc.C f={f} dur={dur} />
		</AbsoluteFill>
	);
};

export const Main: React.FC = () => {
	const [handle] = useState(() => delayRender('Loading Lora font'));
	useEffect(() => {
		const font = new FontFace('Lora', `url(${staticFile('Lora.ttf')}) format('truetype')`, {weight: '400 700'});
		font
			.load()
			.then(() => {
				(document.fonts as unknown as {add: (f: FontFace) => void}).add(font);
				continueRender(handle);
			})
			.catch((e) => {
				console.error(e);
				continueRender(handle);
			});
	}, [handle]);

	const total = Math.round(TOTAL_SEC * FPS);
	return (
		<AbsoluteFill style={{background: C.cream}}>
			{TIMELINE.map((sc, i) => {
				const start = Math.round(sc.from * FPS);
				const end = Math.round(sc.to * FPS);
				const seqStart = Math.max(0, start - XF);
				const seqEnd = i === TIMELINE.length - 1 ? total : end + XF;
				return (
					<Sequence key={i} from={seqStart} durationInFrames={seqEnd - seqStart} layout="none">
						<SceneSlot i={i} />
					</Sequence>
				);
			})}
			{/* paper grain + warm vignette */}
			<Img src={staticFile('paper.png')} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, mixBlendMode: 'multiply', opacity: 0.6}} />
			<AbsoluteFill
				style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(255,248,236,0) 55%, rgba(214,170,160,0.22) 100%)'}}
			/>
			<Subtitles />
			<Audio src={staticFile('voice.mp3')} volume={1} />
			<Audio src={staticFile('bed.wav')} volume={0.9} />
		</AbsoluteFill>
	);
};
