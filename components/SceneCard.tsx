'use client';

import React from 'react';
import { VideoScene } from '@/lib/types';

interface Props {
  scene: VideoScene;
  index: number;
}

const TYPE_CONFIG = {
  title: { label: 'Title', color: '#FFB800', icon: '🏷️' },
  content: { label: 'Content', color: '#60a5fa', icon: '📋' },
  highlight: { label: 'Highlight', color: '#a78bfa', icon: '✨' },
  quote: { label: 'Quote', color: '#34d399', icon: '💬' },
  outro: { label: 'Outro', color: '#f472b6', icon: '🎬' },
};

export default function SceneCard({ scene, index }: Props) {
  const cfg = TYPE_CONFIG[scene.type] || TYPE_CONFIG.content;

  return (
    <div
      className="rounded-2xl p-5 transition-all duration-200 hover:scale-[1.02] cursor-default"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: `1px solid rgba(255,255,255,0.07)`,
        animation: `fade-in 0.4s ease-out ${index * 0.08}s both`,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm">{cfg.icon}</span>
          <span className="text-xs font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full"
            style={{ background: `${cfg.color}18`, color: cfg.color }}>
            {cfg.label}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/30 font-mono">{scene.durationInSeconds}s</span>
          <span className="text-xs text-white/20 font-mono">#{index + 1}</span>
        </div>
      </div>

      {/* Content */}
      {scene.title && (
        <h4 className="text-sm font-semibold text-white mb-1 line-clamp-2">{scene.title}</h4>
      )}
      {scene.subtitle && (
        <p className="text-xs text-white/40 mb-2 line-clamp-1">{scene.subtitle}</p>
      )}
      {scene.quote && (
        <p className="text-xs text-white/60 italic line-clamp-2 mb-2">"{scene.quote}"</p>
      )}
      {scene.bullets && scene.bullets.length > 0 && (
        <ul className="space-y-1 mt-2">
          {scene.bullets.slice(0, 3).map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-white/50">
              <span style={{ color: cfg.color, marginTop: 1 }}>▸</span>
              <span className="line-clamp-1">{b}</span>
            </li>
          ))}
          {scene.bullets.length > 3 && (
            <li className="text-xs text-white/25 pl-4">+{scene.bullets.length - 3} more</li>
          )}
        </ul>
      )}
    </div>
  );
}
