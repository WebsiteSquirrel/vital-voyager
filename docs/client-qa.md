# Client Q&A

Short answers for the client. Technical details are tucked into the **For developers** boxes; click to open them.

## How is a plan saved after payment?

1. The member pays on Stripe's secure page.
2. Stripe sends them back to their dashboard.
3. The plan is saved **three ways**, so it can't get lost:
   - ✅ **On return:** the dashboard asks Stripe "did this payment go through?" and saves the plan.
   - ✅ **In the background:** Stripe sends our server a signed message, and we save it again.
   - ✅ **On every visit:** we re-check with Stripe and fix any mismatch.

Upgrades, cancellations and plan endings follow the same path.

::: details For developers
- Checkout: `POST /app/api/billing/checkout` → `src/app/api/billing/checkout/route.ts`
- Save on return: `src/app/dashboard/page.tsx` (step 6)
- Webhook: `POST /app/api/billing/webhook` → `src/app/api/billing/webhook/route.ts`
- Live check: `syncSubscriptionWithStripe()` → `src/lib/stripe-sync.ts`
- Fields: `profiles.subscription_tier`, `stripe_customer_id`, `stripe_subscription_id`
- More: [Billing & Stripe](/modules/billing)
:::

## What if a renewal payment fails?

- Stripe retries the card automatically.
- While it's unpaid, the member is shown the **free plan**.
- When the payment goes through, premium access **comes back on its own**.
- If Stripe finally cancels, they stay on the free plan.

::: details For developers
- No `invoice.payment_failed` handler.
- `past_due` is treated as inactive by `src/lib/stripe-sync.ts` (only `active` / `trialing` count).
- Webhook downgrades on `canceled`, `unpaid`, `incomplete_expired`, or subscription deleted.
- More: [Failed payments](/modules/billing#failed-payments)
:::

## When does a cancelled member lose access?

- **Right away**, when they click "cancel".
- They are not charged again.
- Want them to keep access until the paid period ends? That's a small code change.

::: details For developers
`cancel_at_period_end === true` → `explorer` in the webhook and `src/lib/stripe-sync.ts`.
:::

## How do upgrades work? Can someone be charged twice?

- Upgrading (Voyager → Elite) opens a new checkout.
- After payment, the old plan is **cancelled automatically**.
- Only one plan stays active.
- No automatic partial refund. Refunds are done by hand in Stripe.
- Downgrades and cancellations happen in Stripe's billing portal.

::: details For developers
- Old subscriptions cancelled in `src/app/dashboard/page.tsx` and the `checkout.session.completed` webhook branch.
- Billing portal: `POST /app/api/billing/portal`.
:::

## How are free and paid members kept apart?

| Plan | Access |
|---|---|
| Explorer (free) | 3 destination guides per month |
| Voyager / Elite | Unlimited |

- Paid plans are re-checked with Stripe.
- Locked content is blurred with an "Upgrade" button.

::: warning Good to know
Guide text is published by Webflow, so a technical visitor can still find it in the page source. This is a member-experience lock, not a hard security lock.
:::

::: details For developers
- Limit: `src/app/api/destinations/preview/route.ts`
- Plan lookup: `src/app/api/auth/session/route.ts`
- Page gating: `public/gating.js`
- More: [Content Gating](/modules/gating)
:::

## Where does our data live?

| Data | Stored in |
|---|---|
| Member accounts, profiles, plans | **Supabase** (database) |
| Cards, invoices, subscriptions | **Stripe** (never on our servers) |
| Destination guides, marketing pages | **Webflow** |
| Emails from PDF downloads | **Supabase** (admins only) |

- Members can only see and edit **their own** record.

::: details For developers
Tables: `profiles`, `destination_previews`, `lead_emails`. See [Database Schema](/reference/database).
:::

## How do I add an admin or give extra previews?

**Make someone an admin:** in Supabase → SQL Editor, run

```sql
update public.profiles set is_admin = true where email = 'person@example.com';
```

**Give an Explorer 3 fresh previews:** open `/app/admin` → **Reset previews**.

**Change a paid plan:** do it in Stripe. The app updates itself.

::: details For developers
Admin checks: `src/app/admin/page.tsx`, `src/app/admin/actions.ts`. See [Admin Panel](/modules/admin).
:::
