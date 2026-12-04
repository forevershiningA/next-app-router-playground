import Image from 'next/image';
import Link from 'next/link';
import { formatSlug, getCategoryTitle } from '#/lib/design-seo';
import {
  getDesignUrl,
  type SavedDesignMetadata,
} from '#/lib/saved-designs-data';

export default function SimilarDesigns({
  designs,
}: {
  designs: SavedDesignMetadata[];
}) {
  if (!designs.length) return null;

  return (
    <section aria-labelledby="similar-designs" className="mt-10">
      <h2
        id="similar-designs"
        className="mb-6 font-serif text-2xl font-light text-inherit"
      >
        Similar Designs To Compare
      </h2>
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {designs.slice(0, 6).map((design) => (
          <li key={design.id}>
            <Link
              href={getDesignUrl(design)}
              className="group block h-full overflow-hidden rounded-lg border border-stone-200 bg-white text-stone-900 transition-shadow hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] bg-stone-100">
                <Image
                  src={`/screenshots/v2026-3d/${design.id}_small.png`}
                  alt={`${design.shapeName ? `${formatSlug(design.shapeName)} ` : ''}${design.title} memorial preview`}
                  fill
                  sizes="(min-width: 1280px) 300px, (min-width: 768px) 35vw, 50vw"
                  className="object-contain p-2"
                />
              </div>
              <div className="p-3">
                <h3 className="text-sm group-hover:underline">
                  {design.shapeName ? `${formatSlug(design.shapeName)} · ` : ''}
                  {design.title}
                </h3>
                <p className="mt-1 text-xs text-stone-600">
                  {getCategoryTitle(design.category)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
