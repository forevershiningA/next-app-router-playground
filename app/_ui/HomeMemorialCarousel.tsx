'use client';

import { useEffect, useState, type ReactElement } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const controlClass =
  'pointer-events-auto grid size-11 place-items-center rounded-full border border-white/60 bg-[#171410] text-white shadow-md hover:bg-[#342e26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cfac6c]';

export default function HomeMemorialCarousel({ slides }: { slides: ReactElement[] }) {
  const [active, setActive] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const total = slides.length;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateRotation = () => setAutoRotate(!preference.matches);
    updateRotation();
    preference.addEventListener('change', updateRotation);
    return () => preference.removeEventListener('change', updateRotation);
  }, []);

  useEffect(() => {
    if (!autoRotate || total < 2) return;

    const timer = window.setTimeout(
      () => setActive((index) => (index + 1) % total),
      10_000,
    );
    return () => window.clearTimeout(timer);
  }, [active, autoRotate, total]);

  if (!total) return null;

  return (
    <section
      aria-label="Memorial styles"
      aria-roledescription="carousel"
      className="relative isolate min-w-0"
    >
      <div className="grid" aria-live={autoRotate ? 'off' : 'polite'}>
        {slides.map((slide, index) => (
          <div
            key={slide.key}
            className={`col-start-1 row-start-1 min-w-0 ${index === active ? '' : 'invisible'}`}
            inert={index !== active}
          >
            {slide}
          </div>
        ))}
      </div>
      {total > 1 && (
        <div className="pointer-events-none absolute inset-x-5 top-5 z-10 flex aspect-[4/3] items-center justify-between px-2">
          <button
            type="button"
            onClick={() => setActive((index) => (index + total - 1) % total)}
            aria-label="Previous memorial"
            className={controlClass}
          >
            <ChevronLeftIcon className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setActive((index) => (index + 1) % total)}
            aria-label="Next memorial"
            className={controlClass}
          >
            <ChevronRightIcon className="size-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
