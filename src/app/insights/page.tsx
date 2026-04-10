'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Toast } from '@/components/ui/Toast';
import {
  Brain,
  Sparkles,
  Play,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { Video } from '@/types/video';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 120, damping: 18 },
  },
};

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'warning';
}

function VideoCardSkeleton() {
  return (
    <div className="rounded-md bg-white shadow-subtle overflow-hidden">
      <div className="h-48 bg-uber-chip animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-uber-chip rounded animate-pulse w-3/4" />
        <div className="h-3 bg-uber-chip rounded animate-pulse w-full" />
        <div className="h-3 bg-uber-chip rounded animate-pulse w-5/6" />
        <div className="flex gap-2">
          <div className="h-6 bg-uber-chip rounded-pill animate-pulse w-20" />
          <div className="h-6 bg-uber-chip rounded-pill animate-pulse w-20" />
        </div>
      </div>
    </div>
  );
}

function SummarizedVideoCard({ video }: { video: Video }) {
  const [expanded, setExpanded] = useState(false);
  const summaryPreview = video.summary
    ? video.summary.substring(0, 120) + (video.summary.length > 120 ? '...' : '')
    : 'No summary available';

  return (
    <motion.div variants={cardVariants}>
      <div className="bg-white rounded-md overflow-hidden h-full flex flex-col shadow-subtle hover:shadow-medium transition-all duration-200">
        {video.thumbnail && (
          <div className="relative h-48 overflow-hidden bg-uber-chip">
            <img
              src={video.thumbnail}
              alt={video.title || 'Video'}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3">
              <Badge variant="default" className="flex items-center gap-1 text-[12px]">
                <CheckCircle className="h-3 w-3" />
                Summarized
              </Badge>
            </div>
          </div>
        )}
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-start gap-2.5 mb-3">
            <div className="w-7 h-7 rounded-md bg-uber-chip grid place-items-center flex-shrink-0">
              <Brain className="h-3.5 w-3.5 text-black" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[14px] font-medium line-clamp-2 text-black">
                {video.title || 'Untitled Video'}
              </h3>
            </div>
          </div>
          <div className="flex-1">
            <p className="text-[13px] text-uber-body leading-relaxed">
              {expanded ? video.summary : summaryPreview}
            </p>
            {video.summary && video.summary.length > 120 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-[12px] text-black hover:underline mt-2 flex items-center gap-1 font-medium"
              >
                {expanded ? (
                  <>Show less <ChevronUp className="h-3 w-3" /></>
                ) : (
                  <>Read more <ChevronDown className="h-3 w-3" /></>
                )}
              </button>
            )}
          </div>

          {video.tags && video.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {video.tags.map((tag, idx) => (
                <Badge key={idx} variant="secondary" className="text-[12px]">{tag}</Badge>
              ))}
            </div>
          )}

          {!video.tags || video.tags.length === 0 ? (
            <div className="text-[12px] text-uber-muted italic mt-3">No tags available</div>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}

function UnsummarizedVideoCard({
  video,
  onGenerateSummary,
  isProcessing,
}: {
  video: Video;
  onGenerateSummary: (video: Video) => Promise<void>;
  isProcessing: boolean;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerateSummary = async () => {
    setIsLoading(true);
    try { await onGenerateSummary(video); } finally { setIsLoading(false); }
  };

  return (
    <motion.div variants={cardVariants}>
      <div className="bg-white rounded-md overflow-hidden h-full flex flex-col shadow-subtle hover:shadow-medium transition-all duration-200">
        {video.thumbnail && (
          <div className="relative h-48 overflow-hidden bg-uber-chip">
            <img
              src={video.thumbnail}
              alt={video.title || 'Video'}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3">
              <Badge variant="secondary" className="flex items-center gap-1 text-[12px]">
                <AlertCircle className="h-3 w-3" />
                Pending
              </Badge>
            </div>
          </div>
        )}
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-start gap-2.5 mb-4">
            <div className="w-7 h-7 rounded-md bg-uber-chip grid place-items-center flex-shrink-0">
              <Play className="h-3.5 w-3.5 text-black" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[14px] font-medium line-clamp-2 text-black">
                {video.title || 'Untitled Video'}
              </h3>
            </div>
          </div>
          <Button
            onClick={handleGenerateSummary}
            isLoading={isLoading || isProcessing}
            disabled={isLoading || isProcessing}
            className="w-full"
            variant="default"
            size="sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isLoading || isProcessing ? 'Generating...' : 'Generate Summary'}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export default function InsightsPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [summarizingAll, setSummarizingAll] = useState(false);
  const [processProgress, setProcessProgress] = useState<{ current: number; total: number; } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const fetchVideos = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error('Error fetching videos:', error);
      setToast({ message: error instanceof Error ? error.message : 'Failed to fetch videos', type: 'error' });
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchVideos(); }, [fetchVideos]);

  const summarizedVideos = videos.filter((v) => v.status === 'summarized' || v.summary !== null);
  const unsummarizedVideos = videos.filter((v) => v.summary === null && v.status !== 'summarized');

  const generateSummaryForVideo = async (video: Video) => {
    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId: video.id, title: video.title, url: video.url }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate summary');
      }
      setVideos((prev) => prev.map((v) => v.id === video.id ? { ...v, status: 'summarized' as const, summary: 'Summary generated successfully' } : v));
      setToast({ message: `Summary generated for "${video.title}"`, type: 'success' });
      await fetchVideos();
    } catch (error) {
      console.error('Error generating summary:', error);
      setToast({ message: error instanceof Error ? error.message : 'Failed to generate summary', type: 'error' });
    }
  };

  const summarizeAll = async () => {
    if (unsummarizedVideos.length === 0) { setToast({ message: 'No videos to summarize', type: 'warning' }); return; }
    setSummarizingAll(true);
    setProcessProgress({ current: 0, total: unsummarizedVideos.length });
    for (let i = 0; i < unsummarizedVideos.length; i++) {
      setProcessProgress({ current: i + 1, total: unsummarizedVideos.length });
      try {
        await generateSummaryForVideo(unsummarizedVideos[i]);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (error) { console.error(`Error summarizing video ${unsummarizedVideos[i].id}:`, error); }
    }
    setSummarizingAll(false);
    setProcessProgress(null);
    setToast({ message: `Completed! ${unsummarizedVideos.length} videos summarized.`, type: 'success' });
  };

  return (
    <div className="space-y-6 py-2">
      {/* Page Header */}
      <div>
        <h1 className="text-[24px] font-bold text-black">AI Insights</h1>
        <p className="text-[14px] text-uber-body mt-1">
          View and manage AI-generated summaries of your videos
        </p>
      </div>

      {/* Stats */}
      {videos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-md shadow-subtle p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] text-uber-muted">Total Videos</p>
                <p className="text-[32px] font-bold text-black mt-1">{videos.length}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-uber-chip grid place-items-center">
                <Play className="h-5 w-5 text-black" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-md shadow-subtle p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] text-uber-muted">Summarized</p>
                <p className="text-[32px] font-bold text-black mt-1">{summarizedVideos.length}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-uber-chip grid place-items-center">
                <CheckCircle className="h-5 w-5 text-black" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-md shadow-subtle p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] text-uber-muted">Pending</p>
                <p className="text-[32px] font-bold text-black mt-1">{unsummarizedVideos.length}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-uber-chip grid place-items-center">
                <AlertCircle className="h-5 w-5 text-black" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summarize All */}
      {unsummarizedVideos.length > 0 && (
        <div className="flex items-center gap-3">
          <Button onClick={summarizeAll} isLoading={summarizingAll} disabled={summarizingAll} size="sm" variant="default">
            <Sparkles className="h-4 w-4" /> Summarize All
          </Button>
          {processProgress && (
            <div className="flex items-center gap-2">
              <Spinner size="sm" />
              <span className="text-[13px] text-uber-muted">Processing {processProgress.current} of {processProgress.total}...</span>
            </div>
          )}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => <VideoCardSkeleton key={idx} />)}
        </motion.div>
      )}

      {/* Empty */}
      {!loading && videos.length === 0 && (
        <EmptyState icon={Brain} title="No videos yet" description="Start adding videos to your library to get AI-generated insights and summaries." />
      )}

      {/* Summarized Videos */}
      {!loading && summarizedVideos.length > 0 && (
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-7 h-7 rounded-full bg-uber-chip grid place-items-center">
              <CheckCircle className="h-3.5 w-3.5 text-black" />
            </div>
            <h2 className="text-[18px] font-bold text-black">Summarized Videos</h2>
            <Badge variant="default">{summarizedVideos.length}</Badge>
          </div>
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summarizedVideos.map((video) => <SummarizedVideoCard key={video.id} video={video} />)}
          </motion.div>
        </div>
      )}

      {/* Unsummarized Videos */}
      {!loading && unsummarizedVideos.length > 0 && (
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-7 h-7 rounded-full bg-uber-chip grid place-items-center">
              <AlertCircle className="h-3.5 w-3.5 text-black" />
            </div>
            <h2 className="text-[18px] font-bold text-black">Needs Summary</h2>
            <Badge variant="secondary">{unsummarizedVideos.length}</Badge>
          </div>
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unsummarizedVideos.map((video) => (
              <UnsummarizedVideoCard key={video.id} video={video} onGenerateSummary={generateSummaryForVideo}
                isProcessing={summarizingAll && unsummarizedVideos.find((v) => v.id === video.id) !== undefined} />
            ))}
          </motion.div>
        </div>
      )}

      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
