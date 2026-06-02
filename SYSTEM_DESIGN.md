# 🛡️ Vital Voyager — System & Database Design Documentation

This is the master **System Architecture and Database Design** guide for the **Vital Voyager** portal. It outlines how components are structured, how tables are modeled, how data flows between our backend systems, and the implementation details of our gating and Stripe integrations.

---

## 🗺️ 1. High-Level Layered Architecture

Vital Voyager utilizes a strict layered architecture dividing visual composition, edge routing, user data storage, and payment workflows.

```mermaid
graph TD
    A[Visitor / Client] -->|HTTP Request| B(Webflow Layer)
    B -->|Proxy Route /app| C(Webflow Cloud / Next.js Layer)
    C -->|Secure API / Auth Session| D[Supabase Layer]
    C -->|Webhook / API Calls| E[Stripe Layer]
    D -->|Postgres Trigger Sync| D
    E -->|Real-Time Status Sync| C
```

### 🎨 Webflow Layer
The public-facing marketing and content delivery system.
* **Responsibilities:**
  * Marketing landing pages and SEO content.
  * Webflow CMS collections containing all Destination Dossiers and country-specific travel health profiles.
  * Publicly accessible content templates.
* **Rule:** Destination and dossier content must remain inside Webflow CMS. Do **not** migrate this content into Supabase.

### ⚡ Webflow Cloud Layer (Next.js Application)
The secure application container hosted under the `/app` basepath.
* **Responsibilities:**
  * User Authentication routes (`/app/login`, `/app/signup`, `/app/signup/verify`).
  * Traveler Profile Management Dashboard (`/app/dashboard`).
  * Entitlement middleware, security gateways, and session management.
  * Stripe Checkout Session creation and customer portal integration.
  * Dynamic checking endpoints (`/app/api/auth/session` and `/app/api/destinations/preview`).

### 🛢️ Supabase Layer (Database & RLS)
The single source of truth for user profile states, system tracking, and authentication records.
* **Responsibilities:**
  * Secure auth sessions (Supabase SSR).
  * Profile attributes (`public.profiles`).
  * Free destination preview usage ledger (`public.destination_previews`).
  * Row Level Security (RLS) policies enforcing data boundaries.
  * Internal PostgreSQL database triggers executing synchronizations.

### 💳 Stripe Layer (Payment Gateway)
The PCI-compliant merchant terminal.
* **Responsibilities:**
  * Hosting Checkout screens.
  * Customer subscription cycles and payment status ledger.
  * Webhook emission for subscription updates and deletions.
  * Customer portal self-service plan management.

---

## 🛢️ 2. Database Schema Model

The database is built on PostgreSQL inside Supabase, utilizing strict Row Level Security (RLS) and automatic synchronizations.

```mermaid
erDiagram
    auth_users ||--|| profiles : "id references id"
    auth_users ||--o{ destination_previews : "user_id references id"
    profiles {
        uuid id PK
        text email
        text full_name
        text phone
        text emergency_contact_name
        text emergency_contact_phone
        text subscription_tier
        text avatar_url
        text stripe_customer_id
        text stripe_subscription_id
        timestampz updated_at
    }
    destination_previews {
        uuid id PK
        uuid user_id FK
        text destination_slug
        timestampz viewed_at
    }
```

### 📋 Table: `public.profiles`
Stores custom traveler coordinates. Automatically synchronized with `auth.users` on signup.

