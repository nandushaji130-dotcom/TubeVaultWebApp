# 🎬 Watch Later

A mobile-responsive YouTube "Watch Later" web app built with Next.js 14 (App Router), Supabase, and Tailwind CSS.

## Features

- Paste any YouTube link to save it
- Auto-extracts thumbnails
- Card grid (1 col mobile, 2 tablet, 3 desktop)
- Click to watch in a new tab
- Delete with one tap
- Duplicate detection with friendly error
- Loading skeletons + empty state

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

Go to https://supabase.com and create a new project named `watch-later`.

In the SQL Editor, run the script at `supabase/schema.sql` to create the `videos` table and RLS policies.

### 3. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

You can find these in Supabase → Project Settings → API.

### 4. Run locally

```bash
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

```bash
npx vercel
```

Add the same environment variables in the Vercel project dashboard, then:

```bash
npx vercel --prod
```

## Project Structure

```
src/
├── app/
│   ├── layout.tsx       # Root layout + metadata
│   ├── page.tsx         # Main page (fetch + render)
│   └── globals.css      # Tailwind base styles
├── components/
│   ├── AddVideoForm.tsx # URL input + insert
│   ├── VideoCard.tsx    # Thumbnail card with Watch/Delete
│   └── VideoGrid.tsx    # Responsive grid + skeleton + empty state
├── lib/
│   ├── supabase.ts      # Supabase client
│   └── youtube.ts       # URL parsing + thumbnail helpers
└── types/
    └── video.ts         # Video type definition
```

## Notes

- The anon key is safe to expose client-side; RLS policies in `supabase/schema.sql` control access.
- This app has no auth — all visitors share the same list. Add Supabase Auth and a `user_id` column if you want per-user lists.
