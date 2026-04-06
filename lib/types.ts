export interface TranscriptionWord {
  word: string;
  start: number;
  end: number;
}

export interface TranscriptionSegment {
  id: number;
  start: number;
  end: number;
  text: string;
  words?: TranscriptionWord[];
}

export interface Transcription {
  text: string;
  segments: TranscriptionSegment[];
  language: string;
  duration: number;
}

export type SceneType = 'title' | 'content' | 'highlight' | 'quote' | 'outro';
export type ColorScheme = 'gold' | 'dark' | 'gradient';

export interface VideoScene {
  id: string;
  type: SceneType;
  durationInSeconds: number;
  title?: string;
  subtitle?: string;
  content?: string;
  bullets?: string[];
  quote?: string;
  author?: string;
  keywords?: string[];
  colorScheme?: ColorScheme;
}

export interface ProjectAnalysis {
  title: string;
  description: string;
  totalDurationSeconds: number;
  tone: string;
  scenes: VideoScene[];
}

export type JobStatus =
  | 'uploading'
  | 'uploaded'
  | 'transcribing'
  | 'transcribed'
  | 'analyzing'
  | 'analyzed'
  | 'rendering'
  | 'completed'
  | 'error';

export interface VideoJob {
  id: string;
  status: JobStatus;
  progress: number;
  videoPath?: string;
  videoUrl?: string;
  videoName?: string;
  transcript?: Transcription;
  analysis?: ProjectAnalysis;
  outputPath?: string;
  outputUrl?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}
