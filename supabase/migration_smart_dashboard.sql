-- Run this in the Supabase SQL Editor for project "watch-later"
-- This migration is ADDITIVE. It does not drop or recreate the existing videos table.

-- 1. Add new columns to videos
alter table videos
  add column if not exists status text default 'saved',
  add column if not exists summary text,
  add column if not exists tags text[],
  add column if not exists ai_notes text,
  add column if not exists transcript text,
  add column if not exists download_url text,
  add column if not exists video_id text;

-- 2. Backfill video_id from existing url values
update videos
set video_id = substring(url from 'v=([^&]+)')
where video_id is null and url like '%youtube.com/watch%';

update videos
set video_id = substring(url from 'youtu\.be/([^?]+)')
where video_id is null and url like '%youtu.be%';

-- 3. Ensure status defaults for any pre-existing rows
update videos 
set status = 'saved' 
where status is null;

-- 4. Create questions table
create table if not exists questions (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references videos(id) on delete cascade,
  question text not null,
  answer text,
  created_at timestamp with time zone default now()
);