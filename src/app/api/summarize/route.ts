import { NextRequest, NextResponse } from 'next/server';
import { generateSummary } from '@/lib/ai';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { videoId, title, url, transcript } = body;

    if (!videoId || !title) {
      return NextResponse.json(
        { error: 'videoId and title are required' },
        { status: 400 }
      );
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: 'OPENROUTER_API_KEY is not configured. Add it to your .env.local file.' },
        { status: 500 }
      );
    }

    // Pass title (and optional URL context) to AI
    const contextTitle = url ? `${title} (${url})` : title;
    const parsed = await generateSummary(contextTitle, transcript);

    const summaryText = `${parsed.summary}\n\nKey Takeaways:\n${parsed.takeaways
      .map((t: string) => `• ${t}`)
      .join('\n')}`;

    const { error: updateError } = await supabase
      .from('videos')
      .update({
        summary: summaryText,
        tags: parsed.tags,
        status: 'summarized',
      })
      .eq('id', videoId);

    if (updateError) {
      console.error('[summarize] Supabase update failed:', updateError);
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: parsed });
  } catch (err) {
    console.error('[summarize] Unexpected error:', err);
    const message = err instanceof Error ? err.message : 'Failed to generate summary';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
