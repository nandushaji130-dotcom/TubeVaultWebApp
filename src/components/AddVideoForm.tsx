'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { extractYouTubeId, fetchYouTubeTitle, getThumbnailUrl } from '@/lib/youtube';

type Props = {
  onAdded: () => void | Promise<void>;
};

export default function AddVideoForm({ onAdded }: Props) {
  const [url, setUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const videoId = extractYouTubeId(url);
    if (!videoId) {
      setError('Please enter a valid YouTube URL (youtube.com/watch?v=... or youtu.be/...).');
      return;
    }

    setSubmitting(true);
    try {
      const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const thumbnail = getThumbnailUrl(videoId);
      const title = await fetchYouTubeTitle(canonicalUrl);

      const { error: insertError } = await supabase
        .from('videos')
        .insert({ url: canonicalUrl, thumbnail, title });

      if (insertError) {
        if (insertError.code === '23505') {
          setError('That video is already in your Watch Later list.');
        } else {
          setError(insertError.message || 'Failed to save video.');
        }
        return;
      }

      setUrl('');
      setSuccess('Saved!');
      await onAdded();
      setTimeout(() => setSuccess(null), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a YouTube link…"
          className="flex-1 px-4 py-3 rounded-full bg-gray-800 text-white placeholder-gray-500 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition"
          required
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:bg-red-900 disabled:cursor-not-allowed font-semibold text-white transition shadow-lg shadow-red-600/20"
        >
          {submitting ? 'Saving…' : 'Save Video'}
        </button>
      </div>
      {error && (
        <p className="mt-3 text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-3 text-sm text-green-400" role="status">
          {success}
        </p>
      )}
    </form>
  );
}
