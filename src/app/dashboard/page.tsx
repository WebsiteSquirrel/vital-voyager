import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'
import { DashboardLayout } from './DashboardLayout'
import type { Metadata } from 'next'
import { syncSubscriptionWithStripe } from '@/lib/stripe-sync'
import Stripe from 'stripe'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

function getServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createSupabaseClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    }
  })
}

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Access your custom traveler profile, billing credentials, and monthly destination previews.",
}

export const dynamic = 'force-dynamic'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()

  // 1. Get the current authenticated user on the server
  const { data: { user } } = await supabase.auth.getUser()

  // 2. Security Gating: If not logged in, redirect to login page immediately
  if (!user) {
    const headersList = await headers()
    const host = headersList.get('host') || ''
    const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
    const baseHost = isLocal ? `http://${host}` : 'https://vital-voyager-github.webflow.io'
    const basePath = '/app'
    redirect(`${baseHost}${basePath}/login`)
  }

  // 3. Query the custom traveler profile from database with high-resilience fallback
  let profile: any = null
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
    console.warn('Profile database query bypassed, using session metadata fallback:', err)
  }

  // Self-healing check: If avatar_url is stored in auth user_metadata, it causes cookie bloat and 502 errors.
  // Move it to public profiles table and nullify it in auth metadata to heal the user session.
  if (user?.user_metadata?.avatar_url) {
    try {
      console.log(`[Self-Healing] Moving avatar_url from user_metadata to profiles for user ${user.id}`)
      if (profile && !profile.avatar_url) {
        await supabase
          .from('profiles')
          .update({ avatar_url: user.user_metadata.avatar_url })
          .eq('id', user.id)
        profile.avatar_url = user.user_metadata.avatar_url
      }
      await supabase.auth.updateUser({
        data: {
          avatar_url: null
        }
      })
    } catch (err) {
      console.warn('[Self-Healing] Failed to clean up user_metadata avatar_url:', err)
    }
  }

  // 3b. Query destination previews logged by this user in the current calendar month
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)
  const startOfMonthISO = startOfMonth.toISOString()

  // Auto-cleanup: Delete any destination previews older than the current month for this traveler
  try {
    const adminClient = getServiceRoleClient()
    await adminClient
      .from('destination_previews')
      .delete()
      .eq('user_id', user.id)
      .lt('viewed_at', startOfMonthISO)
  } catch (err) {
    console.warn('[Dashboard Page] Failed to run database auto-cleanup:', err)
  }

  let previews: any[] = []
  try {
    const { data, error } = await supabase
      .from('destination_previews')
      .select('*')
      .eq('user_id', user.id)
      .gte('viewed_at', startOfMonthISO)
      .order('viewed_at', { ascending: false })

    if (!error && data) {
      previews = data
    }
  } catch (err) {
    console.warn('Previews database query bypassed:', err)
  }

  // 4. Resolve variables safely
  const fullName = profile?.full_name || user.user_metadata?.full_name || 'Valued Traveler'
  const email = profile?.email || user.email
  let tier = (profile?.subscription_tier || user.user_metadata?.subscription_tier || 'explorer').toLowerCase()

  // Real-time Stripe subscription sync validation (to catch cancellations, downgrades, and upgrades instantly)
  if (profile) {
    tier = await syncSubscriptionWithStripe(supabase, user.id, profile)
  }

  // 5. Parse searchParams for tab and checkout parameters
  const resolvedSearchParams = await searchParams
  const tabParam = resolvedSearchParams?.tab
  const checkoutCancel = resolvedSearchParams?.checkout_cancel === 'true'
  const checkoutSuccess = resolvedSearchParams?.checkout_success === 'true'
  const sessionId = resolvedSearchParams?.session_id as string | undefined
  
  let defaultTab: 'profile' | 'billing' = tabParam === 'billing' ? 'billing' : 'profile'

  // 6. Direct Verification Sync (No Webhook Wait Required!)
  // If the traveler returned with a successful checkout parameter, instantly retrieve the checkout
  // session using the Stripe SDK and update their database tier in real time.
  if (checkoutSuccess && sessionId) {
    try {
      const stripeSecretKey = process.env.STRIPE_SECRET_KEY
      if (stripeSecretKey && stripeSecretKey !== 'sk_test_placeholder_to_prevent_build_crashes') {
        const stripe = new Stripe(stripeSecretKey, {
          // @ts-ignore
          apiVersion: '2023-10-16' as any,
          httpClient: Stripe.createFetchHttpClient(),
        })
        const session = await stripe.checkout.sessions.retrieve(sessionId)
        if (session.payment_status === 'paid' && session.metadata?.tier) {
          const resolvedTier = session.metadata.tier.toLowerCase()
          const subId = session.subscription as string || null
          
          const { error: updateErr } = await supabase
            .from('profiles')
            .update({
              subscription_tier: resolvedTier,
              stripe_subscription_id: subId,
              updated_at: new Date().toISOString()
            })
            .eq('id', user.id)
            
          if (updateErr) {
            console.error('[Direct Sync] Database update failed:', updateErr.message)
          } else {
            console.log(`[Direct Sync] Successfully verified purchase. Upgraded ${user.id} to ${resolvedTier}`)
            tier = resolvedTier
            if (profile) {
              profile.subscription_tier = resolvedTier
              profile.stripe_subscription_id = subId
            }

            // Cancel any old duplicate active subscriptions for the customer to prevent multiple active plans
            if (subId) {
              try {
                const customerSubscriptions = await stripe.subscriptions.list({
                  customer: session.customer as string,
                  status: 'active',
                })
                for (const sub of customerSubscriptions.data) {
                  if (sub.id !== subId) {
                    console.log(`[Direct Sync] Canceling duplicate old subscription ${sub.id} in favor of ${subId}`)
                    await stripe.subscriptions.cancel(sub.id)
                  }
                }
              } catch (subCancelErr: any) {
                console.error('[Direct Sync] Failed to cancel duplicate old subscriptions:', subCancelErr.message)
              }
            }
          }
        }
      }
    } catch (err) {
      console.error('[Direct Sync] Failed to verify Stripe Checkout session:', err)
    }
  }

  // 7. Auto Stripe Customer Registration (Self-Healing / No Payment Checkout Required)
  // If this is a free Explorer account, or any account lacking a Stripe Customer ID,
  // register them in Stripe right now to set up billing coordinates immediately.
  let stripeCustomerId = profile?.stripe_customer_id || user.user_metadata?.stripe_customer_id
  if (!stripeCustomerId) {
    try {
      const stripeSecretKey = process.env.STRIPE_SECRET_KEY
      if (stripeSecretKey && stripeSecretKey !== 'sk_test_placeholder_to_prevent_build_crashes') {
        const stripe = new Stripe(stripeSecretKey, {
          // @ts-ignore
          apiVersion: '2023-10-16' as any,
          httpClient: Stripe.createFetchHttpClient(),
        })

        // Check if customer already exists in Stripe with this email to prevent duplication
        const existingCustomers = await stripe.customers.list({
          email: user.email || '',
          limit: 1,
        })

        if (existingCustomers.data.length > 0) {
          stripeCustomerId = existingCustomers.data[0].id
          console.log(`[Auto-Register] Found existing Stripe Customer for ${user.id}: ${stripeCustomerId}`)
        } else {
          const customer = await stripe.customers.create({
            email: user.email || '',
            name: fullName,
            metadata: {
              userId: user.id
            }
          })
          stripeCustomerId = customer.id
          console.log(`[Auto-Register] Registered new Stripe Customer for ${user.id}: ${stripeCustomerId}`)
        }
        
        await supabase
          .from('profiles')
          .update({ stripe_customer_id: stripeCustomerId })
          .eq('id', user.id)
          
        if (profile) {
          profile.stripe_customer_id = stripeCustomerId
        }

        // Resilient Fallback: Sync Stripe Customer ID directly into user's auth metadata so it is loaded instantly on session
        await supabase.auth.updateUser({
          data: { stripe_customer_id: stripeCustomerId }
        })
      }
    } catch (err) {
      console.error('[Auto-Register] Failed to create Stripe Customer on dashboard render:', err)
    }
  }

  // 8. Self-healing metadata reset: clear the signup-intended tier trigger in Supabase
  if (checkoutSuccess || checkoutCancel) {
    try {
      await supabase.auth.updateUser({
        data: { intended_tier: 'explorer' }
      })
    } catch (err) {
      console.warn('Auth metadata update bypassed during page render:', err)
    }
  }

  const isEmailVerified = !!user?.email_confirmed_at && !user?.new_email
  const stripeError = resolvedSearchParams?.stripe_error === 'true'
  const autoCheckoutTier = user?.user_metadata?.intended_tier || null

  return (
    <div className={`${DEVLINK_SCOPE_CLASS} dashboard-wrapper`}>
      
      {/* Render actual Webflow-designed Navbar at the top of the page */}
      <Navbar />

      {/* Main Dashboard Space */}
      <main className="dashboard-main">
        <DashboardLayout 
          fullName={fullName}
          email={email}
          tier={tier}
          profile={profile}
          defaultTab={defaultTab}
          autoCheckoutTier={autoCheckoutTier}
          isEmailVerified={isEmailVerified}
          stripeError={stripeError}
          previews={previews}
        />
      </main>

      {/* Render actual Webflow-designed Footer at the bottom of the page */}
      <Footer />
    </div>
  )
}
