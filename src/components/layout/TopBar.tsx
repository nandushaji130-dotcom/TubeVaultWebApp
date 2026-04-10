'use client';

import { usePathname } from 'next/navigation';

const pageNames: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/library': 'Library',
  '/downloads': 'Downloads',
  '/insights': 'AI Insights',
};

export default function TopBar() {
  const pathname = usePathname();
  const pageTitle = pageNames[pathname] || 'Dashboard';

  return (
    <header className="fixed top-0 left-0 right-0 h-[var(--topbar-height)] flex items-center justify-between px-5 md:px-8 bg-white border-b border-border z-30 md:pl-[calc(var(--sidebar-width)+2rem)]">
      <h2 className="text-[18px] font-bold text-black tracking-tight">
        {pageTitle}
      </h2>

      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-black grid place-items-center">
          <span className="text-[11px] font-bold text-white">YT</span>
        </div>
      </div>
    </header>
  );
}
