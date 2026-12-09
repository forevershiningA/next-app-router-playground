import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronRightIcon } from '@heroicons/react/24/outline';
import { ThemeToggle } from '#/components/theme/ThemeToggle';

export const designDetailPageClass =
  'day:bg-[#f8f6f0] day:text-[#1d1a17] min-h-screen bg-[#0d0c0b] text-white md:ml-[400px]';
export const designDetailActionClass =
  'inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-[#cfac6c] px-6 py-3 text-sm font-medium text-[#14120e] transition-colors hover:bg-[#e0c48c] disabled:cursor-not-allowed disabled:opacity-50 day:bg-[#1d1a17] day:text-white day:hover:bg-[#342e26] sm:w-auto';

export function DesignDetailImage({
  src,
  title,
  view = '3D preview',
}: {
  src: string;
  title: string;
  view?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${title} — ${view}`}
      className="h-auto max-h-[34vh] w-auto max-w-full object-contain sm:max-h-[45vh]"
      loading="eager"
    />
  );
}

export default function DesignDetailHeader({
  title,
  breadcrumbTitle = title,
  links,
  subtitle,
  credit,
  preview,
  actions,
  imageHref,
  status,
  summary,
  features,
}: {
  title: string;
  breadcrumbTitle?: string;
  links: { href: string; title: string }[];
  subtitle?: string;
  credit: ReactNode;
  preview: ReactNode;
  actions: ReactNode;
  imageHref?: string;
  status?: string | null;
  summary?: string;
  features?: string[];
}) {
  const parent = links.at(-1);
  return (
    <header className="day:border-[#e2dad0] relative z-10 border-b border-white/10">
      <div className="container mx-auto max-w-7xl px-4 pt-14 pb-4 md:px-8 md:py-8">
        <div className="mb-4 flex items-center justify-between gap-4 md:mb-7">
          <nav
            className="hidden min-w-0 items-center gap-2 text-sm text-[#a89d8d] md:flex"
            aria-label="Breadcrumb"
          >
            {links.map((link) => (
              <div key={link.href} className="flex shrink-0 items-center gap-2">
                <Link
                  href={link.href}
                  className="day:hover:text-[#1d1a17] font-light tracking-wide transition-colors hover:text-[#cfac6c]"
                >
                  {link.title}
                </Link>
                <ChevronRightIcon
                  aria-hidden="true"
                  className="size-4 shrink-0"
                />
              </div>
            ))}
            <span
              aria-current="page"
              className="day:text-[#1d1a17] truncate font-medium tracking-wide text-[#c0b39f]"
            >
              {breadcrumbTitle}
            </span>
          </nav>
          <div className="ml-auto">
            <ThemeToggle inline />
          </div>
        </div>
        {parent && (
          <nav
            className="mb-4 flex items-center gap-2 text-sm text-stone-500 md:hidden"
            aria-label="Breadcrumb"
          >
            <Link
              href={parent.href}
              className="day:hover:text-[#1d1a17] font-light transition-colors hover:text-[#cfac6c]"
            >
              <ChevronRightIcon
                aria-hidden="true"
                className="inline size-4 rotate-180"
              />
              <span className="ml-1">Back to {parent.title}</span>
            </Link>
          </nav>
        )}
        <section aria-labelledby="design-title" className="mx-auto max-w-4xl">
          <h1
            id="design-title"
            className="day:text-[#1d1a17] font-serif text-3xl font-light tracking-tight wrap-break-word text-white md:text-5xl"
          >
            {title}
          </h1>
          {subtitle && (
            <p className="day:text-[#625a51] mt-3 text-base font-light text-[#c3bbb0] md:text-lg">
              {subtitle}
            </p>
          )}
          <p className="day:text-[#625a51] mt-2 text-sm text-[#c3bbb0]">
            {credit}
          </p>
          <div className="day:border-[#e4ddd2] mt-5 flex items-center justify-center rounded-sm border border-white/10 bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f3f0e8_48%,#e6e1d7_100%)] px-4 py-5 md:px-8">
            {preview}
          </div>
          <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            {actions}
            {imageHref && (
              <a
                href={imageHref}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 text-sm underline underline-offset-4"
              >
                View full-size design
              </a>
            )}
          </div>
          {status && (
            <p
              className="day:text-[#625a51] mt-2 text-sm text-white/70"
              role="status"
            >
              {status}
            </p>
          )}
          {summary && (
            <p className="day:text-[#625a51] mt-6 max-w-3xl text-sm leading-relaxed font-light text-[#c3bbb0] md:text-base">
              {summary}
            </p>
          )}
          {features && features.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {features.map((feature) => (
                <li
                  key={feature}
                  className="day:border-[#e4ddd2] day:bg-white day:text-[#625a51] rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/80 md:text-sm"
                >
                  {feature}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </header>
  );
}
