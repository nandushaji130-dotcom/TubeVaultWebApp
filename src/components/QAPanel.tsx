'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Question, Video } from '@/types/video';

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
    <div className="bg-gray-900/60 border border-gray-700 rounded-xl p-4 space-y-3">
      {loading ? (
        <p className="text-xs text-gray-500">Loading questions…</p>
      ) : questions.length === 0 ? (
        <p className="text-sm text-gray-500 italic">Ask anything about this video</p>
      ) : (
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {questions.map((q) => (
            <div key={q.id} className="text-sm">
              <p className="font-semibold text-white">Q: {q.question}</p>
              <p className="text-gray-300 mt-1 whitespace-pre-wrap">
                {q.answer ?? '…'}
              </p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAsk} className="flex gap-2 pt-2 border-t border-gray-700/50">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question…"
          className="flex-1 px-3 py-2 rounded-full bg-gray-800 text-white placeholder-gray-500 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm"
        />
        <button
          type="submit"
          disabled={asking || !question.trim()}
          className="px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:cursor-not-allowed text-white text-sm font-semibold transition"
        >
          {asking ? '…' : 'Ask'}
        </button>
      </form>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
