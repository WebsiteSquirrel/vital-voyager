# Vital Voyager — Application Developer Documentation

Welcome to the **Vital Voyager** technical documentation. This guide is specifically written for developers, creators, and "vibe coders" to understand the architecture, page routing, and authentication flows of this application.

All features are linked to their corresponding files with clean, easy-to-understand explanations of how the code works and how you can easily make changes.

---

## 🗺️ Project Architecture Overview

This project is a hybrid system combining the visual design power of **Webflow** with the secure application logic of **Next.js (App Router)** and **Supabase (Backend / Authentication)**.

* **Frontend Design:** Managed in Webflow and exported into Next.js using Webflow DevLink.
* **App BasePath:** The entire application is hosted under `/app` (e.g. `/app/login`, `/app/signup`, `/app/dashboard`).
* **Authentication:** Handled securely by Supabase SSR with encrypted cookies.
* **Traveler Profiles:** Auto-synchronized into a dedicated `public.profiles` database table using secure PostgreSQL triggers.
* **Content Gating SDK:** A drop-in client-side script ([public/gating.js](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/public/gating.js)) is used to secure premium Webflow elements based on active tiers. See the complete [Gating Integration Guide](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/GATING_INSTRUCTIONS.md) for how to use custom attributes.

---

## 🔄 File-by-File Breakdown & Vibe Coding Guide

Here is the complete guide to every file in the authentication and page routing system.

### 1. The Smart Gateway Router (`/app`)
* **📁 File Location:** [src/app/page.tsx](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/page.tsx)
* **💡 What it does:** This is the entry point of your app. It instantly checks if a user is logged in on the server. If they are logged in, it sends them to their profile/dashboard. If not, it sends them to the login page.
* **⚙️ How the code works:**
  ```typescript
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard') // Redirects to /app/dashboard
  } else {
    redirect('/login')     // Redirects to /app/login
  }
  ```
* **🔧 How to modify it:** If you want logged-out users to be redirected to the Signup page by default instead of the Login page, simply change `redirect('/login')` to `redirect('/signup')`.

---

### 2. The Signup Page with Auto-Prefilling (`/app/signup`)
* **📁 File Location:** [src/app/signup/page.tsx](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/signup/page.tsx)
* **💡 What it does:** Shows the signup form. It collects the user's **Full Name**, email, and password. It can read details like `email` or selected pricing `tier` from your Webflow homepage URLs and automatically pre-fill them for the user!
* **⚙️ How the code works:**
  * Uses a `<Suspense>` wrapper to safely read URL query parameters without slowing down the application build.
  * In `SignupFormFields`, it extracts values like `?email=abc@test.com&tier=voyager` and pre-populates the input fields:
    ```typescript
    const emailParam = searchParams.get('email')
    const tierParam = searchParams.get('tier') || searchParams.get('plan')
    ```
* **🔧 How to modify it:** If you add a new subscription tier (e.g., "VIP"), simply add a new select option `<option value="vip">VIP</option>` to the dropdown and update the mapping logic in the `useEffect` hook to select it if `?tier=vip` is passed.

---

### 3. The Signup Email Verification Page (`/app/signup/verify`)
* **📁 File Location:** [src/app/signup/verify/page.tsx](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/signup/verify/page.tsx)
* **💡 What it does:** The screen a user sees right after registering. It beautifully prompts them to check their inbox to click the email confirmation link.
* **⚙️ How the code works:**
  * Uses your beautiful Webflow dark-mode styling variables.
  * Features a gold envelope icon (`✉️`) and a button to return to the Sign In screen:
    ```tsx
    <Link href="/login" className="button w-button w-full">
      Return to Sign In
    </Link>
    ```
* **🔧 How to modify it:** You can change the main heading text or instructions directly by editing the text inside the `<h2>` and `<p>` tags.

---

### 4. The Login Page (`/app/login`)
* **📁 File Location:** [src/app/login/page.tsx](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/login/page.tsx)
* **💡 What it does:** Renders the secure sign-in page, designed using your Webflow visual styling.
* **⚙️ How the code works:**
  * Connects standard email/password inputs to the secure server actions.
  * If a login fails, it catches the error and displays a beautiful, red error alert matching your Webflow style guide:
    ```tsx
    {state?.error && (
      <div className="w-form-fail" style={{ display: 'block' }}>
        <div>{state.error}</div>
      </div>
    )}
    ```
* **🔧 How to modify it:** To change the placeholder text of the email or password fields, simply search for `placeholder="Email Address"` or `placeholder="••••••••"` and type your preferred text.

---

