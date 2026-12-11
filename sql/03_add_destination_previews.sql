-- 🛡️ Vital Voyager — Supabase Destination Previews Setup Migration
-- 
-- Run this script in your Supabase SQL Editor to create the table
-- for tracking monthly destination previews for Explorer users.

-- 1. Create the destination previews tracking table under the public schema
create table if not exists public.destination_previews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  destination_slug text not null,
  viewed_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable security filtering (Row Level Security)
alter table public.destination_previews enable row level security;

-- 3. Configure secure access policies
-- Users can view their own destination preview history
drop policy if exists "Users can view their own previews." on public.destination_previews;
create policy "Users can view their own previews." on public.destination_previews
  for select using (auth.uid() = user_id);

-- Users can insert their own destination preview logs
drop policy if exists "Users can insert their own previews." on public.destination_previews;
create policy "Users can insert their own previews." on public.destination_previews
  for insert with check (auth.uid() = user_id);

-- Add an index for faster queries on user views within the current month
create index if not exists idx_dest_previews_user_date on public.destination_previews (user_id, viewed_at);
