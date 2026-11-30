import { z } from 'zod';
import { getPublicCreatorDesignTemplate } from '#/lib/creator-publications';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = z
    .string()
    .uuid()
    .safeParse((await params).id);
  if (!id.success)
    return Response.json({ error: 'Design not found' }, { status: 404 });

  const design = await getPublicCreatorDesignTemplate(id.data);
  if (!design?.template)
    return Response.json(
      { error: 'Design is unavailable for personalization' },
      { status: 404 },
    );

  return Response.json(
    { template: design.template },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
