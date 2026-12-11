-- 🛡️ Vital Voyager — Add Admin Column Migration
-- 
-- Run this script in your Supabase SQL Editor to add the `is_admin` 
-- column to the public.profiles table.

-- 1. Add column is_admin if it doesn't already exist
alter table public.profiles 
add column if not exists is_admin boolean default false;

-- 2. Promote your first admin traveler (Uncomment and replace email to promote yourself)
-- UPDATE public.profiles SET is_admin = true WHERE email = 'your-email@domain.com';
