import { afterEach, expect, it, vi } from 'vitest';
import { GET } from '../../app/api/cron/creator-reports/route';
import { getCreatorReportPeriod } from '../../lib/creator-report-schedule';

const { sendDueCreatorReports } = vi.hoisted(() => ({
  sendDueCreatorReports: vi.fn(),
}));
vi.mock('#/lib/creator-activity-reports', () => ({ sendDueCreatorReports }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it('uses completed UTC days and Monday-to-Monday weeks', () => {
  const now = new Date('2026-11-29T23:59:00Z');
  const monday = new Date('2026-11-30T03:45:00Z');

  expect(getCreatorReportPeriod('daily', now)).toEqual({
    start: new Date('2026-11-28T00:00:00Z'),
    end: new Date('2026-11-29T00:00:00Z'),
    next: new Date('2026-11-30T00:00:00Z'),
  });
  expect(getCreatorReportPeriod('weekly', now).next).toEqual(
    new Date('2026-11-30T00:00:00Z'),
  );
  expect(getCreatorReportPeriod('weekly', monday)).toEqual({
    start: new Date('2026-11-23T00:00:00Z'),
    end: new Date('2026-11-30T00:00:00Z'),
    next: new Date('2026-12-07T00:00:00Z'),
  });
});

it('rejects cron requests with a missing or incorrect secret', async () => {
  const request = new Request('https://example.org/api/cron/creator-reports', {
    headers: { authorization: 'Bearer wrong' },
  });
  vi.stubEnv('CRON_SECRET', '');
  expect((await GET(request)).status).toBe(503);

  vi.stubEnv('CRON_SECRET', 'right');
  expect((await GET(request)).status).toBe(401);
  expect(sendDueCreatorReports).not.toHaveBeenCalled();
});

it('reports a failed delivery to the scheduler without exposing recipient data', async () => {
  vi.stubEnv('CRON_SECRET', 'right');
  vi.stubEnv('NEXT_PUBLIC_BASE_URL', 'https://example.org');
  const totals = { sent: 1, skipped: 2, failed: 1 };
  sendDueCreatorReports.mockResolvedValue(totals);

  const response = await GET(
    new Request('https://internal.example.org/api/cron/creator-reports', {
      headers: { authorization: 'Bearer right' },
    }),
  );

  expect(response.status).toBe(503);
  expect(await response.json()).toEqual(totals);
  expect(sendDueCreatorReports).toHaveBeenCalledWith(
    expect.any(Date),
    new URL('https://example.org'),
  );
});
