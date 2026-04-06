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

export const OutroScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bgOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });
  const contentScale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 90 },
    from: 0.8,
    to: 1,
  });
  const titleOpacity = interpolate(frame, [10, 30], [0, 1], { extrapolateRight: 'clamp' });
  const subtitleOpacity = interpolate(frame, [25, 45], [0, 1], { extrapolateRight: 'clamp' });
  const ctaOpacity = interpolate(frame, [40, 60], [0, 1], { extrapolateRight: 'clamp' });

  // Animated circles
  const circles = Array.from({ length: 5 }, (_, i) => ({
    size: 100 + i * 120,
    opacity: interpolate(frame, [i * 8, i * 8 + 30], [0, 0.06 - i * 0.01], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    }),
  }));

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #0d0900 0%, #050508 40%, #000d05 100%)',
        opacity: bgOpacity,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Animated rings */}
      {circles.map((c, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: c.size,
          height: c.size,
          borderRadius: '50%',
          border: `1px solid rgba(255,184,0,${c.opacity * 5})`,
          opacity: c.opacity,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }} />
      ))}

      {/* Gold burst */}
      <div style={{
        position: 'absolute',
        width: 400,
        height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,184,0,0.15) 0%, transparent 60%)',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
      }} />

      {/* Content */}
      <div style={{
        transform: `scale(${contentScale})`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        padding: '0 120px',
        maxWidth: 1400,
      }}>
        {/* VIDAI badge */}
        <div style={{
          opacity: ctaOpacity,
          padding: '10px 28px',
          background: '#FFB800',
          borderRadius: 40,
          marginBottom: 36,
          display: 'inline-block',
        }}>
          <span style={{
            color: '#050508',
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 4,
            textTransform: 'uppercase',
            fontFamily: 'sans-serif',
          }}>
            VIDAI
          </span>
        </div>

        {/* Title */}
        <h2 style={{
          opacity: titleOpacity,
          color: '#ffffff',
          fontSize: 80,
          fontWeight: 700,
          margin: '0 0 24px 0',
          fontFamily: 'sans-serif',
          lineHeight: 1.15,
        }}>
          {scene.title || 'Thanks for watching'}
        </h2>

        {/* Gold line */}
        <div style={{
          width: 120,
          height: 3,
          background: '#FFB800',
          borderRadius: 2,
          marginBottom: 28,
          opacity: titleOpacity,
        }} />

        {/* Subtitle */}
        {scene.subtitle && (
          <p style={{
            opacity: subtitleOpacity,
            color: 'rgba(255,255,255,0.65)',
            fontSize: 36,
            fontWeight: 400,
            margin: '0 0 48px 0',
            fontFamily: 'sans-serif',
            lineHeight: 1.4,
            maxWidth: 900,
          }}>
            {scene.subtitle}
          </p>
        )}

        {/* CTA line */}
        <div style={{
          opacity: ctaOpacity,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}>
          <div style={{ width: 40, height: 1, background: 'rgba(255,184,0,0.4)' }} />
          <span style={{
            color: '#FFB800',
            fontSize: 22,
            fontWeight: 500,
            fontFamily: 'sans-serif',
            letterSpacing: 2,
            textTransform: 'uppercase',
          }}>
            Made with VIDAI
          </span>
          <div style={{ width: 40, height: 1, background: 'rgba(255,184,0,0.4)' }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
