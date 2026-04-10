# Watch Later — Chrome Extension

Auto-saves every YouTube video you open to your Watch Later Supabase dashboard.

## Setup

1. Open `content.js` and `popup.js`. At the top of each file, replace:
   - `SUPABASE_URL` with your Supabase project URL (e.g. `https://abc123.supabase.co`)
   - `SUPABASE_KEY` with your Supabase anon key
   - `DASHBOARD_URL` (popup.js only) with your deployed Vercel dashboard URL
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** (toggle in the top right).
4. Click **Load unpacked** and select this `extension/` folder.
5. Pin the extension for easy access.

## Usage

- Open any `youtube.com/watch?v=...` page. A toast appears confirming the save.
- Click the extension icon to see the last 8 saved videos, open them, or delete them.
- Click **Open Dashboard** to jump to your full dashboard.

## Notes

- This folder is **not** deployed to Vercel (see `.vercelignore` in the project root).
- The anon key is embedded in the extension — keep it private and don't publish to the Chrome Web Store.
- The service worker re-injects `content.js` on SPA navigation between videos.
