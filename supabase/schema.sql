-- Run this in the Supabase SQL Editor for project "watch-later"

create table if not exists videos (
  id uuid default gen_random_uuid() primary key,
  url text not null unique,
  title text,
  thumbnail text,
  created_at timestamp with time zone default now()
);


