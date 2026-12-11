# Quick Start (Existing Accounts)

::: tip Nothing to set up
The app is **already live** in the client's Webflow workspace. The database, Stripe, webhook and settings are all done.
**Don't repeat any setup steps.** The [From Scratch](./webflow-cloud) guide is only for building a brand-new copy.
:::

## What the client needs

- Access to the **Webflow**, **GitHub**, **Supabase** and **Stripe** accounts.
- That's it.

## How updates go live

1. A developer pushes a code change to GitHub.
2. Webflow Cloud **deploys it automatically** (about 2 minutes).

No buttons to press, no commands to run.

## If something breaks

| Problem | Look here |
|---|---|
| Site or a page isn't working | Webflow → the site → **Webflow Cloud** → app → latest deployment's **logs** |
| A member's plan didn't update | Stripe → **Developers → Webhooks** |
| Need to change a secret key | Webflow Cloud → **Environment Variables**, then **Deploy latest build** |

More help: [Troubleshooting](./troubleshooting).

## Common tasks

| Task | How |
|---|---|
| Give an Explorer 3 fresh previews | `/app/admin` → **Reset previews** |
| Change a member's plan | In **Stripe**. The app updates itself. |
| Make someone an admin | Supabase → SQL Editor: `update public.profiles set is_admin = true where email = '…';` |
