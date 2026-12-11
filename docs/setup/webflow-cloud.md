# Install on Webflow Cloud

Only for building a **brand-new copy** on new accounts. The live app is already set up; see [Quick Start](./quick-start).

::: tip
Webflow's screens change over time. If a button name differs, follow Webflow's [Bring your own app](https://developers.webflow.com/webflow-cloud/bring-your-own-app) guide.
:::

## Before you start

You need:

- Webflow, GitHub, Supabase and Stripe accounts
- Access to the Vital Voyager Webflow site and the GitHub repo

## Step 1: Prepare Supabase

1. Create a Supabase project.
2. In **SQL Editor**, run these files from the repo's `sql/` folder, in this order:
   1. `sql/01_setup_profiles.sql`
   2. `sql/02_add_avatar_column.sql`
   3. `sql/03_add_destination_previews.sql`
   4. `sql/04_add_is_admin_column.sql`
   5. `sql/05_create_leads_table.sql`
   6. `sql/06_lock_admin_flag.sql`
3. Also run this (the Stripe columns have no script yet):
   ```sql
   alter table public.profiles add column if not exists stripe_customer_id text;
   alter table public.profiles add column if not exists stripe_subscription_id text;
   ```
4. In **Project Settings → API**, copy the Project URL, the `anon` key and the `service_role` key.

## Step 2: Prepare Stripe

1. Create two prices: **Voyager $9.99 / month** and **Elite $99 / year**. Copy each Price ID (`price_…`).
2. Copy your **secret key** (`sk_test_…` for testing, `sk_live_…` for production).
3. Activate the **Customer Billing Portal** (Settings → Billing → Customer portal).
4. You'll create the webhook in Step 6, once you know the live URL.

## Step 3: Create the app in Webflow Cloud

1. Log in to Webflow and open your **Workspace** dashboard.
2. Click **New Project → App** and authorize Webflow to access GitHub.
3. Expand **Import a GitHub repository**, pick `WebsiteSquirrel/vital-voyager`, and click **Import**.
4. Name the app and choose the **branch** to deploy (normally `main`). Every push to this branch will redeploy.
5. Attach it to the **existing Vital Voyager site** (not a new domain), so it's served on the site's own domain.
6. Make sure the environment's **mount path is `/app`** (set when the environment is created, or edit the environment and redeploy).

::: danger
The mount path must be `/app`. Anything else breaks the app's links.
:::

## Step 4: Add environment variables

In the environment's settings, open **Environment Variables** and add every variable from [Environment Variables](./environment-variables).

- Mark the three secret ones as **Secret**. Leave the `NEXT_PUBLIC_*` ones as normal.
- For `STRIPE_WEBHOOK_SECRET`, use a placeholder for now; you'll replace it in Step 6.

## Step 5: Deploy

Click **Deploy**. If the build fails, open the deployment to read its log.

If the Webflow site has never been published, publish it once, otherwise `/app` shows a 404.

## Step 6: Connect Stripe's webhook

1. In Stripe → **Developers → Webhooks**, add an endpoint:
   - URL: `https://www.vital-voyager.com/app/api/billing/webhook` (use your real domain)
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
2. Copy the endpoint's **signing secret** (`whsec_…`) into `STRIPE_WEBHOOK_SECRET` in Webflow Cloud.
3. **Redeploy** so the new value is picked up.

## Step 7: Point Supabase emails at the live site

In Supabase → **Authentication → URL Configuration**:

- **Site URL:** `https://www.vital-voyager.com`
- **Redirect URLs:** add `https://www.vital-voyager.com/app/**` (and `http://localhost:3000/app/**` for local development).

## Step 8: Wire up the Webflow site

In Webflow **Site Settings → Custom Code**:

1. **Head code:** paste the anti-flicker CSS from [Gating Attributes](/reference/gating-attributes#anti-flicker-css).
2. **Before `</body>`:** add
   ```html
   <script src="/app/gating.js" defer></script>
   ```
3. On dossier CMS template pages, add the attributes described in [Gating Attributes](/reference/gating-attributes).
4. Publish the Webflow site.

## Step 9: Make yourself an admin

After signing up through `/app/signup`, run in Supabase SQL Editor:

```sql
update public.profiles set is_admin = true where email = 'you@example.com';
```

Then open `/app/admin`.

## Step 10: Smoke test

1. Sign up at `/app/signup`, confirm the email, land on `/app/dashboard`.
2. Billing tab → choose Voyager → pay with Stripe test card `4242 4242 4242 4242` (in test mode).
3. Confirm the dashboard shows **VOYAGER** and Stripe → Webhooks shows a `200` for `checkout.session.completed`.
4. Click **Manage Plan Coordinates & Billing**, cancel, and confirm the plan returns to **EXPLORER**.
5. Open a gated dossier page on the Webflow site as Explorer and confirm the 3-per-month limit.

## If the domain changes

Update the Stripe webhook URL and Supabase redirect URLs, and ask a developer to update the allowed domains in the code (see [Stripe, Supabase & Webflow Settings](./external-services)).
