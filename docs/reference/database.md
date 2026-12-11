# Database Schema

::: info
Technical reference for developers.
:::

All tables live in Supabase Postgres (schema `public`) plus Supabase's built-in `auth.users`. Migrations are the numbered files in `sql/`. **Run them by hand, in order,** in the Supabase SQL Editor; they are not applied automatically.

```mermaid
erDiagram
  auth_users ||--|| profiles : "id"
  auth_users ||--o{ destination_previews : "user_id"
  profiles {
    uuid id PK "FK auth.users.id, on delete cascade"
    text email
    text full_name
    text phone
    text emergency_contact_name
    text emergency_contact_phone
    text subscription_tier "default 'explorer'"
    text avatar_url "base64 data URL"
    boolean is_admin "default false"
    text stripe_customer_id
    text stripe_subscription_id
    timestamptz updated_at "not null default now()"
  }
  destination_previews {
    uuid id PK "gen_random_uuid()"
    uuid user_id FK "auth.users.id, on delete cascade"
    text destination_slug "Webflow CMS slug"
    timestamptz viewed_at "not null default now() UTC"
  }
  lead_emails {
    uuid id PK "gen_random_uuid()"
    text email "not null"
    text source "not null"
    timestamptz created_at "not null default now()"
  }
```

## `public.profiles`

| Column | Type | Default | Defined in | Notes |
|---|---|---|---|---|
| `id` | `uuid` PK | n/a | `sql/01_setup_profiles.sql` | `references auth.users on delete cascade` |
| `email` | `text` | n/a | `sql/01_setup_profiles.sql` | Copied at signup; updated by email change |
| `full_name` | `text` | n/a | `sql/01_setup_profiles.sql` | |
| `phone` | `text` | n/a | `sql/01_setup_profiles.sql` | |
| `emergency_contact_name` | `text` | n/a | `sql/01_setup_profiles.sql` | |
| `emergency_contact_phone` | `text` | n/a | `sql/01_setup_profiles.sql` | |
| `subscription_tier` | `text` | `'explorer'` | `sql/01_setup_profiles.sql` | `explorer` / `voyager` / `elite` (no CHECK constraint) |
| `updated_at` | `timestamptz` | `now()` UTC | `sql/01_setup_profiles.sql` | not null |
| `avatar_url` | `text` | n/a | `sql/02_add_avatar_column.sql` | base64 JPEG |
| `is_admin` | `boolean` | `false` | `sql/04_add_is_admin_column.sql` | |
| `stripe_customer_id` | `text` | n/a | **⚠ no migration in repo** | Used throughout the code; must exist in the live DB |
| `stripe_subscription_id` | `text` | n/a | **⚠ no migration in repo** | Same as above |

**RLS:** enabled. Members can `SELECT` and `UPDATE` only their own row (`auth.uid() = id`). No `INSERT`/`DELETE` policies (rows are created by the trigger).

**Admin lock** (`sql/06_lock_admin_flag.sql`): trigger `guard_profiles_is_admin` blocks browser requests from changing `is_admin` unless the caller is already an admin. Helper function `public.is_admin()` returns whether the caller is an admin.
**Trigger:** `on_auth_user_created` (after insert on `auth.users`) → `public.handle_new_user()` (security definer).

## `public.destination_previews` (`sql/03_add_destination_previews.sql`)

Ledger of which destination slugs an Explorer has opened. RLS: users can `SELECT` and `INSERT` their own rows. Index `idx_dest_previews_user_date (user_id, viewed_at)`. Old rows (before the current month) are deleted lazily by the dashboard, session API and preview API using the service role.

## `public.lead_emails` (`sql/05_create_leads_table.sql`)

RLS enabled. `INSERT` allowed for `service_role`. `SELECT` for admins only (`public.is_admin()`, after running `sql/06_lock_admin_flag.sql`). The app reads and writes leads with the service role.

## Supabase Auth `user_metadata` (per user, stored in the JWT/cookie)

| Key | Set by | Purpose |
|---|---|---|
| `full_name` | signup, profile update | Fallback display name |
| `phone` | profile update | |
| `subscription_tier` | signup (`explorer`), checkout, `stripe-sync.ts` | Fallback tier only if `profiles` can't be read |
| `intended_tier` | signup; reset after checkout return | Triggers auto-checkout on dashboard |
| `stripe_customer_id` | dashboard/checkout/portal | Fallback customer ID |
| `avatar_url` | forced to `null` | Prevents cookie bloat |

## Browser state

| Store | Key | Written by | Purpose |
|---|---|---|---|
| `localStorage` | `vv_profile_cache` | `gating.js`, `ProfileBinder.tsx` | Instant paint of name/tier/avatar; cleared on logout and on `/login`, `/signup` |
| `localStorage` | `vv_reset_active`, `vv_reset_unloaded` | `ResetPasswordForm.tsx` | Forces sign-out if user leaves the reset flow |
| Cookies | `sb-<project>-auth-token*` | `@supabase/ssr` | Auth session (SameSite=Lax) |

## Data held outside Supabase

| Data | System of record |
|---|---|
| Destination dossiers, marketing pages, CMS collections | **Webflow CMS / Designer** |
| Payment methods, invoices, subscription status, prices, coupons | **Stripe** |
| Passwords, email verification state | **Supabase Auth** (`auth.users`) |
