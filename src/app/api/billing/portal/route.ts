import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Stripe from 'stripe'

// Initialize Stripe safely
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_to_prevent_build_crashes'
const stripe = new Stripe(stripeSecretKey, {
  // @ts-ignore
  apiVersion: '2023-10-16',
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

    if (error || !profile || !profile.stripe_customer_id) {
      return NextResponse.json({ 
        error: 'No active billing record found! You must subscribe to a premium plan to manage billing settings.' 
      }, { status: 400 })
    }

    // 3. Define relative origin for redirects
    const origin = request.nextUrl.origin

    // 4. Create secure Stripe billing portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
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
