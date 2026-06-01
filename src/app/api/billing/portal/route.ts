import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Stripe from 'stripe'

// Initialize Stripe safely
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_to_prevent_build_crashes'
const stripe = new Stripe(stripeSecretKey, {
  // @ts-ignore
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
})

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // 1. Authenticate traveler securely
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized traveler' }, { status: 401 })
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({ 
        error: 'Stripe secret key is not configured. Please add STRIPE_SECRET_KEY to your Webflow Cloud Environment variables.' 
      }, { status: 500 })
    }

    // 2. Query traveler profile from Supabase to grab stripe_customer_id
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error || !profile) {
      return NextResponse.json({ 
        error: 'No traveler profile record found. Please verify Supabase connections.' 
      }, { status: 400 })
    }

    let stripeCustomerId = profile.stripe_customer_id || user.user_metadata?.stripe_customer_id

    // Self-Healing Trigger: If traveler is a paid member but lacks a Stripe Customer ID,
    // register them in Stripe on the fly, update Supabase, and proceed.
    if (!stripeCustomerId) {
      try {
        // Search Stripe first to avoid creating duplicate customer accounts
        const existingCustomers = await stripe.customers.list({
          email: user.email || '',
          limit: 1,
        })

        if (existingCustomers.data.length > 0) {
          stripeCustomerId = existingCustomers.data[0].id
          console.log(`[Portal API] Found existing Stripe Customer for ${user.id}: ${stripeCustomerId}`)
        } else {
          const customer = await stripe.customers.create({
            email: user.email || '',
            name: profile.full_name || user.user_metadata?.full_name || 'Valued Traveler',
            metadata: {
              userId: user.id
            }
          })
          stripeCustomerId = customer.id
          console.log(`[Portal API] Registered new Stripe Customer for ${user.id}: ${stripeCustomerId}`)
        }

        // Update profile in database in background
        await supabase
          .from('profiles')
          .update({ stripe_customer_id: stripeCustomerId })
          .eq('id', user.id)

        // Resilient Fallback: Sync Stripe Customer ID directly into user's auth metadata so it is loaded instantly on session
        await supabase.auth.updateUser({
          data: { stripe_customer_id: stripeCustomerId }
        })
      } catch (custErr: any) {
        console.error('Failed to self-heal customer registration:', custErr)
        return NextResponse.json({ 
          error: 'Billing Portal Initialization Failed: ' + custErr.message 
        }, { status: 500 })
      }
    }

    // 3. Define relative origin for redirects
    const forwardedHost = request.headers.get('x-forwarded-host')
    const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'
    const origin = forwardedHost ? `${forwardedProto}://${forwardedHost}` : request.nextUrl.origin

    // 4. Create secure Stripe billing portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: stripeCustomerId,
      return_url: `${origin}/app/dashboard?tab=billing`
    })

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error('Billing portal session creation error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    )
  }
}
