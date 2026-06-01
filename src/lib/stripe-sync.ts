import { SupabaseClient } from '@supabase/supabase-js'
import Stripe from 'stripe'

// Initialize Stripe safely using environment variables
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_to_prevent_build_crashes'
const stripe = new Stripe(stripeSecretKey, {
  // @ts-ignore
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
})

/**
 * Validates and synchronizes the traveler's Stripe subscription status in real-time.
 * If the user's local database profile claims they are on a premium tier (Voyager or Elite)
 * but their subscription has been canceled or deleted in Stripe (or is flagged with cancel_at_period_end),
 * this function automatically downgrades them in the database to Explorer.
 * 
 * In addition, it performs a self-healing upgrade if the traveler's local database is marked as 
 * "explorer" but they have an active paid subscription in Stripe (e.g. if a webhook failed or was delayed).
 * 
 * Returns the verified/synchronized tier name.
 */
export async function syncSubscriptionWithStripe(
  supabase: SupabaseClient,
  userId: string,
  profile: any
): Promise<string> {
  if (!profile) return 'explorer'

  const currentDbTier = (profile.subscription_tier || 'explorer').toLowerCase()
  const stripeCustomerId = profile.stripe_customer_id
  const stripeSubscriptionId = profile.stripe_subscription_id

  // If they have no Stripe Customer ID, they can only be explorer
  if (!stripeCustomerId) {
    if (currentDbTier !== 'explorer') {
      console.log(`[Stripe Sync] User ${userId} is marked as "${currentDbTier}" but has no Stripe Customer ID. Downgrading to explorer.`)
      await supabase
        .from('profiles')
        .update({
          subscription_tier: 'explorer',
          stripe_subscription_id: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      profile.subscription_tier = 'explorer'
      profile.stripe_subscription_id = null
    }
    return 'explorer'
  }

  try {
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY
    if (!stripeSecretKey || stripeSecretKey === 'sk_test_placeholder_to_prevent_build_crashes') {
      return currentDbTier
    }

    // Fetch the customer's active subscriptions directly from Stripe
    // Fetch the customer's subscriptions directly from Stripe
    const customerSubs = await stripe.subscriptions.list({
      customer: stripeCustomerId,
      limit: 10
    })

    // Look for any active/trialing subscription that is not canceled
    const activeSub = customerSubs.data.find(
      sub => 
        (sub.status === 'active' || sub.status === 'trialing') && 
        !sub.cancel_at_period_end
    )

    if (activeSub) {
      // Resolve the tier from the active subscription's price ID
      const voyagerPriceId = process.env.NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID || 'price_1TdbbELsWiQQYuVYHJrYpYPa'
      const elitePriceId = process.env.NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID || 'price_1TdbbSLsWiQQYuVYc2bXXghr'
      
      let resolvedTier = 'explorer'
      const priceId = activeSub.items.data[0]?.price?.id

      if (priceId === elitePriceId) {
        resolvedTier = 'elite'
      } else if (priceId === voyagerPriceId) {
        resolvedTier = 'voyager'
      }

      // If the resolved tier differs from currentDbTier, perform a self-healing upgrade/sync!
      if (resolvedTier !== currentDbTier || stripeSubscriptionId !== activeSub.id) {
        console.log(`[Stripe Sync] Self-healing sync: Updating traveler ${userId} from "${currentDbTier}" to "${resolvedTier}" with subscription ${activeSub.id}`)
        
        await supabase
          .from('profiles')
          .update({
            subscription_tier: resolvedTier,
            stripe_subscription_id: activeSub.id,
            updated_at: new Date().toISOString()
          })
          .eq('id', userId)

        // Resilient Fallback: Sync updated tier directly into user session metadata as well
        await supabase.auth.updateUser({
          data: { subscription_tier: resolvedTier }
        })

        profile.subscription_tier = resolvedTier
        profile.stripe_subscription_id = activeSub.id
      }

      return resolvedTier
    } else {
      // No active subscription found in Stripe.
      // If the database says they are premium, downgrade them to explorer!
      if (currentDbTier !== 'explorer') {
        console.log(`[Stripe Sync] No active subscription found for traveler ${userId}. Downgrading from "${currentDbTier}" to "explorer".`)
        
        await supabase
          .from('profiles')
          .update({
            subscription_tier: 'explorer',
            stripe_subscription_id: null,
            updated_at: new Date().toISOString()
          })
          .eq('id', userId)

        await supabase.auth.updateUser({
          data: { subscription_tier: 'explorer' }
        })

        profile.subscription_tier = 'explorer'
        profile.stripe_subscription_id = null
      }

      return 'explorer'
    }
  } catch (error) {
    console.error('[Stripe Sync] Error checking/syncing subscription with Stripe:', error)
    return currentDbTier
  }
}
