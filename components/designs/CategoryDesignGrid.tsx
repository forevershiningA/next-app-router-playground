'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { getDesignThumbnail } from '#/lib/design-studio-images';
import Link from 'next/link';
import { ChevronRightIcon } from '@heroicons/react/24/outline';

export interface CategoryGridDesign {
  id: string;
  productSlug: string;
  category: string;
  slug: string;
  title: string;
  shapeLabel: string | null;
  inscriptionCount: number;
  hasPhoto: boolean;
  hasAdditions: boolean;
  motifs: string[];
}

export default function CategoryDesignGrid({
  designs,
  categoryTitle,
  productKind,
  productShortName,
  productFinish,
}: {
  designs: CategoryGridDesign[];
  categoryTitle: string;
  productKind: string;
  productShortName: string;
  productFinish: string;
}) {
  const [selectedShape, setSelectedShape] = useState<string>('all');

  const shapeOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const d of designs) {
      if (d.shapeLabel) {
        counts.set(d.shapeLabel, (counts.get(d.shapeLabel) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [designs]);

  const filteredDesigns = useMemo(() => {
    if (selectedShape === 'all') return designs;
    return designs.filter((d) => d.shapeLabel === selectedShape);
  }, [designs, selectedShape]);

  return (
    <>
      {shapeOptions.length >= 2 && (
        <div
          role="group"
          aria-label="Filter designs by shape"
          className="mb-6 flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={selectedShape === 'all'}
            onClick={() => setSelectedShape('all')}
            className={`min-h-10 rounded-sm border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cfac6c] ${
              selectedShape === 'all'
                ? 'day:border-[#1d1a17] day:bg-[#1d1a17] day:text-white border-[#cfac6c] bg-[#cfac6c] font-semibold text-[#14120e]'
                : 'day:border-[#d5c9b7] day:bg-white day:text-[#5c544a] day:hover:border-[#8a651f] border-white/15 bg-white/5 text-white/75 hover:border-[#cfac6c] hover:text-white'
            }`}
          >
            All shapes ({designs.length})
          </button>
          {shapeOptions.map(([shape, count]) => (
            <button
              key={shape}
              type="button"
              aria-pressed={selectedShape === shape}
              onClick={() => setSelectedShape(shape)}
              className={`min-h-10 rounded-sm border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cfac6c] ${
                selectedShape === shape
                  ? 'day:border-[#1d1a17] day:bg-[#1d1a17] day:text-white border-[#cfac6c] bg-[#cfac6c] font-semibold text-[#14120e]'
                  : 'day:border-[#d5c9b7] day:bg-white day:text-[#5c544a] day:hover:border-[#8a651f] border-white/15 bg-white/5 text-white/75 hover:border-[#cfac6c] hover:text-white'
              }`}
            >
              {shape} ({count})
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredDesigns.map((design, index) => (
          <Link
            key={design.id}
            href={`/designs/${design.productSlug}/${design.category}/${design.slug}`}
            className="group day:border-[#e4ddd2] day:bg-white day:shadow-sm day:hover:shadow-md flex h-full flex-col overflow-hidden rounded-sm border border-white/10 bg-[#141311] transition-all duration-300 hover:border-[#cfac6c]/60"
          >
            <div className="day:border-[#e8e2d7] day:bg-[#f6f3ed] relative aspect-[4/3] overflow-hidden border-b border-white/10 bg-[#0e0d0c]">
              <Image
                src={getDesignThumbnail(design.id)}
                alt={`${design.title} ${categoryTitle.toLowerCase()} ${productKind} design preview`}
                fill
                priority={index < 3}
                className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              />
              <div className="day:border-[#d0c2ad] day:bg-[#e8e0d1]/90 day:text-[#74551d] absolute top-3 right-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-white/80 backdrop-blur-sm">
                {design.inscriptionCount}{' '}
                {design.inscriptionCount === 1 ? 'inscription' : 'inscriptions'}
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="mb-2">
                <span className="day:text-[#8a651f] text-[11px] font-semibold tracking-wider text-[#cfac6c] uppercase">
                  {productShortName}
                </span>
                <h3 className="day:text-[#1d1a17] day:group-hover:text-[#8a651f] mt-1 font-serif text-lg font-normal text-white transition-colors group-hover:text-[#e6cb8b]">
                  {design.title}
                </h3>
              </div>
              <p className="day:text-[#5c544a] mb-4 flex-1 text-xs leading-relaxed text-[#c3bbb0]">
                {[
                  productFinish,
                  design.hasPhoto && 'Photo layout',
                  design.hasAdditions && 'Includes accessories',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>

              {design.motifs.length > 0 && (
                <div className="day:border-[#ebe5da] mb-4 flex flex-wrap gap-1 border-t border-white/5 pt-3">
                  {design.motifs.map((motif) => (
                    <span
                      key={motif}
                      className="day:bg-[#f1ece2] day:text-[#5c544a] rounded px-2 py-0.5 text-[10px] text-white/60"
                    >
                      {motif}
                    </span>
                  ))}
                </div>
              )}

              <div className="day:border-[#ebe5da] mt-auto flex items-center justify-between border-t border-white/10 pt-4">
                <span className="day:text-[#756c62] text-xs text-white/50">
                  Personalize in 3D
                </span>
                <span className="day:text-[#8a651f] inline-flex items-center text-xs font-semibold tracking-wider text-[#cfac6c] uppercase transition-transform group-hover:translate-x-1">
                  Customize
                  <ChevronRightIcon
                    className="ml-1 h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
