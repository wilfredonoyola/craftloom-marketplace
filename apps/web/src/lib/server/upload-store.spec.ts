import { readUploadedPhoto, saveUploadedPhoto } from './upload-store';

describe('Next.js local photo upload store', () => {
  it('saves and reads back a valid PNG image buffer', async () => {
    const samplePng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    );

    const saved = await saveUploadedPhoto(samplePng, 'image/png');
    expect(saved.url).toBe(`/api/upload/${saved.filename}`);
    expect(saved.size).toBe(samplePng.byteLength);

    const loaded = await readUploadedPhoto(saved.filename);
    expect(loaded?.mimeType).toBe('image/png');
    expect(loaded?.buffer.equals(samplePng)).toBe(true);
  });

  it('rejects unsupported mime types and path traversal attempts', async () => {
    await expect(
      saveUploadedPhoto(Buffer.from('hello'), 'application/pdf'),
    ).rejects.toThrow('Unsupported image format');

    const missing = await readUploadedPhoto('../../etc/passwd');
    expect(missing).toBeNull();
  });
});
