# 🎬 Watch Later — Smart YouTube Knowledge Dashboard

A mobile-responsive Next.js 14 dashboard that saves YouTube videos, auto-summarizes them with AI, and lets you ask questions about what you've watched. Ships with a Chrome extension that auto-saves every video you open.

## Features

- Paste a YouTube URL or let the Chrome extension auto-save while you browse
- Card grid with responsive layout (1/2/3 cols)
- AI-generated 3-sentence summaries, key takeaways, and tags via OpenRouter
- Per-video Q&A panel — ask anything and answers persist in Supabase
- Full-text search across titles, summaries, and tags (client-side, debounced)
- Status filters: All / Summarized / Downloaded
- Status badges on every card

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Supabase (Postgres + REST)
- Tailwind CSS
- OpenRouter (`anthropic/claude-3-haiku`) for summaries and Q&A
- Chrome Extension (Manifest V3) for auto-save

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Supabase — fresh project

Run `supabase/schema.sql` in the SQL editor (creates the `videos` table and RLS policies).

### 3. Supabase — smart dashboard upgrade (additive)

Run `supabase/migration_smart_dashboard.sql` in the SQL editor. This is additive and safe to run on an existing `videos` table — it adds `status`, `summary`, `tags`, `ai_notes`, `transcript`, `download_url`, `video_id`, creates the `questions` table, and adds the update policy the API routes need.

### 4. Environment variables

Copy `.env.local.example` → `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
OPENROUTER_API_KEY=your_openrouter_key
```

`OPENROUTER_API_KEY` is **server-side only** (no `NEXT_PUBLIC_` prefix) — all AI calls go through `/api/summarize` and `/api/ask`.

### 5. Run locally

```bash
npm run dev
```

## Deploy to Vercel

```bash
npx vercel
```

Add all three env vars in the Vercel dashboard (including `OPENROUTER_API_KEY`), then:

```bash
npx vercel --prod
```

The `extension/` and `supabase/` folders are listed in `.vercelignore` so they are never built.

## Chrome extension

See `extension/README.md` for setup. Quick version:

1. Edit `extension/content.js` and `extension/popup.js` — fill in `SUPABASE_URL`, `SUPABASE_KEY`, and `DASHBOARD_URL`.
2. Chrome → `chrome://extensions` → enable Developer mode → **Load unpacked** → pick the `extension/` folder.
3. Open any YouTube video — a toast confirms the save. Click the extension icon for the popup list.

## Project structure

```
watch-later/
├── extension/                  # Chrome extension (not deployed)
│   ├── manifest.json
│   ├── content.js              # Auto-save on youtube.com/watch
│   ├── background.js           # SPA-nav re-injection
│   ├── popup.html / .css / .js # Last-8 list + delete
│   ├── icons/
│   └── README.md
├── supabase/
│   ├── schema.sql                     # Base schema
│   └── migration_smart_dashboard.sql  # Additive upgrade
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Dashboard: search + filters + grid
│   │   ├── globals.css
│   │   └── api/
│   │       ├── summarize/route.ts
│   │       └── ask/route.ts
│   ├── components/
│   │   ├── AddVideoForm.tsx
│   │   ├── SearchBar.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── VideoCard.tsx       # Summarize/Ask/Delete actions
│   │   ├── VideoGrid.tsx       # Filters + search
│   │   ├── AISummaryPanel.tsx
│   │   └── QAPanel.tsx
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── youtube.ts
│   │   └── ai.ts               # OpenRouter calls
│   └── types/
│       └── video.ts            # Video + Question types
├── .env.local.example
├── .vercelignore
└── README.md
```

## Notes

- The anon key is safe client-side; RLS policies in the SQL files control access.
- The extension uses the anon key directly. Don't publish it to the Chrome Web Store.
- All AI calls go through Next.js API routes so `OPENROUTER_API_KEY` stays server-side.
- Existing save/delete flows are unchanged; the upgrade is fully additive.
