# Environment Variables

Settings and secret keys the app needs. They're stored in **Webflow Cloud → the app → Environment Variables**, never in the code.

| Variable | What it is | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project address | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public key | No |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase admin key | **Yes** |
| `STRIPE_SECRET_KEY` | Stripe secret key | **Yes** |
| `STRIPE_WEBHOOK_SECRET` | Confirms messages really come from Stripe | **Yes** |
| `NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID` | Stripe price for Voyager ($9.99/mo) | No |
| `NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID` | Stripe price for Elite ($99/yr) | No |

::: tip After changing a variable
Changes only apply after a new deployment. Click **Deploy latest build** in Webflow Cloud.
:::

::: details For developers
- Local development uses the same names in `.env.local` (git-ignored). Use Stripe **test** keys locally.
- Two optional variables exist but aren't used by the UI: `NEXT_PUBLIC_STRIPE_VOYAGER_YEARLY_PRICE_ID`, `NEXT_PUBLIC_STRIPE_ELITE_MONTHLY_PRICE_ID`.
- If price variables are missing, the code falls back to hard-coded price IDs. Always set them.
- If `SUPABASE_SERVICE_ROLE_KEY` is missing, the webhook silently fails to save plans.
- No Stripe publishable key is needed (the app uses Stripe's hosted checkout page).

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID=price_...
NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID=price_...
```
:::
