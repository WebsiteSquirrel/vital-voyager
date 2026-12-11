# 🛡️ Vital Voyager Portal

Welcome to the **Vital Voyager Portal**—an elite, secure destination health dossier and travel membership application. This portal pairs the visual styling power of **Webflow** with the secure database and authentication layer of **Next.js (App Router)** and **Supabase (SSR)**, backed by **Stripe** for subscription management.

---

## 📚 Documentation

Full technical documentation (architecture, Webflow Cloud install guide, one page per module, client Q&A) is in [`docs/`](./docs), built with VitePress:

```bash
cd docs
npm install
npm run dev   # http://localhost:5173
```

A single-page version is in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

---

## 🗺️ Executive Project Overview

### What is Vital Voyager?
Vital Voyager is a premium travel health portal that secures, gates, and displays critical health dossiers, vaccination checklists, and clinic directories for travelers. It allows users to register, manage their profiles, select subscription options, and view restricted destination dossiers.

### Business Goals
* Provide travelers with verified, high-quality, destination-specific medical dossiers.
* Enforce a premium membership paywall that restricts detailed data access based on active tiers.
* Enable rapid iteration and design changes on marketing pages via Webflow DevLink without breaking application security.

### Membership Model
* **Explorer (Free):** Access to basic checklists and up to 3 unique destination dossier previews per calendar month.
* **Voyager (Monthly):** Access to unlimited destination dossiers, real-time medical alert feeds, and offline PDF briefing downloads.
* **Elite (Annual VIP):** All Voyager perks plus direct consultation booking options with the platform's medical directors.

### Technology Stack
* **Frontend Design:** Webflow (integrated into Next.js using Webflow DevLink).
* **Application Framework:** Next.js (App Router, hosted under `/app`).
* **Database & Auth:** Supabase (PostgreSQL with RLS, Supabase SSR authentication).
* **Payment Gateways:** Stripe (Checkout, Customer Billing Portal, and Webhooks).

---

## ✨ Primary Features

* 🚀 **Smart Gateway Redirects (`/app`):** Dynamic, server-side session checks route logged-in users directly to their dashboard and logged-out users to sign-in, completely eliminating layout flashing or CLS.
* ✍️ **Frictionless Signup Pre-filling:** Integrates seamlessly with your Webflow marketing landing pages. Passing parameters in the URL (e.g. `/app/signup?email=user@test.com&tier=voyager`) dynamically pre-populates forms and selects the correct package option.
* 🔒 **Secure Dossier Vault (`/app/dashboard`):** A server-side protected user panel showing active account information. Access is restricted using secure firewalls that block and redirect unauthorized users before any assets are downloaded.
* ✉️ **Dynamic Email Verification:** Full email signup confirmation workflow powered by Supabase SSR email actions and backend code exchange callback routers.
* 🛡️ **Premium Gating SDK (`gating.js`):** Client-side gating integration script for Webflow CMS pages. Restricts access by blurring or hiding elements based on visitor subscription levels (`guest`, `explorer`, `voyager`, or `elite`).
* 💳 **Stripe Sync Engine:** A robust dual-layer sync engine combining real-time webhooks and page-load self-healing checks to ensure paywall consistency and prevent unauthenticated gating bypasses.

---

## 🗂️ Project Directory Map

Here is an overview folder tree of the application:
```text
.
├── sql/                           # Supabase SQL scripts, run in order in the SQL Editor
│   ├── 01_setup_profiles.sql      # profiles table, RLS & signup trigger
│   ├── 02_add_avatar_column.sql   # profiles.avatar_url
│   ├── 03_add_destination_previews.sql # preview ledger table
│   ├── 04_add_is_admin_column.sql # profiles.is_admin
│   ├── 05_create_leads_table.sql  # lead_emails table
│   └── 06_lock_admin_flag.sql     # stops members changing is_admin
├── public/
│   └── gating.js                  # Premium gating client script for Webflow
├── src/
│   ├── app/
│   │   ├── auth/                  # Secure actions (signup, login, signout)
│   │   │   └── callback/          # Email verification callback handler
│   │   ├── api/                   # REST API routes (session, preview, checkout, webhook)
│   │   ├── dashboard/             # Secure traveler portal console
│   │   ├── login/                 # Secure login screen
│   │   ├── signup/                # Signup form with parameter prefill logic
│   │   │   └── verify/            # Post-signup email verification page
│   │   ├── globals.css            # Global CSS styles & Webflow overrides
│   │   ├── layout.tsx             # Root layout injecting Webflow styles
│   │   └── page.tsx               # Smart gateway redirector
│   ├── lib/
│   │   ├── supabase/              # Supabase server and browser client initializers
│   │   └── stripe-sync.ts         # Stripe synchronization validation engine
│   └── webflow/                   # Synchronized components generated by Webflow DevLink
├── DEVELOPER_DOCUMENTATION.md         # In-depth application and routing guide
├── SYSTEM_DESIGN.md                   # Database models, RLS policies, and Stripe sync flows
└── GATING_INSTRUCTIONS.md             # Custom HTML attributes and Webflow gating setups
```

---

## 🛠️ Getting Started

### 1. Set Up Webflow CLI & DevLink
Ensure you are logged into your Webflow account and select the correct project site:

```bash
# Log in to Webflow CLI
npx webflow auth login

# Sync Webflow components into local workspace
npx webflow devlink export
```

### 2. Configure Environment Variables
Create a local environment file (`.env` or configure your Cloudflare variables) with your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID=price_voyager_monthly_id
NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID=price_elite_yearly_id
```

### 3. Install and Run Locally
Install dependencies and run the Next.js development server:

```bash
# Install dependencies
npm install

# Start local server (runs locally on http://localhost:3000/app)
npm run dev
```

---

## 📋 Commands

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts Next.js development server (runs locally on [http://localhost:3000](http://localhost:3000)) |
| `npm run build` | Compiles the production application bundle |
| `npm run start` | Launches the compiled production server |
| `npm run deploy` | Deploys your Next.js application to Webflow Cloud |
| `npm run preview` | Compiles using OpenNext and launches a Cloudflare local worker preview |
| `npm run cf-typegen` | Regenerates local Wrangler types inside `cloudflare-env.d.ts` |

---

## 📘 Detailed Guides & Reference Manuals

For in-depth explanations on system behaviors, database configurations, and gating variables, refer to the following dedicated manuals:

* 👉 **[DEVELOPER_DOCUMENTATION.md](file:///Users/toqeer/Downloads/vital-voyager/DEVELOPER_DOCUMENTATION.md)** - Next.js configurations, routing files guide, auth flows, and AI Assistant rules.
* 👉 **[SYSTEM_DESIGN.md](file:///Users/toqeer/Downloads/vital-voyager/SYSTEM_DESIGN.md)** - Supabase tables schemas, RLS policies, PostgreSQL triggers, and Stripe sync architecture.
* 👉 **[GATING_INSTRUCTIONS.md](file:///Users/toqeer/Downloads/vital-voyager/GATING_INSTRUCTIONS.md)** - Custom Webflow attributes gating, layout shift optimizations, and overlays.
