import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { VideoScene } from '../../lib/types';

interface Props {
  scene: VideoScene;
}

export const ContentScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const bullets = scene.bullets || [];
  const BULLET_DELAY = 18;

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });
  const titleX = interpolate(frame, [0, 20], [-40, 0], { extrapolateRight: 'clamp' });

  // Progress bar
  const progressWidth = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        background: '#050508',
        padding: '80px 140px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      {/* Background grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(255,184,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,184,0,0.03) 1px, transparent 1px)',
        backgroundSize: '80px 80px',
      }} />

      {/* Left accent bar */}
      <div style={{
        position: 'absolute', left: 80, top: 80, bottom: 80,
        width: 3,
        background: 'linear-gradient(180deg, #FFB800 0%, rgba(255,184,0,0.1) 100%)',
        borderRadius: 2,
      }} />

      {/* Title */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `translateX(${titleX}px)`,
          marginBottom: 60,
          paddingLeft: 30,
        }}
      >
        <span style={{
          color: '#FFB800',
          fontSize: 18,
          fontWeight: 600,
          letterSpacing: 4,
          textTransform: 'uppercase',
          fontFamily: 'sans-serif',
          display: 'block',
          marginBottom: 12,
          opacity: 0.8,
        }}>
          Key Points
        </span>
        <h2 style={{
          color: '#ffffff',
          fontSize: 64,
          fontWeight: 700,
          margin: 0,
          fontFamily: 'sans-serif',
          lineHeight: 1.15,
        }}>
          {scene.title || 'Section Title'}
        </h2>
      </div>

      {/* Bullet points */}
      <div style={{ paddingLeft: 30, display: 'flex', flexDirection: 'column', gap: 28 }}>
        {bullets.map((bullet, i) => {
          const startFrame = 20 + i * BULLET_DELAY;
          const bulletOpacity = interpolate(frame, [startFrame, startFrame + 12], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const bulletX = interpolate(frame, [startFrame, startFrame + 15], [-30, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const dotScale = spring({
            frame: frame - startFrame,
            fps,
            config: { damping: 12, stiffness: 120 },
            from: 0,
            to: 1,
          });

          return (
            <div
              key={i}
              style={{
                opacity: bulletOpacity,
                transform: `translateX(${bulletX}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 24,
              }}
            >
              {/* Dot */}
              <div style={{
                transform: `scale(${dotScale})`,
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: '#FFB800',
                flexShrink: 0,
                boxShadow: '0 0 12px rgba(255,184,0,0.6)',
              }} />
              <span style={{
                color: 'rgba(255,255,255,0.9)',
                fontSize: 38,
                fontWeight: 400,
                fontFamily: 'sans-serif',
                lineHeight: 1.3,
              }}>
                {bullet}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 3,
        background: 'rgba(255,255,255,0.06)',
      }}>
        <div style={{
          height: '100%',
          width: `${progressWidth}%`,
          background: 'linear-gradient(90deg, #FFB800, #FF8C00)',
          borderRadius: 2,
        }} />
      </div>
    </AbsoluteFill>
  );
};
