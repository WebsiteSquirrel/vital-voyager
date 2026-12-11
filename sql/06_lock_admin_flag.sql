-- 🛡️ Vital Voyager — Lock the admin flag
--
-- Run this script in your Supabase SQL Editor after 01–05.
-- Safe to run more than once.
--
-- Problem it fixes:
--   * The profiles UPDATE policy lets a signed-in member update their own row,
--     with no limit on which columns. A member could set is_admin = true on
--     themselves straight from the browser and open the admin area.
--   * The lead_emails read policy trusted is_admin from auth user metadata,
--     which any member can set on themselves with supabase.auth.updateUser().
--
-- What it does:
--   1. Adds public.is_admin(): true only when the caller's profile row has
--      is_admin = true.
--   2. Adds a trigger on public.profiles that rejects any insert or update that
--      sets or changes is_admin, unless the caller is already an admin or is a
--      trusted backend role (service_role, or the SQL Editor / postgres).
--      Members can still edit their name, phone, avatar and other fields.
--   3. Adds WITH CHECK to the profiles update policy so a member can't move
--      their row to another id.
--   4. Makes the lead_emails read policy use public.is_admin() instead of
--      user metadata.
--
-- To make someone an admin after this, run in the SQL Editor:
--   UPDATE public.profiles SET is_admin = true WHERE email = 'person@domain.com';

-- 1. Helper: is the signed-in caller an admin?
--    security definer so it can read the caller's row regardless of RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- 2. Guard trigger on profiles.is_admin
--    Deliberately NOT security definer: current_user must stay the caller's
--    role (anon / authenticated / service_role / postgres) for the check.
create or replace function public.guard_profiles_is_admin()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Nothing to check if is_admin isn't being set or changed.
  if tg_op = 'UPDATE' and new.is_admin is not distinct from old.is_admin then
    return new;
  end if;
  if tg_op = 'INSERT' and coalesce(new.is_admin, false) = false then
    return new;
  end if;

  -- Browser / app requests run as anon or authenticated: only admins may pass.
  if current_user in ('anon', 'authenticated') then
    if not public.is_admin() then
      raise exception 'Only admins can change is_admin'
        using errcode = '42501'; -- insufficient_privilege
    end if;
  end if;

  -- service_role (server code), postgres (SQL Editor) and other backend roles
  -- are trusted.
  return new;
end;
$$;

drop trigger if exists guard_profiles_is_admin on public.profiles;
create trigger guard_profiles_is_admin
  before insert or update on public.profiles
  for each row execute function public.guard_profiles_is_admin();

-- 3. Members may only update their own row, and must keep it their own.
drop policy if exists "Users can update their own profile." on public.profiles;
create policy "Users can update their own profile." on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 4. Leads: read access based on the profiles flag, not user metadata.
drop policy if exists "Enable read access for authenticated admins only" on public.lead_emails;
create policy "Enable read access for authenticated admins only"
on public.lead_emails
for select
to authenticated
using (public.is_admin());
