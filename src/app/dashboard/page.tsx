'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Video } from '@/types/video';
import { QuickAdd } from '@/components/dashboard/QuickAdd';
import { StatsRow } from '@/components/dashboard/StatsRow';
import { RecentVideos } from '@/components/dashboard/RecentVideos';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';

interface Stats {
  total: number;
  summarized: number;
  downloaded: number;
  thisWeek: number;
}

export default function DashboardPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    summarized: 0,
    downloaded: 0,
    thisWeek: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setVideos(data || []);

      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      setStats({
        total: data?.length || 0,
        summarized: data?.filter((v) => v.status === 'summarized').length || 0,
        downloaded: data?.filter((v) => v.status === 'downloaded').length || 0,
        thisWeek: data?.filter((v) => new Date(v.created_at) >= sevenDaysAgo).length || 0,
      });
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  return (
    <div className="space-y-6 py-2">
      {/* Quick Add */}
      <QuickAdd onAdded={fetchVideos} />

      {/* Stats */}
      <StatsRow stats={stats} />

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <RecentVideos videos={videos} loading={loading} />
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed videos={videos} />
        </div>
      </div>
    </div>
  );
}
