'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Library,
  Download,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Library, label: 'Library', href: '/library' },
  { icon: Download, label: 'Downloads', href: '/downloads' },
  { icon: Sparkles, label: 'Insights', href: '/insights' },
];

export default function MobileNav() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;

  return (
    <nav className="fixed bottom-0 left-0 right-0 flex md:hidden bg-white border-t border-border z-50 pb-[env(safe-area-inset-bottom)]">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-colors',
              active ? 'text-black' : 'text-uber-muted'
            )}
          >
            <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.2 : 1.6} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
