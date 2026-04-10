'use client';

import { useState } from 'react';
import type { Video } from '@/types/video';

type Props = {
  video: Video;
  onUpdated: () => void | Promise<void>;
};

export default function AISummaryPanel({ video, onUpdated }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: video.id,
          title: video.title ?? video.url,
          transcript: video.transcript ?? undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Failed to generate summary.');
        return;
      }
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  }

  if (!video.summary) {
    return (
      <div className="bg-gray-900/60 border border-gray-700 rounded-xl p-4">
        <p className="text-sm text-gray-400 mb-3">No summary yet.</p>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:cursor-not-allowed text-white text-sm font-semibold transition"
        >
          {loading ? 'Generating…' : '✨ Generate Summary'}
        </button>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      </div>
    );
  }

  return (
    <div className="bg-gray-900/60 border border-gray-700 rounded-xl p-4 space-y-3">
      <p className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">
        {video.summary}
      </p>
      {video.tags && video.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-700/50">
          {video.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 text-xs rounded-full bg-blue-950/70 text-blue-300 border border-blue-800"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="text-xs text-gray-400 hover:text-white transition underline"
      >
        {loading ? 'Regenerating…' : 'Regenerate'}
      </button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
