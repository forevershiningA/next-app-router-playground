import Link from 'next/link';
import HomeFooter from '#/app/_ui/HomeFooter';
import MemorialPublicHeader from '#/components/MemorialPublicHeader';
import DefaultCemeteryButton, { CemeterySizeLink } from '#/components/DefaultCemeteryButton';
import { getDesignerProductStepHref } from '#/lib/designer-product-routes';
import type { Metadata } from 'next';
import { cemeteryRegions, cemeteryRequirementsPath, cemeteryReviewPath } from '#/lib/cemetery-requirements';

export const metadata: Metadata = {
  title: 'Cemetery Headstone Requirements in the USA, Canada & Australia',
  description: 'See published headstone and plaque dimensions by cemetery and section. Request a plot-specific review before ordering.',
  alternates: { canonical: cemeteryRequirementsPath },
};

const linkClass = 'day:text-[#74551d] font-medium text-[#ecd39b] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4';

export default function CemeteryRegulationsGuide() {
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-white focus:px-4 focus:py-2 focus:text-black">
        Skip to main content
      </a>
      <MemorialPublicHeader activeType="guide" />
      <main id="main-content" className="day:bg-[#f7f4ee] day:text-[#1d1a17] min-h-screen bg-[#0c0b0a] text-white">
        <section className="day:border-[#bdb4a6] day:bg-[#eee9df] day:bg-none border-b border-white/10 bg-gradient-to-b from-[#171614] to-[#0f0e0c]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-x-3 text-sm">
            <Link href="/" className={linkClass}>Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/memorials" className={linkClass}>Memorials</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Cemetery Requirements</span>
          </nav>
          <h1 className="max-w-3xl font-serif text-3xl font-light tracking-tight sm:text-5xl">
            Cemetery Requirements for Headstones and Plaques
          </h1>
          <p className="day:text-[#625a51] mt-4 max-w-2xl leading-relaxed text-[#c3bbb0] sm:text-lg">
            Find published sizes by cemetery and memorial type. Send us the cemetery name
            and, if you have them, the section and plot number. We’ll confirm the rules for
            your site and help prepare the drawing for cemetery approval.
          </p>
          <nav aria-label="Countries" className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            {cemeteryRegions.map(({ id, name }) => (
              <a key={id} href={`#${id}`} className="day:border-[#b8ad9e] day:text-[#1d1a17] day:hover:bg-white rounded-sm border border-white/35 px-4 py-2 text-sm font-medium hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2">{name}</a>
            ))}
          </nav>
        </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16">
          {cemeteryRegions.map(({ id, name, cemeteries }) => (
            <section key={id} aria-labelledby={id} className="mt-12">
              <h2 id={id} className="scroll-mt-8 font-serif text-3xl">{name}</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {cemeteries.map(({ id, name, location, sizes, details, source, sourceLabel }) => (
                  <article id={id} key={id} className="day:border-[#e4ddd2] day:bg-white day:shadow-sm flex scroll-mt-8 flex-col rounded-sm border border-white/10 bg-[#171717] p-5 sm:p-6">
                    <h3 className="font-serif text-xl">{name}</h3>
                    <p className="day:text-neutral-600 mt-1 text-sm text-neutral-400">{location}</p>
                    <dl className="day:border-[#e4ddd2] my-3 space-y-3 border-y border-white/15 py-3">
                      {sizes.map(({ label, value, dimensions, presetId }) => {
                        const productId = dimensions?.product === 'upright' ? '124'
                          : dimensions?.product === 'bronze-plaque' ? '5' : '34';
                        const href = dimensions && presetId
                          ? `${getDesignerProductStepHref('select-size', productId)}?${new URLSearchParams({ cemetery: id, cemeterySize: presetId })}`
                          : undefined;
                        return (
                          <div key={label}>
                            <dt className="day:text-neutral-700 text-sm text-neutral-300">{label}</dt>
                            <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold tabular-nums">{value}</span>
                              <div className="flex items-center gap-2">
                                {!href && <span className="day:text-neutral-600 text-xs text-neutral-400">Reference only</span>}
                                <CemeterySizeLink href={href} label={label} />
                              </div>
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                    <p className="day:text-neutral-700 mt-3 mb-4 leading-relaxed text-neutral-300">{details}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                      <a href={source} rel="nofollow" className={linkClass}>{sourceLabel}</a>
                      <DefaultCemeteryButton cemeteryId={id} />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}

          <section aria-labelledby="before-you-order" className="day:border-neutral-200 mt-12 border-t border-white/15 pt-8">
            <h2 id="before-you-order" className="font-serif text-3xl">Let Us Check Your Plot</h2>
            <p className="day:text-neutral-700 mt-4 max-w-2xl leading-relaxed text-neutral-300">
              Share the cemetery name, any plot details you have and a link to your saved design
              if you’ve started one. Our team checks the permitted dimensions, material,
              inscription, base and installation requirements with the cemetery. We can then
              prepare a dimensioned drawing for its approval before manufacture.
            </p>
            <Link href={cemeteryReviewPath} className={`mt-5 inline-block ${linkClass}`}>
              Request a cemetery requirements review
            </Link>
          </section>
        </div>
      </main>
      <HomeFooter />
    </>
  );
}
