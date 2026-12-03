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
import Image, { type StaticImageData } from 'next/image';
import traditionalBlankPreview from './template-previews/traditional-blank.webp';
import onePersonPreview from './template-previews/traditional-one-person.webp';
import twoPeoplePreview from './template-previews/traditional-two-people.webp';
import familyPreview from './template-previews/traditional-family.webp';
import traditionalPhotoPreview from './template-previews/traditional-photo.webp';
import traditionalFloralPreview from './template-previews/traditional-floral.webp';
import traditionalMonumentBlankPreview from './template-previews/traditional-monument-blank.webp';
import traditionalMonumentOnePersonPreview from './template-previews/traditional-monument-one-person.webp';
import traditionalMonumentTwoPeoplePreview from './template-previews/traditional-monument-two-people.webp';
import traditionalMonumentFamilyPreview from './template-previews/traditional-monument-family.webp';
import traditionalMonumentPhotoPreview from './template-previews/traditional-monument-photo.webp';
import traditionalMonumentFloralPreview from './template-previews/traditional-monument-floral.webp';
import laserBlankPreview from './template-previews/laser-blank.webp';
import laserOnePersonPreview from './template-previews/laser-one-person.webp';
import laserTwoPeoplePreview from './template-previews/laser-two-people.webp';
import laserFamilyPreview from './template-previews/laser-family.webp';
import laserPhotoPreview from './template-previews/laser-photo.webp';
import laserFloralPreview from './template-previews/laser-floral.webp';
import laserMiniBlankPreview from './template-previews/laser-mini-blank.webp';
import laserMiniOnePersonPreview from './template-previews/laser-mini-one-person.webp';
import laserMiniTwoPeoplePreview from './template-previews/laser-mini-two-people.webp';
import laserMiniFamilyPreview from './template-previews/laser-mini-family.webp';
import laserMiniPhotoPreview from './template-previews/laser-mini-photo.webp';
import laserMiniFloralPreview from './template-previews/laser-mini-floral.webp';
import laserMonumentBlankPreview from './template-previews/laser-monument-blank.webp';
import laserMonumentOnePersonPreview from './template-previews/laser-monument-one-person.webp';
import laserMonumentTwoPeoplePreview from './template-previews/laser-monument-two-people.webp';
import laserMonumentFamilyPreview from './template-previews/laser-monument-family.webp';
import laserMonumentPhotoPreview from './template-previews/laser-monument-photo.webp';
import laserMonumentFloralPreview from './template-previews/laser-monument-floral.webp';
import lightTransmittingBlankPreview from './template-previews/light-transmitting-blank.webp';
import lightTransmittingOnePersonPreview from './template-previews/light-transmitting-one-person.webp';
import lightTransmittingTwoPeoplePreview from './template-previews/light-transmitting-two-people.webp';
import lightTransmittingFamilyPreview from './template-previews/light-transmitting-family.webp';
import lightTransmittingPhotoPreview from './template-previews/light-transmitting-photo.webp';
import lightTransmittingFloralPreview from './template-previews/light-transmitting-floral.webp';
import lightReflectiveBlankPreview from './template-previews/light-reflective-blank.webp';
import lightReflectiveOnePersonPreview from './template-previews/light-reflective-one-person.webp';
import lightReflectiveTwoPeoplePreview from './template-previews/light-reflective-two-people.webp';
import lightReflectiveFamilyPreview from './template-previews/light-reflective-family.webp';
import lightReflectivePhotoPreview from './template-previews/light-reflective-photo.webp';
import lightReflectiveFloralPreview from './template-previews/light-reflective-floral.webp';
import bronzeBlankPreview from './template-previews/bronze-blank.webp';
import bronzeMemorialPreview from './template-previews/bronze-memorial.webp';
import bronzeDedicationPreview from './template-previews/bronze-dedication.webp';
import bronzePhotoPreview from './template-previews/bronze-photo.webp';
import bronzeCompanionPreview from './template-previews/bronze-companion.webp';
import bronzeFloralPreview from './template-previews/bronze-floral.webp';
import granitePlaqueBlankPreview from './template-previews/granite-plaque-blank.webp';
import granitePlaqueMemorialPreview from './template-previews/granite-plaque-memorial.webp';
import granitePlaqueDedicationPreview from './template-previews/granite-plaque-dedication.webp';
import granitePlaquePhotoPreview from './template-previews/granite-plaque-photo.webp';
import granitePlaqueCompanionPreview from './template-previews/granite-plaque-companion.webp';
import granitePlaqueFloralPreview from './template-previews/granite-plaque-floral.webp';
import colourPlaqueBlankPreview from './template-previews/colour-plaque-blank.webp';
import colourPlaqueMemorialPreview from './template-previews/colour-plaque-memorial.webp';
import colourPlaqueDedicationPreview from './template-previews/colour-plaque-dedication.webp';
import colourPlaquePhotoPreview from './template-previews/colour-plaque-photo.webp';
import colourPlaqueCompanionPreview from './template-previews/colour-plaque-companion.webp';
import colourPlaqueFloralPreview from './template-previews/colour-plaque-floral.webp';
import traditionalPlaqueBlankPreview from './template-previews/traditional-plaque-blank.webp';
import traditionalPlaqueMemorialPreview from './template-previews/traditional-plaque-memorial.webp';
import traditionalPlaqueDedicationPreview from './template-previews/traditional-plaque-dedication.webp';
import traditionalPlaquePhotoPreview from './template-previews/traditional-plaque-photo.webp';
import traditionalPlaqueCompanionPreview from './template-previews/traditional-plaque-companion.webp';
import traditionalPlaqueFloralPreview from './template-previews/traditional-plaque-floral.webp';
import yagPlaqueBlankPreview from './template-previews/yag-plaque-blank.webp';
import yagPlaqueMemorialPreview from './template-previews/yag-plaque-memorial.webp';
import yagPlaqueDedicationPreview from './template-previews/yag-plaque-dedication.webp';
import yagPlaqueCompanionPreview from './template-previews/yag-plaque-companion.webp';
import yagPlaqueFloralPreview from './template-previews/yag-plaque-floral.webp';
import {
  applyDesignerTemplate,
  getDesignTemplates,
  previewTemplateLine,
  templateMotifPath,
} from '#/lib/designer-templates';