### 5. The Protected Dashboard (`/app/dashboard`)
* **📁 File Location:** [src/app/dashboard/page.tsx](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/dashboard/page.tsx)
* **💡 What it does:** The main user home page. It is locked down so that only logged-in users can view it. It fetches the user's custom traveler profile from the database and renders active memberships, emergency contacts, and an interactive Profile Form.
* **⚙️ How the code works:**
  * Instantly checks for a session on the server; if not present, redirects the user back to the login page:
    ```typescript
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')
    ```
  * Queries `public.profiles` corresponding to the user's ID, with a fail-safe fallback to standard metadata if the database is still being configured:
    ```typescript
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    const fullName = profile?.full_name || user.user_metadata?.full_name || 'Valued Traveler'
    const tier = (profile?.subscription_tier || user.user_metadata?.subscription_tier || 'explorer').toLowerCase()
    ```
  * Injects the premium, responsive split-pane client component `<DashboardLayout />` inside the layout flow, passing down user information, database records, and active plans:
    ```tsx
    <DashboardLayout 
      fullName={fullName} 
      email={email}
      tier={tier}
      profile={profile}
    />
    ```
* **🔧 How to modify it:** To add a new tab to the sidebar navigation (e.g. "My Travel Medical Records"), add a new state node to the `activeTab` union inside `DashboardLayout.tsx` and design its dashboard panel!

---

### 6. Secure Server Actions (`/app/auth/actions.ts`)
* **📁 File Location:** [src/app/auth/actions.ts](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/auth/actions.ts)
* **💡 What it does:** These are secure functions that run exclusively on the server. They handle creating accounts, updating profiles, logging in, and logging out.
* **⚙️ How the code works:**
  * **`signup`:** Submits the email, password, and captures the traveler's **Full Name** and **selected Tier**, passing them as secure metadata in `options.data` when invoking `signUp()`.
  * **`updateProfile`:** Updates the database table with the traveler's custom name, contact number, and emergency contact details:
    ```typescript
    const { error } = await supabase.from('profiles').update({
      full_name: fullName,
      phone: phone,
      emergency_contact_name: emergencyContactName,
      emergency_contact_phone: emergencyContactPhone,
    }).eq('id', user.id)
    ```
    Synchronizes the name to the auth session metadata, and calls `revalidatePath('/dashboard')` to refresh the user's viewport instantly.
  * **`login`:** Logs the user in with a password and updates browser cookies.
  * **`signout`:** Signs the user out of Supabase and clears all authentication session cookies.
* **🔧 How to modify it:** If you add more traveler fields (like passport country or health parameters), add them to `updateProfile` here to save them to the database.

---

### 7. Email Verification Callback Handler (`/app/auth/callback`)
* **📁 File Location:** [src/app/auth/callback/route.ts](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/auth/callback/route.ts)
* **💡 What it does:** When a user clicks the verification link in their email, they land on this route. It swaps their one-time code for secure session cookies and routes them to their dashboard.
* **⚙️ How the code works:**
  ```typescript
  const code = searchParams.get('code')
  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code) // Sets cookies
  }
  ```
* **🔧 How to modify it:** If you want to send users to a custom onboarding screen instead of the dashboard after they verify their email, change `const next = searchParams.get('next') ?? '/app/dashboard'` to your new path.

---

### 8. Root Layout & Webflow DevLink Hook (`src/app/layout.tsx`)
* **📁 File Location:** [src/app/layout.tsx](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/layout.tsx)
* **💡 What it does:** The main layout template that wraps all pages. It loads Google fonts and integrates Webflow's CSS styles, variables, grid sheets, and animation configs globally.
* **⚙️ How the code works:**
  * `<DevLinkFontTags />` loads Webflow custom typography.
  * `<GlobalStyles />` imports your Webflow responsive stylesheets.
  * `<DevLinkProvider>` provides state rules to child components.
* **🔧 How to modify it:** If you want to display a persistent footer or a header across every page in your app, place it directly above or below `{children}` in this file.

---

### 9. Global Session Keep-Alive Middleware (`src/middleware.ts`)
* **📁 File Location:** [src/middleware.ts](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/middleware.ts) & [src/lib/supabase/middleware.ts](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/lib/supabase/middleware.ts)
* **💡 What it does:** Runs quietly behind the scenes on every single page load. It refreshes expired authentication tokens automatically so users are never logged out unexpectedly while active.
* **⚙️ How the code works:**
  * Uses a highly secure `getUser()` method to verify the user session JWT signature is completely valid with the server on every request.
* **🔧 How to modify it:** You shouldn't need to change this file often! The matcher config in `src/middleware.ts` allows you to customize which specific routes Next.js should intercept or ignore.

---

