// ============================================================
// Watch Later — YouTube auto-save content script
// ============================================================
//
// WHY HARDCODED?
// Chrome extensions run as plain browser JavaScript — there is no
// build step (like Webpack or Next.js) to inject environment variables.
// `process.env` does not exist at runtime in a browser extension, so
// using it causes "Uncaught ReferenceError: process is not defined".
//
// Since this is a personal, unpublished extension (never uploaded to
// the Chrome Web Store), hardcoding the Supabase anon key here is safe.
// The anon key is a public, read/write-scoped key already protected by
// Supabase Row Level Security (RLS) policies on the server side.
//
// If you ever need to change these values, edit them here and reload
// the extension from chrome://extensions.
// ============================================================
const SUPABASE_URL = 'https://dqcxwubybckwxuxsibsn.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRxY3h3dWJ5YmNrd3h1eHNpYnNuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2MjcxMTAsImV4cCI6MjA5MTIwMzExMH0.ZPqI3UETsxszIIhuWriiN7R1fNUcHYiwjMOcwPWRZOk';

(async function main() {
  // ---------------------------------------------------------------
  // IMPORTANT: Track which video ID we already saved in this page
  // context. YouTube is an SPA — clicking a new video doesn't do a
  // full page reload, so background.js re-injects this script.
  // A simple boolean guard (window.__watchLaterInjected = true)
  // would block ALL re-injections, meaning only the first video in
  // a session gets saved. Instead we store the last saved video ID
  // and skip only if it matches the current one.
  // ---------------------------------------------------------------
  const videoId = new URLSearchParams(window.location.search).get('v');
  if (!videoId) return;

  // Skip if we already saved this exact video in this page context
  if (window.__watchLaterSavedId === videoId) return;
  window.__watchLaterSavedId = videoId;

  // Wait for YouTube to finish setting the real document title.
  const title = await waitForTitle();
  if (!title) {
    showToast('❌ Save failed', 'error');
    return;
  }

  const cleanedTitle = title.replace(/\s*-\s*YouTube\s*$/, '').trim();
  const thumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  const url = `https://www.youtube.com/watch?v=${videoId}`;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/videos`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=representation',
      },
      body: JSON.stringify({
        url,
        title: cleanedTitle,
        thumbnail,
        video_id: videoId,
        status: 'saved',
      }),
    });

    if (res.status === 201 || res.status === 200) {
      const data = await res.json().catch(() => []);
      if (Array.isArray(data) && data.length === 0) {
        showToast('ℹ️ Already in Watch Later', 'info');
      } else {
        showToast('✅ Saved to Watch Later', 'success');
      }
    } else if (res.status === 409) {
      showToast('ℹ️ Already in Watch Later', 'info');
    } else {
      const text = await res.text().catch(() => '');
      console.warn('[Watch Later] save failed', res.status, text);
      showToast('❌ Save failed', 'error');
    }
  } catch (err) {
    console.warn('[Watch Later] network error', err);
    showToast('❌ Save failed', 'error');
  }
})();

function waitForTitle(timeoutMs = 10000, intervalMs = 250) {
  return new Promise((resolve) => {
    const start = Date.now();
    const tick = () => {
      const t = document.title;
      if (t && t !== 'YouTube' && t.trim() !== '') {
        return resolve(t);
      }
      if (Date.now() - start > timeoutMs) return resolve(null);
      setTimeout(tick, intervalMs);
    };
    tick();
  });
}

function showToast(message, kind = 'success') {
  const existing = document.getElementById('watch-later-toast');
  if (existing) existing.remove();

  const bg = {
    success: '#111827',
    info: '#1e293b',
    error: '#7f1d1d',
  }[kind] || '#111827';

  const toast = document.createElement('div');
  toast.id = 'watch-later-toast';
  toast.textContent = message;
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    padding: '12px 18px',
    background: bg,
    color: '#ffffff',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '14px',
    fontWeight: '600',
    borderRadius: '9999px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
    zIndex: '2147483647',
    opacity: '0',
    transform: 'translateY(10px)',
    transition: 'opacity 0.25s ease, transform 0.25s ease',
    border: '1px solid rgba(255,255,255,0.08)',
  });

  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