| Column Name | Data Type | Default Value | Constraints / Foreign Keys | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` 🔑 | `uuid` | *None* | `PRIMARY KEY`, `references auth.users(id) on delete cascade` | Links directly to the auth user ID. |
| `email` | `text` | *None* | *None* | Traveler's email address. |
| `full_name` | `text` | `""` | *None* | Traveler's first and last name. |
| `phone` | `text` | `""` | *None* | Primary contact number. |
| `emergency_contact_name`| `text` | `""` | *None* | Name of emergency contact. |
| `emergency_contact_phone`| `text` | `""` | *None* | Phone number of emergency contact. |
| `subscription_tier` | `text` | `'explorer'` | *None* | Active tier: `explorer`, `voyager`, or `elite`. |
| `avatar_url` | `text` | *None* | *None* | Base64-encoded profile picture. |
| `stripe_customer_id` | `text` | *None* | *None* | Linked Stripe Customer ID. |
| `stripe_subscription_id`| `text` | *None* | *None* | Stored Stripe Subscription ID. |
| `updated_at` | `timestamp with time zone` | `now()` | `not null` | Last modification time. |

#### 🔒 Row Level Security (RLS) Policies
* **Select Policy:** `auth.uid() = id` (Users can only query their own row).
* **Update Policy:** `auth.uid() = id` (Users can only update their own row).

#### ⚡ postgres trigger Function: `public.handle_new_user`
Fires instantly `after insert` on the internal `auth.users` table:
```sql
create or replace function public.handle_new_user()
returns trigger
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, emergency_contact_name, emergency_contact_phone, subscription_tier)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'emergency_contact_name', ''),
    coalesce(new.raw_user_meta_data->>'emergency_contact_phone', ''),
    coalesce(new.raw_user_meta_data->>'subscription_tier', 'explorer')
  );
  return new;
end;
$$ language plpgsql;
```
*Migration script:* [setup_profiles.sql](file:///Users/toqeer/Downloads/vital-voyager/setup_profiles.sql)

---

### 📋 Table: `public.destination_previews`
Tracks dynamic destination dossier previews unlocked by Explorer tier users.

| Column Name | Data Type | Default Value | Constraints / Foreign Keys | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` 🔑 | `uuid` | `gen_random_uuid()` | `PRIMARY KEY` | Unique entry identifier. |
| `user_id` | `uuid` | *None* | `references auth.users(id) on delete cascade` | Links view history to the traveler. |
| `destination_slug` | `text` | *None* | *None* | Dynamic slug of the Webflow CMS dossier. |
| `viewed_at` | `timestamp with time zone` | `now()` | `not null` | Timestamp when the preview was registered. |

#### 🔒 Row Level Security (RLS) Policies
* **Select Policy:** `auth.uid() = user_id` (Users can view their own preview ledger).
* **Insert Policy:** `auth.uid() = user_id` (Users can only register views under their own ID).

