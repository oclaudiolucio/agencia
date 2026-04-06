'use client';

import React from 'react';
import { VideoJob } from '@/lib/types';

interface Props {
  job: VideoJob;
  onTranscribe: () => void;
  onAnalyze: () => void;
  onRender: () => void;
}

const STEPS = [
  { key: 'upload', label: 'Upload', icon: '📤', statuses: ['uploaded'] },
  { key: 'transcribe', label: 'Transcribe', icon: '🎙️', statuses: ['transcribing', 'transcribed'] },
  { key: 'analyze', label: 'Analyze', icon: '🤖', statuses: ['analyzing', 'analyzed'] },
  { key: 'render', label: 'Render', icon: '🎬', statuses: ['rendering', 'completed'] },
];

function getStepStatus(stepStatuses: string[], jobStatus: string): 'idle' | 'active' | 'done' | 'error' {
  const statusOrder = ['uploading', 'uploaded', 'transcribing', 'transcribed', 'analyzing', 'analyzed', 'rendering', 'completed'];
  const jobIdx = statusOrder.indexOf(jobStatus);
  if (jobStatus === 'error') return 'error';

  const stepMinIdx = Math.min(...stepStatuses.map((s) => statusOrder.indexOf(s)));
  const stepMaxIdx = Math.max(...stepStatuses.map((s) => statusOrder.indexOf(s)));

  if (jobIdx > stepMaxIdx) return 'done';
  if (jobIdx >= stepMinIdx && jobIdx <= stepMaxIdx) return 'active';
  return 'idle';
}

export default function ProcessingSteps({ job, onTranscribe, onAnalyze, onRender }: Props) {
  const isTranscribeReady = job.status === 'uploaded';
  const isAnalyzeReady = job.status === 'transcribed';
  const isRenderReady = job.status === 'analyzed';
  const isRendering = job.status === 'rendering';
  const isCompleted = job.status === 'completed';

  return (
    <div className="glass rounded-3xl p-8 animate-slide-up"
      style={{ border: '1px solid rgba(255,255,255,0.06)' }}>

      {/* Steps track */}
      <div className="flex items-center justify-between mb-8 relative">
        {/* Track line */}
        <div className="absolute left-0 right-0 top-5 h-px mx-8"
          style={{ background: 'rgba(255,255,255,0.06)' }} />
        <div
          className="absolute left-0 top-5 h-px mx-8 transition-all duration-700"
          style={{
            background: 'linear-gradient(90deg, #FFB800, #FF8C00)',
            boxShadow: '0 0 8px rgba(255,184,0,0.4)',
            width: `${Math.min(100, (
              ['uploading', 'uploaded'].includes(job.status) ? 0 :
              ['transcribing', 'transcribed'].includes(job.status) ? 33 :
              ['analyzing', 'analyzed'].includes(job.status) ? 66 :
              100
            ))}%`,
          }}
        />

        {STEPS.map((step) => {
          const status = getStepStatus(step.statuses, job.status);
          return (
            <div key={step.key} className="flex flex-col items-center gap-3 z-10">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all duration-300"
                style={{
                  background: status === 'done' ? '#FFB800' :
                    status === 'active' ? 'rgba(255,184,0,0.2)' :
                    status === 'error' ? 'rgba(239,68,68,0.2)' :
                    'rgba(255,255,255,0.06)',
                  border: status === 'done' ? 'none' :
                    status === 'active' ? '2px solid #FFB800' :
                    status === 'error' ? '2px solid #ef4444' :
                    '1px solid rgba(255,255,255,0.1)',
                  boxShadow: status === 'active' ? '0 0 16px rgba(255,184,0,0.4)' : 'none',
                }}
              >
                {status === 'done' ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8l3.5 3.5 6.5-7" stroke="#050508" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : status === 'active' ? (
                  <span className="animate-spin text-sm">⟳</span>
                ) : (
                  <span className="text-base">{step.icon}</span>
                )}
              </div>
              <span className={`text-xs font-semibold tracking-wider uppercase transition-colors ${
                status === 'done' ? 'text-gold' :
                status === 'active' ? 'text-white' :
                'text-white/30'
              }`} style={{ color: status === 'done' ? '#FFB800' : status === 'active' ? '#fff' : undefined }}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full mb-6" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${job.progress}%`,
            background: 'linear-gradient(90deg, #FFB800, #FF8C00)',
            boxShadow: '0 0 8px rgba(255,184,0,0.5)',
          }}
        />
      </div>

      {/* Status text */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${
            job.status === 'error' ? 'bg-red-500' :
            isCompleted ? 'bg-green-400' : 'bg-yellow-400 animate-pulse'
          }`} />
          <span className="text-sm text-white/60">
            {job.status === 'error' ? `Error: ${job.error}` :
              isCompleted ? 'Rendering complete!' :
              isRendering ? 'Rendering video…' :
              isRenderReady ? 'Ready to render' :
              isAnalyzeReady ? 'Transcript ready — analyze with Claude' :
              isTranscribeReady ? 'Video uploaded — start transcription' :
              'Processing…'}
          </span>
        </div>
        <span className="text-xs text-white/30 font-mono">{job.progress}%</span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 flex-wrap">
        {isTranscribeReady && (
          <button
            onClick={onTranscribe}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #FFB800, #FF8C00)', color: '#050508' }}
          >
            <span>🎙️</span> Transcribe with Whisper
          </button>
        )}
        {isAnalyzeReady && (
          <button
            onClick={onAnalyze}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #FFB800, #FF8C00)', color: '#050508' }}
          >
            <span>🤖</span> Analyze with Claude
          </button>
        )}
        {isRenderReady && (
          <button
            onClick={onRender}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #FFB800, #FF8C00)', color: '#050508' }}
          >
            <span>🎬</span> Render Video
          </button>
        )}
        {isCompleted && job.outputUrl && (
          <a
            href={job.outputUrl}
            download
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#fff' }}
          >
            <span>⬇️</span> Download Video
          </a>
        )}
        {job.status === 'error' && (
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171' }}
          >
            ↺ Start Over
          </button>
        )}
      </div>
    </div>
  );
}
