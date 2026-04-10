'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Play, Sparkles, Download, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Video } from '@/types/video';
import { Button } from '@/components/ui/Button';
import StatusBadge from '@/components/shared/StatusBadge';

type Props = {
  video: Video;
  onChanged: () => void | Promise<void>;
  onOpenModal?: (video: Video) => void;
};

export default function VideoCard({ video, onChanged, onOpenModal }: Props) {
  const [loadingState, setLoadingState] = useState<'summarize' | 'download' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleWatch = () => window.open(video.url, '_blank');
  const handleThumbnailClick = () => onOpenModal?.(video);

  async function handleSummarize() {
    setError(null);
    setLoadingState('summarize');
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: video.id,
          title: video.title ?? video.url,
          url: video.url,
          transcript: video.transcript ?? undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error || 'Failed to summarize.'); return; }
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error.');
    } finally {
      setLoadingState(null);
    }
  }

  async function handleDownload() {
    setError(null);
    setLoadingState('download');
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId: video.id, video_id: video.video_id }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error || 'Failed to download.'); return; }
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error.');
    } finally {
      setLoadingState(null);
    }
  }

  async function handleDelete() {
    setError(null);
    setLoadingState('delete');
    try {
      const { error: delError } = await supabase.from('videos').delete().eq('id', video.id);
      if (delError) { setError(delError.message); return; }
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error.');
    } finally {
      setLoadingState(null);
    }
  }

  const label = video.title || video.url.replace(/^https?:\/\//, '');

  return (
    <div className="bg-white rounded-md overflow-hidden shadow-subtle hover:shadow-medium transition-all duration-200 group">
      {/* Thumbnail */}
      <div
        className="aspect-video relative cursor-pointer overflow-hidden"
        onClick={handleThumbnailClick}
      >
        {video.thumbnail ? (
          <Image
            src={video.thumbnail}
            alt={label}
            fill
            sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-uber-chip text-uber-muted text-[13px]">
            No thumbnail
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors grid place-items-center">
          <div className="w-10 h-10 rounded-full bg-white grid place-items-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-float">
            <Play className="w-4 h-4 text-black ml-0.5" fill="currentColor" />
          </div>
        </div>
        {/* Badge */}
        <div className="absolute top-2.5 right-2.5">
          <StatusBadge status={video.status} />
        </div>
      </div>

      {/* Content */}
      <div className="p-3.5">
        <p className="text-[13px] font-medium line-clamp-2 text-black leading-snug mb-3" title={label}>
          {label}
        </p>

        {/* Actions */}
        <div className="flex gap-2">
          <Button variant="default" size="sm" onClick={handleWatch} className="flex-1 gap-1.5">
            <Play className="w-3.5 h-3.5" /> Watch
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSummarize}
            disabled={loadingState === 'summarize' || video.status === 'summarized'}
            isLoading={loadingState === 'summarize'}
            title="Summarize"
          >
            <Sparkles className="w-4 h-4" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleDownload}
            disabled={loadingState === 'download'}
            isLoading={loadingState === 'download'}
            title="Download"
          >
            <Download className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={loadingState === 'delete'}
            isLoading={loadingState === 'delete'}
            title="Delete"
            className="text-uber-muted hover:text-black hover:bg-uber-chip"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        {error && <p className="mt-2 text-[12px] text-red-500">{error}</p>}
      </div>
    </div>
  );
}
