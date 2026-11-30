export const creatorReportFrequencies = ['off', 'weekly', 'daily'] as const;
export type CreatorReportFrequency = (typeof creatorReportFrequencies)[number];

export function getCreatorReportPeriod(
  frequency: 'daily' | 'weekly',
  now: Date,
) {
  const end = new Date(now);
  end.setUTCHours(0, 0, 0, 0);
  const days = frequency === 'weekly' ? 7 : 1;
  if (frequency === 'weekly') {
    end.setUTCDate(end.getUTCDate() - ((end.getUTCDay() + 6) % 7));
  }
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - days);
  const next = new Date(end);
  next.setUTCDate(next.getUTCDate() + days);
  return { start, end, next };
}
