'use client';

import Image from 'next/image';
import Link from 'next/link';
import StatusBadge from '@/components/shared/StatusBadge';
import { Video } from '@/types/video';
import { Play, ArrowRight } from 'lucide-react';

interface RecentVideosProps {
  videos: Video[];
  loading?: boolean;
}

export function RecentVideos({ videos, loading = false }: RecentVideosProps) {
  const displayVideos = loading ? [] : videos.slice(0, 6);
  const showSkeleton = loading || videos.length === 0;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-[20px] font-bold">Recently Saved</h2>
        <Link
          href="/library"
          className="text-[14px] text-black underline hover:no-underline font-medium flex items-center gap-1"
        >
          View all <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="flex overflow-x-auto gap-4 pb-2 snap-x scrollbar-none">
        {showSkeleton ? (
          <>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-[220px] flex-shrink-0 snap-start rounded-md overflow-hidden bg-white shadow-subtle">
                <div className="aspect-video bg-uber-chip animate-pulse" />
                <div className="p-3 space-y-2">
                  <div className="h-3.5 bg-uber-chip rounded animate-pulse" />
                  <div className="h-3.5 bg-uber-chip rounded animate-pulse w-3/5" />
                </div>
              </div>
            ))}
          </>
        ) : (
          displayVideos.map((video) => (
            <div
              key={video.id}
              className="w-[220px] flex-shrink-0 snap-start rounded-md overflow-hidden bg-white shadow-subtle hover:shadow-medium transition-shadow duration-200 group"
            >
              <div className="relative aspect-video overflow-hidden">
                {video.thumbnail ? (
                  <Image
                    src={video.thumbnail}
                    alt={video.title || 'Video thumbnail'}
                    fill
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-uber-chip" />
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors grid place-items-center">
                  <div className="w-10 h-10 rounded-full bg-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity shadow-float">
                    <Play className="w-4 h-4 text-black ml-0.5" fill="currentColor" />
                  </div>
                </div>
              </div>
              <div className="p-3">
                <h3 className="text-[13px] font-medium line-clamp-2 leading-snug text-black">
                  {video.title || 'Untitled'}
                </h3>
                <div className="mt-2">
                  <StatusBadge status={video.status} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
