import { getSeoReadyDesigns } from '#/lib/design-seo';

export type CreatorCatalogLocation = { productSlug: string; category: string };

export function getCreatorCatalogLocation(
  productId: string | null | undefined,
  butterfly: boolean,
): CreatorCatalogLocation {
  const collection = getSeoReadyDesigns().filter(
    (design) => String(design.productId) === productId,
  );
  const productSlug = collection[0]?.productSlug ?? 'creator-designs';
  const preferred = butterfly ? 'butterfly-memorial' : 'memorial';
  const category =
    collection.find((design) => design.category === preferred)?.category ??
    collection.find((design) => design.category === 'memorial')?.category ??
    collection[0]?.category ??
    'memorial';
  return { productSlug, category };
}

export function getCreatorPublicationHref(publication: {
  id: string;
  title: string;
  location: CreatorCatalogLocation;
}) {
  const titleSlug =
    publication.title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/\p{Mark}/gu, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64)
      .replace(/-+$/, '') || 'design';
  const { productSlug, category } = publication.location;
  return `/designs/${productSlug}/${category}/creator/${titleSlug}-${publication.id}`;
}
