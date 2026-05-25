import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { signout } from '@/app/auth/actions'
import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'
import { ProfileEditForm } from './ProfileEditForm'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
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

  // 5. Select visual badge and title based on subscription status
  const badgeTitle = tier === 'elite' ? '👑 ELITE VIP ACCESS' : tier === 'voyager' ? '⛵ VOYAGER CHARTER' : '🛡️ EXPLORER PREVIEW'
  const iconEmoji = tier === 'elite' ? '👑' : tier === 'voyager' ? '⛵' : '🛡️'

  return (
    <div className={`${DEVLINK_SCOPE_CLASS} dashboard-wrapper`}>
      
      {/* 6. Render your actual Webflow-designed Navbar at the top of the page */}
      <Navbar />

      {/* Main Dashboard Space */}
      <main className="dashboard-main">
        <div className="dashboard-card">
          <div className="dashboard-icon-wrap">
            <span style={{ color: 'var(--_primitives---colors--gold)', fontSize: '24px' }}>{iconEmoji}</span>
          </div>

          <span className="dashboard-tagline" style={{ display: 'inline-block', padding: '4px 12px', border: '1px solid var(--_primitives---colors--gold)', borderRadius: '2px', fontSize: '9px', marginBottom: '16px', letterSpacing: '0.2em' }}>
            {badgeTitle}
          </span>

          <h2 className="dashboard-title">
            Welcome to your Dossier
          </h2>

          {/* Display Dynamic Authenticated User Details */}
          <div className="dashboard-user-box" style={{ borderRadius: '4px' }}>
            <span className="dashboard-user-title">
              Traveler Profile
            </span>
            <span className="dashboard-user-name" style={{ fontSize: '20px', fontWeight: 300, display: 'block', letterSpacing: '0.05em', color: 'var(--_primitives---colors--gold)', marginBottom: '8px', marginTop: '4px' }}>
              {fullName}
            </span>
            <span className="dashboard-user-email" style={{ fontSize: '13px', opacity: 0.7, color: '#ffffff' }}>
              {email}
            </span>
          </div>

          <ProfileEditForm
            initialFullName={fullName}
            initialPhone={profile?.phone || ''}
            initialEmergencyContactName={profile?.emergency_contact_name || ''}
            initialEmergencyContactPhone={profile?.emergency_contact_phone || ''}
          />

          <p className="dashboard-description" style={{ marginTop: '24px' }}>
            Your destination health dossiers are locked. In the next phases, we will configure membership tiers, restrict pages based on active plans, and sync Stripe subscriptions to open full dossiers dynamically.
          </p>

          {/* Secure Logout Action Button */}
          <div className="dashboard-divider">
            <form action={signout}>
              <button 
                type="submit" 
                className="button-dashboard-signout"
              >
                Sign Out from Vault
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* 4. Render your actual Webflow-designed Footer at the bottom of the page */}
      <Footer />
    </div>
  )
}
