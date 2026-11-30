import type {
  ComponentType,
  ReactNode,
  SVGProps,
  ToggleEventHandler,
} from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

export default function DesignDetailAccordion({
  title,
  icon: Icon,
  children,
  id,
  onToggle,
  contentAnchor,
}: {
  title: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  children: ReactNode;
  id?: string;
  onToggle?: ToggleEventHandler<HTMLDetailsElement>;
  contentAnchor?: string;
}) {
  return (
    <details
      id={id}
      onToggle={onToggle}
      className="group day:border-slate-200 day:bg-white rounded-lg border border-white/15 bg-[#161412] shadow-sm"
    >
      <summary className="day:hover:bg-slate-50 flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 font-serif text-xl font-light hover:bg-white/5 sm:px-6 md:py-4 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-3">
          <span className="day:bg-[#fbfaf5] day:text-[#9b7a24] inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[#d8c487]/60 text-[#cfac6c]">
            <Icon aria-hidden="true" className="size-4 stroke-[1.6]" />
          </span>
          {title}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="day:text-slate-600 size-5 shrink-0 text-stone-400 transition-transform group-open:rotate-180"
        />
      </summary>
      <div
        id={contentAnchor}
        className="day:border-slate-200 day:text-slate-700 scroll-mt-24 border-t border-white/10 px-4 py-5 text-stone-300 sm:px-6"
      >
        {children}
      </div>
    </details>
  );
}
