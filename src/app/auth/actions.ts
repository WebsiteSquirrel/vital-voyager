'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import Stripe from 'stripe'

// Initialize Stripe safely using environment variables
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_to_prevent_build_crashes'
const stripe = new Stripe(stripeSecretKey, {
  // @ts-ignore
  apiVersion: '2023-10-16', // Standard stable Stripe API version
  httpClient: Stripe.createFetchHttpClient(),
})

/**
 * Handles user signup using Supabase SSR server client
 */
export async function signup(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('fullName') as string
  const subscriptionOption = formData.get('subscriptionOption') as string

  if (!email || !password) {
    return { error: 'Email and password are required.' }
  }

  // Hardcode siteUrl to the production Webflow URL as requested to ensure verification emails
  // always contain the production domain instead of localhost redirects.
  const siteUrl = 'https://vital-voyager-github.webflow.io'

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Exchange code via our secure backend callback route
      emailRedirectTo: `${siteUrl}/app/auth/callback`,
      data: {
        full_name: fullName || '',
        subscription_tier: 'explorer', // All registered accounts start on Free (Explorer) until checkout succeeds
        intended_tier: subscriptionOption || 'explorer', // Save their initial purchase intent
      }
    },
  })

  if (error) {
    console.error('Signup error:', error.message)
    return { error: error.message }
  }

  let redirectUrl: string | null = null

  // If a paid subscription is selected, dynamically redirect directly to Stripe Checkout!
  if (subscriptionOption === 'voyager' || subscriptionOption === 'elite') {
    try {
      let stripeCustomerId: string
      // Search Stripe first to avoid creating duplicate customer accounts
      const existingCustomers = await stripe.customers.list({
        email,
        limit: 1,
      })

      if (existingCustomers.data.length > 0) {
        stripeCustomerId = existingCustomers.data[0].id
        console.log(`[Signup Action] Found existing Stripe Customer: ${stripeCustomerId}`)
      } else {
        const customer = await stripe.customers.create({
          email: email,
          name: fullName || 'Valued Traveler',
          metadata: {
            userId: data.user?.id || ''
          }
        })
        stripeCustomerId = customer.id
        console.log(`[Signup Action] Registered new Stripe Customer: ${stripeCustomerId}`)
      }

      if (data.user) {
        // Save to public database row
        await supabase
          .from('profiles')
          .update({ stripe_customer_id: stripeCustomerId })
          .eq('id', data.user.id)

        // Resilient Fallback: Sync Stripe Customer ID directly into user's auth metadata so it is loaded instantly on session
        await supabase.auth.updateUser({
          data: { stripe_customer_id: stripeCustomerId }
        })
      }

      // Create Stripe Checkout Session
      const voyagerPriceId = process.env.NEXT_PUBLIC_STRIPE_VOYAGER_PRICE_ID || 'price_1TdbbELsWiQQYuVYHJrYpYPa'
      const elitePriceId = process.env.NEXT_PUBLIC_STRIPE_ELITE_PRICE_ID || 'price_1TdbbSLsWiQQYuVYc2bXXghr'
      const selectedPriceId = subscriptionOption === 'elite' ? elitePriceId : voyagerPriceId

      const headersList = await headers()
      const host = headersList.get('host') || 'localhost:3000'
      const forwardedHost = headersList.get('x-forwarded-host')
      const forwardedProto = headersList.get('x-forwarded-proto') || 'https'
      const protocol = host.includes('localhost') ? 'http' : 'https'
      const baseHost = forwardedHost ? `${forwardedProto}://${forwardedHost}` : `${protocol}://${host}`
      const basePath = '/app'

      const session = await stripe.checkout.sessions.create({
        customer: stripeCustomerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price: selectedPriceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${baseHost}${basePath}/dashboard?tab=billing&checkout_success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseHost}${basePath}/dashboard?tab=billing&checkout_cancel=true`,
        metadata: {
          userId: data.user?.id || '',
          tier: subscriptionOption
        }
      })

      if (session.url) {
        redirectUrl = session.url
      }
    } catch (checkoutErr) {
      console.error('[Signup Action] Stripe Checkout initialization failed:', checkoutErr)
      const headersList = await headers()
      const forwardedHost = headersList.get('x-forwarded-host')
      const forwardedProto = headersList.get('x-forwarded-proto') || 'https'
      const basePath = '/app'
      redirectUrl = forwardedHost 
        ? `${forwardedProto}://${forwardedHost}${basePath}/dashboard?stripe_error=true`
        : '/dashboard?stripe_error=true'
    }
  }

  if (redirectUrl) {
    redirect(redirectUrl)
  } else {
    const headersList = await headers()
    const forwardedHost = headersList.get('x-forwarded-host')
    const forwardedProto = headersList.get('x-forwarded-proto') || 'https'
    const basePath = '/app'
    if (forwardedHost) {
      redirect(`${forwardedProto}://${forwardedHost}${basePath}/dashboard`)
    } else {
      redirect('/dashboard')
    }
  }
}

/**
 * Resends the verification email to the user
 */
export async function resendVerificationEmail(email: string) {
  const supabase = await createClient()
  const siteUrl = 'https://vital-voyager-github.webflow.io'

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: {
      emailRedirectTo: `${siteUrl}/app/auth/callback`,
    },
  })

  if (error) {
    console.error('Resend verification error:', error.message)
    return { error: error.message }
  }

  return { success: true }
}

/**
 * Handles user login using Supabase SSR server client
 */
export async function login(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required.' }
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    console.error('Login error:', error.message)
    return { error: error.message }
  }

  const headersList = await headers()
  const forwardedHost = headersList.get('x-forwarded-host')
  const forwardedProto = headersList.get('x-forwarded-proto') || 'https'
  const basePath = '/app'
  if (forwardedHost) {
    redirect(`${forwardedProto}://${forwardedHost}${basePath}/dashboard`)
  } else {
    redirect('/dashboard')
  }
}

/**
 * Handles user logout/signout and clears session cookies
 */
export async function signout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  
  const headersList = await headers()
  const forwardedHost = headersList.get('x-forwarded-host')
  const forwardedProto = headersList.get('x-forwarded-proto') || 'https'
  const basePath = '/app'
  if (forwardedHost) {
    redirect(`${forwardedProto}://${forwardedHost}${basePath}/login`)
  } else {
    redirect('/login')
  }
}

/**
 * Updates the user's travel profile in the database and metadata session.
 */
export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in to update your profile.' }
  }

  const fullName = formData.get('fullName') as string
  const phone = formData.get('phone') as string
  const emergencyContactName = formData.get('emergencyContactName') as string
  const emergencyContactPhone = formData.get('emergencyContactPhone') as string

  // Update profiles table in public database
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName || '',
      phone: phone || '',
      emergency_contact_name: emergencyContactName || '',
      emergency_contact_phone: emergencyContactPhone || '',
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) {
    console.error('Database profile update error:', error.message)
    return { error: error.message }
  }

  // Also sync to auth metadata so user session stays fresh
  await supabase.auth.updateUser({
    data: {
      full_name: fullName || '',
      phone: phone || '',
    }
  })

  // Trigger server-side revalidation of the dashboard layout
  revalidatePath('/dashboard')

  return { success: true }
}

