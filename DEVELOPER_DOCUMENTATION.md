# Vital Voyager — Application Developer Documentation

Welcome to the **Vital Voyager** technical developer guide. This document serves as the single source of truth for the codebase architecture, routing systems, authentication flows, and development conventions. It is optimized for both human developers and AI coding assistants.

---

## 🤖 1. AI Assistant Context

This section provides critical context, constraints, and instructions for AI coding assistants (such as Antigravity, Claude, Gemini, Cursor, or ChatGPT).

### Core Directives & Constraints
1. **Never Migrate Webflow CMS Content:** Dossier content, country articles, vaccine rules, and layouts are managed inside Webflow CMS. Do **not** attempt to mirror or migrate Webflow collections into Supabase tables.
2. **Never Hardcode Domains:** Domains must remain configuration-driven. The application transitions between local development (`localhost:3000`), staging, Webflow services, and production (`https://vital-voyager-github.webflow.io`). Always query the host from request headers or use configured environment variables.
3. **Keep Code Modular and Layered:** Do not write business logic directly inside components. Use Next.js Server Actions or dedicated API handlers (`src/app/api/`).
4. **Avoid Cookie Bloat (502 Bad Gateway Error):** Supabase auth metadata is stored in encrypted cookies. **Never** save large payload items (like Base64 image strings) into user metadata (`raw_user_meta_data`). Profile picture URLs must be stored in the `public.profiles` database table, and the corresponding auth user metadata key `avatar_url` must be explicitly nullified to prevent session size explosions.
5. **Always Use `getUser()` for Session Verification:** Do not query `getSession()` inside middleware or secure endpoints. `getUser()` performs a secure network check with Supabase to re-verify the JWT signature.

### Coding Conventions
* **App Router:** We use Next.js App Router. Page components under `src/app` should remain server-rendered by default unless client interactivity (`'use client'`) is explicitly required.
* **Typing:** Strict TypeScript compliance. Do not use `any` unless absolutely necessary (for example, wrapping external dynamic third-party libraries).
* **Styling:** Vanilla CSS structure mapping Webflow classes. Use variables from `src/webflow/css/variables.css` and local overrides in `src/app/globals.css`.

---

## 🗺️ 2. Project Folder Structure

Below is the complete tree of the Vital Voyager codebase, detailing folder purposes and responsibilities.

```text
vital-voyager-app/
├── package.json                   # Project scripts and library dependencies
├── tsconfig.json                  # TypeScript compiler settings
├── wrangler.json                  # Cloudflare pages deployment config
├── webflow.json                   # Webflow DevLink configuration
├── sql/                           # Supabase SQL scripts, run in order in the SQL Editor
│   ├── 01_setup_profiles.sql      # profiles table, RLS & signup trigger
│   ├── 02_add_avatar_column.sql   # profiles.avatar_url
│   ├── 03_add_destination_previews.sql # preview ledger table
│   ├── 04_add_is_admin_column.sql # profiles.is_admin
│   ├── 05_create_leads_table.sql  # lead_emails table
│   └── 06_lock_admin_flag.sql     # stops members changing is_admin
├── public/                        # Static assets served directly
│   └── gating.js                  # Client-side gating script injected in Webflow
└── src/
    ├── types.d.ts                 # Global TypeScript definitions
    ├── middleware.ts              # Intercepts routes for global session processing
    ├── lib/                       # Utility modules & API client factories
    │   ├── stripe-sync.ts         # Stripe active plan verification engine
    │   └── supabase/              # Supabase Client Initializers
    │       ├── client.ts          # Browser client factory
    │       ├── server.ts          # Server-side client factory (secure)
    │       └── middleware.ts      # Token refresher and gateway redirector
    ├── webflow/                   # DevLink visual assets (Webflow synchronized)
    │   ├── DevLinkProvider.tsx    # Injector context for Webflow layouts
    │   ├── GlobalStyles.tsx       # Webflow CSS bindings
    │   ├── Navbar.tsx             # Synchronized header component
    │   ├── Footer.tsx             # Synchronized footer component
    │   └── css/                   # Webflow core stylesheets (do not edit manually)
    └── app/                       # App Router routes and pages
        ├── page.tsx               # Entry Gateway Redirect page (/)
        ├── layout.tsx             # Root layout injecting fonts & styles
        ├── globals.css            # Custom CSS overrides and theme variables
        ├── login/                 # Page component for user sign-in (/login)
        ├── signup/                # Page component for user registration (/signup)
        │   └── verify/            # Post-registration email verify banner page
        ├── dashboard/             # Private Portal directory (/dashboard)
        │   ├── page.tsx           # Main page component fetching server details
        │   ├── DashboardLayout.tsx# Client interactive dashboard tabs
        │   └── ProfileEditForm.tsx# Profile, email, and password form management
        ├── auth/                  # Server-side authorization handlers
        │   ├── actions.ts         # Server actions (login, signup, password checks)
        │   └── callback/          # Email verification link code exchanger
        └── api/                   # REST API endpoints
            ├── auth/
            │   └── session/       # Resolves active session state & limits for gating.js
            ├── destinations/
            │   └── preview/       # Logs & verifies Explorer tier dynamic previews
            ├── profile/           # Receives profile, password & email update requests
            └── billing/
                ├── checkout/      # Starts Stripe Checkout sessions
                ├── portal/        # Starts Stripe Customer Portal sessions
                └── webhook/       # Listens for Stripe status changes
```

