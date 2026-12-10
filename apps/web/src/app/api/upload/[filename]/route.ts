import { NextRequest, NextResponse } from 'next/server';
import { readUploadedPhoto } from '@/lib/server/upload-store';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  const photo = await readUploadedPhoto(filename);

  if (!photo) {
    return NextResponse.json({ error: 'Uploaded photo not found' }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(photo.buffer), {
    status: 200,
    headers: {
      'Content-Type': photo.mimeType,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