const previews = {
  'traditional-one-person': onePersonPreview,
  'traditional-two-people': twoPeoplePreview,
  'traditional-family': familyPreview,
  'traditional-photo': traditionalPhotoPreview,
  'traditional-floral': traditionalFloralPreview,
  'traditional-monument-one-person': traditionalMonumentOnePersonPreview,
  'traditional-monument-two-people': traditionalMonumentTwoPeoplePreview,
  'traditional-monument-family': traditionalMonumentFamilyPreview,
  'traditional-monument-photo': traditionalMonumentPhotoPreview,
  'traditional-monument-floral': traditionalMonumentFloralPreview,
  'laser-one-person': laserOnePersonPreview,
  'laser-two-people': laserTwoPeoplePreview,
  'laser-family': laserFamilyPreview,
  'laser-photo': laserPhotoPreview,
  'laser-floral': laserFloralPreview,
  'laser-mini-one-person': laserMiniOnePersonPreview,
  'laser-mini-two-people': laserMiniTwoPeoplePreview,
  'laser-mini-family': laserMiniFamilyPreview,
  'laser-mini-photo': laserMiniPhotoPreview,
  'laser-mini-floral': laserMiniFloralPreview,
  'laser-monument-one-person': laserMonumentOnePersonPreview,
  'laser-monument-two-people': laserMonumentTwoPeoplePreview,
  'laser-monument-family': laserMonumentFamilyPreview,
  'laser-monument-photo': laserMonumentPhotoPreview,
  'laser-monument-floral': laserMonumentFloralPreview,
  'light-transmitting-one-person': lightTransmittingOnePersonPreview,
  'light-transmitting-two-people': lightTransmittingTwoPeoplePreview,
  'light-transmitting-family': lightTransmittingFamilyPreview,
  'light-transmitting-photo': lightTransmittingPhotoPreview,
  'light-transmitting-floral': lightTransmittingFloralPreview,
  'light-reflective-one-person': lightReflectiveOnePersonPreview,
  'light-reflective-two-people': lightReflectiveTwoPeoplePreview,
  'light-reflective-family': lightReflectiveFamilyPreview,
  'light-reflective-photo': lightReflectivePhotoPreview,
  'light-reflective-floral': lightReflectiveFloralPreview,
  'bronze-memorial': bronzeMemorialPreview,
  'bronze-dedication': bronzeDedicationPreview,
  'bronze-photo': bronzePhotoPreview,
  'bronze-companion': bronzeCompanionPreview,
  'bronze-floral': bronzeFloralPreview,
  'granite-plaque-memorial': granitePlaqueMemorialPreview,
  'granite-plaque-dedication': granitePlaqueDedicationPreview,
  'granite-plaque-photo': granitePlaquePhotoPreview,
  'granite-plaque-companion': granitePlaqueCompanionPreview,
  'granite-plaque-floral': granitePlaqueFloralPreview,
  'colour-plaque-memorial': colourPlaqueMemorialPreview,
  'colour-plaque-dedication': colourPlaqueDedicationPreview,
  'colour-plaque-photo': colourPlaquePhotoPreview,
  'colour-plaque-companion': colourPlaqueCompanionPreview,
  'colour-plaque-floral': colourPlaqueFloralPreview,
  'traditional-plaque-memorial': traditionalPlaqueMemorialPreview,
  'traditional-plaque-dedication': traditionalPlaqueDedicationPreview,
  'traditional-plaque-photo': traditionalPlaquePhotoPreview,
  'traditional-plaque-companion': traditionalPlaqueCompanionPreview,
  'traditional-plaque-floral': traditionalPlaqueFloralPreview,
  'yag-plaque-memorial': yagPlaqueMemorialPreview,
  'yag-plaque-dedication': yagPlaqueDedicationPreview,
  'yag-plaque-companion': yagPlaqueCompanionPreview,
  'yag-plaque-floral': yagPlaqueFloralPreview,
};

const blankPreviews: Record<string, StaticImageData | undefined> = {
  '1': lightTransmittingBlankPreview,
  '4': laserBlankPreview,
  '22': laserMiniBlankPreview,
  '23': lightReflectiveBlankPreview,
  '5': bronzeBlankPreview,
  '30': granitePlaqueBlankPreview,
  '32': colourPlaqueBlankPreview,
  '34': traditionalPlaqueBlankPreview,
  '52': yagPlaqueBlankPreview,
  '100': laserMonumentBlankPreview,
  '101': traditionalMonumentBlankPreview,
  '124': traditionalBlankPreview,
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
                {template.preview ? (
                  <div className="relative aspect-[16/11] overflow-hidden rounded-lg">
                    <Image
                      src={previews[template.preview]}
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
                                template.preview.includes('-monument-')
                                  ? 'top-[37%] size-[8%]'
                                  : 'top-[39%] size-[12%]'
                              } ${photoPreviewColours[template.preview] ?? 'text-white/90'}`
                            : `top-[44%] size-[14%] ${photoPreviewColours[template.preview] ?? 'text-white'}`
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
