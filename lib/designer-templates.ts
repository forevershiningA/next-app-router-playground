import { useHeadstoneStore } from '#/lib/headstone-store';
import type { HeadstoneState, Line } from '#/lib/headstone-store.types';
import {
  getDefaultInscriptionFont,
  STAINLESS_DEFAULT_INSCRIPTION_FONT,
  STAINLESS_LIGHT_REFLECTIVE_PRODUCT_ID,
  STAINLESS_LIGHT_TRANSMITTING_PRODUCT_ID,
} from '#/lib/stencil-fonts';
import { normalizeThreeColorValue } from '#/lib/headstone-store/color-utils';
import { getNextDesignLayer } from '#/lib/headstone-store/layer-utils';
import { createRef } from 'react';
import type { Group } from 'three';

const motifPath = '/shapes/motifs/rose_001.svg';
const fields = {
  tribute: 'In Loving Memory',
  name: 'Full Name',
  dates: 'Birth – Passing',
  secondName: 'Second Full Name',
  secondDates: 'Birth – Passing',
  family: 'Family Name',
  dedication: 'Dedicated To',
  message: 'Your Dedication',
  epitaph: 'Forever in Our Hearts',
};
type Field = keyof typeof fields;
type Placement = [field: Field, x: number, y: number, size: number];
type Point = [x: number, y: number];
type StainlessPreviewPrefix = 'light-transmitting' | 'light-reflective';
const laserPreviewPrefixes = {
  '4': 'laser',
  '22': 'laser-mini',
  '100': 'laser-monument',
} as const;
type LaserPreviewPrefix = (typeof laserPreviewPrefixes)[keyof typeof laserPreviewPrefixes];
type PlaquePreview = 'memorial' | 'dedication' | 'photo';
const plaquePreviewPrefixes = {
  '5': 'bronze',
  '30': 'granite-plaque',
  '32': 'colour-plaque',
  '34': 'traditional-plaque',
  '52': 'yag-plaque',
} as const;
type PlaquePreviewPrefix = (typeof plaquePreviewPrefixes)[keyof typeof plaquePreviewPrefixes];

type DesignTemplate = {
  id: string;
  name: string;
  lines: Placement[];
  photos: Point[];
  motif: Point;
  artwork?: { path: string; point: Point; size: number; color: string }[];
  lettering?: {
    font: string;
    color: string;
    fieldFonts?: Partial<Record<Field, string>>;
  };
  sampleText?: Partial<Record<Field, string>>;
  preview?:
    | 'traditional-one-person'
    | 'traditional-two-people'
    | 'traditional-family'
    | `${LaserPreviewPrefix | StainlessPreviewPrefix | 'traditional-monument'}-${'one-person' | 'two-people' | 'family'}`
    | `${Exclude<PlaquePreviewPrefix, 'yag-plaque'>}-${PlaquePreview}`
    | `yag-plaque-${Exclude<PlaquePreview, 'photo'>}`;
  detail?: string;
};

const portrait: Pick<DesignTemplate, 'lines' | 'photos' | 'motif'> = {
  lines: [
    ['tribute', 0, 0.3, 0.055],
    ['name', 0, -0.1, 0.088],
    ['dates', 0, -0.23, 0.052],
  ],
  photos: [[0, 0.1]],
  motif: [0.3, 0.08],
};

const memorialTemplates: DesignTemplate[] = [
  { id: 'one-person', name: 'One Person', ...portrait },
  {
    id: 'two-people',
    name: 'Two People',
    lines: [
      ['tribute', 0, 0.3, 0.055],
      ['name', -0.23, -0.09, 0.065],
      ['secondName', 0.23, -0.09, 0.065],
      ['dates', -0.23, -0.21, 0.045],
      ['secondDates', 0.23, -0.21, 0.045],
    ],
    photos: [
      [-0.23, 0.1],
      [0.23, 0.1],
    ],
    motif: [0, -0.32],
  },
  {
    id: 'family',
    name: 'Family Memorial',
    lines: [
      ['family', 0, 0.28, 0.09],
      ['name', 0.12, 0.09, 0.067],
      ['dates', 0.12, -0.01, 0.046],
      ['secondName', 0.12, -0.13, 0.067],
      ['secondDates', 0.12, -0.23, 0.046],
    ],
    photos: [
      [-0.28, 0.08],
      [-0.28, -0.16],
    ],
    motif: [0, -0.34],
  },
];

