import { foreverShiningCreator } from './design-creators';
import { isHiddenDesign } from './design-hidden';
import { getSavedDesign } from './saved-designs-data';
import { getPublicCreatorDesignTemplate } from './creator-publications';

export async function getCreatorDesignAttribution(designId: unknown) {
  if (typeof designId !== 'string') return null;
  if (/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(designId)) {
    const publication = await getPublicCreatorDesignTemplate(designId);
    return publication
      ? {
          designId,
          productId: publication.template?.productId ?? null,
          creatorSlug: publication.creatorSlug,
        }
      : null;
  }
  if (!/^\d{1,20}$/.test(designId)) return null;

  const design = getSavedDesign(designId);
  if (!design || isHiddenDesign(designId)) return null;

  return {
    designId,
    productId: String(design.productId),
    creatorSlug: foreverShiningCreator.slug,
  };
}
