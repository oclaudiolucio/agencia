import { VideoJob } from './types';

// In-memory store – persists for the lifetime of the Node process
const jobs = new Map<string, VideoJob>();

export function getJob(id: string): VideoJob | undefined {
  return jobs.get(id);
}

export function setJob(id: string, job: VideoJob): void {
  jobs.set(id, job);
}

export function updateJob(id: string, updates: Partial<VideoJob>): VideoJob | null {
  const job = jobs.get(id);
  if (!job) return null;
  const updated: VideoJob = { ...job, ...updates, updatedAt: new Date().toISOString() };
  jobs.set(id, updated);
  return updated;
}

export function getAllJobs(): VideoJob[] {
  return Array.from(jobs.values());
}
