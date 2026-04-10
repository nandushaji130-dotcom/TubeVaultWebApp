'use client';

import { useState } from 'react';
import { AlertCircle, Check, Loader2, Link as LinkIcon } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

interface QuickAddProps {
  onAdded?: () => void;
}

export function QuickAdd({ onAdded }: QuickAddProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error' | 'duplicate'>('idle');
  const [message, setMessage] = useState('');

  const extractVideoId = (youtubeUrl: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/,
      /^([A-Za-z0-9_-]{11})$/,
    ];
    for (const pattern of patterns) {
      const match = youtubeUrl.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('idle');
    setMessage('');

    if (!url.trim()) {
      setStatus('error');
      setMessage('Please paste a YouTube link');
      return;
    }

    const videoId = extractVideoId(url.trim());
    if (!videoId) {
      setStatus('error');
      setMessage('Invalid YouTube URL');
      return;
    }

    setLoading(true);

    try {
      const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const oEmbedRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(youtubeUrl)}&format=json`
      );

      if (!oEmbedRes.ok) throw new Error('Failed to fetch video information');

      const oEmbedData = await oEmbedRes.json();
      const thumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

      const { error } = await supabase.from('videos').insert({
        url: youtubeUrl,
        title: oEmbedData.title,
        thumbnail,
        video_id: videoId,
        status: 'saved',
      });

      if (error) {
        if (error.code === '23505') {
          setStatus('duplicate');
          setMessage('Already saved');
        } else {
          throw error;
        }
      } else {
        setStatus('success');
        setMessage('Video saved!');
        setUrl('');
        onAdded?.();
        setTimeout(() => setStatus('idle'), 2000);
      }
    } catch (err) {
      console.error('Error saving video:', err);
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Failed to save video');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg p-5 shadow-subtle">
      <h2 className="text-[16px] font-bold mb-3">Quick Add</h2>
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="relative flex-1">
          <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-uber-muted" />
          <Input
            type="text"
            placeholder="Paste a YouTube link..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
            className="pl-9"
          />
        </div>
        <Button type="submit" disabled={loading} size="default">
          {loading && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </form>

      {message && (
        <div
          className={cn(
            'text-[13px] mt-3 py-2 px-3 rounded-md flex items-center gap-2',
            status === 'success' && 'bg-uber-chip text-black',
            status === 'error' && 'bg-uber-chip text-black',
            status === 'duplicate' && 'bg-uber-chip text-black'
          )}
        >
          {status === 'success' && <Check className="w-4 h-4" />}
          {(status === 'error' || status === 'duplicate') && <AlertCircle className="w-4 h-4" />}
          {message}
        </div>
      )}
    </div>
  );
}
