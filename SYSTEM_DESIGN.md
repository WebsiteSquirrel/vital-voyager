# 🛡️ Vital Voyager — System & Database Design Documentation

This is the living **System Architecture and Database Design** guide for the **Vital Voyager** portal. It outlines how components are structured, how tables are modeled, how data flows between our backend systems, and the design rules for our upcoming gating and Stripe integrations.

Keep this file updated as we expand our database tables and implement new backend APIs!

---

## 🗺️ 1. Core System Architecture

Vital Voyager is a highly efficient hybrid system built on top of **Webflow** (visual interface) and **Next.js & Supabase** (application logic & secure data layers).

```
               +--------------------------------------+
               |      Webflow Marketing Site (/)      |
               |  - Displays product details & tiers  |
               |  - Relative links redirect users to  |
               |    app with query parameters         |
               +------------------+-------------------+
                                  |
                                  v
+---------------------------------+---------------------------------+
|                       NEXT.JS PORTAL (/app)                       |
|                                                                   |
|   +--------------------------+         +-----------------------+  |
|   |    Server Components     |         |   Client Components   |  |
|   |  - Server-side auth gating|         |  - Forms (Signup/Login)|  |
|   |  - Secure database query |         |  - Suspense parameters |  |
|   +--------------+-----------+         +-----------+-----------+  |
|                  |                                 |              |
|                  +----------------+----------------+              |
|                                   |                               |
|                                   v                               |
|                       Next.js Server Actions                      |
|                       - 'use server' gateway                      |
|                       - RPC communication                         |
+-----------------------------------+-------------------------------+
                                    |
                                    v
+-----------------------------------+-------------------------------+
|                        SUPABASE BACKEND                           |
|                                                                   |
|   +--------------------------+         +-----------------------+  |
|   |      Supabase Auth       |         |   Postgres database   |  |
|   |  - Session cookies       | ------> |  - public.profiles    |  |
|   |  - raw_user_meta_data    | trigger |  - secure RLS policies|  |
|   +--------------------------+         +-----------------------+  |
+-------------------------------------------------------------------+
```

---

## 🛢️ 2. Database Schema Model

Our database is designed to automatically sync registration metrics from Supabase Auth into our custom public workspace tables using Postgres database triggers.

### 📋 Table: `public.profiles`
This table represents the secure traveler dashboard accounts, directly linked to Supabase's authentication records.

| Column Name | Data Type | Default Value | Constraints / Foreign Keys | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` 🔑 | `uuid` | *None* | `PRIMARY KEY`, `references auth.users on delete cascade` | Links directly to the auth user ID. Deleted if user account is deleted. |
| `email` | `text` | *None* | *None* | Traveler's authenticated email address. |
| `full_name` | `text` | `""` | *None* | Traveler's first and last name collected on registration. |
| `phone` | `text` | `""` | *None* | Contact phone number. |
| `emergency_contact_name` | `text` | `""` | *None* | Name of emergency contact person. |
| `emergency_contact_phone` | `text` | `""` | *None* | Phone number of emergency contact person. |
| `subscription_tier` | `text` | `'explorer'` | *None* | Current membership tier (`explorer`, `voyager`, or `elite`). |
| `updated_at` | `timestampz` | `timezone('utc', now())` | `not null` | Last time the profile record was updated. |

#### 🔒 Row Level Security (RLS) Policies
To protect user privacy, the profiles table has **Row Level Security** enabled. Users can only see or edit their own profile rows:
* **Select Policy:** `auth.uid() = id` (A user can only read their own row)
* **Update Policy:** `auth.uid() = id` (A user can only edit/update their own row)

#### ⚡ Automatic Sync trigger Function
An automated Postgres database function is triggered instantly after any insert statement occurs on the internal `auth.users` table:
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

---

## 🛡️ 3. Membership Gating Design Matrix

The portal determines which content a traveler is allowed to view by mapping their `subscription_tier` value against dossier requirements.

| Membership Tier | Database Code | Access Level | Restricted Features / Dossiers |
| :--- | :--- | :--- | :--- |
| **Free (Explorer)** | `explorer` | **Level 1 (Preview)** | • Limited country brief previews (max 3/mo)<br>• Basic packing kit recommendations<br>❌ Vaccine alerts locked<br>❌ Offline access locked |
| **Monthly (Voyager)**| `voyager` | **Level 2 (Standard)** | • Unlimited country dossier unlocks<br>• Real-time vaccine alert systems<br>• Full travel education library<br>• Offline mobile briefing downloads |
| **Annual (Elite)** | `elite` | **Level 3 (VIP)** | • All Voyager level briefs & vaccine alert systems<br>• Exclusive medical director consultation access<br>• Priority travel kit store discounts (20% off)<br>• VIP annual health travel debrief summaries |

### 🛠️ Gating Check Implementation Pattern (Next.js)
To restrict folders or routes on the server side before layout loads, we use a simple middleware check helper:
```typescript
// Example secure routing gating check
const { data: profile } = await supabase.from('profiles').select('subscription_tier').single();
const userTier = profile?.subscription_tier || 'explorer';

if (requiresVoyagerAccess && userTier === 'explorer') {
  redirect('/dashboard/upgrade?reason=locked-dossier');
}
```

---

## 💳 4. Stripe Subscription Sync Data Flow (Future Phase)

When we integrate payments in Phase 4, the data flow will sync automatically between Stripe's checkout portal and our Supabase tables:

```
[ Traveler ] 
    | 
    v 
Clicks "Upgrade" on Dashboard 
    | 
    v 
Redirected to Next.js API endpoint (/app/api/checkout) 
    | 
    v 
Stripe Hosted checkout Screen (secure card input) 
    | 
    v 
Success! Stripe shoots a POST request to Webhook 
    | 
    v 
Next.js Webhook handler (/app/api/webhooks/stripe) 
  - Verifies Stripe cryptographic signature 
  - Decrypts custom metadata (metadata.userId) 
    | 
    v 
Updates Supabase Profiles table 
  - Sets subscription_tier = 'voyager' or 'elite' 
  - Unlocks full destination dossiers instantly!
```

This system ensures that Stripe handles the heavy cryptographic weight of PCI compliance and card tokens, keeping our local databases clean, lightweight, and completely secure!
