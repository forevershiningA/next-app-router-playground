import { and, count, eq, isNotNull, or } from 'drizzle-orm';
import { connection } from 'next/server';
import { creatorDesignEvents, db, orders } from '#/lib/db/index';
import {
  creatorOrderFilter,
  creatorOrderPaidAt,
} from '#/lib/creator-order-attribution';

export default async function CreatorDesignStats({
  creatorSlug,
}: {
  creatorSlug: string;
}) {
  await connection();

  const totals = await Promise.all([
    db
      .select({ kind: creatorDesignEvents.kind, total: count() })
      .from(creatorDesignEvents)
      .where(eq(creatorDesignEvents.creatorSlug, creatorSlug))
      .groupBy(creatorDesignEvents.kind),
    db
      .select({ total: count() })
      .from(orders)
      .where(
        and(
          creatorOrderFilter(creatorSlug),
          or(eq(orders.status, 'paid'), isNotNull(creatorOrderPaidAt)),
        ),
      ),
  ]).catch((error: unknown) => {
    console.error('Could not read creator design activity', error);
    return null;
  });

  if (!totals) {
    return (
      <p className="day:text-stone-700 mt-3 text-sm text-stone-300">
        Design activity is temporarily unavailable.
      </p>
    );
  }

  const [activity, sales] = totals;
  const metrics = [
    {
      label: 'Design page views',
      value: activity.find((row) => row.kind === 'view')?.total ?? 0,
    },
    {
      label: 'Configurator uses',
      value:
        activity.find((row) => row.kind === 'configurator_use')?.total ?? 0,
    },
    { label: 'Paid orders', value: sales[0]?.total ?? 0 },
  ];

  return (
    <dl className="day:border-[#dcd3c4] mt-4 grid grid-cols-3 gap-3 border-y border-white/15 py-4 sm:gap-8">
      {metrics.map(({ label, value }) => (
        <div key={label} className="flex flex-col-reverse gap-1">
          <dt className="day:text-stone-700 text-sm text-stone-300">{label}</dt>
          <dd className="font-serif text-3xl tabular-nums">
            {value.toLocaleString('en-AU')}
          </dd>
        </div>
      ))}
    </dl>
  );
}
