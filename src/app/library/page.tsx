'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Video, VideoStatus } from '@/types/video';
import { Badge } from '@/components/ui/Badge';
import SearchBar from '@/components/shared/SearchBar';
import FilterTabs from '@/components/shared/FilterTabs';
import VideoGrid from '@/components/video/VideoGrid';
import VideoModal from '@/components/video/VideoModal';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'saved', label: 'Saved' },
  { key: 'summarized', label: 'Summarized' },
  { key: 'downloaded', label: 'Downloaded' },
];

export default function LibraryPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  const fetchVideos = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error('Error fetching videos:', error);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const filterByStatus = (video: Video): boolean => {
    if (activeFilter === 'all') return true;
    return video.status === (activeFilter as VideoStatus);
  };

  const searchVideos = (video: Video): boolean => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const searchableContent = [
      video.title ?? '',
      video.url,
      video.summary ?? '',
      ...(video.tags ?? []),
    ]
      .join(' ')
      .toLowerCase();
    return searchableContent.includes(query);
  };

  const filteredVideos = videos
    .filter(filterByStatus)
    .filter(searchVideos);

  return (
    <div className="space-y-6 py-2">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-bold text-black">Library</h1>
          <p className="text-[14px] text-uber-body mt-1">
            Browse, search, and manage all your saved videos
          </p>
        </div>
        <Badge variant="secondary">{filteredVideos.length} videos</Badge>
      </div>

      {/* Search and Filter */}
      <div className="space-y-4">
        <SearchBar
          placeholder="Search videos by title, tags, or content..."
          onSearch={setSearchQuery}
        />
        <FilterTabs
          tabs={FILTER_TABS}
          activeTab={activeFilter}
          onChange={setActiveFilter}
        />
      </div>

      {/* Video Grid */}
      <VideoGrid
        videos={filteredVideos}
        loading={loading}
        onChanged={fetchVideos}
        onOpenModal={setSelectedVideo}
      />

      {/* Modal */}
      <VideoModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
        onChanged={fetchVideos}
      />
    </div>
  );
}
