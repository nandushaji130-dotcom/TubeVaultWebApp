'use client';

import type { Video } from '@/types/video';
import { Library } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import VideoCard from './VideoCard';

type Props = {
  videos: Video[];
  loading: boolean;
  onChanged: () => void | Promise<void>;
  onOpenModal?: (video: Video) => void;
};

export default function VideoGrid({ videos, loading, onChanged, onOpenModal }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-md overflow-hidden shadow-subtle animate-pulse"
          >
            <div className="aspect-video bg-uber-chip" />
            <div className="p-3.5 space-y-2.5">
              <div className="h-3.5 bg-uber-chip rounded w-4/5" />
              <div className="h-3.5 bg-uber-chip rounded w-3/5" />
              <div className="flex gap-2 pt-1">
                <div className="h-8 bg-uber-chip rounded-pill flex-1" />
                <div className="h-8 w-8 bg-uber-chip rounded-pill" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <EmptyState
        icon={Library}
        title="No videos yet"
        description="Start watching on YouTube and they'll appear here automatically."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {videos.map((video) => (
        <VideoCard
          key={video.id}
          video={video}
          onChanged={onChanged}
          onOpenModal={onOpenModal}
        />
      ))}
    </div>
  );
}
