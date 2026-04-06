import React from 'react';
import { Composition } from 'remotion';
import { VideoComposition, defaultScenes, FPS } from './VideoComposition';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="VideoEditor"
      component={VideoComposition as React.ComponentType}
      durationInFrames={300}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ scenes: defaultScenes }}
    />
  );
};
