import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { VideoScene } from '../lib/types';
import { TitleScene } from './scenes/TitleScene';
import { ContentScene } from './scenes/ContentScene';
import { HighlightScene } from './scenes/HighlightScene';
import { OutroScene } from './scenes/OutroScene';

export const FPS = 30;

export interface VideoCompositionProps {
  scenes: VideoScene[];
}

export const defaultScenes: VideoScene[] = [
  {
    id: 'default-title',
    type: 'title',
    durationInSeconds: 5,
    title: 'Your Video Title',
    subtitle: 'Powered by VIDAI',
    colorScheme: 'gold',
  },
  {
    id: 'default-content',
    type: 'content',
    durationInSeconds: 8,
    title: 'Key Points',
    bullets: ['Upload your video', 'AI transcribes it', 'Claude generates scenes', 'Remotion renders it'],
    colorScheme: 'dark',
  },
  {
    id: 'default-outro',
    type: 'outro',
    durationInSeconds: 5,
    title: 'Get Started Today',
    subtitle: 'Transform your content with AI',
    colorScheme: 'gold',
  },
];

export const VideoComposition: React.FC<VideoCompositionProps> = ({ scenes }) => {
  const activeScenes = scenes && scenes.length > 0 ? scenes : defaultScenes;
  let currentFrame = 0;

  return (
    <AbsoluteFill style={{ background: '#050508' }}>
      {activeScenes.map((scene) => {
        const durationInFrames = Math.max(1, Math.floor(scene.durationInSeconds * FPS));
        const from = currentFrame;
        currentFrame += durationInFrames;

        return (
          <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
            {scene.type === 'title' && <TitleScene scene={scene} />}
            {scene.type === 'content' && <ContentScene scene={scene} />}
            {scene.type === 'highlight' && <HighlightScene scene={scene} />}
            {scene.type === 'quote' && <HighlightScene scene={scene} />}
            {scene.type === 'outro' && <OutroScene scene={scene} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export function calculateTotalFrames(scenes: VideoScene[]): number {
  const active = scenes && scenes.length > 0 ? scenes : defaultScenes;
  return active.reduce((acc, scene) => acc + Math.max(1, Math.floor(scene.durationInSeconds * FPS)), 0);
}
