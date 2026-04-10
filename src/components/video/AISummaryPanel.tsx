'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { Video } from '@/types/video';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';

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
      <EmptyState
        icon={Sparkles}
        title="No summary yet"
        description="Generate an AI-powered summary"
      >
        <Button
          variant="default"
          onClick={handleGenerate}
          isLoading={loading}
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Generate Summary
        </Button>
        {error && <p className="mt-3 text-[12px] text-red-500">{error}</p>}
      </EmptyState>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Text */}
      <p className="whitespace-pre-wrap text-[14px] text-foreground leading-relaxed">
        {video.summary}
      </p>

      {/* Tags */}
      {video.tags && video.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
          {video.tags.map((tag) => (
            <Badge key={tag} variant="info" className="text-[12px] px-2.5 py-1">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Regenerate Button */}
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="text-[12px] text-muted-foreground hover:text-foreground transition underline disabled:opacity-50"
      >
        {loading ? 'Regenerating...' : 'Regenerate'}
      </button>

      {error && <p className="text-[12px] text-red-500">{error}</p>}
    </div>
  );
}
