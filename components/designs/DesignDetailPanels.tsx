import type { ReactNode } from 'react';

export default function DesignDetailPanels({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="space-y-4 pt-6 md:space-y-6 md:px-6 md:pt-10">
      {children}
    </div>
  );
}
