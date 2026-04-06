import { NextRequest, NextResponse } from 'next/server';
import { createReadStream } from 'fs';
import { getJob, updateJob } from '@/lib/store';
import OpenAI from 'openai';

export async function POST(req: NextRequest) {
  try {
    const { jobId } = await req.json();
    if (!jobId) return NextResponse.json({ error: 'jobId required' }, { status: 400 });

    const job = getJob(jobId);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    if (!job.videoPath) return NextResponse.json({ error: 'No video file' }, { status: 400 });

    updateJob(jobId, { status: 'transcribing', progress: 20 });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Return mock transcription if no API key
      const mock = getMockTranscription();
      const updated = updateJob(jobId, {
        status: 'transcribed',
        progress: 45,
        transcript: mock,
      });
      return NextResponse.json({ transcript: mock, job: updated });
    }

    const openai = new OpenAI({ apiKey });
    const fileStream = createReadStream(job.videoPath);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const response = await openai.audio.transcriptions.create({
      file: fileStream as any,
      model: 'whisper-1',
      response_format: 'verbose_json',
      timestamp_granularities: ['segment'],
    });

    const transcript = {
      text: response.text,
      segments: (response.segments || []).map((s: { id: number; start: number; end: number; text: string }) => ({
        id: s.id,
        start: s.start,
        end: s.end,
        text: s.text,
      })),
      language: response.language || 'en',
      duration: typeof response.duration === 'number' ? response.duration : parseFloat(String(response.duration || 0)),
    };

    const updated = updateJob(jobId, {
      status: 'transcribed',
      progress: 45,
      transcript,
    });

    return NextResponse.json({ transcript, job: updated });
  } catch (err) {
    console.error('Transcription error:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

function getMockTranscription() {
  return {
    text: "Welcome to this comprehensive tutorial on artificial intelligence and its impact on modern business. Today we'll explore three key areas: automation, data analysis, and customer experience. First, let's talk about automation. AI-powered tools are transforming repetitive tasks, freeing human workers to focus on creative and strategic work. Companies that embrace automation see up to 40% increase in productivity. Second, data analysis. Machine learning algorithms can process millions of data points in seconds, uncovering patterns invisible to human analysts. This leads to better decision-making and competitive advantage. Finally, customer experience. AI chatbots and recommendation systems create personalized interactions at scale, boosting satisfaction and retention rates significantly. The future belongs to organizations that harness AI intelligently.",
    segments: [
      { id: 0, start: 0, end: 6, text: "Welcome to this comprehensive tutorial on artificial intelligence and its impact on modern business." },
      { id: 1, start: 6, end: 12, text: "Today we'll explore three key areas: automation, data analysis, and customer experience." },
      { id: 2, start: 12, end: 20, text: "First, let's talk about automation. AI-powered tools are transforming repetitive tasks, freeing human workers to focus on creative and strategic work." },
      { id: 3, start: 20, end: 26, text: "Companies that embrace automation see up to 40% increase in productivity." },
      { id: 4, start: 26, end: 35, text: "Second, data analysis. Machine learning algorithms can process millions of data points in seconds, uncovering patterns invisible to human analysts." },
      { id: 5, start: 35, end: 42, text: "This leads to better decision-making and competitive advantage." },
      { id: 6, start: 42, end: 55, text: "Finally, customer experience. AI chatbots and recommendation systems create personalized interactions at scale, boosting satisfaction and retention rates significantly." },
      { id: 7, start: 55, end: 62, text: "The future belongs to organizations that harness AI intelligently." },
    ],
    language: 'en',
    duration: 62,
  };
}
