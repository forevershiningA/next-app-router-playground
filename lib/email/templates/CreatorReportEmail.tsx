import { Heading, Link, Text } from '@react-email/components';
import * as React from 'react';
import type { CountryEmailConfig, CreatorReportEmailData } from '../types';
import { EmailLayout } from './components/EmailLayout';

export function CreatorReportEmail({
  data,
  config,
}: {
  data: CreatorReportEmailData;
  config: CountryEmailConfig;
}) {
  const format = new Intl.NumberFormat('en-AU');

  return (
    <EmailLayout
      config={config}
      title="Your design activity"
      previewText={data.periodLabel}
    >
      <Text>Hi {data.recipientName},</Text>
      <Text>{data.periodLabel}</Text>
      <ul>
        <li>Design page views: {format.format(data.views)}</li>
        <li>Configurator uses: {format.format(data.uses)}</li>
        <li>Paid orders: {format.format(data.paidOrders)}</li>
      </ul>
      {data.topDesigns.length > 0 && (
        <>
          <Heading as="h2">Most used designs</Heading>
          <ol>
            {data.topDesigns.map((design) => (
              <li key={design.href}>
                <Link href={design.href}>{design.title}</Link> (
                {format.format(design.uses)})
              </li>
            ))}
          </ol>
        </>
      )}
      <Text>
        <Link href={data.profileUrl}>View your creator profile</Link>
      </Text>
      <Text>
        <Link href={data.settingsUrl}>
          Change frequency or turn off reports
        </Link>
      </Text>
    </EmailLayout>
  );
}
