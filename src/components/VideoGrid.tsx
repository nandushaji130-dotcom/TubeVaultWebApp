'use client';

import type { Video, VideoStatus } from '@/types/video';
import VideoCard from './VideoCard';

export type GridFilter = 'all' | VideoStatus;

type Props = {
  videos: Video[];
  loading: boolean;
  onChanged: () => void | Promise<void>;
  filter: GridFilter;
  onFilterChange: (f: GridFilter) => void;
  searchQuery: string;
};

const FILTERS: { key: GridFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'summarized', label: 'Summarized' },
  { key: 'downloaded', label: 'Downloaded' },
];

function matchesSearch(v: Video, q: string): boolean {
  if (!q) return true;
  const needle = q.toLowerCase();
  const haystack = [
    v.title ?? '',
    v.url,
    v.summary ?? '',
    ...(v.tags ?? []),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
}

export default function VideoGrid({
  videos,
  loading,
  onChanged,
  filter,
  onFilterChange,
  searchQuery,
}: Props) {
  const filtered = videos
    .filter((v) => (filter === 'all' ? true : v.status === filter))
    .filter((v) => matchesSearch(v, searchQuery));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => onFilterChange(f.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
                filter === f.key
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {!loading && (
          <span className="text-xs text-gray-500">
            {filtered.length} {filtered.length === 1 ? 'video' : 'videos'}
          </span>
        )}
      </div>

      {loading ? (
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
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📺</div>
          <p className="text-gray-400 text-lg">
            {searchQuery ? 'No matches for your search' : 'No videos here yet'}
          </p>
          <p className="text-gray-500 text-sm mt-2">
            {searchQuery
              ? 'Try a different keyword'
              : 'Paste a YouTube link above or use the extension'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((video) => (
            <VideoCard key={video.id} video={video} onChanged={onChanged} />
          ))}
        </div>
      )}
    </div>
  );
}
