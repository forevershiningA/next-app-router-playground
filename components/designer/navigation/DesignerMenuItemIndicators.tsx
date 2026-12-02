import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { expandableMenuSectionSlugs } from '#/components/designer/navigation/designer-navigation-config';

interface DesignerMenuItemIndicatorsProps {
  slug: string;
  count: number | null | undefined;
  isExpanded: boolean;
}

export default function DesignerMenuItemIndicators({
  slug,
  count,
  isExpanded,
}: DesignerMenuItemIndicatorsProps) {
  return (
    <>
      {count != null && count > 0 && (
        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-medium text-amber-400">
          {count}
        </span>
      )}
      {expandableMenuSectionSlugs.has(slug) &&
        count != null &&
        count > 0 &&
        (isExpanded ? (
          <ChevronUpIcon className="h-4 w-4 flex-shrink-0" />
        ) : (
          <ChevronDownIcon className="h-4 w-4 flex-shrink-0" />
        ))}
    </>
  );
}
