# Authentication

Logins are handled by **Supabase**. Members use email and password.

## Sign-up

1. The member fills in the sign-up form at `/app/signup`.
2. Supabase emails them a confirmation link.
3. Clicking the link logs them in and opens the dashboard.
4. Everyone starts on the free **Explorer** plan. If they chose a paid plan, checkout opens automatically on the dashboard.

Tip: Webflow buttons can pre-select a plan, for example `/app/signup?tier=voyager`.

::: details For developers
- Form: `src/app/signup/SignupForm.tsx` (reads `?email=`, `?tier=`, `?plan=`, `?subscriptionOption=`).
- Action: `signup()` in `src/app/auth/actions.ts` → `supabase.auth.signUp` with metadata `full_name`, `subscription_tier: 'explorer'`, `intended_tier`.
- A database trigger (`handle_new_user`, `sql/01_setup_profiles.sql`) creates the `profiles` row.
- Email link → `GET /app/auth/callback` (`src/app/auth/callback/route.ts`) swaps the code for a login cookie and redirects. It only redirects to approved domains; others get a warning page.
- If the link fails, it redirects to `/app/auth/auth-code-error`, which has no page yet (shows a 404).
:::

## Log in and log out

- Log in at `/app/login`. Members go straight to the dashboard.
- Logged-in members who open the login or sign-up page are sent to the dashboard.
- Log out from the dashboard, or from any Webflow button set up as a logout link.

::: details For developers
- Login: `login()` → `signInWithPassword`.
- Logout: `signout()` Server Action, or `GET /app/api/auth/signout` (used by `data-auth="logout"` elements).
- `src/middleware.ts` refreshes the login cookie on every request.
- Middleware does **not** block guests. Each protected page checks for a user itself (`dashboard`, `admin`, `reset-password`). New protected pages must do the same.
:::

## Passwords and email

| Member wants to… | Where |
|---|---|
| Reset a forgotten password | `/app/forgot-password` → email link → new password |
| Change password | Dashboard → Profile (asks for the old password) |
| Change email | Dashboard → Profile (Supabase emails the new address to confirm) |

If a member opens a reset link but leaves without setting a new password, they are logged out automatically.

::: details For developers
- `forgotPassword()` / `resetPassword()` in `src/app/auth/actions.ts`.
- Logged-in changes go through `POST /app/api/profile` (`change-password`, `send-reset-email`, `update-email`).
- Reset safety uses `localStorage.vv_reset_active`, checked by `ProfileBinder.tsx` and `gating.js`.
:::

## Who can do what

| Role | How it's set |
|---|---|
| Guest | Not logged in |
| Explorer / Voyager / Elite | The member's plan, checked against Stripe |
| Admin | Set by hand in Supabase (see [Admin Panel](./admin)) |

::: warning Security
Make sure `sql/06_lock_admin_flag.sql` has been run in Supabase. It stops members from making themselves admin.
:::

::: details For developers
- Server code uses two Supabase clients: the **user client** (`src/lib/supabase/server.ts`, limited by RLS to the member's own rows) and the **service-role client** (bypasses RLS; used by the webhook, leads, admin and preview cleanup).
- Members can still edit `subscription_tier` and `stripe_*` on their own row. A fake paid tier is undone by the live Stripe check, but a changed `stripe_customer_id` is not. Locking those columns is recommended.
:::