### 10. Supabase Client Factories (`src/lib/supabase`)
* **📁 File Location:** [src/lib/supabase/client.ts](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/lib/supabase/client.ts) (Browser) & [src/lib/supabase/server.ts](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/lib/supabase/server.ts) (Server)
* **💡 What it does:** Provides dynamic connections to your Supabase project. `client.ts` is used on interactive pages (like Signup), while `server.ts` is used for server-side security checks (like the Dashboard).
* **⚙️ How the code works:**
  * Reads environmental credentials (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`) to instantiate Supabase endpoints dynamically.
* **🔧 How to modify it:** If you add custom cookie settings or security profiles, they are configured inside the `createServerClient` options in the `server.ts` file.

---

### 11. Database Schema Migrations (`setup_profiles.sql`)
* **📁 File Location:** [setup_profiles.sql](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/setup_profiles.sql)
* **💡 What it does:** Contains copy-pasteable PostgreSQL commands to configure your remote database. It creates the `public.profiles` table, enables strict Row Level Security (RLS) policies, and creates an automatic function/trigger to auto-sync registered users from `auth.users` immediately.
* **⚙️ How the code works:**
  ```sql
  -- Postgres Trigger Function
  create or replace function public.handle_new_user()
  returns trigger as $$
  begin
    insert into public.profiles (id, email, full_name, phone, subscription_tier)
    values (
      new.id,
      new.email,
      coalesce(new.raw_user_meta_data->>'full_name', ''),
      coalesce(new.raw_user_meta_data->>'phone', ''),
      coalesce(new.raw_user_meta_data->>'subscription_tier', 'explorer')
    );
    return new;
  end;
  $$ language plpgsql;
  ```
* **🔧 How to modify it:** To run this script, navigate to the **SQL Editor** tab inside your **Supabase Dashboard**, paste the contents of `setup_profiles.sql`, and click **Run**.

---

### 12. Stripe Subscription Real-Time Sync System
* **📁 File Location:** [src/lib/stripe-sync.ts](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/lib/stripe-sync.ts)
* **💡 What it does:** This utility function checks the status of the traveler's active subscriptions directly in Stripe. If the subscription is deleted, unpaid, canceled, or scheduled for cancellation (`cancel_at_period_end === true`), it automatically downgrades the traveler's database tier back to `'explorer'` and resets their subscription ID.
* **⚙️ How the code works:**
  - Queries `stripe.subscriptions.retrieve()` using the user's stored subscription ID.
  - Detects negative subscription statuses and scheduled cancellations, immediately updating the `profiles` table to downgrade the user.
* **🔧 How to modify it:** If you add more paid features or intermediate tiers (like a team plan), expand this utility to check and resolve the tier name accordingly based on price IDs.

---

## 💳 Stripe Subscription Real-Time Sync & Self-Healing Engine

To ensure maximum reliability and real-time response when a traveler cancels or modifies their Stripe subscription, we implement a **dual-layer sync architecture**:

1. **Webhook Synchronization (Active Protection):**
   - The Stripe Webhook (`src/app/api/billing/webhook/route.ts`) handles the `customer.subscription.updated` and `customer.subscription.deleted` events.
   - It intercepts when `cancel_at_period_end === true` (a scheduled cancellation) or if the status becomes inactive, instantly updating the database to `'explorer'`.

2. **Self-Healing Sync on Page Load (Passive Protection / Fail-Safe):**
   - Whenever a traveler loads their server-rendered **Dashboard** or clicks through a gated Webflow page that hits the **Auth Session API** (`/app/api/auth/session`), the application runs the `syncSubscriptionWithStripe()` helper.
   - This checks Stripe directly. If webhooks were delayed or dropped in transit (extremely common in development), this instantly self-heals the user's local database record and restricts access.

---

## 🛠️ Vibe Coding Cheat-Sheet: How to add new fields (e.g. "Phone Number")

If you are expanding this app with an AI assistant, use this quick cheat sheet to add a new registration field in 3 easy steps:

1. **Add input in Signup page:** Inside [src/app/signup/page.tsx](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/signup/page.tsx), add a text input for the phone number:
   ```tsx
   <input name="phone" placeholder="Phone Number" required className="form_input w-input" />
   ```
2. **Collect inside Server Action:** In [src/app/auth/actions.ts](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/auth/actions.ts), grab the new field in the `signup` function:
   ```typescript
   const phone = formData.get('phone') as string
   ```
3. **Save to Supabase:** Pass it inside `options.data` when calling `signUp()` to automatically save it in the user's account metadata:
   ```typescript
   options: {
     data: { phone }
   }
   ```
4. **Display on Dashboard:** In [src/app/dashboard/page.tsx](file:///Users/muhammadtoqeeriqbal/vital-voyager-app/vital-voyager/src/app/dashboard/page.tsx), read and render it:
   ```tsx
   <span>{user.user_metadata?.phone}</span>
   ```
