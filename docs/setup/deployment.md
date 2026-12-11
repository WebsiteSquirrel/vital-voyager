# Deploying & Maintenance

## How changes go live

1. A change is pushed to the production branch on GitHub (normally `main`).
2. Webflow Cloud builds and deploys it automatically (a couple of minutes).

- Publishing the Webflow site does **not** redeploy the app, and the other way round.
- To redeploy without a code change: **Deploy latest build** in Webflow Cloud.

## Before shipping a change

1. Test it locally ([Local Development](./local-development)).
2. If it needs a database change, run the new `sql/` script in Supabase **first**.
3. Merge to the production branch.
4. Check the deployment finished, then test the changed feature on the live site.

## Undo a bad release

Revert the commit on GitHub and push. Webflow Cloud deploys the older code. (Database changes aren't undone.)

## Where to find logs

| Looking for | Where |
|---|---|
| Why a deploy failed | Webflow Cloud → the deployment → build log |
| Server errors | Webflow Cloud → **Runtime Logs** |
| Payment messages from Stripe | Stripe → Developers → Webhooks |
| Login problems | Supabase → Authentication → Logs |

## Routine maintenance

| Task | How |
|---|---|
| Rotate a secret key | Update it in Stripe/Supabase and in Webflow Cloud variables, then redeploy |
| Update header/footer | Edit in Webflow Designer, re-sync with `npx webflow devlink export`, push |
| Make someone admin | See [Admin Panel](/modules/admin#make-someone-an-admin) |
| Give extra previews | `/app/admin` → Reset previews |
| Change prices | ⚠ Needs a developer (see below) |

::: details For developers: changing prices safely
The webhook and live check only recognise the two price IDs in the env vars. Swapping them would downgrade members still paying the old price on their next visit. First add the old IDs to the price mapping in `src/app/api/billing/webhook/route.ts` and `src/lib/stripe-sync.ts`, then update the env vars and redeploy.
:::

::: details For developers: other notes
- Manual deploy from a computer: `npm run deploy` (`webflow cloud deploy`).
- Stripe's API version is pinned to `2023-10-16` in code. After updating packages, run `npm run build` and `npm run preview`, and test checkout.
- Optional: a second Webflow Cloud environment on a `staging` branch with Stripe test keys.
:::
