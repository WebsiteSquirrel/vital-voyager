import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Stripe from 'stripe'

// Initialize Stripe safely using environment variables
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_to_prevent_build_crashes'
const stripe = new Stripe(stripeSecretKey, {
  // @ts-ignore
  apiVersion: '2023-10-16', // Standard stable Stripe API version
  httpClient: Stripe.createFetchHttpClient(),
})

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized traveler' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    const stripeCustomerId = profile?.stripe_customer_id || user.user_metadata?.stripe_customer_id
    if (!stripeCustomerId) {
      return NextResponse.json({ hasSavedCard: false })
    }

    try {
      const paymentMethods = await stripe.paymentMethods.list({
        customer: stripeCustomerId,
        type: 'card',
      })

      if (paymentMethods.data.length > 0) {
        const pm = paymentMethods.data[0]
        return NextResponse.json({
          hasSavedCard: true,
          brand: pm.card?.brand,
          last4: pm.card?.last4,
          id: pm.id
        })
      }

      return NextResponse.json({ hasSavedCard: false })
    } catch (err: any) {
      if (err?.message?.includes('No such customer')) {
        console.warn(`[Checkout GET] Customer ${stripeCustomerId} not found in Stripe. Clearing stale ID.`)
        // Clear stale customer ID from profiles
        await supabase
          .from('profiles')
          .update({ stripe_customer_id: null })
          .eq('id', user.id)

        // Clear stale customer ID from auth metadata
        await supabase.auth.updateUser({
          data: { stripe_customer_id: null }
        })

        return NextResponse.json({ hasSavedCard: false })
      }
      throw err
    }
  } catch (error: any) {
    console.error('[Checkout GET] Error retrieving card details:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // 1. Authenticate traveler securely
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized traveler' }, { status: 401 })
    }

    // 2. Parse tier request
    const body = await request.json() as any
    const tier = body?.tier
    const billingCycle = body?.billingCycle || 'monthly'
    const useSavedCard = body?.useSavedCard === true
    const paymentMethodId = body?.paymentMethodId
    const coupon = body?.coupon

    if (!tier || (tier !== 'voyager' && tier !== 'elite')) {
      return NextResponse.json({ error: 'Invalid plan tier requested' }, { status: 400 })
    }

    // 3. Resolve Stripe Price IDs
    let selectedPriceId = ''
    if (tier === 'voyager') {
      selectedPriceId = billingCycle === 'yearly'
        ? (process.env.NEXT_PUBLIC_STRIPE_VOYAGER_YEARLY_PRICE_ID || 'price_voyager_yearly_placeholder')
        : (process.env.NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID || 'price_1TdbbELsWiQQYuVYHJrYpYPa')
    } else {
      selectedPriceId = billingCycle === 'yearly'
        ? (process.env.NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID || 'price_1TdbbSLsWiQQYuVYc2bXXghr')
        : (process.env.NEXT_PUBLIC_STRIPE_ELITE_MONTHLY_PRICE_ID || 'price_elite_monthly_placeholder')
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      console.error('STRIPE_SECRET_KEY is missing in your environment configuration!')
      return NextResponse.json({
        error: 'Stripe secret key is not configured. Please configure it in your environment variables.'
      }, { status: 500 })
    }

    // 4. Fetch the traveler\'s profile to check for existing stripe_customer_id
    let profile = null
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      if (!error) {
        profile = data
      }
    } catch (err) {
      console.warn('Could not read customer profiles table in checkout:', err)
    }

    let stripeCustomerId = profile?.stripe_customer_id || user.user_metadata?.stripe_customer_id

    // 5. If no customer ID exists, create one in Stripe and save it in Supabase
    // Helper to create a fresh customer in Stripe and sync to database
    const createFreshCustomer = async () => {
      const existingCustomers = await stripe.customers.list({
        email: user.email || '',
        limit: 1,
      })

      let newId = ''
      if (existingCustomers.data.length > 0) {
        newId = existingCustomers.data[0].id
      } else {
        const customer = await stripe.customers.create({
          email: user.email || '',
          name: profile?.full_name || user.user_metadata?.full_name || 'Valued Traveler',
          metadata: {
            userId: user.id
          }
        })
        newId = customer.id
      }

      await supabase
        .from('profiles')
        .update({ stripe_customer_id: newId })
        .eq('id', user.id)

      await supabase.auth.updateUser({
        data: { stripe_customer_id: newId }
      })
      return newId
    }

    if (!stripeCustomerId) {
      try {
        stripeCustomerId = await createFreshCustomer()
      } catch (custErr: any) {
        console.error('Failed to register customer in Stripe:', custErr)
        return NextResponse.json({ error: 'Stripe Customer Registration Failed: ' + custErr.message }, { status: 500 })
      }
    }

    let isRetry = false
    while (true) {
      try {
        // 6. Inline checkout with a new Card tokenized on frontend (paymentMethodId)
        if (paymentMethodId) {
          // Attach payment method to customer
          try {
            await stripe.paymentMethods.attach(paymentMethodId, {
              customer: stripeCustomerId,
            })
          } catch (attachErr: any) {
            console.error('Failed to attach payment method to customer:', attachErr)
            // If already attached, ignore error
            const errMsg = attachErr?.message || ''
            if (!errMsg.includes('already been attached')) {
              throw attachErr
            }
          }

          // Set default invoice payment method
          await stripe.customers.update(stripeCustomerId, {
            invoice_settings: {
              default_payment_method: paymentMethodId
            }
          })

          // Create subscription parameters
          const subParams: any = {
            customer: stripeCustomerId,
            items: [{ price: selectedPriceId }],
            default_payment_method: paymentMethodId,
            payment_behavior: 'default_incomplete',
            payment_settings: { save_default_payment_method: 'on_subscription' },
            expand: ['latest_invoice.payment_intent'],
            metadata: {
              userId: user.id,
              tier: tier
            }
          }

          if (coupon) {
            subParams.coupon = coupon
          }

          // Create incomplete subscription in Stripe
          let subscription: Stripe.Subscription
          try {
            subscription = await stripe.subscriptions.create(subParams)
          } catch (subErr: any) {
            if (subErr.message && subErr.message.includes('No such coupon')) {
              return NextResponse.json({ error: `The coupon '${coupon}' is not configured/active in your Stripe account.` }, { status: 400 })
            }
            throw subErr
          }

          const invoice = subscription.latest_invoice as any
          const paymentIntent = invoice?.payment_intent as any

          // If SCA verification is required
          if (paymentIntent && paymentIntent.status === 'requires_action') {
            return NextResponse.json({
              requiresAction: true,
              paymentIntentClientSecret: paymentIntent.client_secret,
              subscriptionId: subscription.id
            })
          }

          // Update database profile directly since transaction succeeded instantly
          await supabase
            .from('profiles')
            .update({
              subscription_tier: tier,
              stripe_subscription_id: subscription.id,
              updated_at: new Date().toISOString()
            })
            .eq('id', user.id)

          // Sync metadata
          await supabase.auth.updateUser({
            data: { subscription_tier: tier }
          })

          return NextResponse.json({ success: true, subscriptionId: subscription.id })
        }

        // 7. Direct subscribe if customer wants to use their saved card
        if (useSavedCard) {
          const paymentMethods = await stripe.paymentMethods.list({
            customer: stripeCustomerId,
            type: 'card',
          })

          if (paymentMethods.data.length === 0) {
            return NextResponse.json({ error: 'No saved payment method found. Please link a card first.' }, { status: 400 })
          }

          const activePaymentMethodId = paymentMethods.data[0].id

          // Set default invoice payment method
          await stripe.customers.update(stripeCustomerId, {
            invoice_settings: {
              default_payment_method: activePaymentMethodId
            }
          })

          // Create subscription parameters
          const subParams: any = {
            customer: stripeCustomerId,
            items: [{ price: selectedPriceId }],
            default_payment_method: activePaymentMethodId,
            metadata: {
              userId: user.id,
              tier: tier
            }
          }

          if (coupon) {
            subParams.coupon = coupon
          }

          let subscription: Stripe.Subscription
          try {
            subscription = await stripe.subscriptions.create(subParams)
          } catch (subErr: any) {
            if (subErr.message && subErr.message.includes('No such coupon')) {
              return NextResponse.json({ error: `The coupon '${coupon}' is not configured/active in your Stripe account.` }, { status: 400 })
            }
            throw subErr
          }

          // Update database profile
          await supabase
            .from('profiles')
            .update({
              subscription_tier: tier,
              stripe_subscription_id: subscription.id,
              updated_at: new Date().toISOString()
            })
            .eq('id', user.id)

          // Sync metadata
          await supabase.auth.updateUser({
            data: { subscription_tier: tier }
          })

          return NextResponse.json({ success: true, subscriptionId: subscription.id })
        }
        
        break
      } catch (err: any) {
        if (!isRetry && err?.message?.includes('No such customer')) {
          console.warn(`[Checkout POST] Customer ${stripeCustomerId} not found in Stripe. Regenerating customer and retrying.`)
          isRetry = true
          stripeCustomerId = await createFreshCustomer()
          continue
        }
        throw err
      }
    }

    // 8. Fallback to redirect Stripe checkout session (if card element fails/fallback)
    const host = request.headers.get('host') || ''
    const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
    const origin = isLocal ? `http://${host}` : 'https://vital-voyager-github.webflow.io'

    const sessionParams: any = {
      customer: stripeCustomerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: selectedPriceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${origin}/app/dashboard?tab=billing&checkout_success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/app/dashboard?tab=billing&checkout_cancel=true`,
      metadata: {
        userId: user.id,
        tier: tier
      }
    }

    if (coupon) {
      sessionParams.discounts = [{ coupon: coupon }]
    }

    const session = await stripe.checkout.sessions.create(sessionParams)

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error('Checkout creation error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    )
  }
}
