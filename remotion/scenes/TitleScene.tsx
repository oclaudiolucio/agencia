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

export const TitleScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 25], [0, 1], { extrapolateRight: 'clamp' });
  const titleY = interpolate(frame, [0, 25], [40, 0], { extrapolateRight: 'clamp' });

  const subtitleOpacity = interpolate(frame, [20, 40], [0, 1], { extrapolateRight: 'clamp' });
  const subtitleY = interpolate(frame, [20, 40], [20, 0], { extrapolateRight: 'clamp' });

  const lineScale = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: 'clamp' });
  const bgOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });

  const scale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
    from: 0.85,
    to: 1,
  });

  // Particle dots
  const particles = Array.from({ length: 20 }, (_, i) => ({
    x: (i * 137.5) % 100,
    y: (i * 73.1) % 100,
    size: 1 + (i % 3),
    opacity: interpolate(frame, [i * 3, i * 3 + 20], [0, 0.4], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  }));

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #050508 0%, #0c0a14 50%, #050508 100%)',
        opacity: bgOpacity,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size * 3,
            height: p.size * 3,
            borderRadius: '50%',
            background: '#FFB800',
            opacity: p.opacity,
          }}
        />
      ))}

      {/* Gold glow orb */}
      <div
        style={{
          position: 'absolute',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,184,0,0.08) 0%, transparent 70%)',
          transform: 'translate(-50%, -50%)',
          left: '50%',
          top: '50%',
        }}
      />

      {/* Corner accents */}
      <div style={{ position: 'absolute', top: 60, left: 80, width: 60, height: 2, background: '#FFB800', opacity: 0.6 }} />
      <div style={{ position: 'absolute', top: 60, left: 80, width: 2, height: 60, background: '#FFB800', opacity: 0.6 }} />
      <div style={{ position: 'absolute', bottom: 60, right: 80, width: 60, height: 2, background: '#FFB800', opacity: 0.6 }} />
      <div style={{ position: 'absolute', bottom: 60, right: 80, width: 2, height: 60, background: '#FFB800', opacity: 0.6 }} />

      {/* Main content */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${scale})`,
          textAlign: 'center',
          padding: '0 120px',
          maxWidth: 1400,
        }}
      >
        {/* Pre-title tag */}
        <div
          style={{
            opacity: subtitleOpacity,
            transform: `translateY(${subtitleY}px)`,
            marginBottom: 30,
            padding: '8px 24px',
            border: '1px solid rgba(255,184,0,0.4)',
            borderRadius: 40,
            background: 'rgba(255,184,0,0.08)',
          }}
        >
          <span style={{ color: '#FFB800', fontSize: 22, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', fontFamily: 'sans-serif' }}>
            AI Video
          </span>
        </div>

        {/* Title */}
        <h1
          style={{
            opacity: titleOpacity,
            transform: `translateY(${titleY}px)`,
            color: '#ffffff',
            fontSize: 96,
            fontWeight: 800,
            lineHeight: 1.1,
            margin: '0 0 24px 0',
            fontFamily: 'sans-serif',
            textShadow: '0 0 80px rgba(255,184,0,0.3)',
          }}
        >
          {scene.title || 'Video Title'}
        </h1>

        {/* Gold separator line */}
        <div
          style={{
            width: 200 * lineScale,
            height: 3,
            background: 'linear-gradient(90deg, transparent, #FFB800, transparent)',
            marginBottom: 32,
            borderRadius: 2,
          }}
        />

        {/* Subtitle */}
        {scene.subtitle && (
          <p
            style={{
              opacity: subtitleOpacity,
              transform: `translateY(${subtitleY}px)`,
              color: 'rgba(255,255,255,0.7)',
              fontSize: 38,
              fontWeight: 400,
              margin: 0,
              fontFamily: 'sans-serif',
              letterSpacing: 0.5,
            }}
          >
            {scene.subtitle}
          </p>
        )}
      </div>
    </AbsoluteFill>
  );
};
