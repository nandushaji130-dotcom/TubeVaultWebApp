'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Question, Video } from '@/types/video';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type Props = {
  video: Video;
};

export default function QAPanel({ video }: Props) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(true);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('questions')
      .select('*')
      .eq('video_id', video.id)
      .order('created_at', { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setQuestions((data ?? []) as Question[]);
    }
    setLoading(false);
  }, [video.id]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    setError(null);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoDbId: video.id,
          videoTitle: video.title ?? video.url,
          summary: video.summary ?? '',
          question: question.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Failed to get answer.');
        return;
      }
      setQuestion('');
      await fetchQuestions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error.');
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Questions List */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {loading ? (
          <p className="text-[13px] text-uber-muted">Loading questions...</p>
        ) : questions.length === 0 ? (
          <p className="text-[14px] text-uber-body italic">
            Ask anything about this video
          </p>
        ) : (
          <div className="space-y-3">
            {questions.map((q) => (
              <div key={q.id} className="space-y-2">
                <div className="bg-uber-chip rounded-md p-3.5">
                  <p className="text-[14px] font-medium text-black">
                    Q: {q.question}
                  </p>
                </div>
                <div className="bg-white border border-border rounded-md p-3.5">
                  <p className="text-[14px] text-black whitespace-pre-wrap">
                    {q.answer ?? '...'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleAsk} className="sticky bottom-0 flex gap-2.5 pt-3 border-t border-border bg-white">
        <Input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question..."
          disabled={asking}
          className="flex-1"
        />
        <Button
          type="submit"
          variant="default"
          size="sm"
          disabled={asking || !question.trim()}
          isLoading={asking}
        >
          Ask
        </Button>
      </form>

      {/* Error Message */}
      {error && <p className="text-[12px] text-red-500">{error}</p>}
    </div>
  );
}
