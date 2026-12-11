# Local Development

For developers who want to run the app on their own computer.

## Requirements

- Node.js 22 or later, npm
- A Supabase project (a separate dev project is recommended)
- A Stripe account in **test mode**
- Optional: [Stripe CLI](https://docs.stripe.com/stripe-cli) for webhooks

## First run

```bash
git clone https://github.com/WebsiteSquirrel/vital-voyager.git
cd vital-voyager
npm install
```

Create `.env.local` in the repo root (it's git-ignored) with the variables from [Environment Variables](./environment-variables). Use Stripe **test** keys.

```bash
npm run dev
```

Open `http://localhost:3000/app`. The `/app` prefix is required because `next.config.ts` sets `basePath: "/app"`.

## Receiving Stripe webhooks locally

```bash
stripe listen --forward-to localhost:3000/app/api/billing/webhook
```

Copy the printed `whsec_…` into `STRIPE_WEBHOOK_SECRET` in `.env.local` and restart `npm run dev`.

Supabase email links during local dev need `http://localhost:3000/app/**` in Supabase → Authentication → URL Configuration → Redirect URLs.

::: details All npm scripts
| Command | What it does |
|---|---|
| `npm run dev` | Next.js dev server on port 3000 |
| `npm run build` | Production Next.js build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (`next lint`) |
| `npm run preview` | OpenNext Cloudflare build + local Worker preview. Closest to production. |
| `npm run cf-typegen` | Regenerate `cloudflare-env.d.ts` after adding Worker bindings |
| `npm run deploy` | Manual deploy to Webflow Cloud (`webflow cloud deploy`) |
:::

## Sync Webflow DevLink components

When the Navbar, Footer or other DevLink components change in Webflow Designer:

```bash
npx webflow auth login
npx webflow devlink export
```

This rewrites `src/webflow/`. Review the diff and commit it.

## Manual test checklist

There's no automated test suite. Before shipping billing or auth changes, run through:

1. Sign up → confirm email → dashboard.
2. Checkout with test card `4242 4242 4242 4242` → plan shows VOYAGER/ELITE → `profiles.subscription_tier` updated.
3. Billing Portal → cancel → plan returns to EXPLORER.
4. Explorer opens 3 dossiers → 4th is blocked.
5. Forgot password → email link → set new password.
6. Admin can open `/app/admin`; a non-admin is redirected to the dashboard.

## Running these docs

```bash
cd docs
npm install
npm run dev       # http://localhost:5173
npm run build     # static site in docs/.vitepress/dist
```
