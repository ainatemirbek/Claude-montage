import React from 'react';
import {Composition} from 'remotion';
import {Journey} from './Journey';
import {JourneyV3} from './v3/JourneyV3';
import tl from './timeline.json';
import v3 from './v3/v3.json';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Journey" component={Journey} durationInFrames={tl.frames} fps={30} width={1080} height={1920} />
    <Composition id="JourneyV3" component={JourneyV3} durationInFrames={v3.frames} fps={30} width={1080} height={1920} />
  </>
);