*Migration script:* [add_destination_previews.sql](file:///Users/toqeer/Downloads/vital-voyager/add_destination_previews.sql)

---

## 🔑 3. Membership Architecture & Access Matrix

Vital Voyager uses a tier-based permissions model matching pricing levels to specific platform access rules.

| Membership Tier | Database Key | Access Level | Permissions / Limits | Upgrade Path |
| :--- | :--- | :--- | :--- | :--- |
| **Explorer** (Free) | `explorer` | Level 1 | • Max 3 unique destination dossier previews per calendar month.<br>• General emergency checklists.<br>❌ Detailed medical alert feeds are blurred. | Redirects to Stripe Checkout for **Voyager** or **Elite** upgrade. |
| **Voyager** (Monthly) | `voyager` | Level 2 | • Unlimited destination dossier previews.<br>• Real-time medical alerts and vaccine trackers.<br>• Offline dossier PDF briefing downloads. | Upgrade to **Elite** annual tier via Stripe Customer Portal. |
| **Elite** (Annual VIP) | `elite` | Level 3 | • All Voyager standard perks.<br>• Exclusive priority support.<br>• Direct medical director consultation booking features. | Manage subscription status via Stripe Customer Portal. |

---

## 💳 4. Stripe Subscription Sync Engine

To prevent users from circumventing paywalls or keeping premium privileges after their subscription ends (due to canceled, failed, or disputed charges), Vital Voyager uses a **dual-layer sync architecture**:

```
[Webhooks (Push)] -----------> [Stripe API] <----------- [Self-Healing Engine (Pull)]
         |                                                           |
         v                                                           v
  Intercepts events                                          Validates live status
  (customer.subscription.deleted)                            at page loads/session checks
         |                                                           |
         +-------------------> [Supabase Profiles] <-----------------+
```

### 1. Webhook Synchronization (Push Layer)
* **API Route:** `src/app/api/billing/webhook/route.ts` (Refer to code: [route.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/api/billing/webhook/route.ts))
* **Event Handlers:**
  * `checkout.session.completed`: Sets profile tier, `stripe_customer_id`, and `stripe_subscription_id`. Automatically cancels old duplicate subscriptions.
  * `customer.subscription.updated`: Maps price ID to `voyager` or `elite`. If subscription status becomes unpaid, past_due, or canceled, sets tier to `explorer`.
  * `customer.subscription.deleted`: Immediately downgrades the traveler profile to `explorer`.

### 2. Page-Load Self-Healing Engine (Pull Layer / Passive Protection)
Webhooks can fail or lag. To ensure absolute paywall consistency, the application verifies the user's active Stripe subscription in real-time on key transitions:
1. **Auth Session Fetch:** When the client-side SDK (`gating.js`) calls `/app/api/auth/session` (Refer to code: [route.ts](file:///Users/toqeer/Downloads/vital-voyager/src/app/api/auth/session/route.ts)).
2. **Dashboard Render:** When rendering `/app/dashboard` (Refer to code: [page.tsx](file:///Users/toqeer/Downloads/vital-voyager/src/app/dashboard/page.tsx)).
3. **Stripe Direct Sync Check:** Run via `syncSubscriptionWithStripe()` (Refer to code: [stripe-sync.ts](file:///Users/toqeer/Downloads/vital-voyager/src/lib/stripe-sync.ts)).

* **Core Logic of `syncSubscriptionWithStripe`:**
  * Checks if `stripe_customer_id` exists in the database record. If not, tier is set to `explorer`.
  * Queries Stripe subscriptions for the customer.
  * If an active subscription (`status = 'active' | 'trialing'` and `cancel_at_period_end = false`) is resolved, price ID determines the tier. If database value is stale, updates database and user session metadata.
  * If no active subscription is found and the database claims premium status, downgrades database tier to `explorer` and clears session metadata.

---

## 🏛️ 5. Destination & Dossier Architecture

* **Destination Dossier Pages:** Served under `/destinations` and `/destinations/[slug]` (Webflow template directory).
* **CMS Ownership:** Webflow CMS owns all destination and dossier page content.
* **Gated Content Strategy:**
  * The pages load fully under Webflow's engine.
  * The page imports the client-side gating SDK `gating.js`.
  * Gated sections use custom HTML attributes.
  * Unauthenticated users or inadequate tiers have the contents blurred using a glassmorphic filter (`filter: blur(14px)`), and a custom overlay is injected.
  * Preview tracking is verified via `/app/api/destinations/preview` and stored in `public.destination_previews`.

---

## 🗺️ 6. Future Gated Content Roadmap

```mermaid
gantt
    title Gated Content Roadmap Phases
    dateFormat  YYYY-MM-DD
    section Phase 1 (Done)
    Auth & Dashboard Initialization :active, 2026-05-01, 2026-05-15
    section Phase 2 (Done)
    Dossier Gating & Blurs       :active, 2026-05-16, 2026-05-30
    section Phase 3 (Done)
    Explorer Preview Limits (3/mo) :active, 2026-06-01, 2026-06-02
    section Phase 4 (Done)
    Stripe Subscriptions & Sync  :active, 2026-06-02, 2026-06-03
```

### Phase 1: Authentication, Dashboard, and Membership State (Complete)
* Complete setup of Supabase Auth SSR, database schema, and profile sync.
* Complete development of `/app/dashboard` and profile update actions.

### Phase 2: Dossier Gating, Blur Overlays, and Membership Checks (Complete)
* Deploy client-side gating SDK (`gating.js`) targeting custom Webflow attributes.
* Integrate pre-paint CSS blur filters to eliminate Flickers of Ungated Content (FUC).

### Phase 3: Explorer Preview Limits and Usage Tracking (Complete)
* Create `public.destination_previews` table.
* Build destination preview endpoints tracking unique monthly visits.
* Update SDK to blur and lock card elements when limits are exhausted.

### Phase 4: Stripe Subscriptions, Webhooks, and Tier Sync (Complete / Active)
* Connect Stripe API checkout and portal endpoints.
* Deploy real-time webhook listeners and passive self-healing synchronization on page loads.
