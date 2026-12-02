import { Suspense } from 'react';
import TemplateSelectionGallery from '#/components/designer/TemplateSelectionGallery';

export default function SelectTemplatePage() {
  return (
    <Suspense fallback={null}>
      <TemplateSelectionGallery />
    </Suspense>
  );
}
