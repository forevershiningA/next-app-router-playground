'use client';

import Link from 'next/link';
import { setDefaultCemetery, useDefaultCemetery } from '#/lib/use-default-cemetery';

const actionClass = 'day:border-[#b8ad9e] day:text-[#1d1a17] day:hover:bg-[#eee9df] inline-flex rounded-sm border border-white/35 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cfac6c]';

export function CemeterySizeLink({ href, label }: { href?: string; label: string }) {
  return href ? (
    <Link href={href} prefetch={false} aria-label={`Use this size for ${label}`} className={actionClass}>
      Use this size
    </Link>
  ) : (
    <button type="button" disabled className={`${actionClass} cursor-not-allowed opacity-50`}>
      Use this size
    </button>
  );
}

export default function DefaultCemeteryButton({ cemeteryId }: { cemeteryId: string }) {
  const isDefault = useDefaultCemetery() === cemeteryId;

  return (
    <button
      type="button"
      aria-pressed={isDefault}
      onClick={() => setDefaultCemetery(isDefault ? '' : cemeteryId)}
      className={actionClass}
    >
      {isDefault ? 'Clear default' : 'Set as default'}
    </button>
  );
}
