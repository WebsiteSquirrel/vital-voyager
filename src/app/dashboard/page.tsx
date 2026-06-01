import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'
import { DashboardLayout } from './DashboardLayout'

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
    redirect('/login')
  }

  // 3. Query the custom traveler profile from database with high-resilience fallback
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
    console.warn('Profile database query bypassed, using session metadata fallback:', err)
  }

  // 4. Resolve variables safely
  const fullName = profile?.full_name || user.user_metadata?.full_name || 'Valued Traveler'
  const email = profile?.email || user.email
  const tier = (profile?.subscription_tier || user.user_metadata?.subscription_tier || 'explorer').toLowerCase()

  // 5. Parse and resolve active tab and automatic checkout triggers
  const resolvedSearchParams = await searchParams
  const tabParam = resolvedSearchParams?.tab
  const checkoutCancel = resolvedSearchParams?.checkout_cancel === 'true'
  const checkoutSuccess = resolvedSearchParams?.checkout_success === 'true'
  
  let defaultTab: 'profile' | 'billing' = tabParam === 'billing' ? 'billing' : 'profile'
  let autoCheckoutTier: string | null = null

  const intendedTier = (user.user_metadata?.intended_tier || 'explorer').toLowerCase()
  
  // If user signed up intending to buy a paid plan, is still on free explorer tier in database,
  // and did not just cancel or complete the checkout flow, trigger auto-checkout redirect.
  if (intendedTier !== 'explorer' && tier === 'explorer' && !checkoutCancel && !checkoutSuccess) {
    defaultTab = 'billing'
    autoCheckoutTier = intendedTier
  }

  return (
    <div className={`${DEVLINK_SCOPE_CLASS} dashboard-wrapper`}>
      
      {/* 6. Render your actual Webflow-designed Navbar at the top of the page */}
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
        />
      </main>

      {/* 7. Render your actual Webflow-designed Footer at the bottom of the page */}
      <Footer />
    </div>
  )
}
