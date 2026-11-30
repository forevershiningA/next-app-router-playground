import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, eq } from 'drizzle-orm';
import { getPublicCreatorPublications } from '#/lib/creator-publications';
import { getCreatorPublicationHref } from '#/lib/creator-publication-routes';
import { cache, Suspense } from 'react';
import CreatorDesignStats from './CreatorDesignStats';
import CreatorAvatar from '#/components/designs/CreatorAvatar';
import CreatorPublicationArtwork from '#/components/designs/CreatorPublicationArtwork';
import {
  creatorProfileHref,
  foreverShiningCreator,
} from '#/lib/design-creators';
import {
  formatSlug,
  getProductSeoInfo,
  getSeoReadyDesigns,
  groupDesignsByProduct,
} from '#/lib/design-seo';
import type { SavedDesignMetadata } from '#/lib/saved-designs-data';

const featuredDesignIds = [
  '1578016189116', // Traditional headstone
  '1761612678654', // Bronze plaque
  '1747889661821', // Laser-etched monument
  '1666246500829', // Full colour plaque
];

function CreatorDesignSection({
  id,
  title,
  designs,
}: {
  id: string;
  title: string;
  designs: SavedDesignMetadata[];
}) {
  if (designs.length === 0) return null;

  return (
    <section className="mt-10" aria-labelledby={id}>
      <h2 id={id} className="font-serif text-3xl">
        {title}
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 @min-[40rem]/creator:grid-cols-4 @min-[40rem]/creator:gap-4">
        {designs.map((design) => (
          <li key={design.id}>
            <Link
              href={`/designs/${design.productSlug}/${design.category}/${design.slug}`}
              className="group day:border-[#e4ddd2] day:bg-white flex h-full flex-col overflow-hidden rounded-sm border border-white/10 bg-[#141311] hover:border-[#cfac6c]/60"
            >
              <div className="day:bg-[#f6f3ed] relative aspect-[4/3] bg-[#0e0d0c]">
                <Image
                  src={`/screenshots/v2026-3d/${design.id}_small.png`}
                  alt=""
                  fill
                  sizes="(min-width: 1360px) 212px, (min-width: 1104px) calc((100vw - 512px) / 4), (min-width: 768px) calc((100vw - 476px) / 2), (min-width: 680px) calc((100vw - 88px) / 4), calc((100vw - 52px) / 2)"
                  className="object-contain p-2 sm:p-3"
                />
              </div>
              <div className="p-3">
                <p className="day:text-[#78541c] text-xs text-[#cfac6c]">
                  {getProductSeoInfo(design.productSlug).shortName}
                </p>
                <h3 className="mt-1 font-serif text-base wrap-break-word group-hover:underline">
                  {formatSlug(design.slug)}
                </h3>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const getCreator = cache(async (slug: string) => {
  if (slug === foreverShiningCreator.slug) return foreverShiningCreator;
  if (slug.length > 60 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;

  const { accounts, creatorProfiles, db } = await import('#/lib/db/index');
  const [profile] = await db
    .select({
      slug: creatorProfiles.slug,
      displayName: creatorProfiles.displayName,
      country: creatorProfiles.country,
      languages: creatorProfiles.languages,
      specialties: creatorProfiles.specialties,
      bio: creatorProfiles.bio,
      avatar: creatorProfiles.avatar,
    })
    .from(creatorProfiles)
    .innerJoin(accounts, eq(accounts.id, creatorProfiles.accountId))
    .where(
      and(
        eq(creatorProfiles.slug, slug),
        eq(creatorProfiles.published, true),
        eq(accounts.status, 'active'),
      ),
    )
    .limit(1);
  return profile ?? null;
});

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const creator = await getCreator((await params).slug);
  if (!creator) notFound();
  return {
    title: `${creator.displayName} | Memorial Design Creator`,
    description:
      creator.bio ||
      `Memorial design creator profile for ${creator.displayName}.`,
    alternates: { canonical: creatorProfileHref(creator.slug) },
    robots: {
      index: creator.slug === foreverShiningCreator.slug,
      follow: true,
    },
  };
}

export default async function CreatorPage({ params }: Props) {
  const creator = await getCreator((await params).slug);
  if (!creator) notFound();

  const studio = creator.slug === foreverShiningCreator.slug;
  const publications = await getPublicCreatorPublications({
    creatorSlug: creator.slug,
  });
  const designs = studio ? getSeoReadyDesigns() : [];
  const collections = groupDesignsByProduct(designs);
  const latestDesigns = [...designs]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 4);
  const featuredDesigns = featuredDesignIds.flatMap((id) => {
    const design = designs.find((entry) => entry.id === id);
    return design ? [design] : [];
  });
  const details = [
    ['Based in', creator.country],
    ['Inscription languages', creator.languages],
    ['Styles and traditions', creator.specialties],
  ].filter(([, value]) => value);

  return (
    <main className="day:bg-[#f8f6f0] day:text-[#1d1a17] min-h-screen bg-[#0d0c0b] px-5 pt-20 pb-10 text-white md:px-8 md:py-12">
      <div className="@container/creator mx-auto max-w-4xl">
        <Link href="/designs" className="text-sm underline underline-offset-4">
          Back to Memorial Designs
        </Link>
        <header className="day:border-[#dcd3c4] mt-8 border-b border-white/15 pb-8">
          <p className="day:text-[#78541c] text-sm font-medium text-[#cfac6c]">
            {studio ? 'Design studio' : 'Memorial design creator'}
          </p>
          <h1 className="mt-2 flex items-center gap-3 font-serif text-4xl @min-[40rem]/creator:text-6xl">
            {creator.avatar && <CreatorAvatar src={creator.avatar} size={48} />}
            <span className="min-w-0 break-words">{creator.displayName}</span>
          </h1>
          {creator.bio && (
            <p className="day:text-stone-700 mt-5 max-w-2xl leading-relaxed break-words whitespace-pre-line text-stone-300">
              {creator.bio}
            </p>
          )}
          {details.length > 0 && (
            <dl className="mt-6 grid gap-x-8 gap-y-4 @min-[32rem]/creator:grid-cols-2">
              {details.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="day:text-stone-600 text-sm text-stone-400">
                    {label}
                  </dt>
                  <dd className="break-words">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </header>
        <section className="mt-8" aria-labelledby="creator-activity">
          <h2 id="creator-activity" className="font-serif text-3xl">
            Design activity
          </h2>
          <Suspense
            fallback={<p className="mt-3 text-sm">Loading design activity…</p>}
          >
            <CreatorDesignStats creatorSlug={creator.slug} />
          </Suspense>
        </section>
        <CreatorDesignSection
          id="latest-designs"
          title="Latest designs"
          designs={latestDesigns}
        />
        <CreatorDesignSection
          id="featured-designs"
          title="Featured designs"
          designs={featuredDesigns}
        />
        {publications.length > 0 && (
          <section className="mt-10" aria-labelledby="creator-publications">
            <h2 id="creator-publications" className="font-serif text-3xl">
              Published designs
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 @min-[40rem]/creator:grid-cols-4 @min-[40rem]/creator:gap-4">
              {publications.map((publication) => (
                <li
                  key={publication.id}
                  className="day:border-[#e4ddd2] day:bg-white overflow-hidden rounded-sm border border-white/10 bg-[#141311]"
                >
                  <Link
                    href={getCreatorPublicationHref(publication)}
                    className="group block"
                  >
                    <CreatorPublicationArtwork preview={publication.preview} />
                    <h3 className="p-3 font-serif text-base wrap-break-word group-hover:underline">
                      {publication.title}
                    </h3>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {(studio || publications.length === 0) && (
          <section className="mt-8" aria-labelledby="creator-collections">
            <h2 id="creator-collections" className="font-serif text-3xl">
              {studio ? 'Design collections' : 'Published designs'}
            </h2>
            {studio ? (
              <>
                <p className="day:text-stone-700 mt-2 text-stone-300">
                  {designs.length.toLocaleString('en-AU')} published memorial
                  designs.
                </p>
                <ul className="mt-4 grid gap-x-8 @min-[32rem]/creator:grid-cols-2">
                  {collections.map(([product, items]) => (
                    <li
                      key={product}
                      className="day:border-[#dcd3c4] border-b border-white/15"
                    >
                      <Link
                        className="flex items-center justify-between gap-4 py-3 hover:underline"
                        href={`/designs/${product}`}
                      >
                        <span>{getProductSeoInfo(product).name}</span>
                        <span className="day:text-stone-600 shrink-0 text-sm text-stone-300">
                          {items.length}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="day:text-stone-700 mt-2 text-stone-300">
                No published designs yet.
              </p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
