'use server';

import { createHash } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getServerSession } from '#/lib/auth/session';
import {
  accounts,
  creatorProfiles,
  creatorPublications,
  db,
  projects,
} from '#/lib/db/index';
import { creatorProfileHref } from '#/lib/design-creators';
import { createCreatorPublicationPreview } from '#/lib/creator-publication-preview';
import { getCreatorPublicationImage } from '#/lib/creator-publication-image';
import { getCreatorCatalogLocation } from '#/lib/creator-publication-routes';
import { createCreatorPublicationQuote } from '#/lib/creator-publication-quote';
import { createPublicCreatorDesignTemplate } from '#/lib/creator-design-template';
import type { DesignerSnapshot } from '#/lib/project-schemas';

const publicationInput = z.discriminatedUnion('intent', [
  z.object({ id: z.string().uuid(), intent: z.literal('unpublish') }),
  z.object({
    id: z.string().uuid(),
    intent: z.literal('publish'),
    title: z.string().trim().min(1).max(100),
    previewHash: z.string().regex(/^[a-f0-9]{64}$/),
    mode: z.enum(['saved', 'illustration']),
    consent: z.literal('on').optional(),
  }),
]);

export async function updateCreatorPublication(form: FormData) {
  const session = await getServerSession();
  if (!session) redirect('/my-account');

  const input = publicationInput.safeParse(Object.fromEntries(form));
  if (!input.success) {
    const id = z.string().uuid().safeParse(form.get('id'));
    if (!id.success) redirect('/my-account');
    redirect(`/my-account/designs/${id.data}/publish?status=invalid`);
  }
  const data = input.data;
  const result = await db.transaction(async (tx) => {
    const [project] = await tx
      .select({
        designState: projects.designState,
        screenshot: projects.screenshotPath,
        thumbnail: projects.thumbnailPath,
        totalPriceCents: projects.totalPriceCents,
        currency: projects.currency,
        pricingBreakdown: projects.pricingBreakdown,
      })
      .from(projects)
      .innerJoin(accounts, eq(accounts.id, projects.accountId))
      .where(
        and(
          eq(projects.id, data.id),
          eq(projects.accountId, session.accountId),
          eq(accounts.status, 'active'),
        ),
      )
      .for('update', { of: projects });
    if (!project) return { status: 'unavailable' };

    const [profile] = await tx
      .select({
        slug: creatorProfiles.slug,
        published: creatorProfiles.published,
      })
      .from(creatorProfiles)
      .where(eq(creatorProfiles.accountId, session.accountId))
      .for('update');

    if (data.intent === 'unpublish') {
      await tx
        .delete(creatorPublications)
        .where(eq(creatorPublications.projectId, data.id));
      return { status: 'removed', slug: profile?.slug };
    }
    if (!profile?.published) return { status: 'profile' };

    if (data.mode === 'saved' && !data.consent) return { status: 'consent' };
    const preview =
      data.mode === 'saved'
        ? await getCreatorPublicationImage(
            project.screenshot,
            project.thumbnail,
          )
        : createCreatorPublicationPreview(
            (project.designState as DesignerSnapshot | null) ?? {},
          );
    if (!preview) return { status: 'image' };
    const hash = createHash('sha256')
      .update(JSON.stringify(preview))
      .digest('hex');
    if (hash !== data.previewHash) return { status: 'changed' };

    const snapshot = project.designState as DesignerSnapshot | null;
    const artwork = {
      ...preview,
      template: createPublicCreatorDesignTemplate(snapshot),
      textAreas: Array.isArray(snapshot?.inscriptions)
        ? snapshot.inscriptions.length
        : null,
      priceQuote: createCreatorPublicationQuote(
        project.totalPriceCents,
        project.currency,
        project.pricingBreakdown,
      ),
      catalogLocation: getCreatorCatalogLocation(
        snapshot?.productId,
        /butterfl/i.test(data.title) ||
          (Array.isArray(snapshot?.selectedMotifs) &&
            snapshot.selectedMotifs.some((motif) =>
              /butterfl/i.test(motif?.svgPath ?? ''),
            )),
      ),
    };
    await tx
      .insert(creatorPublications)
      .values({ projectId: data.id, title: data.title, preview: artwork })
      .onConflictDoUpdate({
        target: creatorPublications.projectId,
        set: { title: data.title, preview: artwork },
      });
    return { status: 'published', slug: profile.slug };
  });

  if (result.slug) revalidatePath(creatorProfileHref(result.slug));
  const path = `/my-account/designs/${data.id}/publish`;
  revalidatePath(path);
  const query = new URLSearchParams({ status: result.status });
  if (data.intent === 'publish' && data.mode === 'illustration')
    query.set('preview', 'illustration');
  redirect(`${path}?${query}`);
}
