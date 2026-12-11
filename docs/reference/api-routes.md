# API Routes

::: info
Technical reference for developers.
:::

All paths include the `/app` prefix. All return JSON unless noted.

## Pages

| URL | Login needed | File |
|---|---|---|
| `/app` | n/a (redirects to dashboard or login) | `src/app/page.tsx` |
| `/app/login` | Guests only | `src/app/login/*` |
| `/app/signup` | Guests only. Accepts `?email=`, `?tier=` / `?plan=` / `?subscriptionOption=` | `src/app/signup/*` |
| `/app/signup/verify` | n/a | `src/app/signup/verify/page.tsx` |
| `/app/forgot-password` | Guests only | `src/app/forgot-password/*` |
| `/app/reset-password` | Yes (session from email link) | `src/app/reset-password/*` |
| `/app/dashboard` | Yes. Accepts `?tab=billing`, `?checkout_success=true&session_id=…`, `?checkout_cancel=true`, `?stripe_error=true` | `src/app/dashboard/*` |
| `/app/admin` | Yes + `is_admin` | `src/app/admin/*` |

## Endpoints

### `GET /app/auth/callback`
Handles Supabase email links. Query: `code`, optional `next`. Redirects (307) to `next` on an approved domain, shows a warning page for other domains, or redirects to `/app/auth/auth-code-error` on failure. **File:** `src/app/auth/callback/route.ts`

### `GET /app/api/auth/session`
Who is logged in. Used by `gating.js` and `ProfileBinder.tsx`.
- Guest: `{ authenticated: false, fullName: "", email: "", tier: null }`
- Member: `{ authenticated: true, fullName, email, tier, avatarUrl, phone, unlockedDestinations: [slug…] }` (`unlockedDestinations` only for Explorers)
- Runs the live Stripe check for paid members and deletes the member's old preview rows.

**File:** `src/app/api/auth/session/route.ts`

### `GET /app/api/auth/signout`
Signs out and redirects to `/app/login`. **File:** `src/app/api/auth/signout/route.ts`

### `GET /app/api/billing/checkout`
Saved card for the member: `{ hasSavedCard: false }` or `{ hasSavedCard: true, brand, last4, id }`. Not used by the current UI. `401` if not logged in.

### `POST /app/api/billing/checkout`
Body: `{ tier: "voyager" | "elite", billingCycle?: "monthly" | "yearly", useSavedCard?: boolean, paymentMethodId?: string, coupon?: string }`
- Default (UI): `{ url }` of a Stripe Checkout page.
- With `paymentMethodId`: `{ success, subscriptionId }` or `{ requiresAction, paymentIntentClientSecret, subscriptionId }`.
- Errors: `401` not logged in, `400` bad tier / bad coupon / no saved card, `500` Stripe or config error.

**File:** `src/app/api/billing/checkout/route.ts`. Details: [Billing](/modules/billing).

### `POST /app/api/billing/portal`
Returns `{ url }` of the Stripe Billing Portal (return URL `/app/dashboard?tab=billing`). `401` if not logged in, `400` if no profile row. **File:** `src/app/api/billing/portal/route.ts`

### `POST /app/api/billing/webhook`
Called by Stripe only. Requires a valid `Stripe-Signature` header. Handles `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`. Returns `{ received: true }`, `400` bad signature, `500` config/database error (Stripe retries). **File:** `src/app/api/billing/webhook/route.ts`

### `POST /app/api/destinations/preview`
Body: `{ slug }`. Explorer preview metering. Returns `{ allowed, unlimited?, currentViews?, maxViews: 3, tier, reason? }`; `reason` is `guest`, `limit_reached` or `error`. See [Content Gating](/modules/gating). **File:** `src/app/api/destinations/preview/route.ts`

### `POST /app/api/leads`
Public. Body: `{ email, source? }` → `{ success: true }`, `400` invalid email, `500` insert failed. **File:** `src/app/api/leads/route.ts`

### `POST /app/api/profile`
Logged in. Body has `action`: `update-profile`, `update-email`, `change-password`, `send-reset-email`. Fields: `update-profile` → `fullName`, `phone`, `emergencyContactName`, `emergencyContactPhone`, `avatarUrl`; `update-email` → `email`; `change-password` → `existingPassword`, `newPassword`, `confirmPassword`; `send-reset-email` → none. **File:** `src/app/api/profile/route.ts`

## Server Actions (not HTTP endpoints)

| Function | File | Used by |
|---|---|---|
| `signup`, `login`, `signout`, `resendVerificationEmail`, `forgotPassword`, `resetPassword` | `src/app/auth/actions.ts` | Auth forms, dashboard |
| `updateProfile`, `updateEmail`, `changePassword` | `src/app/auth/actions.ts` | Not used by current UI (duplicates `/api/profile`) |
| `resetUserPreviews`, `deleteLeadEmail` | `src/app/admin/actions.ts` | Admin panel |

## Static files

`/app/gating.js`, `/app/VV-Pre-Travel-Health-Checklist.pdf`, `/app/VV-Mission-Trip-Preparation-Guide_v2_1.pdf`
