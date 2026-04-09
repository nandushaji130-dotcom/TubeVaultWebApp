'use client';

import type { Video } from '@/types/video';
import VideoCard from './VideoCard';

type Props = {
  videos: Video[];
  loading: boolean;
  onChanged: () => void | Promise<void>;
};

export default function VideoGrid({ videos, loading, onChanged }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700/50 animate-pulse"
          >
            <div className="aspect-video bg-gray-700" />
            <div className="p-4 space-y-3">
              <div className="h-3 bg-gray-700 rounded w-3/4" />
              <div className="flex gap-2">
                <div className="h-8 bg-gray-700 rounded-full flex-1" />
                <div className="h-8 w-12 bg-gray-700 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">📺</div>
        <p className="text-gray-400 text-lg">No videos saved yet</p>
        <p className="text-gray-500 text-sm mt-2">
          Paste a YouTube link above to get started
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} onDeleted={onChanged} />
      ))}
    </div>
  );
}
