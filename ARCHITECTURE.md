# Vital Voyager: Architecture & Technical Handoff

> **📚 Multi-page docs site:** the same content, split into tabs per module with a Webflow Cloud install guide, lives in [`docs/`](./docs). Run it with `cd docs && npm install && npm run dev`. Treat `docs/` as the version to keep up to date; this file is a single-page snapshot for sharing.

> **Scope.** This document was written by reading every source file, SQL migration and config file in this repository (commit `8540653`, December 2026). Where something lives **outside** the repo (Supabase dashboard settings, Stripe dashboard settings, Webflow Designer custom code, Webflow Cloud environment settings), it is called out explicitly as *"not in repo, verify in dashboard"* rather than guessed.
>
> **Audience.** Sections 1, 7 and the "Plain English" boxes are written for the client. Everything else is for developers.

---

## Table of contents

1. [Executive Summary & Tech Stack](#1-executive-summary--tech-stack)
2. [Project Folder & File Structure](#2-project-folder--file-structure)
3. [Core User Flows & Data Architecture](#3-core-user-flows--data-architecture)
4. [Database & State Schema](#4-database--state-schema)
5. [Environment Variables & Third-Party Configuration](#5-environment-variables--third-party-configuration)
6. [Deployment & Maintenance Guide](#6-deployment--maintenance-guide-github--webflow-cloud)
7. [Client-Ready Q&A Cheat Sheet](#7-client-ready-qa-cheat-sheet)
8. [Appendix: Known Risks & Recommended Fixes](#8-appendix-known-risks--recommended-fixes)

---

## 1. Executive Summary & Tech Stack

### 1.1 What the application does (plain English)

Vital Voyager is a **membership portal for travel-health content**. The public marketing site and the destination "dossier" pages are designed and published in **Webflow**. This repository is the **members' app** that sits alongside it at the `/app` path of the same domain (for example `https://www.vital-voyager.com/app/...`).

The app lets a visitor:

- **Create an account, verify their email, log in, and reset their password.**
- **Choose a membership plan**: three tiers exist in the code:
  | Tier (code value) | Price shown in UI | What it unlocks (enforced in code) |
  |---|---|---|
  | `explorer` | $0 (free) | Up to **3 unique destination dossiers per calendar month** |
  | `voyager` | $9.99 / month | Unlimited destination dossiers |
  | `elite` | $99.00 / year | Unlimited destination dossiers, plus anything on the Webflow site gated at `elite` level |
- **Pay by card through Stripe**, and later manage, upgrade or cancel through Stripe's hosted Billing Portal.
- **Manage a profile**: name, phone, emergency contact, avatar photo, email and password.

It also provides:

- A **gating script** (`/app/gating.js`) that the Webflow site loads, which blurs or hides premium content and locks dossier cards based on the visitor's login state and tier.
- A **lead capture API** (`/app/api/leads`) that saves email addresses submitted on Webflow forms (e.g. PDF guide downloads).
- An **admin panel** (`/app/admin`) where staff can see all members, see all captured leads, reset an Explorer's monthly preview count, and delete leads.

### 1.2 Tech stack (from `package.json` and source)

| Layer | Technology | Version (package.json) | Where it's used |
|---|---|---|---|
| Framework | **Next.js** (App Router, React Server Components, Server Actions, Route Handlers, Middleware) | `^15.2.8` | Whole app (`src/app`) |
| UI | **React** / React DOM | `^19.0.1` / `^19.0.0` | All pages |
| Styling | **Tailwind CSS v4** via `@tailwindcss/postcss`, plus Webflow-exported CSS (`src/webflow/css/*`) and many inline styles | `^4` | `globals.css`, components |
| Design-to-code | **Webflow DevLink** (generated React components in `src/webflow/`) | n/a (CLI) | `Navbar`, `Footer`, `PdfDownloadPopup`, `LinkPreview` |
| Database | **Supabase Postgres** with Row Level Security | n/a | tables `profiles`, `destination_previews`, `lead_emails` |
| Auth | **Supabase Auth** (email + password, email confirmation, password reset), cookie sessions via `@supabase/ssr` | `@supabase/ssr ^0.10.3`, `@supabase/supabase-js ^2.106.1` | `src/lib/supabase/*`, `src/app/auth/*` |
| Payments | **Stripe** (Customers, Subscriptions, Checkout Sessions, Billing Portal, Webhooks) | `stripe ^22.2.0`, pinned API version `2023-10-16` | `src/app/api/billing/*`, `src/lib/stripe-sync.ts`, `src/app/dashboard/page.tsx` |
| Runtime / hosting | **Webflow Cloud** (runs on Cloudflare Workers via **OpenNext**) | `@opennextjs/cloudflare ^1.6.5`, `wrangler ^4.11.1` | `webflow.json`, `wrangler.json`, `next.config.ts` |
| Tooling | TypeScript 5, ESLint 9 (`eslint-config-next`) | | |

**Not used** (checked): no ORM (Prisma/Drizzle), no other auth provider (no OAuth/social login), no email service SDK (all auth emails are sent by Supabase), no Cloudflare bindings (KV, D1, R2; `cloudflare-env.d.ts` is empty), no Webflow Data/CMS API calls, no analytics SDK, no automated tests.

### 1.3 How the app integrates with Webflow / Webflow Cloud

There are **three separate integration points**:

1. **Hosting (Webflow Cloud).**
   - `webflow.json → cloud` declares `framework: "nextjs"`, `deployment_type: "ssr"`, entrypoint `./worker.js` and the Webflow Cloud `project_id`.
   - `next.config.ts` sets `basePath: "/app"`. The Webflow Cloud environment's **mount path must be `/app`** so that `www.vital-voyager.com/app/*` is served by this Next.js app while every other path is served by the Webflow site.
   - `next.config.webflow.ts` is the Webflow Cloud build helper (`withWebflowOverrides`) that, at build time, overrides `basePath`, `assetPrefix` and sets a custom image loader. It is generated by Webflow tooling and should not be hand-edited.
   - `next.config.ts → experimental.serverActions.allowedOrigins` whitelists the hosts that may call Server Actions: `vital-voyager-github.webflow.io`, `bde109d2-…wf-app-prod.cosmic.webflow.services`, `www.vital-voyager.com`, `vital-voyager.com`.
   - Because the app sits behind Webflow's proxy, `src/lib/host.ts` reconstructs the public URL from the `x-wf-original-host` → `x-forwarded-host` → `host` headers and `x-wf-forwarded-proto` / `x-forwarded-proto`. **Every redirect and every Stripe/Supabase return URL is built with `getBaseHost()`.**

2. **Design (Webflow DevLink).**
   - `webflow.json → devlink` exports Webflow components into `src/webflow/` as TypeScript React components with scoped CSS. The app imports `Navbar` and `Footer` from there so the app's chrome matches the marketing site.
   - `src/webflow/**` is **generated**. Re-sync with the Webflow CLI instead of editing by hand (see §6).

3. **Content gating on the Webflow site (`public/gating.js`).**
   - The Webflow site includes `<script src="/app/gating.js" defer></script>` in custom code (*not in repo, verify in Webflow Site/Page Settings → Custom Code*).
   - The script calls this app's APIs (`/app/api/auth/session`, `/app/api/destinations/preview`) on the **same domain**, so the Supabase session cookie is sent automatically.
   - Webflow elements opt in to gating using custom attributes (`data-auth`, `data-tier-gate`, `data-gate-action`, `data-destination-slug`, `data-destination-card`, `data-card-action`, `data-user-*`). Full attribute reference: `GATING_INSTRUCTIONS.md`.
   - **Destination content itself lives in the Webflow CMS**, not in Supabase. Supabase only stores *which* destination slugs an Explorer has opened this month.

```mermaid
flowchart LR
  subgraph Browser
    WF[Webflow pages<br/>www.vital-voyager.com/*] -->|loads| GJ[/app/gating.js/]
    APP[Next.js pages<br/>/app/*]
  end
  GJ -->|fetch| API[/app/api/* route handlers/]
  APP --> API
  subgraph Webflow Cloud - Cloudflare Workers
    API
    MW[middleware.ts<br/>session refresh]
  end
  API -->|anon key + user cookie / service role| SB[(Supabase<br/>Auth + Postgres)]
  API -->|secret key| ST[Stripe API]
  ST -->|webhook POST| WH[/app/api/billing/webhook/]
  WH -->|service role| SB
```

---

## 2. Project Folder & File Structure

### 2.1 Directory tree (generated files collapsed)

```text
vital-voyager/
├── public/
│   ├── gating.js                         # Client gating SDK loaded by the Webflow site
│   ├── VV-Mission-Trip-Preparation-Guide_v2_1.pdf   # Lead-magnet PDF (served at /app/…pdf)
│   ├── VV-Pre-Travel-Health-Checklist.pdf           # Lead-magnet PDF
│   └── *.svg                             # Next.js starter icons
├── src/
│   ├── middleware.ts                     # Runs on every request: refreshes Supabase session cookie
│   ├── types.d.ts                        # `declare module "*.css"`
│   ├── lib/
│   │   ├── host.ts                       # getBaseHost(): public URL behind Webflow proxy
│   │   ├── stripe-sync.ts                # syncSubscriptionWithStripe(): live tier verification
│   │   └── supabase/
│   │       ├── client.ts                 # Browser Supabase client (anon key)
│   │       ├── server.ts                 # Server Supabase client bound to request cookies
│   │       └── middleware.ts             # updateSession(): getUser() + guest-page redirects
│   ├── app/
│   │   ├── layout.tsx                    # Root layout: DevLink provider, fonts, <ProfileBinder/>
│   │   ├── page.tsx                      # /app → redirect to /app/dashboard or /app/login
│   │   ├── globals.css                   # Global styles + gating CSS
│   │   ├── components/
│   │   │   └── ProfileBinder.tsx         # Client: binds profile data + data-auth visibility in-app
│   │   ├── auth/
│   │   │   ├── actions.ts                # Server Actions: signup, login, signout, forgot/reset pwd, etc.
│   │   │   └── callback/route.ts         # GET /app/auth/callback: email-link code exchange
│   │   ├── login/          (page.tsx, LoginForm.tsx)
│   │   ├── signup/         (page.tsx, SignupForm.tsx, verify/page.tsx)
│   │   ├── forgot-password/(page.tsx, ForgotPasswordForm.tsx)
│   │   ├── reset-password/ (page.tsx, ResetPasswordForm.tsx)
│   │   ├── dashboard/
│   │   │   ├── page.tsx                  # Server: auth gate, Stripe sync, checkout verification
│   │   │   ├── DashboardLayout.tsx       # Client: Profile / Billing tabs, plan cards, portal button
│   │   │   └── ProfileEditForm.tsx       # Client: profile, email, password, avatar forms
│   │   ├── admin/
│   │   │   ├── page.tsx                  # Server: is_admin gate, loads all profiles + leads
│   │   │   ├── AdminDashboard.tsx        # Client: tables, search, actions
│   │   │   └── actions.ts                # Server Actions: resetUserPreviews, deleteLeadEmail
│   │   └── api/
│   │       ├── auth/session/route.ts     # GET  session + tier + unlocked destinations
│   │       ├── auth/signout/route.ts     # GET  sign out + redirect
│   │       ├── billing/checkout/route.ts # GET saved card / POST start subscription
│   │       ├── billing/portal/route.ts   # POST Stripe Billing Portal session
│   │       ├── billing/webhook/route.ts  # POST Stripe webhook receiver
│   │       ├── destinations/preview/route.ts # POST Explorer monthly preview metering
│   │       ├── leads/route.ts            # POST lead email capture
│   │       └── profile/route.ts          # POST profile/email/password actions (JSON API)
│   └── webflow/                          # ⚠ GENERATED by Webflow DevLink, do not hand-edit
│       ├── Navbar.tsx, Footer.tsx, PdfDownloadPopup.tsx, content/LinkPreview.tsx
│       ├── DevLinkProvider.tsx, GlobalStyles.tsx, devlinkScope.ts, ix3-interactions.tsx
│       ├── css/*.css                     # Webflow site CSS (scoped)
│       └── webflow_modules/**            # DevLink runtime (Basic, Navbar, Dropdown, Embed, GSAP, IX3)
├── sql/01_setup_profiles.sql                    # Migration: profiles table, RLS, signup trigger
├── sql/03_add_destination_previews.sql          # Migration: destination_previews table + RLS + index
├── sql/02_add_avatar_column.sql                 # Migration: profiles.avatar_url
├── sql/04_add_is_admin_column.sql               # Migration: profiles.is_admin
├── sql/05_create_leads_table.sql                # Migration: lead_emails table + RLS
├── next.config.ts                        # basePath /app, Server Action origins, OpenNext dev hook
├── next.config.webflow.ts                # Webflow Cloud build override helper (generated)
├── webflow.json                          # Webflow Cloud + DevLink config (site ID, project ID)
├── wrangler.json                         # Cloudflare Worker config used by `npm run preview`
├── cloudflare-env.d.ts                   # Generated Worker binding types (empty: no bindings)
├── package.json / package-lock.json
├── tsconfig.json                         # Path alias `@/*` → `src/*`
├── eslint.config.mjs, postcss.config.mjs
├── README.md, DEVELOPER_DOCUMENTATION.md, SYSTEM_DESIGN.md, GATING_INSTRUCTIONS.md, CHECKLIST.md
└── ARCHITECTURE.md                       # This file
```

### 2.2 Responsibilities at a glance

| Path | Responsibility | Edit freely? |
|---|---|---|
| `src/app/**/page.tsx` | Server-rendered pages. Pages that need a user call `supabase.auth.getUser()` and `redirect()` if missing. | Yes |
| `src/app/api/**/route.ts` | JSON HTTP endpoints consumed by the app UI, `gating.js`, Webflow forms, and Stripe. | Yes |
| `src/app/auth/actions.ts` | All Server Actions for auth forms (`'use server'`). | Yes |
| `src/lib/stripe-sync.ts` | **The single source of truth for "is this paid member still paid?"** Called on dashboard load, session API, and preview API. | Carefully |
| `src/lib/host.ts` | Public URL reconstruction behind the Webflow proxy. Used for every redirect URL. | Carefully |
| `src/middleware.ts` + `src/lib/supabase/middleware.ts` | Refreshes auth cookies on every request; bounces logged-in users away from `/login`, `/signup`, `/forgot-password`. | Carefully |
| `public/gating.js` | Plain JS shipped to the Webflow site. Not bundled or type-checked. | Yes, test on Webflow staging |
| `src/webflow/**` | Webflow DevLink output. | **No**: re-export from Webflow |
| `sql/*.sql` | Hand-run Supabase migrations (run in Supabase SQL editor). Not applied automatically. | Add new files; don't rewrite history |

### 2.3 Route map (all URLs include the `/app` basePath)

| URL | Type | Auth required | File |
|---|---|---|---|
| `/app` | Page (redirect) | n/a | `src/app/page.tsx` |
| `/app/login` | Page | Guest (logged-in users redirected) | `src/app/login/*` |
| `/app/signup` | Page | Guest | `src/app/signup/*` (accepts `?email=` and `?tier=`/`?plan=`/`?subscriptionOption=`) |
| `/app/signup/verify` | Page | n/a | `src/app/signup/verify/page.tsx` |
| `/app/forgot-password` | Page | Guest | `src/app/forgot-password/*` |
| `/app/reset-password` | Page | Yes (session from email link) | `src/app/reset-password/*` |
| `/app/dashboard` | Page | Yes | `src/app/dashboard/*` (`?tab=billing`, `?checkout_success=true&session_id=…`, `?checkout_cancel=true`, `?stripe_error=true`) |
| `/app/admin` | Page | Yes + `profiles.is_admin = true` | `src/app/admin/*` |
| `/app/auth/callback` | GET | No (consumes `?code=`) | `src/app/auth/callback/route.ts` |
| `/app/api/auth/session` | GET | Optional | `src/app/api/auth/session/route.ts` |
| `/app/api/auth/signout` | GET | Optional | `src/app/api/auth/signout/route.ts` |
| `/app/api/billing/checkout` | GET, POST | Yes | `src/app/api/billing/checkout/route.ts` |
| `/app/api/billing/portal` | POST | Yes | `src/app/api/billing/portal/route.ts` |
| `/app/api/billing/webhook` | POST | Stripe signature | `src/app/api/billing/webhook/route.ts` |
| `/app/api/destinations/preview` | POST | Yes (returns `allowed:false` for guests) | `src/app/api/destinations/preview/route.ts` |
| `/app/api/leads` | POST | **No** (public) | `src/app/api/leads/route.ts` |
| `/app/api/profile` | POST | Yes | `src/app/api/profile/route.ts` |
| `/app/gating.js`, `/app/*.pdf` | Static | No | `public/` |

---

## 3. Core User Flows & Data Architecture

### 3.0 Two kinds of Supabase client (important for every flow)

| Client | Created in | Key used | Permissions |
|---|---|---|---|
| **User client** | `src/lib/supabase/server.ts` (`createClient()`) | `NEXT_PUBLIC_SUPABASE_ANON_KEY` + the user's session cookie | Subject to RLS: can only read/update **own** `profiles` row and own `destination_previews` |
| **Service-role ("admin") client** | Inline `getServiceRoleClient()` / `createServiceRoleClient()` in `api/auth/session`, `api/destinations/preview`, `api/leads`, `dashboard/page.tsx`, `admin/page.tsx`, `admin/actions.ts`; module-level `adminSupabase` in `api/billing/webhook` | `SUPABASE_SERVICE_ROLE_KEY` | **Bypasses RLS.** Server-only. Used for the webhook, lead inserts, admin reads, and preview cleanup. |

---

### 3.1 Authentication & User Management

#### Plain English
Members sign up with email and password. Supabase sends them a confirmation email; clicking it logs them in and lands them on the dashboard. Login state is kept in a secure cookie that is refreshed automatically on every page load.

#### 3.1.1 Sign-up

```mermaid
sequenceDiagram
  participant U as User
  participant SF as SignupForm.tsx
  participant SA as auth/actions.ts signup()
  participant SBA as Supabase Auth
  participant DB as public.profiles
  U->>SF: /app/signup?email=…&tier=voyager
  SF->>SA: form submit (email, password, fullName, subscriptionOption)
  SA->>SBA: auth.signUp({ data:{full_name, subscription_tier:'explorer', intended_tier} , emailRedirectTo: {host}/app/auth/callback })
  SBA-->>DB: trigger on_auth_user_created → handle_new_user() inserts profiles row
  alt email confirmation ON (session = null)
    SA-->>U: redirect /app/signup/verify
    SBA-->>U: confirmation email
    U->>CB: click link → GET /app/auth/callback?code=…
    CB->>SBA: exchangeCodeForSession(code) → sets cookies
    CB-->>U: 307 → /app/dashboard
  else confirmation OFF (session returned)
    SA-->>U: redirect /app/dashboard
  end
```

1. **`src/app/signup/SignupForm.tsx`** reads `?email=` and `?tier=` (also `?plan=`, `?subscriptionOption=`) to prefill, so Webflow pricing buttons can deep-link (e.g. `/app/signup?tier=voyager`).
2. **`signup()` in `src/app/auth/actions.ts`** calls `supabase.auth.signUp` with user metadata:
   - `full_name`
   - `subscription_tier: 'explorer'` (everyone starts free)
   - `intended_tier`: the plan they picked (`explorer` | `voyager` | `elite`), used later to auto-launch checkout.
3. **DB trigger** `public.handle_new_user()` (`sql/01_setup_profiles.sql`) copies `id`, `email`, `full_name`, `phone`, emergency contacts and `subscription_tier` from `raw_user_meta_data` into a new `public.profiles` row.
4. Redirect: `/app/dashboard` if Supabase returned a session, otherwise `/app/signup/verify`.
5. **`GET /app/auth/callback`** (`src/app/auth/callback/route.ts`): exchanges `?code=` for a cookie session, normalises `?next=` (default `/dashboard`, auto-prefixed with `/app`), and redirects only to an **approved domain** (`APPROVED_DOMAINS` list, localhost, or the request's own host). Any other domain gets an HTML "Security Alert: Leaving Vital Voyager" interstitial. On failure it redirects to `/app/auth/auth-code-error`, which **has no page in the repo** (see §8).
6. Resending confirmation: `resendVerificationEmail(email)` in `actions.ts` (called from `DashboardLayout.tsx` when `isEmailVerified` is false).

#### 3.1.2 Login / logout

- **Login:** `LoginForm.tsx` → `login()` Server Action → `supabase.auth.signInWithPassword` → redirect `/app/dashboard`.
- **Logout (two equivalent paths):**
  - `signout()` Server Action (used by the dashboard), redirect `/app/login`.
  - `GET /app/api/auth/signout`, used by `gating.js` and `ProfileBinder.tsx` for any element with `data-auth="logout"`. Both also clear the `vv_profile_cache` localStorage key client-side.

#### 3.1.3 Session maintenance

- **`src/middleware.ts`** runs on every request except static images/`_next` assets and calls `updateSession()` (`src/lib/supabase/middleware.ts`):
  - Calls `supabase.auth.getUser()` (validates the JWT with Supabase; refreshes cookies if needed).
  - Forces cookie `SameSite=Lax` when Supabase sets `None`/unset.
  - If a logged-in user requests `/login`, `/signup` or `/forgot-password` → redirect to `/app/dashboard`.
  - If Supabase env vars are missing it logs a warning and lets the request through (prevents total outage).
- **Protected pages** do their own check: `dashboard/page.tsx`, `admin/page.tsx`, `reset-password/page.tsx` redirect to login if `getUser()` returns no user. (Middleware does **not** block unauthenticated access by itself.)
- **Client-side profile state:** `ProfileBinder.tsx` (in-app) and `gating.js` (on Webflow pages) call `GET /app/api/auth/session` and cache the result in `localStorage.vv_profile_cache` to paint names/avatars instantly on the next load.

#### 3.1.4 Password reset & account changes

| Action | UI | Server code | Supabase call |
|---|---|---|---|
| Forgot password | `/app/forgot-password` | `forgotPassword()` Server Action | `resetPasswordForEmail(email, { redirectTo: {host}/app/auth/callback?next=/reset-password })` |
| Set new password | `/app/reset-password` (needs session from link) | `resetPassword()` | `auth.updateUser({ password })` |
| Change password (logged in) | Dashboard → Profile | `POST /app/api/profile` `action: "change-password"` | re-auth via `signInWithPassword(existing)` then `updateUser({ password })` |
| Send reset email (logged in) | Dashboard → Profile | `POST /app/api/profile` `action: "send-reset-email"` | `resetPasswordForEmail` |
| Change email | Dashboard → Profile | `POST /app/api/profile` `action: "update-email"` | `auth.updateUser({ email })` + `profiles.email` updated immediately |
| Edit profile | Dashboard → Profile | `POST /app/api/profile` `action: "update-profile"` | `profiles` update + `updateUser({ data:{ full_name, phone, avatar_url:null } })` |

Reset-page safety: `ResetPasswordForm.tsx` sets `localStorage.vv_reset_active = 'true'`. If the user navigates away from `/reset-password` without finishing, `ProfileBinder.tsx` / `gating.js` see the flag and force a sign-out, so a password-reset link can't be used as a general login.

> Note: `auth/actions.ts` also exports `updateProfile`, `updateEmail` and `changePassword` Server Actions that duplicate the `/api/profile` logic. The current UI (`ProfileEditForm.tsx`) uses the JSON API, not these actions.

#### 3.1.5 Roles & permissions

| Role | How it's determined | Enforced where |
|---|---|---|
| Guest | No Supabase session | `gating.js` (tier weight 0), pages redirect to login |
| Explorer / Voyager / Elite | `profiles.subscription_tier`, re-verified against Stripe by `syncSubscriptionWithStripe()` | `api/destinations/preview` (server-side metering), `api/auth/session` (returned to `gating.js`), `gating.js` (visual gating) |
| Admin | `profiles.is_admin = true` (set manually in SQL) | `admin/page.tsx` (redirects non-admins to `/dashboard`) and `checkAdminAuthorization()` in `admin/actions.ts` |

Tier weights in `gating.js`: `guest 0 → explorer 1 → voyager 2 → elite 3`. A `data-tier-gate="voyager"` element is visible to Voyager **and** Elite.

---

### 3.2 Payments, Stripe Checkout & Membership Saving

#### Plain English
When a member picks Voyager or Elite, the app sends them to a secure Stripe payment page. After they pay, Stripe sends them back to the dashboard. The member's plan is saved in **three** independent ways so it is never lost: (1) instantly when they land back on the dashboard, (2) by a Stripe "webhook" message sent to our server in the background, and (3) by a live check against Stripe every time they load the dashboard or a gated page.

#### 3.2.1 Data that represents a membership

All on **`public.profiles`** (one row per user):

| Field | Values | Written by |
|---|---|---|
| `subscription_tier` | `explorer` \| `voyager` \| `elite` (lowercase text) | signup trigger, checkout API, dashboard direct-sync, webhook, `stripe-sync.ts` |
| `stripe_customer_id` | Stripe `cus_…` or `null` | dashboard auto-register, checkout API, portal API, webhook (`checkout.session.completed`) |
| `stripe_subscription_id` | Stripe `sub_…` or `null` | checkout API (inline paths), dashboard direct-sync, webhook, `stripe-sync.ts` |
| `updated_at` | timestamp | every write above |

Mirrors in **Supabase Auth `user_metadata`** (fallbacks only): `subscription_tier`, `stripe_customer_id`, `intended_tier`.

Stripe objects carry `metadata: { userId, tier }` on Checkout Sessions and Subscriptions, and `metadata: { userId }` on Customers.

**Price → tier mapping** (env vars, with hard-coded fallbacks):

| Plan in UI | Billing cycle sent | Price env var used at checkout | Fallback in code |
|---|---|---|---|
| Voyager $9.99/mo | `monthly` | `NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID` | `price_1TdbbELsWiQQYuVYHJrYpYPa` |
| Elite $99/yr | `yearly` | `NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID` | `price_1TdbbSLsWiQQYuVYc2bXXghr` |
| *(Voyager yearly, not exposed in UI)* | `yearly` | `NEXT_PUBLIC_STRIPE_VOYAGER_YEARLY_PRICE_ID` | `price_voyager_yearly_placeholder` |
| *(Elite monthly, not exposed in UI)* | `monthly` | `NEXT_PUBLIC_STRIPE_ELITE_MONTHLY_PRICE_ID` | `price_elite_monthly_placeholder` |

The webhook and `stripe-sync.ts` map **only** `NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID → voyager` and `NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID → elite`; any other price resolves to `explorer` (see §8).

#### 3.2.2 End-to-end lifecycle

```mermaid
sequenceDiagram
  autonumber
  participant U as Member
  participant DL as DashboardLayout.tsx
  participant CO as POST /app/api/billing/checkout
  participant S as Stripe
  participant DP as dashboard/page.tsx
  participant WH as POST /app/api/billing/webhook
  participant DB as profiles

  Note over DP: Every dashboard load: auto-create Stripe Customer if missing
  DP->>S: customers.list({email}) / customers.create({metadata.userId})
  DP->>DB: stripe_customer_id = cus_…

  U->>DL: click Voyager / Elite card (or auto via intended_tier)
  DL->>CO: { tier, billingCycle }
  CO->>S: checkout.sessions.create(mode:'subscription', customer, price, metadata{userId,tier}, success_url, cancel_url)
  CO-->>DL: { url }
  DL->>S: window.location = url (Stripe-hosted page)
  U->>S: enters card, pays
  par Browser return
    S-->>U: redirect success_url /app/dashboard?tab=billing&checkout_success=true&session_id=cs_…
    U->>DP: load
    DP->>S: checkout.sessions.retrieve(session_id)
    DP->>DB: if payment_status=='paid': subscription_tier, stripe_subscription_id
    DP->>S: cancel other active subs for customer
    DP->>DP: reset user_metadata.intended_tier='explorer'
  and Server-to-server
    S->>WH: checkout.session.completed (Stripe-Signature header)
    WH->>WH: stripe.webhooks.constructEvent(raw body, sig, STRIPE_WEBHOOK_SECRET)
    WH->>DB: (service role) update by id = metadata.userId: tier, customer, subscription
    WH->>S: cancel other active subs for customer
  end
```

**Step-by-step with files:**

1. **Stripe Customer creation (before checkout).** `src/app/dashboard/page.tsx` step 7: if neither `profiles.stripe_customer_id` nor `user_metadata.stripe_customer_id` exists, it looks up a Stripe Customer by email (reuses the first match) or creates one with `metadata.userId`, then writes the ID to `profiles` and `user_metadata`. Checkout and Portal routes repeat the same self-healing logic.
2. **Starting checkout.** `DashboardLayout.tsx → handleBillingAction(tier, cycle)` POSTs `{ tier, billingCycle }` to `/app/api/billing/checkout`.
   - Auto-start: after signup, `user_metadata.intended_tier` is passed as `autoCheckoutTier`; if it's `voyager` or `elite`, checkout fires automatically 500 ms after the dashboard renders.
3. **`POST /app/api/billing/checkout`** (`src/app/api/billing/checkout/route.ts`):
   1. `getUser()` → `401 Unauthorized traveler` if not logged in.
   2. Validates `tier ∈ {voyager, elite}` → else `400 Invalid plan tier requested`.
   3. Resolves price ID (table above). Returns `500` if `STRIPE_SECRET_KEY` missing.
   4. Ensures a Stripe Customer exists (`createFreshCustomer()`).
   5. **Three code paths:**
      - **(a) `paymentMethodId` provided** (inline card via Stripe Elements): attaches card, creates subscription with `payment_behavior: 'default_incomplete'`; returns `{ requiresAction, paymentIntentClientSecret }` for 3-D Secure, otherwise writes `subscription_tier` + `stripe_subscription_id` directly. **Not used by the current UI.**
      - **(b) `useSavedCard: true`**: subscribes using the first saved card; writes the profile directly. **Not used by the current UI.**
      - **(c) Default (what the UI uses):** creates a **Stripe Checkout Session** (`mode: 'subscription'`, `payment_method_types: ['card']`, optional `discounts:[{coupon}]`), with
        - `success_url = {host}/app/dashboard?tab=billing&checkout_success=true&session_id={CHECKOUT_SESSION_ID}`
        - `cancel_url = {host}/app/dashboard?tab=billing&checkout_cancel=true`
        - `metadata = { userId, tier }`
        and returns `{ url }`.
   6. If Stripe says `No such customer` (stale ID, e.g. switched from test to live keys), it creates a fresh customer and retries once.
   7. A bad `coupon` returns `400 The coupon '…' is not configured/active in your Stripe account.`
   - `GET /app/api/billing/checkout` returns the first saved card (`{ hasSavedCard, brand, last4, id }`) and clears stale customer IDs. Not currently called by the UI.
4. **Return to dashboard (instant save).** `dashboard/page.tsx` step 6: when `checkout_success=true&session_id=…` is present, it retrieves the Checkout Session from Stripe and, **if `payment_status === 'paid'` and `metadata.tier` is set**, updates `profiles.subscription_tier` and `stripe_subscription_id` using the user's own client. It then cancels any *other* active subscriptions for that customer (so an upgrade doesn't leave two plans running) and resets `user_metadata.intended_tier` to `explorer` (also on `checkout_cancel`).
5. **Webhook (background save).** `POST /app/api/billing/webhook` (`src/app/api/billing/webhook/route.ts`):
   1. Reads the **raw body** (`request.text()`) and `stripe-signature` header.
   2. Returns `500` if Supabase URL/key or `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` are missing.
   3. **Verifies signature** with `stripe.webhooks.constructEvent(payload, sig, STRIPE_WEBHOOK_SECRET)`; failure → `400 Webhook Signature Verification Failed`.
   4. Handles events (below), using the **service-role** client.
   5. Returns `200 { received: true }`; DB errors return `500` so **Stripe will retry** automatically.

   | Stripe event | Lookup key | Writes to `profiles` | Extra behaviour |
   |---|---|---|---|
   | `checkout.session.completed` | `id = session.metadata.userId` (skips if missing) | `subscription_tier = metadata.tier` (default `voyager`), `stripe_customer_id`, `stripe_subscription_id`, `updated_at` | Cancels all other `active` subscriptions of that customer |
   | `customer.subscription.updated` | `stripe_customer_id = subscription.customer` | `subscription_tier` = mapped from `items[0].price.id`; forced to `explorer` if status is `canceled`, `unpaid`, `incomplete_expired` **or `cancel_at_period_end === true`**; `stripe_subscription_id`, `updated_at` | |
   | `customer.subscription.deleted` | `stripe_customer_id` | `subscription_tier = 'explorer'`, `stripe_subscription_id = null`, `updated_at` | |
   | anything else | n/a | nothing (logged as ignored) | |

6. **Live verification on every visit.** `syncSubscriptionWithStripe()` in `src/lib/stripe-sync.ts` runs:
   - on every `/app/dashboard` load (always, if a profile exists),
   - in `GET /app/api/auth/session` and `POST /app/api/destinations/preview` (only when the DB says `voyager`/`elite`).

   Logic:
   - No `stripe_customer_id` → force `explorer`.
   - Lists up to 10 subscriptions for the customer. If one is `active` or `trialing` **and** not `cancel_at_period_end` → tier from its price; if DB differs, **self-heal upgrade/downgrade** (writes `profiles` + `user_metadata`).
   - None found → downgrade to `explorer`, `stripe_subscription_id = null`.
   - Any Stripe error → keep the DB value (fail-open to avoid locking out paying members during a Stripe outage).

#### 3.2.3 Upgrades, downgrades, cancellations, failed payments

| Scenario | What the code does |
|---|---|
| **Upgrade Voyager → Elite** | Elite card calls checkout again → **new** subscription via Checkout. On return (and on `checkout.session.completed`) all *other* active subscriptions are cancelled **immediately** via `stripe.subscriptions.cancel` (no proration or credit is applied by the code). |
| **Downgrade Elite → Voyager / any plan → Explorer** | Paid members clicking a lower plan open the **Stripe Billing Portal** (`POST /app/api/billing/portal`, return URL `/app/dashboard?tab=billing`). What the portal allows (switch plan, cancel, update card) is configured in the Stripe dashboard (*not in repo*). |
| **Cancel at period end** | Stripe sends `customer.subscription.updated` with `cancel_at_period_end: true` → webhook sets tier to **`explorer` immediately**. `stripe-sync.ts` also treats it as inactive. The member loses premium access the moment they click "cancel", not at the end of the paid period (see §8). |
| **Subscription ends / deleted** | `customer.subscription.deleted` → `explorer`, subscription ID cleared. |
| **Failed renewal payment** | No `invoice.payment_failed` handler. Stripe moves the subscription to `past_due` (then `unpaid`/`canceled` per your Stripe retry settings). Webhook: `past_due` is **not** in the downgrade list, so the webhook keeps the paid tier; `unpaid`/`canceled` → `explorer`. But `stripe-sync.ts` only accepts `active`/`trialing`, so on the member's **next dashboard/gated page load they are downgraded to `explorer` while `past_due`**, and automatically restored once Stripe marks the subscription `active` again. |
| **Card declined at checkout** | Handled entirely on the Stripe-hosted page; nothing is written. User can retry or click back (`checkout_cancel=true`). |
| **User closes Stripe tab without paying** | Nothing is written. `user_metadata.intended_tier` is still `voyager`/`elite`, so **checkout auto-launches again on the next dashboard visit** until they return via success/cancel URL. |
| **Webhook missed or delayed** | Covered by the dashboard direct-sync (step 4) and `stripe-sync.ts` self-healing (step 6). |
| **Stale/test-mode customer ID** | Checkout `GET`/`POST` detect `No such customer`, clear/regenerate the ID and retry. |
| **100%-off coupon** | Checkout Session `payment_status` is `no_payment_required` (not `paid`), so the instant dashboard save is skipped; the webhook and `stripe-sync.ts` still grant the tier. |

---

### 3.3 Other Core Features

#### 3.3.1 Gated destination content & Explorer monthly preview limit

```mermaid
flowchart TD
  A[Visitor opens Webflow dossier page<br/>with data-destination-slug] --> B[gating.js: GET /app/api/auth/session]
  B --> C{authenticated?}
  C -- no --> G1[Blur data-tier-gate content<br/>overlay: Start Free Account / Sign In]
  C -- yes --> D{tier}
  D -- voyager/elite --> OK[Unlock all gated elements]
  D -- explorer --> E[POST /app/api/destinations/preview {slug}]
  E --> F{slug already viewed this month?}
  F -- yes --> OK
  F -- no --> H{unique slugs this month >= 3?}
  H -- yes --> L[allowed:false reason:limit_reached<br/>overlay: Upgrade to Voyager]
  H -- no --> I[INSERT destination_previews row] --> OK
```

- **Server enforcement:** `src/app/api/destinations/preview/route.ts`
  - Guests → `{ allowed:false, reason:'guest' }`.
  - Voyager/Elite (after Stripe re-check) → `{ allowed:true, unlimited:true }`.
  - Explorer: counts unique `destination_slug` in `destination_previews` where `viewed_at >= first day of current month (server UTC)`. Re-opening an already-counted slug is free. Limit is **hard-coded `3`** (`maxViews: 3`). DB error → `allowed:false, reason:'error'` (fail-closed).
  - Also deletes the user's preview rows older than this month (service role).
- **Client display:** `public/gating.js`
  - `data-tier-gate="voyager|elite|explorer|guest"` + `data-gate-action="blur|hide"` on sections.
  - On listing pages, `data-destination-card="slug"` cards are locked once an Explorer has used all 3 previews and the card isn't in `unlockedDestinations` (from the session API).
  - Lock overlays link to `/app/signup`, `/app/login` or `/app/dashboard?tab=billing`.
- **Important:** the dossier HTML is published by Webflow; `gating.js` hides it **visually**. The content is still present in the page source. See §8.

#### 3.3.2 Dashboard data loading (`src/app/dashboard/page.tsx`)

In order, on every load:
1. `getUser()` → redirect to `/app/login` if missing.
2. Load `profiles` row (falls back to `user_metadata` if it fails).
3. Self-heal: move a legacy `user_metadata.avatar_url` into `profiles.avatar_url` (large avatars in metadata bloated cookies and caused 502 errors).
4. Delete previews older than this month (service role), then load this month's `destination_previews`.
5. `syncSubscriptionWithStripe()`.
6. Checkout-return verification (§3.2.2 step 4).
7. Auto-create Stripe Customer if missing.
8. Reset `intended_tier` after checkout success/cancel.
9. Render `DashboardLayout` with `fullName, email, tier, profile, previews, isEmailVerified, autoCheckoutTier, stripeError`.

#### 3.3.3 Profile editing & avatars

`ProfileEditForm.tsx` → `POST /app/api/profile` (actions listed in §3.1.4). Avatars are cropped to a 160×160 square in the browser and stored as a **base64 JPEG data URL (quality 0.8) directly in `profiles.avatar_url`**. There is no Supabase Storage bucket.

#### 3.3.4 Lead capture (PDF downloads / forms on Webflow)

- `POST /app/api/leads` with JSON `{ "email": "...", "source": "..." }`.
- Validates that `email` contains `@`; lower-cases and trims it; `source` defaults to `unknown_form`.
- Inserts into `public.lead_emails` with the **service-role** client. Duplicates are allowed (no unique constraint).
- **The caller is not in this repo.** No file here calls `/api/leads`; it is called by custom code on the Webflow site (e.g. the PDF download popup). *Verify in Webflow custom code.* The PDFs themselves are served from `public/` at `/app/VV-Pre-Travel-Health-Checklist.pdf` and `/app/VV-Mission-Trip-Preparation-Guide_v2_1.pdf`.

#### 3.3.5 Admin panel (`/app/admin`)

- **Access:** `profiles.is_admin = true`. Grant it in the Supabase SQL editor:
  `UPDATE public.profiles SET is_admin = true WHERE email = '…';`
- **Data loaded (service role):** all `profiles` (ordered by `updated_at desc`), all of this month's `destination_previews` (to show each member's preview count), all `lead_emails`.
- **Actions (`src/app/admin/actions.ts`, each re-checks admin):**
  - `resetUserPreviews(userId)`: deletes that member's preview rows for the current month (gives an Explorer 3 fresh previews).
  - `deleteLeadEmail(leadId)`: deletes a lead.
- The admin panel **cannot** change a member's plan; plan changes must be made in Stripe (the app will sync them).

---

## 4. Database & State Schema

All tables live in Supabase Postgres, schema `public`, plus Supabase's built-in `auth.users`. Migrations are **hand-run SQL files** in the repo root; Supabase does not apply them automatically.

```mermaid
erDiagram
  auth_users ||--|| profiles : "id"
  auth_users ||--o{ destination_previews : "user_id"
  profiles {
    uuid id PK "FK auth.users.id, on delete cascade"
    text email
    text full_name
    text phone
    text emergency_contact_name
    text emergency_contact_phone
    text subscription_tier "default 'explorer'"
    text avatar_url "base64 data URL"
    boolean is_admin "default false"
    text stripe_customer_id
    text stripe_subscription_id
    timestamptz updated_at "not null default now()"
  }
  destination_previews {
    uuid id PK "gen_random_uuid()"
    uuid user_id FK "auth.users.id, on delete cascade"
    text destination_slug "Webflow CMS slug"
    timestamptz viewed_at "not null default now() UTC"
  }
  lead_emails {
    uuid id PK "gen_random_uuid()"
    text email "not null"
    text source "not null"
    timestamptz created_at "not null default now()"
  }
```

### 4.1 `public.profiles`

| Column | Type | Default | Defined in | Notes |
|---|---|---|---|---|
| `id` | `uuid` PK | n/a | `sql/01_setup_profiles.sql` | `references auth.users on delete cascade` |
| `email` | `text` | n/a | `sql/01_setup_profiles.sql` | Copied at signup; updated by email change |
| `full_name` | `text` | n/a | `sql/01_setup_profiles.sql` | |
| `phone` | `text` | n/a | `sql/01_setup_profiles.sql` | |
| `emergency_contact_name` | `text` | n/a | `sql/01_setup_profiles.sql` | |
| `emergency_contact_phone` | `text` | n/a | `sql/01_setup_profiles.sql` | |
| `subscription_tier` | `text` | `'explorer'` | `sql/01_setup_profiles.sql` | `explorer` / `voyager` / `elite` (no CHECK constraint) |
| `updated_at` | `timestamptz` | `now()` UTC | `sql/01_setup_profiles.sql` | not null |
| `avatar_url` | `text` | n/a | `sql/02_add_avatar_column.sql` | base64 JPEG |
| `is_admin` | `boolean` | `false` | `sql/04_add_is_admin_column.sql` | |
| `stripe_customer_id` | `text` | n/a | **⚠ no migration in repo** | Used throughout the code; must exist in the live DB |
| `stripe_subscription_id` | `text` | n/a | **⚠ no migration in repo** | Same as above |

**RLS:** enabled. `SELECT` and `UPDATE` where `auth.uid() = id`. No `INSERT`/`DELETE` policies (rows are created by the trigger).
**Trigger:** `on_auth_user_created` (after insert on `auth.users`) → `public.handle_new_user()` (security definer).

### 4.2 `public.destination_previews` (`sql/03_add_destination_previews.sql`)

Ledger of which destination slugs an Explorer has opened. RLS: users can `SELECT` and `INSERT` their own rows. Index `idx_dest_previews_user_date (user_id, viewed_at)`. Old rows (before the current month) are deleted lazily by the dashboard, session API and preview API using the service role.

### 4.3 `public.lead_emails` (`sql/05_create_leads_table.sql`)

RLS enabled. `INSERT` allowed for `service_role`. `SELECT` for `authenticated` users whose `auth.users.raw_user_meta_data.is_admin` is true. (The app itself reads leads with the service role, so this policy is not on the app's code path.)

### 4.4 Supabase Auth `user_metadata` (per user, stored in the JWT/cookie)

| Key | Set by | Purpose |
|---|---|---|
| `full_name` | signup, profile update | Fallback display name |
| `phone` | profile update | |
| `subscription_tier` | signup (`explorer`), checkout, `stripe-sync.ts` | Fallback tier only if `profiles` can't be read |
| `intended_tier` | signup; reset after checkout return | Triggers auto-checkout on dashboard |
| `stripe_customer_id` | dashboard/checkout/portal | Fallback customer ID |
| `avatar_url` | forced to `null` | Prevents cookie bloat |

### 4.5 Browser state

| Store | Key | Written by | Purpose |
|---|---|---|---|
| `localStorage` | `vv_profile_cache` | `gating.js`, `ProfileBinder.tsx` | Instant paint of name/tier/avatar; cleared on logout and on `/login`, `/signup` |
| `localStorage` | `vv_reset_active`, `vv_reset_unloaded` | `ResetPasswordForm.tsx` | Forces sign-out if user leaves the reset flow |
| Cookies | `sb-<project>-auth-token*` | `@supabase/ssr` | Auth session (SameSite=Lax) |

### 4.6 Data held outside Supabase

| Data | System of record |
|---|---|
| Destination dossiers, marketing pages, CMS collections | **Webflow CMS / Designer** |
| Payment methods, invoices, subscription status, prices, coupons | **Stripe** |
| Passwords, email verification state | **Supabase Auth** (`auth.users`) |

---

## 5. Environment Variables & Third-Party Configuration

Set these in **Webflow Cloud → your app → Environment → Environment Variables** (mark secrets as *Secret*), and in `.env.local` for local development. Never commit real values. `.env*` is already git-ignored.

### 5.1 Every variable referenced in code

| Variable | Service | Secret? | Used in | Purpose / behaviour if missing |
|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase | No (public) | `lib/supabase/*`, webhook, session, preview, leads, dashboard, admin | Project URL. Missing → middleware skips auth; server client throws. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase | No (public, RLS-protected) | `lib/supabase/*`; webhook fallback | Anon key for user-scoped queries. |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase | **Yes, highly sensitive** | webhook, `api/auth/session`, `api/destinations/preview`, `api/leads`, `dashboard/page.tsx`, `admin/page.tsx`, `admin/actions.ts` | Bypasses RLS. Missing → webhook silently falls back to anon key (updates won't apply), leads/admin fail. |
| `STRIPE_SECRET_KEY` | Stripe | **Yes** | checkout, portal, webhook, `stripe-sync.ts`, `auth/actions.ts`, `dashboard/page.tsx` | `sk_live_…` / `sk_test_…`. Missing → checkout/portal return 500; sync keeps DB tier. |
| `STRIPE_WEBHOOK_SECRET` | Stripe | **Yes** | `api/billing/webhook` | `whsec_…` for signature verification. Missing → webhook returns 500. |
| `NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID` | Stripe | No | checkout, webhook, `stripe-sync.ts` | Voyager **monthly** price ID. |
| `NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID` | Stripe | No | checkout, webhook, `stripe-sync.ts` | Elite **yearly** price ID. |
| `NEXT_PUBLIC_STRIPE_VOYAGER_YEARLY_PRICE_ID` | Stripe | No | checkout only | Optional, unused by current UI. |
| `NEXT_PUBLIC_STRIPE_ELITE_MONTHLY_PRICE_ID` | Stripe | No | checkout only | Optional, unused by current UI. |

No Stripe **publishable** key is referenced; the UI uses Stripe-hosted Checkout, so none is needed today.

> ⚠ If the price-ID env vars are not set, the code falls back to hard-coded IDs (`price_1TdbbE…`, `price_1TdbbS…`). Those belong to whichever Stripe account they were created in (test or live). **Always set the env vars explicitly** for each environment so test and live never mix.

### 5.2 External dashboards: required settings

**Stripe Dashboard** (*not in repo, verify*)
- **Webhook endpoint:** `https://www.vital-voyager.com/app/api/billing/webhook` (use the exact production host; add a separate endpoint per environment/host).
  Events to send: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
  Copy that endpoint's signing secret into `STRIPE_WEBHOOK_SECRET`.
- **Products/Prices:** Voyager $9.99/month and Elite $99/year, IDs copied into the env vars above.
- **Customer Billing Portal:** must be activated and configured (Settings → Billing → Customer portal): allowed plan switches, cancellation behaviour, products listed. Portal return URL is set by code to `/app/dashboard?tab=billing`.
- **Coupons** (optional): the checkout API accepts a `coupon` ID but the current UI never sends one.
- Smart Retries / dunning settings determine how long a failed renewal stays `past_due`.

**Supabase Dashboard** (*not in repo, verify*)
- **Auth → URL Configuration → Redirect URLs** must include, for every host:
  `https://www.vital-voyager.com/app/auth/callback` (and `…/app/auth/callback?next=/reset-password`, or a wildcard such as `https://www.vital-voyager.com/app/**`), plus `http://localhost:3000/app/auth/callback` for local dev.
- **Auth → Site URL**: production domain.
- **Auth → Email confirmation**: the code supports both on and off.
- **Email templates** (confirmation, reset) are Supabase-managed.
- **SQL:** run all `.sql` files in `sql/` in number order, plus ensure `stripe_customer_id` and `stripe_subscription_id` columns exist on `profiles`.

**Webflow** (*not in repo, verify*)
- Webflow Cloud environment **mount path `/app`**, connected to this GitHub repo/branch.
- Site custom code includes `<script src="/app/gating.js" defer></script>` and the anti-flicker CSS from `GATING_INSTRUCTIONS.md`.
- CMS dossier templates carry `data-destination-slug` and gated sections carry `data-tier-gate`.
- Lead/PDF forms POST to `/app/api/leads`.

**Hard-coded host lists to update if the domain changes:**
- `next.config.ts → serverActions.allowedOrigins`
- `src/app/auth/callback/route.ts → APPROVED_DOMAINS`

---

## 6. Deployment & Maintenance Guide (GitHub → Webflow Cloud)

### 6.1 How code reaches production

```mermaid
flowchart LR
  Dev[Local branch] -->|git push / PR merge| GH[GitHub: WebsiteSquirrel/vital-voyager<br/>branch linked to environment]
  GH -->|push triggers build| WFC[Webflow Cloud build<br/>Next.js → OpenNext → Cloudflare Worker]
  WFC --> Live[www.vital-voyager.com/app/*]
  CLI[npm run deploy<br/>= webflow cloud deploy] -.manual.-> WFC
```

- Each Webflow Cloud **environment** is linked to one GitHub branch; **every push to that branch triggers a deployment** to that environment. Publishing the Webflow site does **not** redeploy the app. ([Webflow docs: Environments](https://developers.webflow.com/webflow-cloud/environments), [Deployments](https://developers.webflow.com/webflow-cloud/deployments))
- Manual deploy: `npm run deploy` (runs `webflow cloud deploy`) or "Deploy latest build" in the dashboard.
- Build logs: Webflow Cloud → app → Environments → environment → click the deployment (commit SHA). Runtime logs (`console.log`/`console.error` from the routes, e.g. `[Stripe Webhook] …`): **Runtime Logs** tab.
- **Environment variable changes need a new deployment** to take effect (push a commit or redeploy).
- **Rollback:** revert the branch to a known-good commit and push; this creates a new deployment with the old code.
- Database migrations are **not** part of deploys: run new `.sql` files in the Supabase SQL editor before (or together with) deploying code that needs them.
- The branch currently used for production is configured in Webflow Cloud (*not in repo*); in this repository `main` is the default branch.

### 6.2 Local development

```bash
# 1. Install
npm install

# 2. Environment
cp /dev/null .env.local   # then add the variables from §5.1 (use Stripe TEST keys)

# 3. Run (app is served under the basePath)
npm run dev               # → http://localhost:3000/app

# 4. Stripe webhooks locally (requires Stripe CLI)
stripe listen --forward-to localhost:3000/app/api/billing/webhook
#   copy the printed whsec_… into STRIPE_WEBHOOK_SECRET in .env.local and restart

# 5. Other scripts
npm run build             # production Next.js build
npm run lint              # ESLint (next lint)
npm run preview           # OpenNext Cloudflare build + local Worker preview (closest to production)
npm run cf-typegen        # regenerate cloudflare-env.d.ts after adding Worker bindings
npm run deploy            # manual deploy to Webflow Cloud

# 6. Re-sync Webflow DevLink components after changing Navbar/Footer in Webflow
npx webflow devlink export   # (see README.md; requires `webflow auth login`)
```

There is **no automated test suite**. Verify changes manually: sign up → verify email → dashboard → checkout with Stripe test card `4242 4242 4242 4242` → confirm `profiles.subscription_tier` → open Billing Portal → cancel → confirm downgrade.

### 6.3 Troubleshooting checklist

| Symptom | Likely cause → where to look |
|---|---|
| Every page 500s with "Supabase environment variables are missing!" | `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` not set in the Webflow Cloud environment, or not redeployed after setting. |
| Paid member still shows Explorer | Check Runtime Logs for `[Stripe Webhook]`. In Stripe → Developers → Webhooks, check delivery status (400 = wrong `STRIPE_WEBHOOK_SECRET`; 500 = DB/env issue). Verify `profiles.stripe_customer_id` matches the Stripe customer. Verify the subscription's price ID equals `NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID` / `NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID`. |
| Webhook returns 200 but DB unchanged | `SUPABASE_SERVICE_ROLE_KEY` missing → webhook used the anon key and RLS blocked the update silently. |
| "Stripe Customer Registration Failed" / "No such customer" | Test vs live key mismatch. The code auto-clears stale IDs; otherwise null out `profiles.stripe_customer_id`. |
| Email confirmation/reset link lands on an error or the wrong domain | Supabase Redirect URLs allowlist; `APPROVED_DOMAINS` in `auth/callback/route.ts`; proxy headers handled by `lib/host.ts`. `/app/auth/auth-code-error` has no page (404). |
| Server Action fails with "Invalid Server Actions request" | Host not in `next.config.ts → serverActions.allowedOrigins`. |
| 502 Bad Gateway after profile edits | Oversized auth cookie (historically from avatar in `user_metadata`). Dashboard self-heals; confirm `user_metadata.avatar_url` is null. |
| Gated content flickers or shows briefly on Webflow | Anti-flicker CSS missing from Webflow head code (`GATING_INSTRUCTIONS.md`). |
| `gating.js` sees everyone as guest | Webflow page and app not on the same domain (cookies not sent), or script URL wrong (must be `/app/gating.js`). |
| Explorer limit not resetting | Monthly window is computed in **server time (UTC)**; admins can reset via `/app/admin`. |

---

## 7. Client-Ready Q&A Cheat Sheet

### Q1. "How is a member's plan saved and updated after a Stripe checkout?"

**For the client:**
When a member pays, Stripe (our payment provider) handles the card. As soon as the payment succeeds, the member's plan is recorded in our member database in three independent ways, so it is very hard to lose: first, the moment they're sent back to their dashboard we ask Stripe "did this payment go through?" and save the plan; second, Stripe separately sends our server a signed, tamper-proof notification that we also save; and third, every time the member opens their dashboard or a premium page, we double-check with Stripe that their subscription is still active and correct any mismatch automatically. Any later change (upgrade, cancellation, plan ending) flows the same way.

**For a developer:**
- Checkout: `POST /app/api/billing/checkout` → Stripe Checkout Session with `metadata {userId, tier}` (`src/app/api/billing/checkout/route.ts`).
- Instant save on return: `src/app/dashboard/page.tsx` (step 6) retrieves `session_id`, requires `payment_status === 'paid'`, writes `profiles.subscription_tier` + `stripe_subscription_id`, cancels other active subs.
- Webhook: `POST /app/api/billing/webhook` (`src/app/api/billing/webhook/route.ts`) verifies `Stripe-Signature` with `STRIPE_WEBHOOK_SECRET`, handles `checkout.session.completed` (by `metadata.userId`), `customer.subscription.updated` and `customer.subscription.deleted` (by `stripe_customer_id`) using the service-role client.
- Continuous reconciliation: `syncSubscriptionWithStripe()` in `src/lib/stripe-sync.ts`.
- Fields: `profiles.subscription_tier` (`explorer|voyager|elite`), `profiles.stripe_customer_id`, `profiles.stripe_subscription_id`, `profiles.updated_at`.

### Q2. "What happens if a member's renewal payment fails?"

**For the client:**
Stripe automatically retries the card according to the retry settings in your Stripe account and emails the member if you have that turned on. While the payment is overdue, the member's premium access is paused the next time they visit, and they see the free Explorer experience. As soon as the payment succeeds, premium access comes back automatically on their next visit. If Stripe finally gives up and cancels the subscription, they stay on the free plan.

**For a developer:** No `invoice.payment_failed` handler exists. Subscription status `past_due` is treated as inactive by `stripe-sync.ts` (only `active`/`trialing` count) → downgraded on next dashboard/session/preview request, and re-upgraded when Stripe returns to `active`. The webhook only downgrades on `canceled`, `unpaid`, `incomplete_expired`, `cancel_at_period_end`, or `customer.subscription.deleted`.

### Q3. "If a member cancels, when do they lose access?"

**For the client:**
Currently, **immediately**. When a member clicks "cancel" in the billing portal, they are moved to the free Explorer plan straight away, even if they've already paid for the rest of the month or year. Stripe will not charge them again. If you would prefer members keep access until the end of the period they paid for, that is a small code change (see §8).

**For a developer:** `cancel_at_period_end === true` → `explorer` in both `api/billing/webhook` (`customer.subscription.updated`) and `lib/stripe-sync.ts`.

### Q4. "How do upgrades work, and can someone be charged twice?"

**For the client:**
Upgrading from Voyager to Elite sends the member through a new checkout for the Elite plan. Once it succeeds, the system automatically cancels their old Voyager subscription so they only have one active plan. The old plan is cancelled outright; the code does not apply an automatic partial refund for unused Voyager time, so any refund would be handled manually in Stripe. Downgrades and cancellations are done through Stripe's own secure billing portal.

**For a developer:** duplicate-subscription cleanup is in `dashboard/page.tsx` (step 6) and the `checkout.session.completed` branch of the webhook (`stripe.subscriptions.cancel` for each other `active` sub). The portal is opened by `POST /app/api/billing/portal`.

### Q5. "How are free vs paid members kept apart? Can someone see premium content without paying?"

**For the client:**
Every member has a plan stored in the database, and paid plans are re-checked live against Stripe. Free Explorer members can open up to 3 different destination guides per calendar month; the server keeps a log of which ones they've opened and refuses a 4th. Paid members have unlimited access. On the Webflow pages, premium sections are blurred or hidden with an upgrade prompt. One important note: because the guide text itself is published by Webflow, a technically skilled visitor could still find it in the page's source code. The gating is designed for a good member experience, not as a hard security lock (see §8 for options).

**For a developer:** tier resolution and metering: `src/app/api/destinations/preview/route.ts`, `src/app/api/auth/session/route.ts`, `src/lib/stripe-sync.ts`; client gating: `public/gating.js` (`data-tier-gate`, `data-destination-slug`, `data-destination-card`). Admin role: `profiles.is_admin`, checked in `src/app/admin/page.tsx` and `src/app/admin/actions.ts`.

### Q6. "Where does our data live, and who can see it?"

**For the client:**
- **Member accounts and profiles** (name, email, phone, emergency contact, photo, plan) live in **Supabase**, a hosted Postgres database. Database rules make sure each member can only read and edit their own record. Only the server and admins can see everyone.
- **Card details and invoices** never touch our servers; they stay with **Stripe**.
- **Destination guides and marketing pages** live in **Webflow**.
- **Email sign-ups from PDF downloads** are stored in a Supabase "leads" table visible only to admins in the admin panel.

**For a developer:** tables `profiles`, `destination_previews`, `lead_emails` (§4); RLS in the `.sql` files; service-role usage listed in §3.0.

### Q7. "How do I make someone an admin, or give an Explorer extra previews?"

**For the client / operator:**
Admin access is granted by running one line in the Supabase SQL editor (below). Admins can then open `/app/admin` to see all members and leads, and press "reset" to give an Explorer a fresh 3 previews for the month. Changing someone's paid plan should be done in Stripe; the app picks it up automatically.

```sql
UPDATE public.profiles SET is_admin = true WHERE email = 'person@example.com';
```

---

## 8. Appendix: Known Risks & Recommended Fixes

These were found while reading the code. They are listed so the client and future developers have an honest picture; none were changed as part of this documentation.

| # | Severity | Finding | Evidence | Recommendation |
|---|---|---|---|---|
| 1 | **High** | **Members may be able to edit their own `is_admin`, `subscription_tier` and `stripe_*` columns.** *(The `is_admin` part is fixed by `sql/06_lock_admin_flag.sql` once it is run in Supabase; `subscription_tier` and `stripe_*` are still open.)* The `profiles` UPDATE policy is `using (auth.uid() = id)` with no column restriction, and the anon key is public. A logged-in user could call Supabase's REST API directly from the browser and set `is_admin = true`, which unlocks `/app/admin` (all member PII and leads) and its service-role actions. Tier self-promotion is mostly corrected by `stripe-sync.ts`, but `is_admin` is not re-checked anywhere. | `sql/01_setup_profiles.sql` policy; `admin/page.tsx`, `admin/actions.ts` trust `profiles.is_admin` | Restrict updatable columns (e.g. `REVOKE UPDATE ON public.profiles FROM authenticated; GRANT UPDATE (full_name, phone, emergency_contact_name, emergency_contact_phone, avatar_url, email, updated_at) ON public.profiles TO authenticated;`) or add a `BEFORE UPDATE` trigger that blocks changes to `is_admin`, `subscription_tier`, `stripe_customer_id`, `stripe_subscription_id` unless the caller is `service_role`. *Verify the live policies in Supabase first; they may differ from the repo.* |
| 2 | High | `stripe_customer_id` / `stripe_subscription_id` columns have **no migration file**. A fresh Supabase setup from the repo would break billing. | grep of `*.sql` | Add `add_stripe_columns.sql` with `alter table public.profiles add column if not exists …`. |
| 3 | Medium | **Cancel-at-period-end downgrades immediately**, so members lose time they paid for. | webhook `customer.subscription.updated`; `stripe-sync.ts` | Treat `active` + `cancel_at_period_end` as still paid until `current_period_end`; rely on `customer.subscription.deleted` for the downgrade. |
| 4 | Medium | Only two price IDs map to tiers. Voyager-yearly or Elite-monthly subscriptions (supported by checkout) would be recorded as `explorer`. Also any **new** price (e.g. a price change in Stripe) silently maps to `explorer`. | webhook + `stripe-sync.ts` price mapping | Map all four env vars, or store `tier` in Price/Product metadata and read it. |
| 5 | Medium | Premium dossier content is gated **client-side only**; it is present in the Webflow page HTML. | `public/gating.js` | Accept for marketing use, or serve full dossier content from an authenticated API/Webflow Users if true protection is required. |
| 6 | Medium | `POST /app/api/leads` is public with no rate limit, CAPTCHA or deduplication. | `api/leads/route.ts` | Add a honeypot/Turnstile, unique index on `lower(email)`, basic rate limiting. |
| 7 | Low | `/app/auth/auth-code-error` is a redirect target with no page (404). | `auth/callback/route.ts` | Add a simple error page with "resend link". |
| 8 | Low | `user_metadata.intended_tier` is only cleared on checkout return; abandoning Stripe re-launches checkout on every dashboard visit. | `dashboard/page.tsx` step 8, `DashboardLayout.tsx` | Clear `intended_tier` when checkout is first launched, or add a "skip" option. |
| 9 | Low | Webhook silently falls back to the anon key if `SUPABASE_SERVICE_ROLE_KEY` is missing; RLS then blocks updates without an error. | `api/billing/webhook/route.ts` | Fail with 500 if the service-role key is absent. |
| 10 | Low | Stripe is called on **every** dashboard load (customer lookup + subscription list), which adds latency and API usage. | `dashboard/page.tsx`, `stripe-sync.ts` | Cache the sync result for a short period, or trust webhooks and sync less often. |
| 11 | Low | Monthly preview window uses server UTC, not the member's timezone. | preview/session routes | Document or adjust if needed. |
| 12 | Info | Duplicate code: Stripe client init repeated in 6 files; `getServiceRoleClient()` repeated in 5; auth Server Actions duplicate `/api/profile`. Unused paths: inline card / saved-card checkout, `GET /api/billing/checkout`. | n/a | Consolidate into `src/lib/stripe.ts` and `src/lib/supabase/admin.ts`; remove dead paths when convenient. |
| 13 | Info | *(Fixed by `sql/06_lock_admin_flag.sql` once run.)* `lead_emails` admin SELECT policy reads `is_admin` from `raw_user_meta_data`, which users can set themselves via `auth.updateUser`. Not on the app's code path (the app uses the service role), but it is exploitable via the REST API. | `sql/05_create_leads_table.sql` | Change the policy to check `public.profiles.is_admin` (after fixing #1). |
| 14 | Info | Older docs (`README.md`, `GATING_INSTRUCTIONS.md`, `SYSTEM_DESIGN.md`) contain `file:///Users/toqeer/...` links that don't work on GitHub; `CHECKLIST.md` Phase 4 (Stripe) is unchecked although it's implemented. | n/a | Replace with relative links; update checklist. |

---

*Generated from a full read of the repository source. When the code changes, update the relevant section, especially §3.2 (billing), §4 (schema) and §5 (env vars).*