// Starter layouts adapted from public designs 1738637487059, 1701551546276 and
// 1724178257122. Positions are fractions of the selected stone's front face.
const traditionalTemplates: DesignTemplate[] = [
  {
    id: 'one-person',
    name: 'One Person',
    detail: 'Centered lettering and a cross',
    preview: 'traditional-one-person',
    lines: [
      ['name', 0, 0.06, 0.105],
      ['dates', 0, -0.065, 0.065],
      ['epitaph', 0, -0.24, 0.056],
    ],
    photos: [[0.31, 0.035]],
    motif: [0, 0.29],
    artwork: [
      {
        path: '/shapes/motifs/cross_004.svg',
        point: [0, 0.29],
        size: 0.21,
        color: '#c99d44',
      },
    ],
    lettering: { font: 'Garamond', color: '#c99d44' },
    sampleText: {
      name: 'Alex Morgan',
      dates: '1941 – 2024',
      epitaph: 'Forever in our hearts',
    },
  },
  {
    id: 'two-people',
    name: 'Two People',
    detail: 'Paired inscriptions for a wide front',
    preview: 'traditional-two-people',
    lines: [
      ['name', -0.23, 0.09, 0.084],
      ['secondName', 0.23, 0.09, 0.084],
      ['dates', -0.23, -0.055, 0.061],
      ['secondDates', 0.23, -0.055, 0.061],
      ['epitaph', 0, -0.26, 0.059],
    ],
    photos: [
      [-0.23, 0.29],
      [0.23, 0.29],
    ],
    motif: [0, -0.28],
    artwork: [
      {
        path: '/shapes/motifs/1_138_23.svg',
        point: [-0.34, -0.25],
        size: 0.14,
        color: '#eeeeee',
      },
      {
        path: '/shapes/motifs/1_184_07.svg',
        point: [0.34, -0.25],
        size: 0.14,
        color: '#eeeeee',
      },
    ],
    lettering: { font: 'Garamond', color: '#eeeeee' },
    sampleText: {
      name: 'Alex Morgan',
      secondName: 'Jamie Morgan',
      dates: '1941 – 2024',
      secondDates: '1943 – 2025',
      epitaph: 'Always together',
    },
  },
  {
    id: 'family',
    name: 'Family Memorial',
    detail: 'Shared surname with room to add names',
    preview: 'traditional-family',
    lines: [
      ['family', 0, 0.28, 0.13],
      ['name', 0, 0.09, 0.066],
      ['dates', 0, 0.015, 0.048],
      ['secondName', 0, -0.1, 0.066],
      ['secondDates', 0, -0.175, 0.048],
    ],
    photos: [],
    motif: [0, 0],
    artwork: [],
    lettering: {
      font: 'Arial',
      color: '#eeeeee',
      fieldFonts: { family: 'Garamond' },
    },
    sampleText: {
      family: 'MORGAN',
      name: 'Alex Morgan',
      secondName: 'Jamie Morgan',
      dates: '1941 – 2024',
      secondDates: '1943 – 2025',
    },
  },
];

const plaqueTemplates: DesignTemplate[] = [
  {
    id: 'memorial-plaque',
    name: 'Memorial Plaque',
    lines: [
      ['tribute', 0, 0.25, 0.055],
      ['name', 0, 0.05, 0.09],
      ['dates', 0, -0.1, 0.052],
      ['epitaph', 0, -0.24, 0.048],
    ],
    photos: [],
    motif: [0.34, 0.23],
  },
  {
    id: 'dedication',
    name: 'Dedication Plaque',
    lines: [
      ['dedication', 0, 0.22, 0.06],
      ['name', 0, 0.03, 0.09],
      ['message', 0, -0.18, 0.056],
    ],
    photos: [],
    motif: [0.33, 0.22],
  },
  { id: 'photo-plaque', name: 'Photo Plaque', ...portrait },
];

const headstonePreviewNames: Record<string, 'one-person' | 'two-people' | 'family' | undefined> = {
  'one-person': 'one-person',
  'two-people': 'two-people',
  family: 'family',
};

const traditionalMonumentTemplates: DesignTemplate[] = traditionalTemplates.map((template) => {
  const preview = headstonePreviewNames[template.id];
  return { ...template, preview: preview ? `traditional-monument-${preview}` : undefined };
});

const stainlessTemplateColour = '#25394b';

function getStainlessTemplates(prefix: StainlessPreviewPrefix): DesignTemplate[] {
  return memorialTemplates.map((template) => {
    const preview = headstonePreviewNames[template.id];
    return {
      ...template,
      preview: preview ? `${prefix}-${preview}` : undefined,
      lettering: { font: STAINLESS_DEFAULT_INSCRIPTION_FONT, color: stainlessTemplateColour },
      artwork: [{ path: motifPath, point: template.motif, size: 0.14, color: stainlessTemplateColour }],
      sampleText: { name: 'Alex Morgan', secondName: 'Jamie Morgan', family: 'MORGAN' },
    };
  });
}

