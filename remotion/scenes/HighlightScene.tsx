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

export const HighlightScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const containerOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });
  const quoteScale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 70, mass: 1.2 },
    from: 0.88,
    to: 1,
  });

  const quoteMarkOpacity = interpolate(frame, [5, 25], [0, 1], { extrapolateRight: 'clamp' });
  const textOpacity = interpolate(frame, [15, 35], [0, 1], { extrapolateRight: 'clamp' });
  const authorOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: 'clamp' });

  // Glowing border pulse
  const glowIntensity = interpolate(
    frame % 60,
    [0, 30, 60],
    [0.3, 0.8, 0.3],
    { extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #050508 0%, #0d0a00 50%, #050508 100%)',
        opacity: containerOpacity,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Radial glow */}
      <div style={{
        position: 'absolute',
        width: 800,
        height: 800,
        borderRadius: '50%',
        background: `radial-gradient(circle, rgba(255,184,0,${glowIntensity * 0.12}) 0%, transparent 65%)`,
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
      }} />

      {/* Horizontal lines */}
      <div style={{
        position: 'absolute', top: '50%', left: 0, right: 0,
        height: 1, background: 'rgba(255,184,0,0.08)',
        transform: 'translateY(-200px)',
      }} />
      <div style={{
        position: 'absolute', top: '50%', left: 0, right: 0,
        height: 1, background: 'rgba(255,184,0,0.08)',
        transform: 'translateY(200px)',
      }} />

      {/* Card */}
      <div
        style={{
          transform: `scale(${quoteScale})`,
          maxWidth: 1300,
          padding: '70px 100px',
          border: `1px solid rgba(255,184,0,${glowIntensity * 0.5})`,
          borderRadius: 24,
          background: 'rgba(255,184,0,0.04)',
          boxShadow: `0 0 60px rgba(255,184,0,${glowIntensity * 0.2}), inset 0 1px 0 rgba(255,184,0,0.1)`,
          position: 'relative',
        }}
      >
        {/* Quote mark */}
        <div style={{
          opacity: quoteMarkOpacity * 0.25,
          position: 'absolute',
          top: -30,
          left: 80,
          fontSize: 160,
          color: '#FFB800',
          fontFamily: 'serif',
          lineHeight: 1,
        }}>
          "
        </div>

        {/* Quote text */}
        <p
          style={{
            opacity: textOpacity,
            color: '#ffffff',
            fontSize: 52,
            fontWeight: 500,
            fontStyle: 'italic',
            lineHeight: 1.45,
            margin: '0 0 40px 0',
            fontFamily: 'sans-serif',
            textAlign: 'center',
            letterSpacing: 0.3,
          }}
        >
          {scene.quote || scene.content || 'Key insight from the video'}
        </p>

        {/* Separator */}
        <div style={{
          opacity: authorOpacity,
          width: 80,
          height: 2,
          background: '#FFB800',
          borderRadius: 1,
          margin: '0 auto 24px',
        }} />

        {/* Author */}
        {scene.author && (
          <p style={{
            opacity: authorOpacity,
            color: '#FFB800',
            fontSize: 26,
            fontWeight: 600,
            textAlign: 'center',
            margin: 0,
            fontFamily: 'sans-serif',
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}>
            — {scene.author}
          </p>
        )}
      </div>
    </AbsoluteFill>
  );
};
