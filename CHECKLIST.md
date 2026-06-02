# 🛡️ Vital Voyager Portal — Project Checklist

This living checklist tracks the progress of the **Vital Voyager** portal. Open this file in your editor as we work together, checking off completed items and prioritizing what features we build next!

---

## 🟩 Phase 1: Core Authentication & Routing Gateway (COMPLETED)
The foundational security architecture is fully established, tested, and optimized.

* [x] **Secure Supabase Integration:** Configuration of browser and server clients with active session keep-alive middleware.
* [x] **Smart Gateway Router (`/app`):** Instant server-side auth checking. Redirects active sessions to the dashboard and guest users to login with **zero layout flashing**.
* [x] **Dynamic Form Prefilling (`/app/signup`):** Safe search parameter parsing wrapped in a React `<Suspense>` boundary. Automatically pre-selects pricing tiers (`?tier=explorer|voyager|elite`) and emails from your Webflow homepage buttons.
* [x] **Secure Backend Operations:** Next.js Server Actions for signup, login, and signout handles passwords securely without ever leaking tokens to the client.
* [x] **Verification Callback Handlers:** Swapping single-use email authentication tokens safely for permanent, secure browser session cookies.
* [x] **Elite Signup Flow Redirects:** Redirecting users to a custom verification screen (`/app/signup/verify`) on signup success.
* [x] **Smooth Webflow DevLink Hydration:** Resolved Cumulative Layout Shift (CLS) in the DevLink `NavbarWrapper` component, ensuring the header loads completely smooth without jumping on desktop.
* [x] **Documentation System:** Detailed `DEVELOPER_DOCUMENTATION.md` and custom `README.md` explaining file functions and vibe coding instructions.

---

## 🟨 Phase 2: Database Profiles & Metadata Syncing (COMPLETED)
Connecting users to database tables to store their plans and profile attributes.

* [x] **Supabase User Profiles Table:** Create a secure database table (`profiles` or `users`) linked directly to Supabase's internal auth table via triggers.
* [x] **Metadata Synchronization:** Sync signup details (like full name, phone number, and selected tier) directly to the user profile table upon successful registration.
* [x] **Dashboard Profile Display:** Pull details like full name and registration date from the database and render them inside the `/app/dashboard` interface.
* [x] **Profile Custom Edit Form:** Add a clean form on the dashboard allowing logged-in travelers to update their name, contact info, or emergency medical details.

---

## 🟧 Phase 3: Gated Content & Dossier Authorization (COMPLETED)
Locking down premium destination briefs and medical kits based on subscription tiers.

* [x] **Tier Configuration Logic:** Set up the access levels for our three tiers:
  * **Free (Explorer):** Limited access (3 unique destination previews/month logged in database).
  * **Monthly (Voyager):** Full access to country dossiers and vaccine alert tools.
  * **Annual (Elite):** All features plus premium travel kit discounts.
* [x] **Dynamic Gating Middleware / Checks:** Lock premium dossier pages, showing a gold locked screen with upgrade options if a user tries to access a page above their active tier.
* [ ] **Travel Kits & Dossier Briefs:** Set up downloadable medical kits and travel checklists for authorized members.

---

## 🟥 Phase 4: Stripe Billing Integration
Bridging real-world subscription payments to automatic dossier unlocking.

* [ ] **Stripe Account Setup & Products:** Configure Stripe products matching your pricing cards ($9.99/mo and $99/yr).
* [ ] **Checkout Redirect Endpoint:** Create a secure Next.js redirect endpoint `/app/api/checkout` that takes users to the Stripe billing portal automatically.
* [ ] **Stripe Webhook Handlers:** Set up an API route `/app/api/webhooks/stripe` that listens for Stripe payments and instantly updates the user's tier inside Supabase when they subscribe or cancel.
* [ ] **Manage Subscriptions Link:** Add a secure billing link inside the Dashboard allowing users to cancel or upgrade their plans directly through Stripe.

---

## 🏆 Phase 5: Final Polish & Deploy
Preparing for launch on Webflow Cloud.

* [ ] **Dynamic SEO Tags:** Fully configure titles and descriptions on every routing view.
* [ ] **Wrangler Type Generation:** Run cf-typegen to guarantee types match the live worker database schema.
* [ ] **Webflow Cloud Production Deployment:** Build, package, and launch the portal live via Webflow Cloud deploy scripts!
