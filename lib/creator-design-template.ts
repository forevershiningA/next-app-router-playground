import { z } from 'zod';
import { getDesignerProductSlug } from '#/lib/designer-product-routes';
import type { DesignerSnapshot } from '#/lib/project-schemas';

const key = z
  .string()
  .regex(/^[a-z0-9][a-z0-9_-]{0,119}$/i)
  .refine((value) => value !== 'constructor' && value !== 'prototype');
const dimension = z
  .number()
  .finite()
  .min(0)
  .max(100_000)
  .optional()
  .catch(undefined);
const position = z.number().finite().min(-100_000).max(100_000);
const flag = z.boolean().optional().catch(undefined);
const texture = z
  .string()
  .regex(
    /^\/textures\/(?:forever|phoenix|three)\/(?:[a-z0-9_-]+\/)*[a-z0-9_ .-]+\.(?:webp|jpe?g|png)$/i,
  )
  .optional()
  .catch(undefined);
const surface = z.enum(['headstone', 'base', 'ledger']);
const color = z.string().regex(/^#[\da-f]{3}(?:[\da-f]{3})?$/i);
const motif = z.object({
  id: key,
  svgPath: z.string().regex(/^\/shapes\/motifs\/[a-z0-9_-]+\.svg$/i),
  color: color.catch('#eee4d3'),
});
const motifOffset = z.object({
  xPos: position,
  yPos: position,
  scale: position,
  rotationZ: position,
  heightMm: z.number().positive().max(5000),
  target: surface.optional(),
  coordinateSpace: z.enum(['absolute', 'offset', 'mm-center']).optional(),
  flipX: flag,
  flipY: flag,
  baseWidthMm: dimension,
  baseHeightMm: dimension,
});
const additionOffset = z.object({
  xPos: position.optional(),
  yPos: position.optional(),
  zPos: position.optional(),
  scale: position.optional(),
  rotationZ: position.optional(),
  sizeVariant: dimension,
  targetSurface: surface.optional(),
  zPosFinalized: flag,
  footprintWidth: dimension,
  baseWidthMm: dimension,
  baseHeightMm: dimension,
});
const emblem = z.object({
  id: key,
  emblemId: key,
  imageUrl: z
    .string()
    .regex(
      /^\/emblems\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:webp|png|svg|jpe?g)$/i,
    ),
});
const emblemOffset = z.object({
  xPos: position,
  yPos: position,
  sizeVariant: z.number().finite(),
  rotationZ: position,
  flipX: z.boolean(),
  flipY: z.boolean(),
  widthMm: z.number().positive().max(5000),
  heightMm: z.number().positive().max(5000),
  target: surface,
  coordinateSpace: z.enum(['offset', 'mm-center', 'absolute']).optional(),
  baseWidthMm: dimension,
  baseHeightMm: dimension,
});

const templateSchema = z.object({
  productId: z
    .string()
    .refine((id) => /^\d+$/.test(id) && Boolean(getDesignerProductSlug(id))),
  shapeUrl: z
    .string()
    .regex(/^\/shapes\/(?:headstones|urns)\/[a-z0-9_-]+\.svg$/i)
    .optional()
    .catch(undefined),
  borderName: key.nullable().optional().catch(undefined),
  fixingType: z
    .enum(['flat-back', 'lugs-with-studs', 'screws'])
    .optional()
    .catch(undefined),
  showInsetContour: flag,
  insetContourColor: color.optional().catch(undefined),
  materialUrl: texture,
  headstoneMaterialUrl: texture,
  baseMaterialUrl: texture,
  ledgerMaterialUrl: texture,
  kerbsetMaterialUrl: texture,
  widthMm: dimension,
  heightMm: dimension,
  baseWidthMm: dimension,
  baseHeightMm: dimension,
  baseThickness: dimension,
  baseFinish: z.enum(['default', 'rock-pitch']).optional().catch(undefined),
  baseOption: z.enum(['none', 'flower-pots']).optional().catch(undefined),
  baseLidFinish: z
    .enum(['black', 'silver', 'gold'])
    .optional()
    .catch(undefined),
  headstoneStyle: z.enum(['upright', 'slant']).optional().catch(undefined),
  uprightThickness: dimension,
  slantThickness: dimension,
  showBase: flag,
  showLedger: flag,
  showKerbset: flag,
  ledgerWidthMm: dimension,
  ledgerHeightMm: dimension,
  ledgerDepthMm: dimension,
  kerbWidthMm: dimension,
  kerbHeightMm: dimension,
  kerbDepthMm: dimension,
  selectedMotifs: z
    .array(motif.catch({ id: '', svgPath: '', color: '#eee4d3' }))
    .max(64)
    .optional()
    .catch(undefined)
    .transform((entries) => entries?.filter(({ id }) => id)),
  motifOffsets: z
    .record(key, motifOffset.optional().catch(undefined))
    .optional()
    .catch(undefined),
  selectedAdditions: z
    .array(key.catch(''))
    .max(64)
    .optional()
    .catch(undefined)
    .transform((entries) => entries?.filter(Boolean)),
  additionOffsets: z
    .record(key, additionOffset.optional().catch(undefined))
    .optional()
    .catch(undefined),
  selectedEmblems: z
    .array(emblem.catch({ id: '', emblemId: '', imageUrl: '' }))
    .max(64)
    .optional()
    .catch(undefined)
    .transform((entries) => entries?.filter(({ id }) => id)),
  emblemOffsets: z
    .record(key, emblemOffset.optional().catch(undefined))
    .optional()
    .catch(undefined),
});

export type CreatorDesignTemplate = Partial<DesignerSnapshot> & {
  productId: string;
};

export function createPublicCreatorDesignTemplate(
  snapshot: unknown,
): CreatorDesignTemplate | null {
  const parsed = templateSchema.safeParse(snapshot);
  if (!parsed.success) return null;

  const keepOffsets = <T>(
    ids: string[] | undefined,
    offsets: Record<string, T | undefined> | undefined,
  ) =>
    Object.fromEntries(
      (ids ?? []).flatMap((id) => {
        const offset = Object.hasOwn(offsets ?? {}, id)
          ? offsets?.[id]
          : undefined;
        return offset === undefined ? [] : [[id, offset] as const];
      }),
    );

  const design = parsed.data;
  return {
    ...design,
    motifOffsets: keepOffsets(
      design.selectedMotifs?.map(({ id }) => id),
      design.motifOffsets,
    ),
    additionOffsets: keepOffsets(
      design.selectedAdditions,
      design.additionOffsets,
    ),
    emblemOffsets: keepOffsets(
      design.selectedEmblems?.map(({ id }) => id),
      design.emblemOffsets,
    ),
  };
}
