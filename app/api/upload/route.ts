import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { setJob } from '@/lib/store';

export const config = { api: { bodyParser: false } };

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('video') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No video file provided' }, { status: 400 });
    }

    const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/avi', 'video/mov'];
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(mp4|webm|mov|avi|mkv)$/i)) {
      return NextResponse.json({ error: 'Invalid file type. Please upload a video file.' }, { status: 400 });
    }

    const jobId = uuidv4();
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadsDir, { recursive: true });

    const ext = file.name.split('.').pop() || 'mp4';
    const fileName = `${jobId}.${ext}`;
    const filePath = path.join(uploadsDir, fileName);

    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    const now = new Date().toISOString();
    setJob(jobId, {
      id: jobId,
      status: 'uploaded',
      progress: 10,
      videoPath: filePath,
      videoUrl: `/uploads/${fileName}`,
      videoName: file.name,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ jobId, videoUrl: `/uploads/${fileName}` });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
