'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import type { Video } from '@/types/video';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Toast } from '@/components/ui/Toast';
import {
  Download,
  CheckCircle,
  AlertCircle,
  Clock,
  Film,
  Play,
  X,
} from 'lucide-react';

// ── Types ──

interface DownloadProgress {
  percent: number;
  speed?: string;
  eta?: string;
  size?: string;
  status: string;
}

// ── Component ──

export default function DownloadsPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<Record<string, DownloadProgress>>({});
  const [playerVideo, setPlayerVideo] = useState<Video | null>(null);
  const [toasts, setToasts] = useState<
    Array<{ id: string; message: string; type: 'success' | 'error' }>
  >([]);
  const abortControllers = useRef<Record<string, AbortController>>({});

  const fetchVideos = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setVideos(data || []);
    } catch {
      showToast('Failed to load videos', 'error');
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchVideos(); }, [fetchVideos]);

  useEffect(() => {
    return () => {
      Object.values(abortControllers.current).forEach((c) => c.abort());
    };
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  };

  // ── Download with SSE progress ──

  const handleDownload = (video: Video) => {
    if (!video.id || !video.video_id) {
      showToast('Video ID is missing', 'error');
      return;
    }

    if (progress[video.id]) return;

    const controller = new AbortController();
    abortControllers.current[video.id] = controller;

    setProgress((p) => ({
      ...p,
      [video.id]: { percent: 0, status: 'Connecting...' },
    }));

    const url = `/api/download?videoId=${encodeURIComponent(video.id)}&video_id=${encodeURIComponent(video.video_id)}`;

    fetch(url, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok || !res.body) {
          throw new Error('Stream failed');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const dataLine = line.replace(/^data: /, '').trim();
            if (!dataLine) continue;

            try {
              const event = JSON.parse(dataLine);

              if (event.type === 'progress') {
                setProgress((p) => ({
                  ...p,
                  [video.id]: {
                    percent: event.percent || 0,
                    speed: event.speed,
                    eta: event.eta,
                    size: event.size,
                    status: event.status || 'Downloading...',
                  },
                }));
              } else if (event.type === 'complete') {
                setVideos((prev) =>
                  prev.map((v) =>
                    v.id === video.id
                      ? { ...v, download_url: event.download_url, status: 'downloaded' as const }
                      : v
                  )
                );
                showToast(`Downloaded${event.file_size ? ` (${event.file_size})` : ''}`, 'success');
                setProgress((p) => {
                  const next = { ...p };
                  delete next[video.id];
                  return next;
                });
              } else if (event.type === 'error') {
                showToast(event.error || 'Download failed', 'error');
                setProgress((p) => {
                  const next = { ...p };
                  delete next[video.id];
                  return next;
                });
              }
            } catch { /* ignore parse errors */ }
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          showToast('Download connection failed', 'error');
        }
        setProgress((p) => {
          const next = { ...p };
          delete next[video.id];
          return next;
        });
      })
      .finally(() => {
        delete abortControllers.current[video.id];
      });
  };

  // ── Derived state ──

  const downloadedVideos = videos.filter(
    (v) => v.status === 'downloaded' || v.download_url
  );
  const availableForDownload = videos.filter(
    (v) => v.status !== 'downloaded' && !v.download_url
  );

  return (
    <div className="space-y-6 py-2">
      {/* Page Header */}
      <div>
        <h1 className="text-[24px] font-bold text-black">Downloads</h1>
        <p className="text-[14px] text-uber-body mt-1">
          Download your saved YouTube videos as MP4 files
        </p>
      </div>

      {/* Toasts */}
      <AnimatePresence>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onDismiss={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
          />
        ))}
      </AnimatePresence>

      {/* Video Player Modal */}
      <AnimatePresence>
        {playerVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 grid place-items-center p-4"
            onClick={() => setPlayerVideo(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="bg-white rounded-md shadow-medium overflow-hidden w-full max-w-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Player header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
                <h3 className="text-[14px] font-bold truncate pr-4 text-black">
                  {playerVideo.title || 'Untitled'}
                </h3>
                <button
                  onClick={() => setPlayerVideo(null)}
                  className="w-8 h-8 rounded-md bg-uber-chip grid place-items-center hover:bg-uber-hover transition-colors flex-shrink-0"
                >
                  <X className="w-4 h-4 text-uber-body" />
                </button>
              </div>

              {/* Video element */}
              <div className="bg-black">
                <video
                  src={playerVideo.download_url || ''}
                  controls
                  autoPlay
                  className="w-full max-h-[70vh]"
                  controlsList="nodownload"
                >
                  Your browser does not support the video element.
                </video>
              </div>

              {/* Player footer */}
              <div className="flex items-center justify-between px-5 py-3 border-t border-border">
                <div className="flex items-center gap-2 text-[12px] text-uber-muted">
                  <Film className="w-3 h-3" />
                  <span>MP4</span>
                  <span className="text-border">|</span>
                  <span>{new Date(playerVideo.created_at).toLocaleDateString()}</span>
                </div>
                <a
                  href={playerVideo.download_url || '#'}
                  download
                  className="text-[12px] font-medium text-black underline hover:no-underline transition-colors"
                >
                  Save to disk
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-md shadow-subtle overflow-hidden">
              <div className="aspect-video bg-uber-chip animate-pulse" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 bg-uber-chip rounded animate-pulse w-3/4" />
                <div className="h-4 bg-uber-chip rounded animate-pulse w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Downloaded */}
      {!loading && downloadedVideos.length > 0 && (
        <section>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-6 h-6 rounded-full bg-uber-chip grid place-items-center">
              <CheckCircle className="w-3.5 h-3.5 text-black" />
            </div>
            <h2 className="text-[18px] font-bold text-black">Downloaded</h2>
            <Badge variant="default">{downloadedVideos.length}</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {downloadedVideos.map((video, i) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-white rounded-md shadow-subtle overflow-hidden hover:shadow-medium transition-all duration-200 group"
              >
                {video.thumbnail && (
                  <div
                    className="relative aspect-video overflow-hidden bg-uber-chip cursor-pointer"
                    onClick={() => setPlayerVideo(video)}
                  >
                    <Image
                      src={video.thumbnail}
                      alt={video.title || ''}
                      fill
                      className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors grid place-items-center">
                      <div className="w-10 h-10 rounded-full bg-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity shadow-float">
                        <Play className="w-4 h-4 text-black ml-0.5" fill="currentColor" />
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4">
                  <h3 className="text-[13px] font-medium line-clamp-2 leading-snug mb-2.5 text-black">
                    {video.title || 'Untitled'}
                  </h3>

                  <div className="flex items-center gap-3 text-[12px] text-uber-muted mb-3">
                    <span className="flex items-center gap-1"><Film className="w-3 h-3" /> MP4</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(video.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1 gap-1.5"
                      onClick={() => setPlayerVideo(video)}
                    >
                      <Play className="w-3.5 h-3.5" /> Play
                    </Button>
                    <a href={video.download_url || '#'} download>
                      <Button variant="secondary" size="sm" title="Save to disk">
                        <Download className="w-4 h-4" />
                      </Button>
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Available for download */}
      {!loading && availableForDownload.length > 0 && (
        <section>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-6 h-6 rounded-full bg-uber-chip grid place-items-center">
              <Download className="w-3.5 h-3.5 text-black" />
            </div>
            <h2 className="text-[18px] font-bold text-black">Available for Download</h2>
            <Badge variant="secondary">{availableForDownload.length}</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableForDownload.map((video, i) => {
              const prog = progress[video.id];
              const isDownloading = !!prog;

              return (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="bg-white rounded-md shadow-subtle overflow-hidden hover:shadow-medium transition-all duration-200 group"
                >
                  {video.thumbnail && (
                    <div className="relative aspect-video overflow-hidden bg-uber-chip">
                      <Image
                        src={video.thumbnail}
                        alt={video.title || ''}
                        fill
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />

                      {/* Progress overlay */}
                      {isDownloading && (
                        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2">
                          <div className="text-white text-[28px] font-bold tabular-nums">
                            {Math.round(prog.percent)}%
                          </div>
                          <div className="w-3/4 h-1.5 bg-white/20 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-white rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${prog.percent}%` }}
                              transition={{ duration: 0.3, ease: 'easeOut' }}
                            />
                          </div>
                          <div className="text-white/70 text-[12px]">
                            {prog.status}
                            {prog.eta && prog.eta !== 'Unknown' ? ` · ETA ${prog.eta}` : ''}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="p-4">
                    <h3 className="text-[13px] font-medium line-clamp-2 leading-snug mb-2.5 text-black">
                      {video.title || 'Untitled'}
                    </h3>

                    <div className="flex items-center gap-3 text-[12px] text-uber-muted mb-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(video.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <Button
                      onClick={() => handleDownload(video)}
                      disabled={!video.video_id || isDownloading}
                      variant={isDownloading ? 'secondary' : 'default'}
                      size="sm"
                      className="w-full gap-1.5"
                    >
                      {isDownloading ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-uber-muted/30 border-t-uber-muted rounded-full animate-spin" />
                          {Math.round(prog.percent)}% — {prog.status}
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" /> Download Video
                        </>
                      )}
                    </Button>

                    {!video.video_id && (
                      <div className="flex items-center gap-1.5 mt-2.5 text-[12px] text-uber-muted">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Video ID not available
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty states */}
      {!loading && videos.length === 0 && (
        <EmptyState
          icon={Download}
          title="No videos yet"
          description="Add some videos to your library first, then download them here."
        />
      )}
    </div>
  );
}
