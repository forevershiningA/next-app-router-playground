import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { getCreatorCatalogLocation } from '#/lib/creator-publication-routes';
import { createCreatorPublicationQuote } from '#/lib/creator-publication-quote';
import { createPublicCreatorDesignTemplate } from '#/lib/creator-design-template';
import { getDesignerProductSlug } from '#/lib/designer-product-routes';
import {
  accounts,
  creatorProfiles,
  creatorPublications,
  db,
  projects,
} from '#/lib/db/index';

const activePublication = and(
  eq(creatorProfiles.published, true),
  eq(accounts.status, 'active'),
);

export async function getPublicCreatorPublicationImage(id: string) {
  const [row] = await db
    .select({
      image: sql<string | null>`${creatorPublications.preview}->>'savedImage'`,
    })
    .from(creatorPublications)
    .innerJoin(projects, eq(projects.id, creatorPublications.projectId))
    .innerJoin(
      creatorProfiles,
      eq(creatorProfiles.accountId, projects.accountId),
    )
    .innerJoin(accounts, eq(accounts.id, projects.accountId))
    .where(and(activePublication, eq(creatorPublications.projectId, id)));
  return row?.image ?? null;
}

export async function getPublicCreatorDesignTemplate(id: string) {
  const [row] = await db
    .select({
      creatorSlug: creatorProfiles.slug,
      frozen: sql<unknown>`${creatorPublications.preview}->'template'`,
      hasFrozen: sql<boolean>`jsonb_exists(${creatorPublications.preview}, 'template')`,
      legacy: sql<unknown>`case when not jsonb_exists(${creatorPublications.preview}, 'template')
      and ${projects.updatedAt} <= ${creatorPublications.publishedAt}
      then ${projects.designState} end`,
    })
    .from(creatorPublications)
    .innerJoin(projects, eq(projects.id, creatorPublications.projectId))
    .innerJoin(
      creatorProfiles,
      eq(creatorProfiles.accountId, projects.accountId),
    )
    .innerJoin(accounts, eq(accounts.id, projects.accountId))
    .where(and(eq(creatorPublications.projectId, id), activePublication));
  if (!row) return null;
  const template = createPublicCreatorDesignTemplate(
    row.hasFrozen ? row.frozen : row.legacy,
  );
  return { creatorSlug: row.creatorSlug, template };
}
export async function getPublicCreatorPublications(
  filter: { creatorSlug: string } | { query: string } | { id: string },
) {
  const includeQuote = 'id' in filter;
  const publicConfiguration = sql`case
    when jsonb_exists(${creatorPublications.preview}, 'template') then ${creatorPublications.preview}->'template'
    when ${projects.updatedAt} <= ${creatorPublications.publishedAt} then ${projects.designState}
    end`;
  const query = 'query' in filter ? filter.query : null;
  const pattern =
    query === null ? null : '%' + query.replace(/[\\%_]/g, '\\$&') + '%';
  const publications = db
    .select({
      id: creatorPublications.projectId,
      title: creatorPublications.title,
      preview: creatorPublications.preview,
      creatorSlug: creatorProfiles.slug,
      creatorName: creatorProfiles.displayName,
      legacyTemplateAvailable: sql<boolean>`${projects.updatedAt} <= ${creatorPublications.publishedAt}`,
      creatorAvatar: includeQuote ? creatorProfiles.avatar : sql<null>`null`,
      savedTotalCents: includeQuote
        ? projects.totalPriceCents
        : sql<null>`null`,
      savedCurrency: includeQuote ? projects.currency : sql<null>`null`,
      savedPricing: includeQuote ? projects.pricingBreakdown : sql<null>`null`,
      legacyTextAreas: includeQuote
        ? sql<
            number | null
          >`case when ${projects.updatedAt} <= ${creatorPublications.publishedAt}
          and jsonb_typeof(${projects.designState}->'inscriptions') = 'array'
          then jsonb_array_length(${projects.designState}->'inscriptions') end`
        : sql<null>`null`,
      displayConfiguration: includeQuote
        ? sql<unknown>`jsonb_build_object(
        'productId', (${publicConfiguration})->'productId',
        'headstoneMaterialUrl', (${publicConfiguration})->'headstoneMaterialUrl',
        'materialUrl', (${publicConfiguration})->'materialUrl',
        'widthMm', (${publicConfiguration})->'widthMm',
        'heightMm', (${publicConfiguration})->'heightMm',
        'shapeUrl', (${publicConfiguration})->'shapeUrl',
        'selectedMotifs', (${publicConfiguration})->'selectedMotifs',
        'headstoneStyle', (${publicConfiguration})->'headstoneStyle',
        'uprightThickness', (${publicConfiguration})->'uprightThickness',
        'slantThickness', (${publicConfiguration})->'slantThickness'
      )`
        : sql<null>`null`,
      productId: sql<string | null>`${projects.designState}->>'productId'`,
      butterfly: sql<boolean>`coalesce(${projects.designState}->>'selectedMotifs', '') ilike '%butterfly%'`,
    })
    .from(creatorPublications)
    .innerJoin(projects, eq(projects.id, creatorPublications.projectId))
    .innerJoin(
      creatorProfiles,
      eq(creatorProfiles.accountId, projects.accountId),
    )
    .innerJoin(accounts, eq(accounts.id, projects.accountId))
    .where(
      and(
        activePublication,
        'id' in filter
          ? eq(creatorPublications.projectId, filter.id)
          : undefined,
        'creatorSlug' in filter
          ? eq(creatorProfiles.slug, filter.creatorSlug)
          : undefined,
        pattern === null
          ? undefined
          : or(
              ilike(creatorPublications.title, pattern),
              ilike(creatorProfiles.displayName, pattern),
            ),
      ),
    );
  const ordered =
    query === null
      ? publications.orderBy(
          desc(creatorPublications.publishedAt),
          desc(creatorPublications.projectId),
        )
      : publications
          .orderBy(
            desc(sql`lower(${creatorPublications.title}) = lower(${query})`),
            desc(creatorPublications.publishedAt),
            desc(creatorPublications.projectId),
          )
          .limit(30);
  return (await ordered).map(
    ({
      productId,
      butterfly,
      legacyTemplateAvailable,
      savedTotalCents,
      savedCurrency,
      savedPricing,
      displayConfiguration,
      legacyTextAreas,
      ...publication
    }) => ({
      ...publication,
      configuration: createPublicCreatorDesignTemplate(displayConfiguration),
      textAreas:
        publication.preview.textAreas === undefined
          ? legacyTextAreas
          : publication.preview.textAreas,
      canPersonalize:
        publication.preview.template === undefined
          ? legacyTemplateAvailable &&
            Boolean(getDesignerProductSlug(productId ?? ''))
          : publication.preview.template !== null,
      quote:
        publication.preview.priceQuote === undefined
          ? createCreatorPublicationQuote(
              savedTotalCents,
              savedCurrency ?? '',
              savedPricing,
            )
          : publication.preview.priceQuote,
      location:
        publication.preview.catalogLocation ??
        getCreatorCatalogLocation(
          productId,
          butterfly || /butterfl/i.test(publication.title),
        ),
    }),
  );
}
