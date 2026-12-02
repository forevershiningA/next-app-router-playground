'use client';

import { useCallback } from 'react';
import { useHeadstoneStore } from '#/lib/headstone-store';

export function useDesignerNavigationItemStatus() {
  const inscriptions = useHeadstoneStore((state) => state.inscriptions);
  const additions = useHeadstoneStore((state) => state.selectedAdditions);
  const motifs = useHeadstoneStore((state) => state.selectedMotifs);
  const emblems = useHeadstoneStore((state) => state.selectedEmblems);

  const getItemCount = useCallback(
    (slug: string): number | null => {
      if (slug === 'inscriptions') return inscriptions.length || null;
      if (slug === 'select-additions') return additions.length || null;
      if (slug === 'select-motifs') return motifs.length || null;
      if (slug === 'select-emblems') return emblems.length || null;
      return null;
    },
    [inscriptions.length, additions.length, motifs.length, emblems.length],
  );

  return { getItemCount };
}
