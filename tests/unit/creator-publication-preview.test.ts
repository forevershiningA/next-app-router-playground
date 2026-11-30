import { expect, it } from 'vitest';
import { createCreatorPublicationPreview } from '../../lib/creator-publication-preview';

it('creates gallery artwork from catalog assets without publishing private project fields', () => {
  const preview = createCreatorPublicationPreview({
    shapeUrl: '/shapes/headstones/serpentine.svg',
    materialUrl: '/textures/forever/l/Imperial-Red.webp',
    widthMm: 800,
    heightMm: 900,
    showBase: true,
    selectedMotifs: [
      {
        id: 'motif',
        svgPath: '/shapes/motifs/butterfly_020.svg',
        color: '#fff',
      },
    ],
    motifOffsets: {
      motif: {
        xPos: 80,
        yPos: 90,
        scale: 1,
        heightMm: 180,
        rotationZ: 0,
        coordinateSpace: 'mm-center',
      },
    },
    metadata: {
      screenshot: 'private-screenshot',
      currentProjectTitle: 'private-title',
    },
    inscriptions: [
      {
        id: 'private',
        text: 'private-dates',
        sizeMm: 25,
        font: 'Arial',
        color: '#fff',
        xPos: 0,
        yPos: 0,
        rotationDeg: 0,
      },
    ],
    selectedImages: [
      {
        id: 'photo',
        typeId: 0,
        typeName: 'photo',
        imageUrl: 'private-photo',
        widthMm: 50,
        heightMm: 60,
        xPos: 0,
        yPos: 0,
        rotationZ: 0,
      },
    ],
  });

  expect(preview).toEqual({
    shape: '/shapes/headstones/serpentine.svg',
    texture: '/textures/forever/l/Imperial-Red.webp',
    ratio: 800 / 900,
    base: true,
    motifs: [
      {
        path: '/shapes/motifs/butterfly_020.svg',
        color: '#fff',
        x: 60,
        y: 40,
        height: 20,
        rotation: -0,
        flipX: false,
        flipY: false,
      },
    ],
  });
});

it('rejects remote links, uploaded assets and unsafe colors', () => {
  const preview = createCreatorPublicationPreview({
    shapeUrl: '/shapes/headstones/../../private.svg',
    materialUrl: 'https://example.test/private.webp',
    selectedMotifs: [
      { id: 'private', svgPath: '/uploads/private.svg', color: '#fff' },
      {
        id: 'catalog',
        svgPath: '/shapes/motifs/butterfly_020.svg',
        color: 'url(https://example.test/private)',
      },
    ],
  });

  expect(preview.shape).toBeNull();
  expect(preview.texture).toBeNull();
  expect(preview.motifs).toHaveLength(1);
  expect(preview.motifs[0].color).toBe('#eee4d3');
});

it('keeps a butterfly dragged above center inside the stone preview', () => {
  const preview = createCreatorPublicationPreview({
    shapeUrl: '/shapes/headstones/serpentine.svg',
    widthMm: 800,
    heightMm: 900,
    selectedMotifs: [
      {
        id: 'butterfly',
        svgPath: '/shapes/motifs/butterfly_020.svg',
        color: '#c99d44',
      },
    ],
    motifOffsets: {
      butterfly: {
        xPos: 0,
        yPos: -27.16759046999985,
        heightMm: 260,
        rotationZ: 0,
        scale: 1,
        target: 'headstone',
        coordinateSpace: 'offset',
      },
    },
  });

  expect(preview.motifs[0].x).toBe(50);
  expect(preview.motifs[0].y).toBeCloseTo(43.96);
  expect(preview.motifs[0].height).toBeCloseTo(28.89);
});
