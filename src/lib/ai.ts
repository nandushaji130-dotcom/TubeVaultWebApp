const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = 'anthropic/claude-3-haiku';
const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

function assertKey() {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is not set. Add it to .env.local and Vercel.');
  }
}

async function callOpenRouter(prompt: string): Promise<string> {
  assertKey();
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenRouter ${response.status}: ${text}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response from OpenRouter');
  return content;
}

export type SummaryResult = {
  summary: string;
  takeaways: string[];
  tags: string[];
};

/**
 * Ask the model to produce a structured summary. Returns parsed JSON.
 * Tolerates markdown-fenced responses.
 */
export async function generateSummary(
  title: string,
  transcript?: string
): Promise<SummaryResult> {
  const content = transcript
    ? `Video title: ${title}\n\nTranscript:\n${transcript}`
    : `Video title: ${title}`;

  const prompt = `Based on this YouTube video, provide:
1. A 3-sentence summary
2. 5 key takeaways as bullet points
3. 3 suggested tags (single words)

${content}

Respond ONLY with valid JSON in this exact format (no markdown fences, no extra commentary):
{
  "summary": "...",
  "takeaways": ["...", "...", "...", "...", "..."],
  "tags": ["...", "...", "..."]
}`;

  const raw = await callOpenRouter(prompt);
  return parseSummaryJson(raw);
}

function parseSummaryJson(raw: string): SummaryResult {
  // Strip markdown code fences if present
  let cleaned = raw.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) cleaned = fenceMatch[1].trim();

  // Find the first `{` to the last `}` as a fallback
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  const parsed = JSON.parse(cleaned);
  return {
    summary: String(parsed.summary ?? ''),
    takeaways: Array.isArray(parsed.takeaways) ? parsed.takeaways.map(String) : [],
    tags: Array.isArray(parsed.tags) ? parsed.tags.map(String) : [],
  };
}

export async function answerQuestion(
  question: string,
  videoTitle: string,
  summary: string
): Promise<string> {
  const prompt = `You are a helpful assistant. Answer this question about a YouTube video.

Video title: ${videoTitle}
Summary: ${summary || '(no summary available)'}

Question: ${question}

Give a clear, concise answer based on the video content. If the summary does not contain enough detail, say so briefly.`;

  return callOpenRouter(prompt);
}
