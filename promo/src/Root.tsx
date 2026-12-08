import React from "react";
import { Composition } from "remotion";
import { Main } from "./Main";
import { FPS, TOTAL_FRAMES } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <Composition id="OilboxPromo" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
