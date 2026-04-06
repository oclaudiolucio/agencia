'use client';

import React, { useCallback, useState } from 'react';

interface Props {
  onUpload: (jobId: string, videoUrl: string) => void;
  isLoading?: boolean;
}

export default function VideoUpload({ onUpload, isLoading }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setIsUploading(true);
    setUploadProgress(10);

    const formData = new FormData();
    formData.append('video', file);

    try {
      setUploadProgress(30);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      setUploadProgress(80);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Upload failed');
      }
      const { jobId, videoUrl } = await res.json();
      setUploadProgress(100);
      onUpload(jobId, videoUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [onUpload]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6">
      {/* Hero */}
      <div className="text-center mb-16 animate-slide-up">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8"
          style={{ background: 'rgba(255,184,0,0.1)', border: '1px solid rgba(255,184,0,0.3)' }}>
          <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#FFB800' }}>
            AI-Powered
          </span>
          <span className="text-xs text-white/40">•</span>
          <span className="text-xs text-white/60">Whisper + Claude + Remotion</span>
        </div>

        <h1 className="text-7xl font-extrabold tracking-tight mb-4"
          style={{ fontFamily: 'Sora, sans-serif' }}>
          <span className="text-white">VID</span>
          <span className="gradient-text">AI</span>
        </h1>
        <p className="text-xl text-white/50 max-w-lg mx-auto leading-relaxed">
          Upload raw footage. AI transcribes, analyzes, and renders a polished video presentation — automatically.
        </p>
      </div>

      {/* Upload zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className="relative w-full max-w-2xl rounded-3xl transition-all duration-300"
        style={{
          background: isDragging ? 'rgba(255,184,0,0.08)' : 'rgba(255,255,255,0.03)',
          border: `2px dashed ${isDragging ? '#FFB800' : 'rgba(255,255,255,0.12)'}`,
          boxShadow: isDragging ? '0 0 40px rgba(255,184,0,0.2)' : 'none',
          padding: '60px 48px',
        }}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-6">
            {/* Spinner */}
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-2 border-white/10" />
              <div
                className="absolute inset-0 rounded-full border-2 border-transparent animate-spin-slow"
                style={{ borderTopColor: '#FFB800' }}
              />
              <div className="absolute inset-2 rounded-full border-2 border-transparent animate-spin-slow"
                style={{ borderTopColor: 'rgba(255,184,0,0.4)', animationDirection: 'reverse', animationDuration: '1.5s' }} />
            </div>
            <p className="text-white/70 text-lg font-medium">Uploading video…</p>
            {/* Progress bar */}
            <div className="w-full h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${uploadProgress}%`,
                  background: 'linear-gradient(90deg, #FFB800, #FF8C00)',
                  boxShadow: '0 0 8px rgba(255,184,0,0.6)',
                }}
              />
            </div>
            <p className="text-white/30 text-sm">{uploadProgress}%</p>
          </div>
        ) : (
          <label className="flex flex-col items-center gap-6 cursor-pointer">
            {/* Icon */}
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300"
              style={{
                background: 'rgba(255,184,0,0.1)',
                border: '1px solid rgba(255,184,0,0.25)',
                boxShadow: isDragging ? '0 0 30px rgba(255,184,0,0.3)' : 'none',
              }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path d="M14.5 2.5H6a2 2 0 00-2 2v15a2 2 0 002 2h12a2 2 0 002-2V9.5L14.5 2.5z"
                  stroke="#FFB800" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14 2v8h8M12 10v7M9 14l3-3 3 3"
                  stroke="#FFB800" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <div className="text-center">
              <p className="text-white text-xl font-semibold mb-2">
                Drop your video here
              </p>
              <p className="text-white/40 text-sm mb-4">or click to browse</p>
              <p className="text-white/25 text-xs tracking-wider uppercase">
                MP4 • MOV • WebM • AVI • MKV
              </p>
            </div>

            <div className="px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 hover:shadow-gold"
              style={{
                background: 'linear-gradient(135deg, #FFB800, #FF8C00)',
                color: '#050508',
              }}>
              Browse Files
            </div>

            <input
              type="file"
              accept="video/*"
              onChange={onInputChange}
              className="hidden"
              disabled={isLoading}
            />
          </label>
        )}
      </div>

      {error && (
        <div className="mt-6 px-5 py-3 rounded-xl text-sm text-red-400"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
          {error}
        </div>
      )}

      {/* Feature pills */}
      <div className="flex flex-wrap justify-center gap-3 mt-12 opacity-60">
        {['Whisper Transcription', 'Claude Analysis', 'Animated Scenes', 'HD Export'].map((f) => (
          <span key={f} className="px-4 py-1.5 rounded-full text-xs text-white/60 font-medium"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            {f}
          </span>
        ))}
      </div>
    </div>
  );
}
