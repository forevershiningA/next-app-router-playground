import type { ReactNode } from 'react';
import UnitCurrencySelects from '#/components/designer/navigation/UnitCurrencySelects';
import ProductGalleryThumbnail from '#/components/designer/ProductGalleryThumbnail';

export default function DesignerGalleryHeader({
  title,
  productName,
  fallbackProduct,
  description,
}: {
  title: string;
  productName?: string;
  fallbackProduct?: { name: string; image: string; category: string };
  description: ReactNode;
}) {
  return (
    <div className="day:border-[#dfd7ca] day:bg-[#f5f1e8] relative overflow-hidden border-b border-white/10 bg-[#161412]">
      <div className="relative mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="text-left">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="day:text-[#1a1714] font-serif text-3xl font-normal tracking-tight text-white sm:text-4xl lg:text-[40px] lg:leading-tight">
                {title}
              </h1>
              {productName && (
                <span className="day:text-[#9a742f] font-sans text-xs font-semibold tracking-wider text-[#c49a45] uppercase sm:text-sm">
                  · {productName}
                </span>
              )}
            </div>
            <p className="day:text-[#5a5248] mt-2 max-w-2xl text-xs leading-relaxed text-stone-300 md:text-sm">
              {description}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-4 pt-1 sm:pt-0">
            {fallbackProduct?.image && (
              <div className="hidden sm:block">
                <ProductGalleryThumbnail product={fallbackProduct} />
              </div>
            )}
            <UnitCurrencySelects className="justify-start sm:justify-end" />
          </div>
        </div>
      </div>
    </div>
  );
}
