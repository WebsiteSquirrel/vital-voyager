# Troubleshooting

## A member paid but still shows Explorer

1. Stripe → **Developers → Webhooks**: did the message fail?
   - **400 error:** the webhook secret in Webflow Cloud is wrong.
   - **500 error:** check Webflow Cloud **Runtime Logs** for `[Stripe Webhook]`.
2. Ask the member to open their dashboard. It re-checks Stripe and fixes the plan.
3. Still wrong? Check the subscription uses one of the two price IDs set in Webflow Cloud.

## The whole app shows an error

- The Supabase variables are missing in Webflow Cloud, or weren't redeployed after a change.

## Email links (confirm, reset) don't work

- Check Supabase → Authentication → URL Configuration includes `https://www.vital-voyager.com/app/**`.

## Premium content flashes before locking

- The anti-flicker CSS is missing from Webflow's head code. See [Gating Attributes](/reference/gating-attributes#anti-flicker-css).

## Everyone looks logged out on Webflow pages

- `gating.js` must load from `/app/gating.js`, on the same domain as the app.

## An Explorer's previews didn't reset

- They reset on the 1st (UTC). An admin can reset them now at `/app/admin`.

## A new member keeps being sent to Stripe checkout

- They left checkout without paying. Ask them to click **Back** on the Stripe page once.

::: details For developers: more cases
| Symptom | Cause |
|---|---|
| Webhook returns 200 but plan unchanged | `SUPABASE_SERVICE_ROLE_KEY` missing; the anon key can't update the row |
| "No such customer" from Stripe | Test vs live keys mixed. The code clears stale IDs; otherwise null `profiles.stripe_customer_id` |
| "Invalid Server Actions request" | Host missing from `next.config.ts → serverActions.allowedOrigins` |
| 502 after profile edit | Oversized login cookie; dashboard clears `user_metadata.avatar_url` |
| `/app` 404 on first deploy | Publish the Webflow site once |
| Failed email link shows 404 | `/app/auth/auth-code-error` has no page yet |
| Checkout loop, SQL fix | `update auth.users set raw_user_meta_data = raw_user_meta_data \|\| '{"intended_tier":"explorer"}' where email = '…';` |
:::
