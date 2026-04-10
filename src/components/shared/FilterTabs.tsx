'use client';

import { cn } from '@/lib/utils';

interface FilterTab {
  key: string;
  label: string;
}

interface FilterTabsProps {
  tabs: FilterTab[];
  activeTab: string;
  onChange: (key: string) => void;
}

export default function FilterTabs({ tabs, activeTab, onChange }: FilterTabsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={cn(
            'px-4 py-2.5 rounded-pill text-[14px] font-medium whitespace-nowrap transition-all duration-150',
            activeTab === tab.key
              ? 'bg-black text-white'
              : 'bg-uber-chip text-black hover:bg-uber-hover'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
