import { NextRequest, NextResponse } from 'next/server';
import { getJob, updateJob } from '@/lib/store';

export async function POST(req: NextRequest) {
  let jobId = '';
  try {
    const body = await req.json();
    jobId = body.jobId || '';
    if (!jobId) return NextResponse.json({ error: 'jobId required' }, { status: 400 });


    const job = getJob(jobId);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    if (!job.analysis) return NextResponse.json({ error: 'No analysis found' }, { status: 400 });

    updateJob(jobId, { status: 'rendering', progress: 85 });

    // Dynamically import to keep these server-only
    const { bundle } = await import('@remotion/bundler');
    const { renderMedia, selectComposition } = await import('@remotion/renderer');
    const path = await import('path');
    const { mkdir } = await import('fs/promises');

    const outputsDir = path.join(process.cwd(), 'public', 'outputs');
    await mkdir(outputsDir, { recursive: true });

    const outputFileName = `${jobId}.mp4`;
    const outputPath = path.join(outputsDir, outputFileName);

    updateJob(jobId, { progress: 87 });

    const entryPoint = path.join(process.cwd(), 'remotion', 'index.ts');

    const bundled = await bundle({
      entryPoint,
      webpackOverride: (config) => config,
    });

    updateJob(jobId, { progress: 92 });

    const fps = 30;
    const totalFrames = job.analysis.scenes.reduce((acc, scene) => {
      return acc + Math.floor(scene.durationInSeconds * fps);
    }, 0);

    const composition = await selectComposition({
      serveUrl: bundled,
      id: 'VideoEditor',
      inputProps: { scenes: job.analysis.scenes },
    });

    await renderMedia({
      composition: {
        ...composition,
        durationInFrames: totalFrames || 300,
      },
      serveUrl: bundled,
      codec: 'h264',
      outputLocation: outputPath,
      inputProps: { scenes: job.analysis.scenes },
      onProgress: ({ progress }) => {
        const renderProgress = 92 + Math.floor(progress * 6);
        updateJob(jobId, { progress: renderProgress });
      },
    });

    const updated = updateJob(jobId, {
      status: 'completed',
      progress: 100,
      outputPath,
      outputUrl: `/outputs/${outputFileName}`,
    });

    return NextResponse.json({ outputUrl: `/outputs/${outputFileName}`, job: updated });
  } catch (err) {
    console.error('Render error:', err);
    const errMsg = String(err);
    if (jobId) updateJob(jobId, { status: 'error', error: errMsg });
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}
