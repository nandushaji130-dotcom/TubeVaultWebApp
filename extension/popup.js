// ============================================================
// Watch Later — popup script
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
const DASHBOARD_URL = 'https://tube-vault-web-app.vercel.app/';

// ---- DOM refs ----
const listEl         = document.getElementById('video-list');
const countEl        = document.getElementById('count');
const dashboardLink  = document.getElementById('dashboard-link');
const footerDashboard = document.getElementById('footer-dashboard');
const currentBanner  = document.getElementById('current-video-banner');
const currentTitle   = document.getElementById('current-title');
const currentThumb   = document.getElementById('current-thumb');
const bannerStatus   = document.getElementById('banner-status');

dashboardLink.href   = DASHBOARD_URL;
footerDashboard.href = DASHBOARD_URL;

document.addEventListener('DOMContentLoaded', async () => {
  await detectCurrentVideo();
  await loadVideos();
});

// ---------------------------------------------------------------
// Detect the active tab — if it's a YouTube video, show a banner
// and auto-save it immediately.
// ---------------------------------------------------------------
async function detectCurrentVideo() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) return;

    const url = new URL(tab.url);
    if (!url.hostname.includes('youtube.com') || url.pathname !== '/watch') return;

    const videoId = url.searchParams.get('v');
    if (!videoId) return;

    const videoUrl  = `https://www.youtube.com/watch?v=${videoId}`;
    const thumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    const title     = (tab.title || '').replace(/\s*-\s*YouTube\s*$/, '').trim() || videoUrl;

    // Show the banner
    currentBanner.style.display = 'block';
    currentThumb.src = thumbnail;
    currentTitle.textContent = title;

    // Auto-save
    const existing = await checkIfSaved(videoId);
    if (existing) {
      setStatus('Saved', 'success');
      dismissBannerAfter(3000);
    } else {
      setStatus('Saving…', 'saving');
      const ok = await saveVideo({ url: videoUrl, title, thumbnail, video_id: videoId });
      if (ok) {
        setStatus('Saved', 'success');
        await loadVideos();
        dismissBannerAfter(3000);
      } else {
        setStatus('Failed', 'error');
        dismissBannerAfter(4000);
      }
    }
  } catch (err) {
    console.debug('[Watch Later] detectCurrentVideo error', err);
  }
}

function setStatus(text, kind) {
  const icons = { success: '✓', error: '✕', saving: '' };
  bannerStatus.textContent = (icons[kind] ? icons[kind] + ' ' : '') + text;
  bannerStatus.className = 'banner-badge ' + kind;
  bannerStatus.style.display = 'inline-block';
}

function dismissBannerAfter(ms) {
  setTimeout(() => currentBanner.classList.add('fade-out'), ms);
}

// ---------------------------------------------------------------
// Supabase helpers
// ---------------------------------------------------------------
function sbHeaders() {
  return { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` };
}

async function checkIfSaved(videoId) {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/videos?video_id=eq.${videoId}&select=id&limit=1`,
      { headers: sbHeaders() }
    );
    if (!res.ok) return false;
    const data = await res.json();
    return Array.isArray(data) && data.length > 0;
  } catch { return false; }
}

