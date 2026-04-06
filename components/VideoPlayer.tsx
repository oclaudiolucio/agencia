'use client';

import React, { useState } from 'react';
import { Player } from '@remotion/player';
import { VideoComposition, calculateTotalFrames, FPS } from '@/remotion/VideoComposition';
import { VideoScene } from '@/lib/types';

interface Props {
  scenes: VideoScene[];
}

export default function VideoPlayer({ scenes }: Props) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const totalFrames = calculateTotalFrames(scenes);

  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3"
        style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
          <span className="text-xs text-white/30 ml-2 font-mono">preview.mp4</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-white/30">
          <span>{scenes.length} scenes</span>
          <span>•</span>
          <span>{Math.round(totalFrames / FPS)}s</span>
          <span>•</span>
          <span>1920×1080</span>
        </div>
      </div>

      {/* Player */}
      <div style={{ aspectRatio: '16/9', background: '#050508' }}>
        <Player
          component={VideoComposition}
          durationInFrames={totalFrames}
          compositionWidth={1920}
          compositionHeight={1080}
          fps={FPS}
          style={{ width: '100%', height: '100%' }}
          controls
          loop
          inputProps={{ scenes }}
          clickToPlay
        />
      </div>
    </div>
  );
}
