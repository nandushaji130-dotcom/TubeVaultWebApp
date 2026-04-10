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
  { icon: Sparkles, label: 'AI Insights', href: '/insights' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;

  return (
    <aside className="hidden md:flex fixed left-0 top-0 h-screen w-[var(--sidebar-width)] flex-col bg-white border-r border-border z-40">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-[var(--topbar-height)]">
        <div className="w-8 h-8 rounded-md bg-black grid place-items-center flex-shrink-0">
          <svg viewBox="0 0 20 20" fill="none" width="14" height="14">
            <path d="M8 5.5v9l7-4.5-7-4.5z" fill="#fff" />
          </svg>
        </div>
        <span className="text-[16px] font-bold tracking-tight text-black">
          Watch Later
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 pt-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-pill text-[14px] font-medium transition-all duration-150',
                active
                  ? 'bg-black text-white'
                  : 'text-uber-body hover:bg-uber-chip'
              )}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2 : 1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-border px-5 py-4">
        <div className="flex items-center gap-2 text-[12px] text-uber-muted">
          <span className="w-2 h-2 rounded-full bg-black" />
          <span>Personal Dashboard</span>
        </div>
      </div>
    </aside>
  );
}
