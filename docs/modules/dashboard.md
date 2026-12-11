# Dashboard & Profile

The members' home page: `/app/dashboard`. It has two tabs.

## Profile tab

Members can change:

- Name, phone and emergency contact
- Profile photo (cropped to a small square automatically)
- Email (Supabase sends a confirmation to the new address)
- Password (asks for the old one first)

## Billing tab

- Shows the three plans, with the current one marked **Active**.
- Explorer: pick Voyager or Elite to pay.
- Paid members: **"Manage Plan Coordinates & Billing"** opens Stripe's billing portal to downgrade or cancel.
- Explorers see how many of their 3 monthly previews they've used.

Banners appear if the email isn't verified (with a resend button) or if checkout failed to start.

::: details For developers
- Page: `src/app/dashboard/page.tsx`. On each load it: checks login, loads the profile, runs the live Stripe check, saves the plan after checkout, creates a Stripe customer if missing, and loads this month's previews.
- UI: `DashboardLayout.tsx` (tabs, plans) and `ProfileEditForm.tsx` (forms).
- Forms post to `POST /app/api/profile` with `action`: `update-profile`, `update-email`, `change-password`, `send-reset-email`.
- Photos are stored as a 160×160 base64 JPEG in `profiles.avatar_url` (no storage bucket).
- `?tab=billing` opens the Billing tab directly.
:::
