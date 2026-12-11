-- 🛡️ Vital Voyager — Supabase Profiles Database Setup Migration
-- 
-- Run this script in your Supabase SQL Editor to automatically create 
-- the secure profiles table, enable RLS policies, and install a trigger
-- that auto-syncs newly registered travelers.

-- 1. Create the secure profiles table under the public schema
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  phone text,
  emergency_contact_name text,
  emergency_contact_phone text,
  subscription_tier text default 'explorer',
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable security filtering (Row Level Security)
alter table public.profiles enable row level security;

-- 3. Configure secure access policies (Users can only see & edit their own rows)
drop policy if exists "Users can view their own profile." on public.profiles;
create policy "Users can view their own profile." on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Users can update their own profile." on public.profiles;
create policy "Users can update their own profile." on public.profiles
  for update using (auth.uid() = id);

-- 4. Create trigger function to automatically copy metadata from auth to profiles
create or replace function public.handle_new_user()
returns trigger
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, emergency_contact_name, emergency_contact_phone, subscription_tier)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'emergency_contact_name', ''),
    coalesce(new.raw_user_meta_data->>'emergency_contact_phone', ''),
    coalesce(new.raw_user_meta_data->>'subscription_tier', 'explorer')
  );
  return new;
end;
$$ language plpgsql;

-- 5. Bind the trigger to fire immediately after a user row is created in auth
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
