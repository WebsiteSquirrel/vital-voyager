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

  // If the user is on a free tier, no active subscription to sync
  if (currentDbTier === 'explorer') {
    return 'explorer'
  }

  // If they are on a paid tier but have no customer ID at all, they should not be paid
  if (!stripeCustomerId) {
    console.log(`[Stripe Sync] User ${userId} is marked as "${currentDbTier}" but has no Stripe Customer ID. Downgrading to explorer.`)
    await supabase
      .from('profiles')
      .update({
        subscription_tier: 'explorer',
        stripe_subscription_id: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
    return 'explorer'
  }

  try {
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY
    if (!stripeSecretKey || stripeSecretKey === 'sk_test_placeholder_to_prevent_build_crashes') {
      return currentDbTier
    }

    let shouldDowngrade = false
    let resolvedReason = ''

    // Case 1: We have a specific subscription ID
    if (stripeSubscriptionId) {
      try {
        const sub = await stripe.subscriptions.retrieve(stripeSubscriptionId)
        
        // If the subscription is no longer active/trialing, or if the user set it to cancel (even if period hasn't ended yet, per user's explicit request)
        if (
          sub.status === 'canceled' ||
          sub.status === 'unpaid' ||
          sub.status === 'incomplete_expired' ||
          sub.cancel_at_period_end === true
        ) {
          shouldDowngrade = true
          resolvedReason = `Subscription status is "${sub.status}" (cancel_at_period_end: ${sub.cancel_at_period_end})`
        }
      } catch (err: any) {
        // If the subscription doesn't exist anymore in Stripe, it was deleted
        if (err.statusCode === 404 || err.message?.includes('No such subscription')) {
          shouldDowngrade = true
          resolvedReason = 'Subscription ID not found in Stripe (deleted)'
        } else {
          throw err
        }
      }
    } else {
      // Case 2: Paid tier but no subscription ID stored yet.
      // Check if there are any active/trialing subscriptions for this customer.
      const customerSubs = await stripe.subscriptions.list({
        customer: stripeCustomerId,
        limit: 10
      })

      const hasActiveSub = customerSubs.data.some(
        sub => 
          (sub.status === 'active' || sub.status === 'trialing') && 
          !sub.cancel_at_period_end
      )

      if (!hasActiveSub) {
        shouldDowngrade = true
        resolvedReason = 'No active/trialing non-canceled subscriptions found for customer'
      }
    }

    if (shouldDowngrade) {
      console.log(`[Stripe Sync] Downgrading traveler ${userId} from "${currentDbTier}" to "explorer". Reason: ${resolvedReason}`)
      
      const { error: updateErr } = await supabase
        .from('profiles')
        .update({
          subscription_tier: 'explorer',
          stripe_subscription_id: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      if (updateErr) {
        console.error('[Stripe Sync] Failed to update profile database row:', updateErr.message)
      } else {
        // Update the in-memory profile object to reflect the change immediately
        profile.subscription_tier = 'explorer'
        profile.stripe_subscription_id = null
      }
      return 'explorer'
    }

    return currentDbTier
  } catch (error) {
    console.error('[Stripe Sync] Error checking/syncing subscription with Stripe:', error)
    return currentDbTier
  }
}
