import { getDesignerProductStepHref } from '#/lib/designer-product-routes';

export const featuredHeadstoneShapes = [
  { id: '38', label: 'Heart-Shaped Headstone', image: 'headstone_27.svg', studioRender: '38-inscribed-raised.webp' },
  {
    id: '10',
    label: 'Serpentine-Shaped Headstone',
    image: 'serpentine.svg',
    studioRender: '10-traditional-engraved-gold.webp',
    studioProductId: '124',
    studioDescription: 'Traditional Engraved Headstone',
  },
  { id: '55', label: 'Butterfly-Shaped Headstone', image: 'headstone_46.svg', studioRender: '55-inscribed-raised.webp' },
  { id: '56', label: 'Pentagon-Shaped Headstone', image: 'military/pentagon.svg', studioRender: '56-inscribed.webp' },
  { id: '36', label: 'Cross-Shaped Headstone', image: 'headstone_25.svg', studioRender: '36-inscribed.webp' },
];

export function featuredHeadstoneShapeHref(productId: string, shapeId: string) {
  return `${getDesignerProductStepHref('select-shape', productId)}?shapeId=${shapeId}`;
}
