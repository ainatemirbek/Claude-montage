import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Video';
import {FPS, TOTAL_FRAMES} from './data';

export const Root: React.FC = () => (
  <Composition id="Tabaldyryq" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
