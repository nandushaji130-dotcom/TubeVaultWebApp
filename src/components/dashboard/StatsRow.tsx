'use client';

import { Bookmark, Sparkles, Download, TrendingUp } from 'lucide-react';

interface Stats {
  total: number;
  summarized: number;
  downloaded: number;
  thisWeek: number;
}

interface StatsRowProps {
  stats: Stats;
}

export function StatsRow({ stats }: StatsRowProps) {
  const statItems = [
    { label: 'Total Saved', value: stats.total, Icon: Bookmark },
    { label: 'Summarized', value: stats.summarized, Icon: Sparkles },
    { label: 'Downloaded', value: stats.downloaded, Icon: Download },
    { label: 'This Week', value: stats.thisWeek, Icon: TrendingUp },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statItems.map((item) => (
        <div
          key={item.label}
          className="bg-white rounded-lg p-5 shadow-subtle hover:shadow-medium transition-shadow duration-200"
        >
          <div className="w-10 h-10 rounded-full bg-uber-chip grid place-items-center mb-3">
            <item.Icon className="w-5 h-5 text-black" />
          </div>
          <div className="text-[32px] font-bold tracking-tight text-black leading-none">{item.value}</div>
          <div className="text-[14px] text-uber-body mt-1">{item.label}</div>
        </div>
      ))}
    </div>
  );
}
