import Link from 'next/link';
import { SparklesIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { data } from '#/app/_internal/_data';
import galleryCategories from '#/app/_internal/home-gallery.json';
import MemorialFlagshipCard from '#/components/MemorialFlagshipCard';
import { CATEGORY_DETAILS, PRODUCT_BADGES } from '#/lib/memorial-category-details';
import {
  formatSamplePrice,
  memorialTypePages,
  productDesignerUrl,
  publicProductName,
} from '#/lib/memorial-product-pages';
import { getProductPriceSamples } from '#/lib/server/product-pricing';
import HomeMemorialCarousel from './HomeMemorialCarousel';

const flagshipProducts = Object.values(memorialTypePages).flatMap(({ slug }) => {
  const { flagshipProductId, flagshipBadge } = CATEGORY_DETAILS[slug];
  const product = data.products.find(({ id }) => id === flagshipProductId);
  return product ? [{ product, badge: flagshipBadge }] : [];
});

const galleryImage = galleryCategories.find(({ id }) => id === 'headstones')?.images[0];
export default async function HomeSplash() {
  const prices = await getProductPriceSamples(
    flagshipProducts.map(({ product }) => product.id),
  );
  const slides = flagshipProducts.map(({ product, badge }, index) => (
    <MemorialFlagshipCard
      key={product.id}
      href={productDesignerUrl(product.id)}
      name={publicProductName(product.name)}
      src={`/webp/products/${product.image}`}
      badge={badge}
      description={PRODUCT_BADGES[product.id]?.highlight}
      price={formatSamplePrice(prices[product.id])}
      priority={index === 0}
    />
  ));
  if (galleryImage) {
    slides.push(
      <MemorialFlagshipCard
        key="gallery"
        href="/memorials/gallery"
        name="Memorial Gallery"
        src={galleryImage.src}
        actionLabel="Browse Memorial Gallery"
      />,
    );
  }
  return (
    <section
      aria-labelledby="home-heading"
      className="day:border-[#bdb4a6] day:bg-none day:bg-[#f1ede3] relative flex flex-col overflow-hidden border-b border-[#cfac6c]/20 bg-[#100d09]"
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16 lg:px-8 lg:pb-20">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
          <div className="flex max-w-xl flex-col items-start text-left">
            {/* Category / Craftsmanship pill */}
            <span className="day:border-[#d0c2ad] day:bg-[#e8e0d1] day:text-[#74551d] mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#cfac6c]/40 bg-[#cfac6c]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#e6cb8b] uppercase">
              <SparklesIcon className="size-3.5" aria-hidden="true" />
              Handcrafted Precision · 3D Online Studio
            </span>

            <h1
              id="home-heading"
              className="day:text-[#1d1a17] !mb-0 scroll-mt-24 !pb-0 font-serif text-[2.25rem] leading-[1.10] tracking-[-0.025em] text-[#f4eee4] sm:text-[2.85rem] lg:text-5xl lg:leading-[1.08]"
            >
              Design a Custom Headstone
              <br className="hidden lg:block" /> or Memorial Plaque
            </h1>

            <p className="day:text-[#5c544a] mt-5 max-w-lg text-base leading-7 text-pretty text-[#bdb3a5] sm:text-lg sm:leading-8">
              Choose the stone, shape, and inscription. Preview your design in
              3D, see the price update as you make changes, and save or share it
              when you’re ready.
            </p>

            {/* Dual Action CTAs */}
            <div className="relative z-20 mt-7 flex w-full flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
              <Link
                href="/select-product"
                prefetch={false}
                className="day:bg-[#1d1a17] day:text-white day:hover:bg-[#342e26] inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-[#cfac6c] px-6 py-3 text-center text-sm font-semibold tracking-[0.015em] text-[#1d1a17] shadow-sm transition-all hover:bg-[#e0c48c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6f511c]"
                aria-label="Design your memorial in 3D"
              >
                <span>Start Designing in 3D</span>
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/designs"
                className="day:border-[#b8ad9e] day:hover:bg-[#e4ddcf] inline-flex min-h-12 items-center justify-center rounded-sm border border-white/20 bg-white px-5 py-3 text-center text-sm font-medium text-[#1d1a17] transition-colors hover:bg-[#f1ede3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6f511c]"
              >
                Browse Ready Designs
              </Link>
            </div>
          </div>

          <HomeMemorialCarousel slides={slides} />
        </div>
      </div>
    </section>
  );
}
