'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CreatorDesignTemplate } from '#/lib/creator-design-template';
import { getDesignerProductStepHref } from '#/lib/designer-product-routes';
import { markReadyDesignStart } from '#/lib/ready-design-open';
import { designDetailActionClass } from './DesignDetailHeader';

export default function StartCreatorDesignButton({
  designId,
  available,
}: {
  designId: string;
  available: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function start() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/designs/creator/${designId}`, {
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Template unavailable');
      const { template } = (await response.json()) as {
        template: CreatorDesignTemplate;
      };
      const [{ applyDesignSnapshot }, { useHeadstoneStore }] =
        await Promise.all([
          import('#/lib/project-serializer'),
          import('#/lib/headstone-store'),
        ]);

      const store = useHeadstoneStore.getState();
      await store.setProductId(template.productId);
      if (
        useHeadstoneStore.getState().productConfigurationReadyId !==
        template.productId
      )
        throw new Error('Product catalog unavailable');
      store.resetDesign();
      await applyDesignSnapshot({
        ...template,
        shapeUrl: template.shapeUrl ?? useHeadstoneStore.getState().shapeUrl,
        sourceDesignId: designId,
      });
      store.markLayoutReplacement();
      const destination = getDesignerProductStepHref(
        'select-size',
        template.productId,
      );
      markReadyDesignStart(designId, destination);
      router.push(destination);
    } catch {
      setError('Could not load this design. Try again in a moment.');
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={start}
        disabled={loading || !available}
        className={designDetailActionClass}
      >
        {loading
          ? 'Loading design…'
          : available
            ? 'Personalize design'
            : 'Personalization unavailable'}
      </button>
      {error && (
        <p role="alert" className="day:text-red-800 text-sm text-red-300">
          {error}
        </p>
      )}
    </>
  );
}