### Folder Placement Guidelines:
* **Place in `src/app/`:** Page components, route folders, layouts, and server actions related strictly to page templates.
* **Place in `src/lib/`:** Shared helper functions, API configurations, and databases adapters.
* **Do NOT place in `src/webflow/`:** Custom component scripts or state management files. This folder is reserved for files synchronized via the Webflow CLI (`npx webflow devlink export`). Any manual changes here will be overwritten on the next Webflow sync.

---

## 🔐 3. Authentication & Gating Architecture

Vital Voyager implements a secure, server-side cookies session state powered by Supabase SSR.

### Signup Flow
1. **Prefill Parameters:** The signup page [src/app/signup/page.tsx](file:///Users/toqeer/Downloads/vital-voyager/src/app/signup/page.tsx) reads `email` and `tier` parameters from URLs (e.g. `?email=traveler@test.com&tier=voyager`) and pre-populates the input forms.
2. **Server Action Signup:** The browser submits the form data to the server action `signup` inside [src/app/auth/actions.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/auth/actions.ts).
3. **Supabase Registration:** The action calls `supabase.auth.signUp()`, passing the user coordinates. The `subscription_tier` metadata is initially set to `'explorer'`. The selected subscription option is saved under `intended_tier` in the user's session metadata.
4. **Site URL and Email Redirect:** The signup action hardcodes the email verification redirect URL to the production domain `https://vital-voyager-github.webflow.io/app/auth/callback` to ensure email verification links function globally.
5. **Redirection:**
   * If email confirmation is disabled (or user automatically logs in), redirect to `/app/dashboard`.
   * Otherwise, redirect to `/app/signup/verify` to prompt the user to check their email.

```mermaid
sequenceDiagram
    autonumber
    actor Traveler
    participant SignupPage as Signup Page
    participant ServerAction as Server Action (signup)
    participant SupabaseAuth as Supabase Auth (signUp)
    
    Traveler->>SignupPage: Enters Name, Email, Password & Plan
    SignupPage->>ServerAction: Submits Form Data
    ServerAction->>SupabaseAuth: Create user with metadata (intended_tier)
    SupabaseAuth-->>ServerAction: Return user object (session = null)
    ServerAction->>SignupPage: Redirect to /app/signup/verify
```

---

### Login & Session Flow
* **Authentication:** Handled inside the server action `login()` via `signInWithPassword()`. If successful, Supabase SSR sets encrypted JWT tokens directly as browser cookies.
* **Session Refreshing:** The Next.js middleware [src/middleware.ts](file:///Users/toqeer/Downloads/vital-voyager/src/middleware.ts) triggers `updateSession()` on every page load to refresh expiring tokens. It secures cookies by enforcing `sameSite: 'lax'` configurations.
* **Dashboard Gating:** The dashboard page [src/app/dashboard/page.tsx](file:///Users/toqeer/Downloads/vital-voyager/src/app/dashboard/page.tsx) performs a server-side check. If `supabase.auth.getUser()` returns null, the user is redirected to `/app/login`.

```mermaid
sequenceDiagram
    autonumber
    actor Traveler
    participant Middleware as Next.js Middleware
    participant DashboardPage as Dashboard Page
    participant Supabase as Supabase Auth (getUser)
    
    Traveler->>Middleware: Requests /app/dashboard
    Middleware->>Supabase: Refresh session cookie
    Middleware-->>Traveler: Cookie refreshed
    Traveler->>DashboardPage: Server-render page
    DashboardPage->>Supabase: getUser() check
    alt No Active Session
        DashboardPage->>Traveler: Redirect to /app/login
    else Valid Session
        DashboardPage-->>Traveler: Render Dashboard Layout
    end
```

---

### Email Verification & Callback Route
* **Callback Handler:** Located at [src/app/auth/callback/route.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/auth/callback/route.ts).
* **Code Exchange:** When a user clicks the verification link in their email, they land on this route with a query parameter `code`. The server exchanges this code for session cookies using `exchangeCodeForSession(code)`.
* **Open Redirect Protection:** To prevent malicious redirections, the route validates the target redirect path against an approved allowlist (`APPROVED_DOMAINS`):
  * `vital-voyager-github.webflow.io`
  * `*.webflow.services`
  * `localhost` / `127.0.0.1`
* **Exit Warning Page:** If the target redirect domain is not in the allowlist, the route stops the redirect and renders a secure exit warning screen.

---

### Logout Flow
1. The user clicks "Sign Out".
2. The dashboard forms execute the `signout()` action inside [src/app/auth/actions.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/auth/actions.ts).
3. The server calls `supabase.auth.signOut()` to clear all session cookies and redirects the browser back to `/app/login`.

---

## 📂 4. File-by-File Technical Guide

This guide describes the code mechanics and modifications advice for each file in the codebase.

### 📁 Smart entry Gateway Redirect
* **File:** [src/app/page.tsx](file:///Users/toqeer/Downloads/vital-voyager/src/app/page.tsx)
* **Mechanics:** Server-side redirect checking for user sessions. Logs authenticated users into their dashboard, and sends guests to `/app/login`.

### 📁 Root layout
* **File:** [src/app/layout.tsx](file:///Users/toqeer/Downloads/vital-voyager/src/app/layout.tsx)
* **Mechanics:** Injects Google Fonts, Webflow visual assets (`GlobalStyles`), and provides layout properties globally using the `DevLinkProvider` container.

### 📁 Auth Session Endpoint
* **File:** [src/app/api/auth/session/route.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/api/auth/session/route.ts)
* **Mechanics:** Invoked by `gating.js` to retrieve active user credentials.
  * Queries database profile to fetch `subscription_tier`.
  * Triggers Stripe sync using `syncSubscriptionWithStripe()` to prevent tier manipulation.
  * Resolves unlocked destinations history logged during the current calendar month for Explorer accounts.

### 📁 Destination Preview Ledger Endpoint
* **File:** [src/app/api/destinations/preview/route.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/api/destinations/preview/route.ts)
* **Mechanics:**
  * Checks if user has already previewed the requested destination slug this month.
  * If the user has viewed fewer than 3 destinations, logs a new entry in `destination_previews` and returns `allowed: true`.
  * If the user has exhausted their limit, returns `allowed: false` with the reason `limit_reached`.

### 📁 Stripe Webhook Router
* **File:** [src/app/api/billing/webhook/route.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/api/billing/webhook/route.ts)
* **Mechanics:**
  * Verifies incoming Stripe webhook cryptographic signatures.
  * Updates Supabase tables in the background using a service role key.
  * On subscription update/deletion, resolves price IDs to match Voyager/Elite status, and resets expired or past-due accounts to `explorer`.

### 📁 Stripe Checkout Session Endpoint
* **File:** [src/app/api/billing/checkout/route.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/api/billing/checkout/route.ts)
* **Mechanics:**
  * Resolves Stripe customer IDs for user emails (creates customer records in Stripe if missing).
  * Initiates subscriptions for the requested price IDs.
  * Redirects the user to the Stripe Checkout page.

### 📁 Stripe Customer Portal Router
* **File:** [src/app/api/billing/portal/route.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/api/billing/portal/route.ts)
* **Mechanics:** Creates a secure Stripe Customer Billing Portal session and returns the checkout URL.

### 📁 Profile Configuration Endpoint
* **File:** [src/app/api/profile/route.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/api/profile/route.ts)
* **Mechanics:** Handles profile, password, and email update actions. Updates both Supabase Auth and the `public.profiles` table.

### 📁 Stripe Synchronization Utility
* **File:** [src/lib/stripe-sync.ts](file:///Users/toqeer/Downloads/vital-voyager/src/lib/stripe-sync.ts)
* **Mechanics:** Verifies database records against live Stripe customer details. Corrects database tiers in case of failed webhooks.

### 📁 Next.js Middleware Initializers
* **Files:** [src/middleware.ts](file:///Users/toqeer/Downloads/vital-voyager/src/middleware.ts) & [src/lib/supabase/middleware.ts](file:///Users/toqeer/Downloads/vital-voyager/src/lib/supabase/middleware.ts)
* **Mechanics:** Runs on every page transition. Refreshes active user sessions and forces redirect loops out of `/login` and `/signup` for authenticated users.

---

## 📋 5. Development Rules & Constraints Checklist

Keep these rules in mind when modifying or extending the application:

* [ ] **Domain Abstraction:** Never hardcode domains. Use requests headers or process environment variables to resolve URLs.
* [ ] **Supabase Meta Limits:** Do **not** save large objects (like Base64 image strings) into user metadata (`raw_user_meta_data`). Set them to null in metadata and store them in the database.
* [ ] **Auth Gating:** Always use `getUser()` for server-side verification checks. Never rely on `getSession()`.
* [ ] **Database Integrity:** Add a new numbered script in `sql/` whenever database schemas, tables or policies change.
* [ ] **Webflow Synchronization:** Keep Next.js routing files separate from the `src/webflow/` folder. All manual changes inside `src/webflow/` will be overwritten by DevLink exports.