function getLaserTemplates(prefix: LaserPreviewPrefix): DesignTemplate[] {
  return traditionalTemplates.map((template) => {
    const preview = headstonePreviewNames[template.id];
    return {
      ...template,
      preview: preview ? `${prefix}-${preview}` : undefined,
      lines: template.lines.map(([field, x, y, size]) => [
        field,
        x,
        y,
        template.id === 'two-people' && (field === 'name' || field === 'secondName')
          ? 0.073
          : size,
      ]),
      lettering: { font: 'Garamond', ...template.lettering, color: '#eeeeee' },
      artwork: template.artwork?.map((motif) => ({ ...motif, color: '#eeeeee' })),
    };
  });
}

const plaquePreviews: Record<string, PlaquePreview | undefined> = {
  'memorial-plaque': 'memorial',
  dedication: 'dedication',
  'photo-plaque': 'photo',
};

function getPlaqueTemplates(productId?: string | null): DesignTemplate[] {
  const prefix = plaquePreviewPrefixes[productId as keyof typeof plaquePreviewPrefixes];
  if (!prefix) return plaqueTemplates;

  return plaqueTemplates.map((template) => {
    const preview = plaquePreviews[template.id];
    if (!preview) return template;
    if (prefix === 'yag-plaque') {
      return preview === 'photo' ? template : { ...template, preview: `${prefix}-${preview}` };
    }
    return {
      ...template,
      preview: `${prefix}-${preview}`,
      ...(prefix === 'colour-plaque' && {
        lettering: { font: 'Garamond', color: '#302822' },
        artwork: [{ path: motifPath, point: template.motif, size: 0.14, color: '#862f46' }],
      }),
    };
  });
}

export function getDesignTemplates(
  isPlaque: boolean,
  supportsPhotos: boolean,
  productId?: string | null,
) {
  const laserPreviewPrefix = laserPreviewPrefixes[productId as keyof typeof laserPreviewPrefixes];
  const templates = laserPreviewPrefix
    ? getLaserTemplates(laserPreviewPrefix)
    : productId === '124' || productId === '101'
      ? (productId === '101' ? traditionalMonumentTemplates : traditionalTemplates)
      : productId === STAINLESS_LIGHT_TRANSMITTING_PRODUCT_ID ||
          productId === STAINLESS_LIGHT_REFLECTIVE_PRODUCT_ID
        ? getStainlessTemplates(
            productId === STAINLESS_LIGHT_REFLECTIVE_PRODUCT_ID
              ? 'light-reflective'
              : 'light-transmitting',
          )
        : isPlaque
          ? getPlaqueTemplates(productId)
          : memorialTemplates;
  if (supportsPhotos) return templates;

  return templates
    .filter(({ id }) => id !== 'photo-plaque')
    .map((template) => ({
      ...template,
      photos: [],
      ...(template.id === 'one-person' && !template.preview
        ? {
            lines: [
              ['tribute', 0, 0.23, 0.055],
              ['name', 0, 0.04, 0.088],
              ['dates', 0, -0.12, 0.052],
            ] as Placement[],
          }
        : {}),
    }));
}

const templateLine = (id: string) => {
  const match = /^template:([^:]+):([^:]+):/.exec(id);
  const field = match?.[2] as Field | undefined;
  return match && field && Object.hasOwn(fields, field)
    ? { templateId: match[1], field }
    : null;
};

const photoSlotIndex = (id: string) => {
  const match = /^template-photo-(\d+)-/.exec(id);
  return match ? Number(match[1]) : null;
};

export function getAvailableTemplatePhotoSlots(
  lines: Line[],
  catalog: HeadstoneState['catalog'],
  images: HeadstoneState['selectedImages'],
) {
  if (!catalog?.product.additions?.some(({ type }) => type === 'image'))
    return [];

  const id = lines
    .map((line) => templateLine(line.id))
    .find(Boolean)?.templateId;
  const template = getDesignTemplates(
    catalog.product.type === 'plaque',
    true,
    catalog.product.id,
  ).find((item) => item.id === id);
  return (template?.photos ?? [])
    .map((point, index) => ({ point, index }))
    .filter(
      ({ index }) =>
        !images.some(
          (image) =>
            (image.target ?? 'headstone') === 'headstone' &&
            photoSlotIndex(image.id) === index,
        ),
    );
}

export function previewTemplateLine(field: Field) {
  return fields[field];
}

export const templateMotifPath = motifPath;

