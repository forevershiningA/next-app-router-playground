import type { ReactNode } from 'react';
import DesignsIndexMobileNavToggle from '#/components/designs/DesignsIndexMobileNavToggle';
import ServerDesignsTreeNav from '#/components/designs/ServerDesignsTreeNav';

export default function CreatorsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DesignsIndexMobileNavToggle />
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-[400px] md:block">
        <ServerDesignsTreeNav maxDesignLinksPerCategory={0} />
      </aside>
      <div className="md:ml-[400px]">{children}</div>
    </>
  );
}
