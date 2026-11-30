import sharp from 'sharp';
import { z } from 'zod';
import { getPublicCreatorPublicationImage } from '#/lib/creator-publications';
import { clearStudioBackground } from '#/lib/creator-png-background';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = z
    .string()
    .uuid()
    .safeParse((await params).id);
  if (!id.success) return new Response(null, { status: 404 });
  const image = await getPublicCreatorPublicationImage(id.data);
  const base64 = /^data:image\/webp;base64,([a-z0-9+/=]+)$/i.exec(
    image ?? '',
  )?.[1];
  if (!base64) return new Response(null, { status: 404 });

  const { data, info } = await sharp(Buffer.from(base64, 'base64'), {
    limitInputPixels: 12_000_000,
  })
    .toColourspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  clearStudioBackground(data, info.width, info.height);
  const png = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