export function applyDesignerTemplate(template: DesignTemplate) {
  const state = useHeadstoneStore.getState();
  const { widthMm, heightMm } = state;
  const font = getDefaultInscriptionFont(state.productId, state.catalog);
  const color = normalizeThreeColorValue(
    state.catalog?.product.defaultColor ?? '#c99d44',
  );
  const matched = new Map<Field, Line>();
  const extras: Line[] = [];

  for (const line of state.inscriptions) {
    const field = templateLine(line.id)?.field;
    if (
      field &&
      template.lines.some(([key]) => key === field) &&
      !matched.has(field)
    ) {
      matched.set(field, line);
    } else if (
      !field ||
      ![
        fields[field],
        traditionalTemplates.find(
          ({ id }) => id === templateLine(line.id)?.templateId,
        )?.sampleText?.[field],
      ].includes(line.text)
    ) {
      extras.push(line);
    }
  }

  const layer = getNextDesignLayer(state);
  const lines = template.lines.map(([field, x, y, size], index): Line => {
    const existing = matched.get(field);
    return {
      id: `template:${template.id}:${field}:${crypto.randomUUID()}`,
      text: existing?.text ?? template.sampleText?.[field] ?? fields[field],
      font:
        template.lettering?.fieldFonts?.[field] ??
        template.lettering?.font ??
        existing?.font ??
        font,
      color: template.lettering?.color ?? existing?.color ?? color,
      sizeMm: Math.max(5, Math.min(heightMm, widthMm) * size),
      rotationDeg: 0,
      textAlign: 'center',
      target: 'headstone',
      coordinateSpace: 'mm-center',
      xPos: x * widthMm,
      yPos: y * heightMm,
      baseWidthMm: widthMm,
      baseHeightMm: heightMm,
      ref: createRef<Group>(),
      layer: existing?.layer ?? layer + index,
    };
  });

  // Keep uploaded images and move only photos explicitly assigned to template slots.
  const selectedImages = state.selectedImages.map((image) => {
    if ((image.target ?? 'headstone') !== 'headstone') return image;
    const slot = photoSlotIndex(image.id);
    const point = slot === null ? undefined : template.photos[slot];
    return point
      ? { ...image, xPos: point[0] * widthMm, yPos: point[1] * heightMm }
      : image;
  });

  const generatedMotifs = template.artwork?.map(
    ({ path, point, size, color }, index) => ({
      motif: {
        id: `template-motif-${crypto.randomUUID()}`,
        svgPath: path,
        color,
      },
      offset: {
        xPos: point[0] * widthMm,
        yPos: point[1] * heightMm,
        heightMm: size * Math.min(widthMm, heightMm),
        scale: 1,
        rotationZ: 0,
        target: 'headstone' as const,
        coordinateSpace: 'mm-center' as const,
        flipX: false,
        flipY: false,
        baseWidthMm: widthMm,
        baseHeightMm: heightMm,
        layer: layer + lines.length + index,
      },
    }),
  );
  const isCustomMotif = (id: string) => !id.startsWith('template-motif-');

  useHeadstoneStore.setState({
    inscriptions: [...lines, ...extras],
    selectedImages,
    ...(generatedMotifs && {
      selectedMotifs: [
        ...state.selectedMotifs.filter(({ id }) => isCustomMotif(id)),
        ...generatedMotifs.map(({ motif }) => motif),
      ],
      motifOffsets: {
        ...Object.fromEntries(
          Object.entries(state.motifOffsets).filter(([id]) =>
            isCustomMotif(id),
          ),
        ),
        ...Object.fromEntries(
          generatedMotifs.map(({ motif, offset }) => [motif.id, offset]),
        ),
      },
    }),
    activePanel: null,
    activeInscriptionText: '',
    selectedInscriptionId: null,
    selectedImageId: null,
    templatePhotoSlot: null,
    selectedMotifId: null,
    selectedAdditionId: null,
    selectedEmblemId: null,
    editingObject: 'headstone',
    selected: null,
  });
  state.calculateInscriptionCost();

  if (generatedMotifs) state.calculateMotifCost();
  else if (!state.selectedMotifs.length) {
    state.addMotif(motifPath);
    const id = useHeadstoneStore.getState().selectedMotifId;
    if (id) {
      state.setMotifOffset(id, {
        xPos: template.motif[0] * widthMm,
        yPos: template.motif[1] * heightMm,
        heightMm: Math.min(widthMm, heightMm) * 0.14,
        coordinateSpace: 'mm-center',
      });
    }
    useHeadstoneStore.setState({ selectedMotifId: null, activePanel: null });
  }
}
