export function formatMarketingList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

export function getSimplifiedProductName(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('laser-etched') || lower.includes('laser etched')) {
    return /colou?r/.test(lower)
      ? 'Laser-Etched Color'
      : 'Laser-Etched Black Granite';
  }
  if (lower.includes('bronze')) return 'Bronze';
  if (lower.includes('stainless steel')) return 'Stainless Steel';
  if (lower.includes('traditional')) return 'Traditional Engraved';
  if (/full colou?r/.test(lower)) return 'Full Color';
  return name;
}

export function getDesignDetailFeatures({
  shape,
  product,
  textAreas,
  motifs,
  hasPhoto,
}: {
  shape?: string | null;
  product?: string;
  textAreas?: number | null;
  motifs: string[];
  hasPhoto?: boolean;
}) {
  const motifNames = [...new Set(motifs)].slice(0, 3);
  return [
    shape ? `${shape} shape` : null,
    product,
    typeof textAreas === 'number'
      ? `${textAreas} text ${textAreas === 1 ? 'area' : 'areas'}`
      : null,
    motifNames.length
      ? `${formatMarketingList(motifNames)} ${motifNames.length === 1 ? 'motif' : 'motifs'}`
      : null,
    hasPhoto ? 'Photo area' : null,
    'Free proof before manufacture',
  ].filter((feature): feature is string => Boolean(feature));
}
