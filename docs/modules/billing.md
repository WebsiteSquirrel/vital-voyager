# Billing & Stripe

Payments are handled by **Stripe**. Card details never touch our servers.

## How a member pays

1. The member picks Voyager or Elite on the dashboard's **Billing** tab.
2. They are sent to Stripe's secure payment page.
3. After paying, they come back to the dashboard with the new plan.

## How the plan is saved

The plan is saved three ways, so it isn't lost:

1. **On return:** the dashboard asks Stripe if the payment went through, and saves the plan.
2. **In the background:** Stripe sends our server a signed message (a "webhook"), and we save it again.
3. **On later visits:** we re-check with Stripe and fix any mismatch.

::: details For developers
- Checkout: `POST /app/api/billing/checkout` creates a Stripe Checkout Session with `metadata: { userId, tier }`.
- Save on return: `src/app/dashboard/page.tsx` reads `?checkout_success=true&session_id=…`; saves only if `payment_status === 'paid'`.
- Webhook: `POST /app/api/billing/webhook` verifies the signature with `STRIPE_WEBHOOK_SECRET`, then handles:
  - `checkout.session.completed` → saves plan, customer and subscription (finds the member by `metadata.userId`)
  - `customer.subscription.updated` → plan from the price; `explorer` if canceled, unpaid, expired or set to cancel
  - `customer.subscription.deleted` → `explorer`
  - Database errors return `500`, so Stripe retries.
- Live check: `syncSubscriptionWithStripe()` in `src/lib/stripe-sync.ts`. Runs on every dashboard load, and for paid members on the session and preview APIs. If Stripe can't be reached, it keeps the saved plan.
- Saved in `profiles`: `subscription_tier`, `stripe_customer_id`, `stripe_subscription_id`.
:::

## Prices

| Plan | Price | Set by |
|---|---|---|
| Voyager | $9.99 / month | `NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID` |
| Elite | $99 / year | `NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID` |

::: warning Changing prices needs a developer
The code only recognises these two price IDs. Swapping them would downgrade members still on the old price. See [Deploying & Maintenance](/setup/deployment#routine-maintenance).
:::

## Upgrades, downgrades and cancellations

| What happens | Result |
|---|---|
| **Upgrade** (Voyager → Elite) | New checkout. After payment, the old plan is cancelled automatically. No automatic partial refund. |
| **Downgrade or cancel** | Done in Stripe's **billing portal** (button on the Billing tab). |
| **Cancel** | Member drops to Explorer **right away**, not at the end of the paid period. |
| **Plan ends** | Member drops to Explorer. |

::: details For developers
- Portal: `POST /app/api/billing/portal` (return URL `/app/dashboard?tab=billing`). Portal options are set in the Stripe dashboard.
- Duplicate plans are cancelled with `stripe.subscriptions.cancel` in the dashboard save and the `checkout.session.completed` webhook.
- Immediate downgrade on cancel comes from treating `cancel_at_period_end: true` as inactive.
:::

## Failed payments

1. Stripe retries the card automatically.
2. While it's unpaid, the member sees the **free plan** on their next visit.
3. When the payment goes through, the paid plan **comes back on its own**.
4. If Stripe gives up and cancels, they stay on the free plan.

::: details For developers
There's no `invoice.payment_failed` handler. `past_due` subscriptions fail the live check (only `active` / `trialing` count). The webhook downgrades on `unpaid`, `canceled` or deletion.
:::

## Other cases

| Case | What happens |
|---|---|
| Card declined | Handled on Stripe's page; nothing changes. |
| Member closes the Stripe page | Nothing saved. Checkout reopens on their next dashboard visit. |
| Webhook delayed | The dashboard save and live check cover it. |
