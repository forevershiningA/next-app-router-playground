import type { CreatorPublicationQuote } from '#/lib/creator-publication-quote';
import { CurrencyDollarIcon } from '@heroicons/react/24/outline';
import DesignDetailAccordion from './DesignDetailAccordion';

export default function CreatorPriceQuote({
  quote,
}: {
  quote: CreatorPublicationQuote | null;
}) {
  const fmt = quote
    ? new Intl.NumberFormat('en-AU', {
        style: 'currency',
        currency: quote.currency,
        currencyDisplay: 'code',
      })
    : null;

  return (
    <DesignDetailAccordion
      title="Price Quote"
      icon={CurrencyDollarIcon}
      contentAnchor="price-quote"
    >
      {quote && fmt ? (
        <>
          <dl className="day:divide-[#e5dfd3] mt-4 divide-y divide-white/10 text-sm">
            {quote.items.map(({ label, cents }) => (
              <div key={label} className="flex justify-between gap-4 py-2.5">
                <dt>{label}</dt>
                <dd className="shrink-0 tabular-nums">
                  {fmt.format(cents / 100)}
                </dd>
              </div>
            ))}
            {quote.subtotalCents !== null && (
              <div className="flex justify-between gap-4 py-2.5">
                <dt>Subtotal</dt>
                <dd className="shrink-0 tabular-nums">
                  {fmt.format(quote.subtotalCents / 100)}
                </dd>
              </div>
            )}
            {quote.taxCents !== null && (
              <div className="flex justify-between gap-4 py-2.5">
                <dt>Tax</dt>
                <dd className="shrink-0 tabular-nums">
                  {fmt.format(quote.taxCents / 100)}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4 py-3 font-semibold">
              <dt>Estimated total</dt>
              <dd className="shrink-0 tabular-nums">
                {fmt.format(quote.totalCents / 100)}
              </dd>
            </div>
          </dl>
          <p className="day:text-stone-700 mt-3 max-w-prose text-sm leading-relaxed text-stone-300">
            Estimate for the saved configuration. The final price depends on the
            options selected, delivery and installation.
          </p>
        </>
      ) : (
        <p className="day:text-stone-700 mt-3 text-sm text-stone-300">
          An estimate is unavailable for this design.
        </p>
      )}
    </DesignDetailAccordion>
  );
}
