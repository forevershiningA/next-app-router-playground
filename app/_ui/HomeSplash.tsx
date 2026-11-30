import Link from 'next/link';
import HomeHeroVideos from './HomeHeroVideos';
import { SparklesIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import MemorialPublicHeader from '#/components/MemorialPublicHeader';

export default function HomeSplash() {
  return (
    <>
      <a
        href="#home-heading"
        className="fixed top-4 left-4 z-[10001] -translate-y-24 rounded-md bg-[#cfac6c] px-4 py-2 font-semibold text-slate-950 transition-transform focus:translate-y-0"
      >
        Skip to main content
      </a>

      <MemorialPublicHeader />

      {/* Hero Section */}
      <div
        className="day:border-[#bdb4a6] day:bg-none day:bg-[#f1ede3] relative flex flex-col overflow-hidden border-b border-[#cfac6c]/20 bg-[#100d09]"
        role="banner"
      >
        <div
          id="how-it-works"
          className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-24 px-4 pt-10 pb-14 sm:px-6 sm:pt-12 sm:pb-16 lg:px-8 lg:pb-20"
        >
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
            <div className="flex max-w-xl flex-col items-start text-left">
              {/* Category / Craftsmanship pill */}
              <span className="day:border-[#d0c2ad] day:bg-[#e8e0d1] day:text-[#74551d] mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#cfac6c]/40 bg-[#cfac6c]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#e6cb8b] uppercase">
                <SparklesIcon className="size-3.5" />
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
                3D, see the price update as you make changes, and save or share
                it when you’re ready.
              </p>

              {/* Dual Action CTAs */}
              <div className="relative z-20 mt-8 flex w-full flex-col gap-3 sm:flex-row sm:items-center">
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

            {/* Right Column: Hero Visual Container */}
            <div className="order-first lg:order-none">
              <HomeHeroVideos />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
