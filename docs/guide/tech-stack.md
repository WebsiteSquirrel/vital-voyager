# Tech Stack

## In short

| What | Tool |
|---|---|
| App framework | **Next.js** (React) |
| Hosting | **Webflow Cloud** |
| Design | **Webflow** (header, footer and marketing site) |
| Database and logins | **Supabase** |
| Payments | **Stripe** |

## Where the data lives

| Service | Holds |
|---|---|
| **Supabase** | Member accounts, profiles, plans, preview counts, leads |
| **Stripe** | Cards, subscriptions, invoices, prices |
| **Webflow** | Marketing pages and destination guides |

::: details For developers: versions and libraries
| Layer | Package | Version |
|---|---|---|
| Framework | `next` (App Router, Server Actions, Middleware) | `^15.2.8` |
| UI | `react`, `react-dom` | `^19` |
| Styling | Tailwind CSS v4 + Webflow CSS in `src/webflow/css/` | `^4` |
| Auth / DB | `@supabase/ssr`, `@supabase/supabase-js` | `^0.10.3`, `^2.106.1` |
| Payments | `stripe` (API version pinned to `2023-10-16`) | `^22.2.0` |
| Hosting build | `@opennextjs/cloudflare`, `wrangler` | `^1.6.5`, `^4.11.1` |

Not used: ORM, social login, email service (Supabase sends auth emails), Cloudflare KV/D1/R2, Webflow CMS API, automated tests.
:::
