import { NextRequest, NextResponse } from 'next/server';
import { getJob, updateJob } from '@/lib/store';
import Anthropic from '@anthropic-ai/sdk';
import { ProjectAnalysis } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  let jobId = '';
  try {
    const body = await req.json();
    jobId = body.jobId || '';
    if (!jobId) return NextResponse.json({ error: 'jobId required' }, { status: 400 });


    const job = getJob(jobId);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    if (!job.transcript) return NextResponse.json({ error: 'No transcript found' }, { status: 400 });

    updateJob(jobId, { status: 'analyzing', progress: 55 });

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      const mock = getMockAnalysis(job.transcript.text);
      const updated = updateJob(jobId, { status: 'analyzed', progress: 80, analysis: mock });
      return NextResponse.json({ analysis: mock, job: updated });
    }

    const anthropic = new Anthropic({ apiKey });

    const prompt = `You are a professional video editor AI. Analyze the following video transcript and generate a structured scene list for an animated video presentation.

TRANSCRIPT:
${job.transcript.text}

Create a compelling video with these scene types:
- "title": Opening title card (5-8 seconds). Has: title, subtitle
- "content": Main content with bullet points (8-15 seconds). Has: title, bullets (3-5 items max)
- "highlight": Important quote or stat (6-10 seconds). Has: quote, author (optional)
- "outro": Closing call to action (5-8 seconds). Has: title, subtitle

Rules:
1. Always start with a title scene and end with an outro scene
2. Create 4-8 total scenes based on content richness
3. Keep bullets concise (max 8 words each)
4. Extract the most impactful quotes for highlight scenes
5. Total duration should be 45-90 seconds

Respond ONLY with valid JSON matching this exact structure:
{
  "title": "Video title (concise, impactful)",
  "description": "One sentence description",
  "totalDurationSeconds": 60,
  "tone": "professional",
  "scenes": [
    {
      "id": "scene-1",
      "type": "title",
      "durationInSeconds": 6,
      "title": "Main Title",
      "subtitle": "Compelling subtitle",
      "colorScheme": "gold"
    },
    {
      "id": "scene-2",
      "type": "content",
      "durationInSeconds": 12,
      "title": "Section Title",
      "bullets": ["Point 1", "Point 2", "Point 3"],
      "colorScheme": "dark"
    },
    {
      "id": "scene-3",
      "type": "highlight",
      "durationInSeconds": 8,
      "quote": "The most impactful quote from the content",
      "author": "Source or speaker",
      "colorScheme": "gradient"
    },
    {
      "id": "scene-N",
      "type": "outro",
      "durationInSeconds": 6,
      "title": "Closing Message",
      "subtitle": "Call to action",
      "colorScheme": "gold"
    }
  ]
}`;

    const message = await anthropic.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    // Extract JSON from response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in Claude response');

    const analysis: ProjectAnalysis = JSON.parse(jsonMatch[0]);

    // Ensure scene IDs are unique
    analysis.scenes = analysis.scenes.map((scene, i) => ({
      ...scene,
      id: `scene-${uuidv4().slice(0, 8)}-${i}`,
    }));

    const updated = updateJob(jobId, { status: 'analyzed', progress: 80, analysis });
    return NextResponse.json({ analysis, job: updated });
  } catch (err) {
    console.error('Analysis error:', err);
    const errMsg = String(err);
    if (jobId) updateJob(jobId, { status: 'error', error: errMsg });
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}

function getMockAnalysis(transcript: string): ProjectAnalysis {
  const wordCount = transcript.split(' ').length;
  const isLong = wordCount > 100;

  return {
    title: 'The AI Revolution in Business',
    description: 'Exploring how artificial intelligence transforms automation, data analysis, and customer experience.',
    totalDurationSeconds: isLong ? 72 : 55,
    tone: 'professional',
    scenes: [
      {
        id: `scene-${uuidv4().slice(0, 8)}-0`,
        type: 'title',
        durationInSeconds: 6,
        title: 'The AI Revolution',
        subtitle: 'Transforming Modern Business',
        colorScheme: 'gold',
      },
      {
        id: `scene-${uuidv4().slice(0, 8)}-1`,
        type: 'content',
        durationInSeconds: 12,
        title: 'Three Pillars of AI Impact',
        bullets: ['Intelligent Automation', 'Advanced Data Analysis', 'Personalized Customer Experience'],
        colorScheme: 'dark',
      },
      {
        id: `scene-${uuidv4().slice(0, 8)}-2`,
        type: 'content',
        durationInSeconds: 14,
        title: 'Automation Revolution',
        bullets: ['Eliminates repetitive tasks', 'Frees talent for creative work', 'Up to 40% productivity boost', 'Scales without added headcount'],
        colorScheme: 'dark',
      },
      {
        id: `scene-${uuidv4().slice(0, 8)}-3`,
        type: 'highlight',
        durationInSeconds: 8,
        quote: 'Companies that embrace automation see up to 40% increase in productivity.',
        author: 'Industry Research',
        colorScheme: 'gradient',
      },
      {
        id: `scene-${uuidv4().slice(0, 8)}-4`,
        type: 'content',
        durationInSeconds: 13,
        title: 'Data-Driven Decisions',
        bullets: ['Process millions of data points instantly', 'Uncover hidden patterns', 'Predict market trends', 'Drive competitive advantage'],
        colorScheme: 'dark',
      },
      {
        id: `scene-${uuidv4().slice(0, 8)}-5`,
        type: 'highlight',
        durationInSeconds: 8,
        quote: 'The future belongs to organizations that harness AI intelligently.',
        author: '',
        colorScheme: 'gradient',
      },
      {
        id: `scene-${uuidv4().slice(0, 8)}-6`,
        type: 'outro',
        durationInSeconds: 7,
        title: 'Start Your AI Journey Today',
        subtitle: 'Transform your business with intelligent automation',
        colorScheme: 'gold',
      },
    ],
  };
}
