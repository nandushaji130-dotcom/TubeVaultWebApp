'use client';

import { useCallback, useEffect, useState } from 'react';
import AddVideoForm from '@/components/AddVideoForm';
import VideoGrid from '@/components/VideoGrid';
import { supabase } from '@/lib/supabase';
import type { Video } from '@/types/video';

export default function HomePage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVideos = useCallback(async () => {
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
        return;
      }
      setVideos((data ?? []) as Video[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load videos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 sm:py-12 max-w-6xl mx-auto">
      <header className="text-center mb-10">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          <span className="text-red-600">🎬</span> Watch Later
        </h1>
        <p className="mt-2 text-gray-400 text-sm sm:text-base">
          Save YouTube videos to watch whenever you want.
        </p>
      </header>

      <section className="mb-10">
        <AddVideoForm onAdded={fetchVideos} />
      </section>

      {error && (
        <div className="max-w-2xl mx-auto mb-6 flex items-start justify-between gap-3 bg-red-950/60 border border-red-800 text-red-200 rounded-xl px-4 py-3">
          <p className="text-sm">{error}</p>
          <button
            onClick={() => setError(null)}
            className="text-red-300 hover:text-white text-lg leading-none"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      <section>
        <VideoGrid videos={videos} loading={loading} onChanged={fetchVideos} />
      </section>

      <footer className="mt-16 text-center text-xs text-gray-600">
        Built with Next.js, Supabase & Tailwind CSS
      </footer>
    </main>
  );
}
