'use client';

import Image from 'next/image';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Video } from '@/types/video';
import StatusBadge from './StatusBadge';
import AISummaryPanel from './AISummaryPanel';
import QAPanel from './QAPanel';

type Props = {
  video: Video;
  onChanged: () => void | Promise<void>;
};

type PanelKind = 'summary' | 'qa' | null;

export default function VideoCard({ video, onChanged }: Props) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [panel, setPanel] = useState<PanelKind>(null);

  async function handleDelete() {
    setError(null);
    setDeleting(true);
    try {
      const { error: delError } = await supabase
        .from('videos')
        .delete()
        .eq('id', video.id);
      if (delError) {
        setError(delError.message);
        return;
      }
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error.');
    } finally {
      setDeleting(false);
    }
  }

  function togglePanel(kind: PanelKind) {
    setPanel((current) => (current === kind ? null : kind));
  }

  const label = video.title || video.url.replace(/^https?:\/\//, '');

  return (
    <div className="group bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-200 border border-gray-700/50">
      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block relative aspect-video bg-gray-900 overflow-hidden"
      >
        {video.thumbnail ? (
          <Image
            src={video.thumbnail}
            alt={label}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            No thumbnail
          </div>
        )}
        <div className="absolute top-2 right-2">
          <StatusBadge status={video.status} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
          <div className="w-14 h-14 rounded-full bg-red-600 flex items-center justify-center shadow-xl">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white ml-1" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </a>

      <div className="p-4">
        <p className="text-sm text-gray-200 font-medium line-clamp-2 mb-3" title={label}>
          {label}
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[80px] text-center px-3 py-2 rounded-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-semibold transition"
          >
            ▶ Watch
          </a>
          <button
            onClick={() => togglePanel('summary')}
            className={`px-3 py-2 rounded-full text-xs font-semibold transition ${
              panel === 'summary'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 hover:bg-gray-600 text-white'
            }`}
          >
            ✨ Summarize
          </button>
          <button
            onClick={() => togglePanel('qa')}
            className={`px-3 py-2 rounded-full text-xs font-semibold transition ${
              panel === 'qa'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 hover:bg-gray-600 text-white'
            }`}
          >
            ❓ Ask
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            aria-label="Delete video"
            className="px-3 py-2 rounded-full bg-gray-700 hover:bg-gray-600 active:bg-gray-500 disabled:opacity-50 text-white text-xs font-semibold transition"
          >
            {deleting ? '…' : '🗑'}
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

        <div
          className={`grid transition-all duration-300 ease-out ${
            panel ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0 mt-0'
          }`}
        >
          <div className="overflow-hidden">
            {panel === 'summary' && (
              <AISummaryPanel video={video} onUpdated={onChanged} />
            )}
            {panel === 'qa' && <QAPanel video={video} />}
          </div>
        </div>
      </div>
    </div>
  );
}
