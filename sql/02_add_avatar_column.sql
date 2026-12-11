-- 🛡️ Vital Voyager — Add Profile Avatar Column Setup Migration
-- 
-- Run this script in your Supabase SQL Editor to add support
-- for storing traveler profile avatar pictures.

-- Add avatar_url column to profiles table if it doesn't exist
alter table public.profiles add column if not exists avatar_url text;
