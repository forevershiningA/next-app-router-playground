'use client';

import { useEffect, useRef } from 'react';
import { trackCreatorDesignEvent } from '#/lib/creator-design-events';

export default function DesignViewTracker({ designId }: { designId: string }) {
  const recordedDesign = useRef<string | null>(null);

  useEffect(() => {
    const record = () => {
      if (
        document.visibilityState !== 'visible' ||
        recordedDesign.current === designId
      )
        return;

      recordedDesign.current = designId;
      trackCreatorDesignEvent(designId, 'view');
    };

    record();
    document.addEventListener('visibilitychange', record);
    return () => document.removeEventListener('visibilitychange', record);
  }, [designId]);

  return null;
}
