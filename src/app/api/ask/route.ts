import { NextRequest, NextResponse } from 'next/server';
import { answerQuestion } from '@/lib/ai';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { videoDbId, videoTitle, summary, question } = body;

    if (!videoDbId || !videoTitle || !question) {
      return NextResponse.json(
        { error: 'videoDbId, videoTitle and question are required' },
        { status: 400 }
      );
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: 'OPENROUTER_API_KEY is not configured. Add it to your .env.local file.' },
        { status: 500 }
      );
    }

    const answer = await answerQuestion(question, videoTitle, summary ?? '');

    const { error: insertError } = await supabase.from('questions').insert({
      video_id: videoDbId,
      question,
      answer,
    });

    if (insertError) {
      console.error('[ask] Supabase insert failed:', insertError);
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, answer });
  } catch (err) {
    console.error('[ask] Unexpected error:', err);
    const message = err instanceof Error ? err.message : 'Failed to answer question';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
