import { NextRequest, NextResponse } from 'next/server';
import { saveUploadedPhoto } from '@/lib/server/upload-store';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please attach an image file under the "file" field.' },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const saved = await saveUploadedPhoto(Buffer.from(arrayBuffer), file.type, file.name);

    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 },
    );
  }
}
