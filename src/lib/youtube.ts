/**
 * Extracts the YouTube video ID from a URL.
 * Supports youtube.com/watch?v=, youtu.be/, and youtube.com/shorts/ formats.
 * Returns null if no valid ID is found.
 */
export function extractYouTubeId(url: string): string | null {
  if (!url) return null;

  try {
    const trimmed = url.trim();
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return isValidId(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (parsed.pathname === '/watch') {
        const id = parsed.searchParams.get('v');
        return id && isValidId(id) ? id : null;
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        return isValidId(id) ? id : null;
      }
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/')[2];
        return isValidId(id) ? id : null;
      }
    }

    return null;
  } catch {
    return null;
  }
}

function isValidId(id: string | undefined): id is string {
  return !!id && /^[a-zA-Z0-9_-]{11}$/.test(id);
}

export function getThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * Fetches the video title from YouTube's public oEmbed endpoint.
 * No API key required; CORS-enabled for browser use.
 * Returns null if the request fails (e.g. private/removed video).
 */
export async function fetchYouTubeTitle(videoUrl: string): Promise<string | null> {
  try {
    const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      videoUrl
    )}&format=json`;
    const res = await fetch(endpoint);
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string };
    return data.title ?? null;
  } catch {
    return null;
  }
}
