'use client';

import { Video } from '@/types/video';

interface ActivityFeedProps {
  videos: Video[];
}

function getRelativeTime(createdAt: string): string {
  const now = new Date();
  const created = new Date(createdAt);
  const seconds = Math.floor((now.getTime() - created.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return created.toLocaleDateString();
}

export function ActivityFeed({ videos }: ActivityFeedProps) {
  const activities = videos.slice(0, 10);

  if (activities.length === 0) {
    return (
      <div className="bg-white rounded-lg p-5 shadow-subtle">
        <h2 className="text-[16px] font-bold mb-3">Activity</h2>
        <p className="text-[14px] text-uber-body">No activity yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-5 shadow-subtle">
      <h2 className="text-[16px] font-bold mb-4">Activity</h2>
      <div className="space-y-3">
        {activities.map((video) => (
          <div key={video.id} className="flex gap-3 items-start">
            <div className="w-2 h-2 rounded-full mt-[6px] flex-shrink-0 bg-black" />
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-medium line-clamp-1 text-black">
                {video.title || 'Untitled'}
              </p>
              <p className="text-[12px] text-uber-muted">
                {getRelativeTime(video.created_at)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
