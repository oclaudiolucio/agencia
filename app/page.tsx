'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import VideoUpload from '@/components/VideoUpload';
import ProcessingSteps from '@/components/ProcessingSteps';
import SceneCard from '@/components/SceneCard';
import { VideoJob } from '@/lib/types';

// Dynamically import VideoPlayer (uses @remotion/player, browser-only)
const VideoPlayer = dynamic(() => import('@/components/VideoPlayer'), {
  ssr: false,
  loading: () => (
    <div className="rounded-2xl flex items-center justify-center"
      style={{ aspectRatio: '16/9', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div className="text-white/30 text-sm">Loading player…</div>
    </div>
  ),
});

export default function Home() {
  const [jobId, setJobId] = useState<string | null>(null);
  const [job, setJob] = useState<VideoJob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Poll job status
  const pollJob = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/status/${id}`);
      if (res.ok) {
        const data: VideoJob = await res.json();
        setJob(data);
        if (['completed', 'error', 'uploaded', 'transcribed', 'analyzed'].includes(data.status)) {
          setIsProcessing(false);
        }
      }
    } catch (e) {
      console.error('Poll error:', e);
    }
  }, []);

  useEffect(() => {
    if (!jobId) return;
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(() => pollJob(jobId), 1500);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [jobId, pollJob]);

  const handleUpload = async (id: string, videoUrl: string) => {
    setJobId(id);
    setJob({
      id,
      status: 'uploaded',
      progress: 10,
      videoUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleTranscribe = async () => {
    if (!jobId) return;
    setIsProcessing(true);
    try {
      await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });
    } catch (e) {
      console.error('Transcription error:', e);
      setIsProcessing(false);
    }
  };

  const handleAnalyze = async () => {
    if (!jobId) return;
    setIsProcessing(true);
    try {
      await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });
    } catch (e) {
      console.error('Analysis error:', e);
      setIsProcessing(false);
    }
  };

  const handleRender = async () => {
    if (!jobId) return;
    setIsProcessing(true);
    try {
      await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });
    } catch (e) {
      console.error('Render error:', e);
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    setJobId(null);
    setJob(null);
    setIsProcessing(false);
  };

  // No job yet – show upload screen
  if (!job) {
    return <VideoUpload onUpload={handleUpload} />;
  }

  const hasAnalysis = job.analysis && job.analysis.scenes.length > 0;
  const totalDuration = job.analysis?.scenes.reduce((a, s) => a + s.durationInSeconds, 0) || 0;

  return (
    <div className="min-h-screen" style={{ background: '#050508' }}>
      {/* Header */}
      <header className="sticky top-0 z-50"
        style={{ background: 'rgba(5,5,8,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight">
              <span className="text-white">VID</span>
              <span className="gradient-text">AI</span>
            </h1>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(255,184,0,0.1)', color: '#FFB800', border: '1px solid rgba(255,184,0,0.25)' }}>
              Studio
            </span>
          </div>

          <div className="flex items-center gap-4">
            {job.videoName && (
              <span className="text-sm text-white/40 truncate max-w-xs hidden md:block">
                {job.videoName}
              </span>
            )}
            <button
              onClick={handleReset}
              className="text-xs text-white/40 hover:text-white/70 transition-colors px-3 py-1.5 rounded-lg"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              ← New Project
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Pipeline */}
        <ProcessingSteps
          job={job}
          onTranscribe={handleTranscribe}
          onAnalyze={handleAnalyze}
          onRender={handleRender}
        />

        {/* Content grid */}
        {hasAnalysis && (
          <div className="mt-8 grid grid-cols-1 xl:grid-cols-3 gap-6">

            {/* Left: Transcript */}
            {job.transcript && (
              <div className="xl:col-span-1 glass rounded-3xl p-6 flex flex-col gap-4 animate-slide-up"
                style={{ maxHeight: 600, overflowY: 'auto' }}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white text-sm">Transcript</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(255,184,0,0.1)', color: '#FFB800' }}>
                      {job.transcript.language.toUpperCase()}
                    </span>
                    <span className="text-xs text-white/30">{Math.round(job.transcript.duration)}s</span>
                  </div>
                </div>

                <div className="gold-line" />

                <div className="space-y-3">
                  {job.transcript.segments.map((seg) => (
                    <div key={seg.id} className="flex gap-3">
                      <span className="text-xs text-white/20 font-mono mt-0.5 shrink-0 w-10">
                        {Math.floor(seg.start)}s
                      </span>
                      <p className="text-sm text-white/60 leading-relaxed">{seg.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Center: Scenes */}
            <div className={`${job.transcript ? 'xl:col-span-1' : 'xl:col-span-2'} flex flex-col gap-4`}>
              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Scenes', value: job.analysis!.scenes.length },
                  { label: 'Duration', value: `${totalDuration}s` },
                  { label: 'Tone', value: job.analysis!.tone },
                ].map((stat) => (
                  <div key={stat.label} className="glass rounded-2xl p-4 text-center animate-fade-in">
                    <div className="text-xl font-bold text-white mb-1">{stat.value}</div>
                    <div className="text-xs text-white/30 uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Scene title */}
              <div>
                <h3 className="font-semibold text-white mb-1">{job.analysis!.title}</h3>
                <p className="text-sm text-white/40">{job.analysis!.description}</p>
              </div>

              {/* Scene cards */}
              <div className="space-y-3" style={{ maxHeight: 420, overflowY: 'auto' }}>
                {job.analysis!.scenes.map((scene, i) => (
                  <SceneCard key={scene.id} scene={scene} index={i} />
                ))}
              </div>
            </div>

            {/* Right: Player */}
            <div className="xl:col-span-1 flex flex-col gap-4 animate-slide-up">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white text-sm">Preview</h3>
                <span className="text-xs text-white/30">Live Remotion Preview</span>
              </div>
              <VideoPlayer scenes={job.analysis!.scenes} />

              {job.status === 'completed' && job.outputUrl && (
                <a
                  href={job.outputUrl}
                  download
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-semibold text-sm transition-all hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#fff' }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 2v8M5 7l3 3 3-3M3 13h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Download Rendered Video
                </a>
              )}
            </div>
          </div>
        )}

        {/* Waiting state */}
        {!hasAnalysis && job.status !== 'error' && (
          <div className="mt-8 glass rounded-3xl p-16 text-center animate-fade-in">
            <div className="text-4xl mb-4">
              {job.status === 'uploaded' ? '📤' :
               job.status === 'transcribing' ? '🎙️' :
               job.status === 'transcribed' ? '✅' :
               job.status === 'analyzing' ? '🤖' : '⏳'}
            </div>
            <p className="text-white/40 text-sm">
              {job.status === 'uploaded' ? 'Video uploaded. Click "Transcribe with Whisper" to continue.' :
               job.status === 'transcribing' ? 'Transcribing audio with OpenAI Whisper…' :
               job.status === 'transcribed' ? 'Transcript ready. Click "Analyze with Claude" to generate scenes.' :
               job.status === 'analyzing' ? 'Claude is analyzing content and generating scene structure…' :
               'Processing your video…'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
