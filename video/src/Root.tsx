import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {FPS} from './Overlay';
import {TOTAL_SEC} from './Scenes';

export const RemotionRoot: React.FC = () => (
	<Composition id="Orama" component={Main} durationInFrames={Math.round(TOTAL_SEC * FPS)} fps={FPS} width={1080} height={1920} />
);
