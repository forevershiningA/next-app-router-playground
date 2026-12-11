'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import DefaultCemeteryButton from '#/components/DefaultCemeteryButton';
import { cemeteryRegions, cemeteryRequirementsPath, cemeteryReviewPath, type CemeteryDimensions } from '#/lib/cemetery-requirements';
import { useDefaultCemetery } from '#/lib/use-default-cemetery';

const linkClass = 'day:text-[#74551d] text-[#ecd39b] underline underline-offset-2';

export default function CemeterySizeReference({
  canApply,
  apply,
}: {
  canApply: (dimensions: CemeteryDimensions) => boolean;
  apply: (dimensions: CemeteryDimensions) => void;
}) {
  const defaultId = useDefaultCemetery();
  const [selectedId, setSelectedId] = useState<string>();
  const [applied, setApplied] = useState('');
  const pendingPreset = useRef<string | null>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const selectId = useId();
  const cemetery = cemeteryRegions
    .flatMap(region => region.cemeteries)
    .find(entry => entry.id === (selectedId ?? defaultId));

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cemeteryId = params.get('cemetery');
    const presetId = params.get('cemeterySize');
    if (!cemeteryId || !presetId) return;
    pendingPreset.current = presetId;
    setSelectedId(cemeteryId);
    if (detailsRef.current) detailsRef.current.open = true;
  }, []);

  useEffect(() => {
    if (!pendingPreset.current) return;
    const size = cemetery?.sizes.find(entry => entry.presetId === pendingPreset.current);
    if (!size?.dimensions || !canApply(size.dimensions)) return;

    pendingPreset.current = null;
    const url = new URL(window.location.href);
    url.searchParams.delete('cemetery');
    url.searchParams.delete('cemeterySize');
    window.history.replaceState(window.history.state, '', url);
    apply(size.dimensions);
    setApplied(size.label);
  }, [cemetery, canApply, apply]);

  return (
    <details ref={detailsRef} className="day:border-neutral-300 day:bg-white day:text-neutral-800 rounded-lg border border-white/15 bg-[#161412] px-3 py-2 text-sm text-white">
      <summary className="cursor-pointer font-medium">
        Cemetery size requirements
        {cemetery && cemetery.id === defaultId && (
          <span className="day:text-neutral-600 ml-2 text-xs text-white/70">{cemetery.name}</span>
        )}
      </summary>
      <div className="mt-3 text-xs">
        <label htmlFor={selectId}>Cemetery</label>
        <select
          id={selectId}
          value={cemetery?.id ?? ''}
          onChange={event => {
            pendingPreset.current = null;
            setSelectedId(event.target.value);
            setApplied('');
          }}
          className="day:border-neutral-300 day:bg-white mt-1 block w-full rounded border border-white/25 bg-[#161412] p-2"
        >
          <option value="">Select a cemetery</option>
          {cemeteryRegions.map(region => (
            <optgroup key={region.id} label={region.name}>
              {region.cemeteries.map(entry => (
                <option key={entry.id} value={entry.id}>{entry.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      {cemetery && (
        <>
          <div className="mt-3"><DefaultCemeteryButton cemeteryId={cemetery.id} /></div>
          <dl className="mt-3 space-y-3 text-xs">
            {cemetery.sizes.map(({ label, value, dimensions }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="mt-0.5 font-semibold">
                  {value}
                  {dimensions && canApply(dimensions) && (
                    <button
                      type="button"
                      aria-label={`Use this size for ${label}`}
                      className="day:border-[#b8ad9e] day:text-[#1d1a17] day:hover:bg-[#eee9df] ml-2 rounded-sm border border-white/35 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cfac6c]"
                      onClick={() => {
                        apply(dimensions);
                        setApplied(label);
                      }}
                    >
                      Use this size
                    </button>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p role="status" className="text-xs empty:hidden">{applied && `Applied dimensions for ${applied}.`}</p>
          {!cemetery.sizes.some(({ dimensions }) => dimensions && canApply(dimensions)) && (
            <p className="mt-2 text-xs">The published entries are for reference with your current memorial selection.</p>
          )}
        </>
      )}
      <p className="mt-3 text-xs leading-relaxed">
        <Link href={cemeteryReviewPath} className={linkClass}>Ask us to check your plot</Link>{' '}
        to confirm the published size and other requirements for your design.
      </p>
      <Link
        href={cemetery ? `${cemeteryRequirementsPath}#${cemetery.id}` : cemeteryRequirementsPath}
        className={`mt-2 inline-block text-xs ${linkClass}`}
      >
        {cemetery ? 'Read the rules and source' : 'Browse cemetery rules and sizes'}
      </Link>
    </details>
  );
}
