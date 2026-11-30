import { and, notInArray, sql } from 'drizzle-orm';
import { orders, payments } from '#/lib/db/schema';

const paymentDate = sql`coalesce(${payments.receivedAt}, ${payments.createdAt})`;

export const creatorOrderPaidAt = sql`coalesce(
  ${orders.paidAt},
  (
    select min(payment_date)
    from (
      select ${paymentDate} as payment_date,
        sum(${payments.amountCents}) over (order by ${paymentDate}) as paid_cents
      from ${payments}
      where ${payments.orderId} = ${orders.id}
        and ${payments.status} = 'completed'
        and ${payments.currency} = ${orders.currency}
    ) as order_payments
    where ${orders.totalCents} > 0 and paid_cents >= ${orders.totalCents}
  )
)`;

export function creatorOrderFilter(creatorSlug: string) {
  return and(
    sql`${orders.designSnapshot}->'creatorDesign'->>'creatorSlug' = ${creatorSlug}`,
    notInArray(orders.status, ['cancelled', 'refunded']),
  );
}