async function saveVideo({ url, title, thumbnail, video_id }) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/videos`, {
      method: 'POST',
      headers: {
        ...sbHeaders(),
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=representation',
      },
      body: JSON.stringify({ url, title, thumbnail, video_id, status: 'saved' }),
    });
    return res.status === 201 || res.status === 200;
  } catch { return false; }
}

async function loadVideos() {
  listEl.innerHTML = `
    <li class="skeleton-wrap">
      <div class="skeleton-item"><div class="sk-thumb"></div><div class="sk-text"><div class="sk-line"></div><div class="sk-line short"></div></div></div>
      <div class="skeleton-item"><div class="sk-thumb"></div><div class="sk-text"><div class="sk-line"></div><div class="sk-line short"></div></div></div>
      <div class="skeleton-item"><div class="sk-thumb"></div><div class="sk-text"><div class="sk-line"></div><div class="sk-line short"></div></div></div>
    </li>`;
  try {
    const [videos, total] = await Promise.all([fetchLast8(), fetchTotal()]);
    render(videos);
    countEl.textContent = total;
  } catch (err) {
    console.error('[Watch Later] popup load failed', err);
    listEl.innerHTML = `
      <li class="state-empty">
        <div class="empty-icon">⚠</div>
        <div class="empty-title">Couldn't load videos</div>
        <div class="empty-sub">Check your connection and try again</div>
      </li>`;
  }
}

async function fetchLast8() {
  const url = `${SUPABASE_URL}/rest/v1/videos?select=id,url,title,thumbnail,created_at&order=created_at.desc&limit=8`;
  const res = await fetch(url, { headers: sbHeaders() });
  if (!res.ok) throw new Error(`fetch failed ${res.status}`);
  return res.json();
}

async function fetchTotal() {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/videos?select=id`, {
    headers: { ...sbHeaders(), Prefer: 'count=exact' },
  });
  const range = res.headers.get('content-range');
  if (range) {
    const parts = range.split('/');
    return parseInt(parts[1] ?? '0', 10) || 0;
  }
  try {
    const arr = await res.json();
    return Array.isArray(arr) ? arr.length : 0;
  } catch { return 0; }
}

async function deleteVideo(id) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/videos?id=eq.${id}`, {
    method: 'DELETE',
    headers: sbHeaders(),
  });
  return res.ok;
}

// ---------------------------------------------------------------
// Time-ago
// ---------------------------------------------------------------
function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

// ---------------------------------------------------------------
// Render
// ---------------------------------------------------------------
function render(videos) {
  if (!videos || videos.length === 0) {
    listEl.innerHTML = `
      <li class="state-empty">
        <div class="empty-icon">
          <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
            <rect x="2" y="4" width="16" height="12" rx="3" stroke="currentColor" stroke-width="1.4" fill="none"/>
            <path d="M8.5 8v4l3.5-2-3.5-2z" fill="currentColor"/>
          </svg>
        </div>
        <div class="empty-title">No saved videos yet</div>
        <div class="empty-sub">Open a YouTube video — it saves automatically</div>
      </li>`;
    return;
  }

  listEl.innerHTML = '';

  videos.forEach((v, i) => {
    const li = document.createElement('li');
    li.className = 'vid';
    li.style.animationDelay = `${i * 40}ms`;

    // Thumbnail with play overlay
    const thumbWrap = document.createElement('div');
    thumbWrap.className = 'vid-thumb-wrap';

    const img = document.createElement('img');
    img.className = 'vid-thumb';
    img.src = v.thumbnail || '';
    img.alt = '';
    thumbWrap.appendChild(img);

    const play = document.createElement('div');
    play.className = 'vid-play';
    play.innerHTML = '<svg viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>';
    thumbWrap.appendChild(play);

    // Meta
    const meta = document.createElement('div');
    meta.className = 'vid-meta';

    const title = document.createElement('div');
    title.className = 'vid-title';
    title.textContent = v.title || v.url;

    const time = document.createElement('div');
    time.className = 'vid-time';
    time.textContent = timeAgo(v.created_at);

    meta.appendChild(title);
    meta.appendChild(time);

    // Delete
    const del = document.createElement('button');
    del.className = 'vid-del';
    del.title = 'Remove';
    del.innerHTML = '<svg viewBox="0 0 16 16" fill="none"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    del.addEventListener('click', async (e) => {
      e.stopPropagation();
      del.disabled = true;
      li.style.opacity = '0.35';
      li.style.transition = 'all .25s ease';

      const ok = await deleteVideo(v.id);
      if (ok) {
        li.style.transform = 'translateX(16px) scale(.96)';
        li.style.opacity = '0';
        setTimeout(() => {
          li.remove();
          if (!listEl.querySelector('.vid')) {
            render([]);
          }
          const curr = parseInt(countEl.textContent, 10) || 0;
          countEl.textContent = Math.max(0, curr - 1);
        }, 260);
      } else {
        li.style.opacity = '1';
        del.disabled = false;
      }
    });

    li.addEventListener('click', () => chrome.tabs.create({ url: v.url }));

    li.appendChild(thumbWrap);
    li.appendChild(meta);
    li.appendChild(del);
    listEl.appendChild(li);
  });
}
