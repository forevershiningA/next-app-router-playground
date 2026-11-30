import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const maxBytes = 8 * 1024 * 1024;
const dataImage = /^data:image\/(?:jpeg|png|webp);base64,([a-z0-9+/=]+)$/i;
const screenshotPath =
  /^\/uploads\/screenshots\/\d{4}\/\d{2}\/[a-z0-9_-]+\.(?:jpe?g|png|webp)$/i;

async function readScreenshot(source: string) {
  if (source.startsWith('data:')) {
    if (source.length > Math.ceil((maxBytes * 4) / 3) + 32) return null;
    const data = dataImage.exec(source)?.[1];
    return data ? Buffer.from(data, 'base64') : null;
  }
  if (screenshotPath.test(source)) {
    const file = join(process.cwd(), 'public', source.slice(1));
    if ((await stat(file)).size > maxBytes) return null;
    return readFile(file);
  }

  const url = new URL(source);
  const storage = new URL(
    process.env.UPLOAD_REMOTE_URL ??
      'https://www.wiecznapamiec.pl/forevershining/upload.php',
  );
  const storagePath = new URL('.', storage).pathname.replace(/\/$/, '');
  if (
    url.protocol !== 'https:' ||
    url.origin !== storage.origin ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !url.pathname.startsWith(storagePath + '/') ||
    !screenshotPath.test(url.pathname.slice(storagePath.length))
  )
    return null;
  const response = await fetch(url, {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok || !response.body) return null;
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks, length);
      length += value.byteLength;
      if (length > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
}

export async function getCreatorPublicationImage(
  ...sources: (string | null)[]
) {
  for (const source of new Set(sources)) {
    if (!source) continue;
    try {
      const bytes = await readScreenshot(source);
      if (!bytes?.length || bytes.length > maxBytes) continue;
      const image = sharp(bytes, { limitInputPixels: 12_000_000 });
      const { format } = await image.metadata();
      if (format !== 'jpeg' && format !== 'png' && format !== 'webp') continue;
      const raster = await image
        .rotate()
        .resize({
          width: 1200,
          height: 1200,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 90 })
        .toBuffer();
      return {
        savedImage: `data:image/webp;base64,${raster.toString('base64')}`,
      };
    } catch {
      // Older projects may only have a usable thumbnail.
    }
  }
  return null;
}
