import React from 'react';
import {Composition} from 'remotion';
import {PediagrowPromo} from './PediagrowPromo';
import {VIDEO} from './theme';

/** Letakkan <PediagrowPromoComposition /> di dalam <RemotionRoot /> pada src/Root.tsx */
export const PediagrowPromoComposition: React.FC = () => (
  <Composition
    id={VIDEO.id}
    component={PediagrowPromo}
    durationInFrames={VIDEO.durationInFrames}
    fps={VIDEO.fps}
    width={VIDEO.width}
    height={VIDEO.height}
  />
);
