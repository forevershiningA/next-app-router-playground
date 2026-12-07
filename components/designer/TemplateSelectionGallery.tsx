'use client';

import { useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import DesignerGalleryHeader from '#/components/designer/DesignerGalleryHeader';
import { useHeadstoneStore } from '#/lib/headstone-store';
import { getDesignerProductStepHref } from '#/lib/designer-product-routes';
import { clearLocalDesignDraft } from '#/lib/use-local-design-draft';
import { useMobileNavStore } from '#/lib/mobile-nav-store';
import {
  ArrowLeftIcon,
  CheckIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import Image from 'next/image';
import {
  applyDesignerTemplate,
  getDesignTemplates,
  previewTemplateLine,
  templateMotifPath,
} from '#/lib/designer-templates';

const TEMPLATE_PREVIEW_BASE = '/images/template-previews';
const getPreviewSrc = (name: string) => `${TEMPLATE_PREVIEW_BASE}/${name}.webp`;

const blankPreviews: Record<string, string | undefined> = {
  '1': getPreviewSrc('light-transmitting-blank'),
  '4': getPreviewSrc('laser-blank'),
  '22': getPreviewSrc('laser-mini-blank'),
  '23': getPreviewSrc('light-reflective-blank'),
  '5': getPreviewSrc('bronze-blank'),
  '30': getPreviewSrc('granite-plaque-blank'),
  '32': getPreviewSrc('colour-plaque-blank'),
  '34': getPreviewSrc('traditional-plaque-blank'),
  '52': getPreviewSrc('yag-plaque-blank'),
  '100': getPreviewSrc('laser-monument-blank'),
  '101': getPreviewSrc('traditional-monument-blank'),
  '124': getPreviewSrc('traditional-blank'),
  '2350': getPreviewSrc('urn-blank'),
};

const urnTemplatePreviews: Record<string, string | undefined> = {
  'one-person': 'urn-one-person',
  'two-people': 'urn-two-people',
  family: 'urn-family',
};

const photoPreviewColours: Record<string, string | undefined> = {
  'bronze-photo': 'text-[#e2c998]',
  'colour-plaque-photo': 'text-[#302822]',
  'traditional-photo': 'text-[#d8b058]',
  'traditional-monument-photo': 'text-[#d8b058]',
  'traditional-plaque-photo': 'text-[#d8b058]',
  'light-transmitting-photo': 'text-[#25394b]',
  'light-reflective-photo': 'text-[#25394b]',
};

export default function TemplateSelectionGallery() {
  const router = useRouter();
  const isNewDesign = useSearchParams().get('new') === '1';
  const catalog = useHeadstoneStore((state) => state.catalog);
  const productId = useHeadstoneStore((state) => state.productId);
  const readyProductId = useHeadstoneStore((state) => state.productConfigurationReadyId);
  const failedProductId = useHeadstoneStore((state) => state.productConfigurationFailedId);
  const inscriptions = useHeadstoneStore((state) => state.inscriptions);
  const selectedMotifs = useHeadstoneStore((state) => state.selectedMotifs);
  const [isPending, startTransition] = useTransition();
  const isPlaque = catalog?.product.type === 'plaque';
  const supportsPhotos = Boolean(
    catalog?.product.additions?.some(({ type }) => type === 'image'),
  );
  const templates = getDesignTemplates(isPlaque, supportsPhotos, productId);
  const blankPreview = blankPreviews[productId ?? ''];
  const previewHref = getDesignerProductStepHref('design-menu', productId);
  const activeTemplateId =
    inscriptions
      .map((line) => /^template:([^:]+):/.exec(line.id)?.[1])
      .find(Boolean) ??
    (inscriptions.length === 0 && selectedMotifs.length === 0 ? 'blank' : null);

  function finish(template?: (typeof templates)[number]) {
    if (isPending) return;
    if (isNewDesign) {
      void clearLocalDesignDraft().catch((error: unknown) =>
        console.error('Unable to clear the local design draft', error),
      );
      useHeadstoneStore.getState().resetDesign();
    } else if (!template) {
      useHeadstoneStore.getState().resetDesign({ preserveSetupAndProject: true });
    }
    if (template) applyDesignerTemplate(template);
    sessionStorage.removeItem('designer:return-from-menu');
    window.dispatchEvent(new CustomEvent('designer:open-menu-group', { detail: 1 }));
    useMobileNavStore.getState().setOpen(false);
    startTransition(() => router.push(previewHref));
  }

  return (
    <main className="day:bg-[#f7f4ee] day:text-[#1a1714] min-h-dvh bg-[#0c0b0a] text-white">
      <DesignerGalleryHeader
        title={isNewDesign ? 'New Design' : 'Select Template'}
        productName={catalog?.product.name}
        description={
          isNewDesign
            ? 'Start with a template or a blank design. Any unsaved changes in this draft will be cleared.'
            : 'Choose an inscription layout for your design.'
        }
      />
      <div className="mx-auto max-w-7xl px-4 py-4 md:px-6 lg:px-8">
        <Link
          href={previewHref}
          className="day:text-[#78541c] mb-3 inline-flex min-h-9 items-center gap-2 text-sm text-[#f0d89f] transition-colors hover:opacity-80"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Back to Design
        </Link>
        {productId && failedProductId === productId ? (
          <p role="alert">Could not load templates for this product.</p>
        ) : !catalog || !productId || readyProductId !== productId ? (
          <p role="status">Loading templates…</p>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 md:gap-4 xl:grid-cols-3">
            <button
              type="button"
              disabled={isPending}
              aria-pressed={activeTemplateId === 'blank'}
              onClick={() => finish()}
              className={`group relative cursor-pointer rounded-xl border p-2.5 text-left transition-all duration-250 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#cfac6c] ${
                activeTemplateId === 'blank'
                  ? 'border-[#c49a45] bg-[#161412] ring-1 ring-[#c49a45] day:border-[#9a742f] day:bg-white day:shadow-[0_8px_20px_rgba(154,116,47,0.14)] day:ring-1 day:ring-[#9a742f]'
                  : 'border-white/15 bg-[#161412] hover:border-[#cfac6c] hover:shadow-lg day:border-[#dfd7ca] day:bg-white day:hover:border-[#9a742f] day:hover:shadow-[0_10px_24px_rgba(40,30,20,0.09)]'
              }`}
            >
              {activeTemplateId === 'blank' && (
                <span
                  aria-hidden="true"
                  className="absolute top-3.5 right-3.5 z-10 flex size-6 items-center justify-center rounded-full bg-[#c49a45] text-[#121110] shadow-sm day:bg-[#9a742f] day:text-white"
                >
                  <CheckIcon className="size-3.5 stroke-[2.5]" />
                </span>
              )}
              {blankPreview ? (
                <div className="relative aspect-[16/11] overflow-hidden rounded-lg">
                  <Image src={blankPreview} alt="" fill unoptimized className="object-contain" />
                </div>
              ) : (
                <div className="flex aspect-[16/11] items-center justify-center" aria-hidden="true">
                  <div className={`w-2/3 border border-white/15 bg-[#282522] ${isPlaque ? 'aspect-[4/3] rounded' : 'aspect-[5/4] rounded-t-[22%]'}`} />
                </div>
              )}
              <span className="mt-2 block font-serif text-base transition-colors group-hover:text-[#f0d89f] day:group-hover:text-[#9a742f] md:text-lg">
                Blank
              </span>
              <span className="day:text-[#5a5248] mt-0.5 block text-xs text-stone-300 md:text-sm" aria-hidden="true">
                No inscriptions or decorations
              </span>
            </button>
            {templates.map((template) => {
              const isSelected = activeTemplateId === template.id;
              const preview = template.preview ??
                (productId === '2350' ? urnTemplatePreviews[template.id] : undefined);
              return (
              <button
                key={template.id}
                type="button"
                disabled={isPending}
                aria-pressed={isSelected}
                onClick={() => finish(template)}
                className={`group relative cursor-pointer rounded-xl border p-2.5 text-left transition-all duration-250 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#cfac6c] ${
                  isSelected
                    ? 'border-[#c49a45] bg-[#161412] ring-1 ring-[#c49a45] day:border-[#9a742f] day:bg-white day:shadow-[0_8px_20px_rgba(154,116,47,0.14)] day:ring-1 day:ring-[#9a742f]'
                    : 'border-white/15 bg-[#161412] hover:border-[#cfac6c] hover:shadow-lg day:border-[#dfd7ca] day:bg-white day:hover:border-[#9a742f] day:hover:shadow-[0_10px_24px_rgba(40,30,20,0.09)]'
                }`}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-3.5 right-3.5 z-10 flex size-6 items-center justify-center rounded-full bg-[#c49a45] text-[#121110] shadow-sm day:bg-[#9a742f] day:text-white"
                  >
                    <CheckIcon className="size-3.5 stroke-[2.5]" />
                  </span>
                )}
                {preview ? (
                  <div className="relative aspect-[16/11] overflow-hidden rounded-lg">
                    <Image
                      src={getPreviewSrc(preview)}
                      alt=""
                      fill
                      unoptimized
                      className="object-contain"
                    />
                    {(template.id === 'photo-plaque' ||
                      template.id === 'photo-tribute') && (
                      <PhotoIcon
                        aria-hidden="true"
                        className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-dashed border-current p-1 ${
                          template.id === 'photo-tribute'
                            ? `${
                                preview.includes('-monument-')
                                  ? 'top-[37%] size-[8%]'
                                  : 'top-[39%] size-[12%]'
                              } ${photoPreviewColours[preview] ?? 'text-white/90'}`
                            : `top-[44%] size-[14%] ${photoPreviewColours[preview] ?? 'text-white'}`
                        }`}
                      />
                    )}
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    className={`relative mx-auto overflow-hidden border border-white/15 bg-[#282522] text-[#e2c998] ${isPlaque ? 'aspect-[4/3] rounded' : 'aspect-[5/4] rounded-t-[22%]'}`}
                  >
                    {template.lines.map(([field, x, y, size]) => (
                      <span
                        key={field}
                        className="absolute -translate-x-1/2 -translate-y-1/2 font-serif whitespace-nowrap"
                        style={{
                          left: `${50 + 100 * x}%`,
                          top: `${50 - 100 * y}%`,
                          fontSize: `clamp(7px, ${size * 30}vw, ${size * 215}px)`,
                        }}
                      >
                        {previewTemplateLine(field)}
                      </span>
                    ))}
                    {template.photos.map(([x, y]) => (
                      <PhotoIcon
                        key={`${x},${y}`}
                        className="absolute size-[16%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-dashed border-current p-0.5"
                        style={{
                          left: `${50 + 100 * x}%`,
                          top: `${50 - 100 * y}%`,
                        }}
                      />
                    ))}
                    <Image
                      src={templateMotifPath}
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                      className="absolute size-[13%] -translate-x-1/2 -translate-y-1/2 object-contain invert"
                      style={{
                        left: `${50 + 100 * template.motif[0]}%`,
                        top: `${50 - 100 * template.motif[1]}%`,
                      }}
                    />
                  </div>
                )}
                <span className="mt-2 block font-serif text-base transition-colors group-hover:text-[#f0d89f] day:group-hover:text-[#9a742f] md:text-lg">
                  {template.name}
                </span>
                {template.detail && (
                  <span
                    className="day:text-[#5a5248] mt-0.5 block text-xs text-stone-300 md:text-sm"
                    aria-hidden="true"
                  >
                    {template.detail}
                  </span>
                )}
              </button>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
