import { z } from 'zod';
import { getCreatorDesignAttribution } from '#/lib/creator-design-attribution';
import { creatorDesignEvents, db } from '#/lib/db/index';

const eventSchema = z.object({
  id: z.string().uuid(),
  designId: z.union([z.string().regex(/^\d{1,20}$/), z.string().uuid()]),
  kind: z.enum(['view', 'configurator_use']),
});

export async function POST(request: Request) {
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  const event = eventSchema.safeParse(await request.json().catch(() => null));
  if (!event.success) {
    return Response.json({ error: 'Invalid design activity' }, { status: 400 });
  }

  try {
    const attribution = await getCreatorDesignAttribution(event.data.designId);
    if (!attribution) {
      return Response.json({ error: 'Design not found' }, { status: 404 });
    }
    await db
      .insert(creatorDesignEvents)
      .values({ ...event.data, creatorSlug: attribution.creatorSlug })
      .onConflictDoNothing({ target: creatorDesignEvents.id });
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Could not record design activity', error);
    return Response.json(
      { error: 'Design activity unavailable' },
      { status: 503 },
    );
  }
}
