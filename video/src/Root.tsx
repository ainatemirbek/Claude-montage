import React from 'react';
import {Composition} from 'remotion';
import {Journey} from './Journey';
import tl from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Journey"
    component={Journey}
    durationInFrames={tl.frames}
    fps={30}
    width={1080}
    height={1920}
  />
);
