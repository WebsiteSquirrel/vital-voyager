import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'

// Initialize Stripe safely
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_to_prevent_build_crashes'
const stripe = new Stripe(stripeSecretKey, {
  // @ts-ignore
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ''

// Create secure Supabase admin client using Service Role Key to bypass RLS policies
// Use compile-time fallbacks to prevent bundler instantiation crashes during builds in Webflow Cloud environment
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_placeholder_to_prevent_build_crashes'

const adminSupabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  }
})

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const payload = await request.text()
    const sig = request.headers.get('stripe-signature') || ''

    // Strict runtime credentials validation
    const runtimeKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !runtimeKey) {
      console.error('[Stripe Webhook] Supabase credentials are missing at runtime!')
      return NextResponse.json({ error: 'Database service configuration is incomplete' }, { status: 500 })
    }

    if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
      console.error('[Stripe Webhook] Webhook Secret or Secret Key is not configured!')
      return NextResponse.json({ error: 'Webhook configuration keys missing' }, { status: 500 })
    }

    let event: Stripe.Event
    try {
      event = stripe.webhooks.constructEvent(payload, sig, webhookSecret)
    } catch (err: any) {
      console.error('[Stripe Webhook] Cryptographic signature verification failed:', err.message)
      return NextResponse.json({ error: `Webhook Signature Verification Failed: ${err.message}` }, { status: 400 })
    }

    console.log(`[Stripe Webhook] Received verified event type: ${event.type}`)

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId
        const tier = (session.metadata?.tier || 'voyager').toLowerCase()
        const customerId = session.customer as string
        const subscriptionId = session.subscription as string

        if (!userId) {
          console.warn('[Stripe Webhook] Checkout completed without metadata userId!')
          break
        }

        // Sync purchased tier to profiles
        const { error } = await adminSupabase
          .from('profiles')
          .update({
            subscription_tier: tier,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            updated_at: new Date().toISOString()
          })
          .eq('id', userId)

        if (error) {
          console.error('[Stripe Webhook] Failed to update user profile tier on checkout:', error)
          return NextResponse.json({ error: 'Database update failed' }, { status: 500 })
        }

        console.log(`[Stripe Webhook] Successfully initialized plan "${tier}" for traveler ${userId}`)

        // Cancel any old duplicate active subscriptions for the customer to prevent multiple active plans
        if (subscriptionId) {
          try {
            const customerSubscriptions = await stripe.subscriptions.list({
              customer: customerId,
              status: 'active',
            })
            for (const sub of customerSubscriptions.data) {
              if (sub.id !== subscriptionId) {
                console.log(`[Stripe Webhook] Canceling duplicate old subscription ${sub.id} in favor of ${subscriptionId}`)
                await stripe.subscriptions.cancel(sub.id)
              }
            }
          } catch (subCancelErr: any) {
            console.error('[Stripe Webhook] Failed to cancel duplicate old subscriptions:', subCancelErr.message)
          }
        }

        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // Resolve price ID
        const voyagerPriceId = process.env.NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID || 'price_1TdbbELsWiQQYuVYHJrYpYPa'
        const elitePriceId = process.env.NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID || 'price_1TdbbSLsWiQQYuVYc2bXXghr'
        
        let resolvedTier = 'explorer'
        const priceId = subscription.items.data[0]?.price?.id

        if (priceId === elitePriceId) {
          resolvedTier = 'elite'
        } else if (priceId === voyagerPriceId) {
          resolvedTier = 'voyager'
        }

        // Handle negative subscription states (past due, unpaid, canceled, or scheduled for cancellation)
        if (
          subscription.status === 'canceled' || 
          subscription.status === 'unpaid' || 
          subscription.status === 'incomplete_expired' ||
          subscription.cancel_at_period_end === true
        ) {
          resolvedTier = 'explorer'
        }

        const { error } = await adminSupabase
          .from('profiles')
          .update({
            subscription_tier: resolvedTier,
            stripe_subscription_id: subscription.id,
            updated_at: new Date().toISOString()
          })
          .eq('stripe_customer_id', customerId)

        if (error) {
          console.error('[Stripe Webhook] Failed to sync user profile tier on subscription update:', error)
          return NextResponse.json({ error: 'Database sync failed' }, { status: 500 })
        }

        console.log(`[Stripe Webhook] Successfully synced traveler customer "${customerId}" to tier "${resolvedTier}"`)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // Instantly reset user tier back to explorer on cancellation
        const { error } = await adminSupabase
          .from('profiles')
          .update({
            subscription_tier: 'explorer',
            stripe_subscription_id: null,
            updated_at: new Date().toISOString()
          })
          .eq('stripe_customer_id', customerId)

        if (error) {
          console.error('[Stripe Webhook] Failed to downgrade user profile tier on cancellation:', error)
          return NextResponse.json({ error: 'Database sync failed' }, { status: 500 })
        }

        console.log(`[Stripe Webhook] Successfully downgraded customer "${customerId}" back to Explorer`)
        break
      }

      default:
        console.log(`[Stripe Webhook] Ignored unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('[Stripe Webhook] Critical crash:', error)
    return NextResponse.json(
      { error: 'Internal Server Webhook Error' },
      { status: 500 }
    )
  }
}
