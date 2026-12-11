# Stripe, Supabase & Webflow Settings

Settings made in each service's own dashboard. They're already set up on the live accounts; use this page to check them if something breaks.

## Stripe

- **Webhook** to `https://www.vital-voyager.com/app/api/billing/webhook`, sending these events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
- **Prices:** Voyager $9.99/month and Elite $99/year.
- **Billing portal** turned on. Its settings decide whether members can switch plans or cancel there.
- **Retry settings** decide how long Stripe keeps retrying a failed renewal.

## Supabase

- **Authentication → URL Configuration:** Site URL `https://www.vital-voyager.com`, and redirect URL `https://www.vital-voyager.com/app/**`.
- **Database:** every script in the `sql/` folder has been run, plus the two Stripe columns (see [Install on Webflow Cloud](./webflow-cloud#step-1-prepare-supabase)).

## Webflow

- **Webflow Cloud:** the app is connected to the GitHub repo and mounted at `/app`.
- **Site Settings → Custom Code:** loads `/app/gating.js` and the anti-flicker CSS (see [Gating Attributes](/reference/gating-attributes)).
- **Guide pages:** carry the gating attributes.

::: details For developers
- Add `http://localhost:3000/app/**` to Supabase redirect URLs for local development.
- Email links go to `/app/auth/callback` (and `?next=/reset-password` for resets).
- Stripe return URLs are built in code: `/app/dashboard?tab=billing&checkout_success=true&session_id=…` and `…&checkout_cancel=true`.
- If the domain changes, also update `next.config.ts → serverActions.allowedOrigins` and `APPROVED_DOMAINS` in `src/app/auth/callback/route.ts`.
:::
