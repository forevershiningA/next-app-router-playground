import type { DesignerSnapshot } from './project-schemas';
import type { CreatorCatalogLocation } from './creator-publication-routes';
import type { CreatorPublicationQuote } from './creator-publication-quote';
import type { CreatorDesignTemplate } from './creator-design-template';

export type CreatorPublicationPreview = {
  shape: string | null;
  texture: string | null;
  ratio: number;
  base: boolean;
  motifs: {
    path: string;
    color: string;
    x: number;
    y: number;
    height: number;
    rotation: number;
    flipX: boolean;
    flipY: boolean;
  }[];
};

export type CreatorPublicationArtworkData = (
  | CreatorPublicationPreview
  | { savedImage: string }
) & {
  catalogLocation?: CreatorCatalogLocation;
  priceQuote?: CreatorPublicationQuote | null;
  template?: CreatorDesignTemplate | null;
  textAreas?: number | null;
};

const shapePath = /^\/shapes\/(?:headstones|urns)\/[a-z0-9_-]+\.svg$/i;
const texturePath =
  /^\/textures\/(?:forever|phoenix)\/(?:[a-z0-9_-]+\/)*[a-z0-9_ -]+\.(?:webp|jpe?g|png)$/i;
const motifPath = /^\/shapes\/motifs\/[a-z0-9_-]+\.svg$/i;
const motifColor = /^#[\da-f]{3}(?:[\da-f]{3})?$/i;
// Catalog headstone outlines are authored on a nominal 400-unit canvas.
const catalogShapeWidth = 400;

function bounded(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

export function createCreatorPublicationPreview(
  snapshot: Partial<DesignerSnapshot> = {},
): CreatorPublicationPreview {
  const width = bounded(snapshot.widthMm, 800, 50, 5000);
  const height = bounded(snapshot.heightMm, 800, 50, 5000);
  const motifs = Array.isArray(snapshot.selectedMotifs)
    ? snapshot.selectedMotifs
    : [];
  return {
    shape:
      typeof snapshot.shapeUrl === 'string' && shapePath.test(snapshot.shapeUrl)
        ? snapshot.shapeUrl
        : null,
    texture:
      typeof snapshot.materialUrl === 'string' &&
      texturePath.test(snapshot.materialUrl)
        ? snapshot.materialUrl
        : null,
    ratio: bounded(width / height, 1, 0.35, 3.5),
    base: snapshot.showBase === true,
    motifs: motifs.slice(0, 32).flatMap((motif) => {
      if (
        !motif ||
        typeof motif.svgPath !== 'string' ||
        !motifPath.test(motif.svgPath)
      )
        return [];
      const offset = snapshot.motifOffsets?.[motif.id];
      if (offset?.target && offset.target !== 'headstone') return [];
      const space =
        offset?.coordinateSpace ?? (offset?.target ? 'absolute' : 'offset');
      const x = bounded(offset?.xPos, 0, -5000, 5000);
      const y = bounded(offset?.yPos, 0, -5000, 5000);
      const mmPerUnit = space === 'mm-center' ? 1 : width / catalogShapeWidth;
      return [
        {
          path: motif.svgPath,
          color: motifColor.test(motif.color) ? motif.color : '#eee4d3',
          x: bounded(50 + ((x * mmPerUnit) / width) * 100, 50, 0, 100),
          y: bounded(
            (space === 'absolute' ? 100 : 50) +
              (((space === 'offset' ? y : -y) * mmPerUnit) / height) * 100,
            50,
            0,
            100,
          ),
          height: bounded(
            (bounded(offset?.heightMm, 100, 1, 5000) / height) * 100,
            15,
            1,
            100,
          ),
          rotation: -bounded(offset?.rotationZ, 0, -Math.PI * 2, Math.PI * 2),
          flipX: offset?.flipX === true,
          flipY: offset?.flipY === true,
        },
      ];
    }),
  };
}
