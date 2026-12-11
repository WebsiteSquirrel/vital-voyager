# Admin Panel

Staff page at **`/app/admin`**.

## What admins can see

- Totals: all members, Explorers, Voyagers, Elites
- **Travelers** tab: every member, their contact details and plan
- **Leads** tab: every collected email and which form it came from

## What admins can do

| Action | Result |
|---|---|
| **Reset previews** (Explorers only) | Gives the member 3 fresh guide previews this month |
| **Delete** a lead | Removes the email |

The admin panel **can't change plans**. Change plans in Stripe; the app updates itself.

## Make someone an admin

They must have an account first. Then in Supabase → **SQL Editor**, run:

```sql
update public.profiles set is_admin = true where email = 'person@example.com';
```

Non-admins who open `/app/admin` are sent to their dashboard.

::: details For developers
- Files: `src/app/admin/page.tsx`, `AdminDashboard.tsx`, `actions.ts`.
- Access check: `profiles.is_admin`, re-checked in every server action (`checkAdminAuthorization()`).
- Data is loaded with the service-role key.
- Editing `subscription_tier` by hand in Supabase is undone by the live Stripe check on the member's next dashboard visit.
:::
