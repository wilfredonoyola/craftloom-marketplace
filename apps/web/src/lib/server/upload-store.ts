import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';

const UPLOAD_DIR = path.join(os.tmpdir(), 'craftloom-uploads');
const MAX_BYTES = 20 * 1024 * 1024;

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/heic': '.heic',
  'image/heif': '.heif',
};

const EXT_MIMES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.heic': 'image/heic',
  '.heif': 'image/heif',
};

interface StoredUpload {
  buffer: Buffer;
  mimeType: string;
}

declare global {
  var __craftloomUploads: Map<string, StoredUpload> | undefined;
}

function getMemoryUploads(): Map<string, StoredUpload> {
  if (!globalThis.__craftloomUploads) {
    globalThis.__craftloomUploads = new Map();
  }
  return globalThis.__craftloomUploads;
}

export async function saveUploadedPhoto(
  buffer: Buffer,
  mimeType: string,
  originalName?: string,
): Promise<{ filename: string; url: string; size: number; mimeType: string }> {
  const inferredExt = originalName ? path.extname(originalName).toLowerCase() : '';
  const resolvedMime = mimeType || EXT_MIMES[inferredExt] || '';
  const ext = MIME_EXTENSIONS[resolvedMime];
  if (!ext) {
    throw new Error('Unsupported image format. Please upload JPG, PNG, WebP, GIF, or HEIC.');
  }
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_BYTES) {
    throw new Error('Image file must be between 1 byte and 20 MB.');
  }

  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
  getMemoryUploads().set(filename, { buffer, mimeType: resolvedMime });

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, filename), buffer);

  return {
    filename,
    url: `/api/upload/${filename}`,
    size: buffer.byteLength,
    mimeType: resolvedMime,
  };
}

export async function readUploadedPhoto(
  rawFilename: string,
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const safeName = path.basename(rawFilename);
  if (!/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return null;
  }

  const inMemory = getMemoryUploads().get(safeName);
  if (inMemory) {
    return inMemory;
  }

  const ext = path.extname(safeName).toLowerCase();
  const mimeType = EXT_MIMES[ext];
  if (!mimeType) {
    return null;
  }

  try {
    const buffer = await fs.readFile(path.join(UPLOAD_DIR, safeName));
    return { buffer, mimeType };
  } catch {
    return null;
  }
}
