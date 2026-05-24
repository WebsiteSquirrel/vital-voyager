import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { signout } from '@/app/auth/actions'
import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()

  // 1. Get the current authenticated user on the server
  const { data: { user } } = await supabase.auth.getUser()

  // 2. Security Gating: If not logged in, redirect to login page immediately
  if (!user) {
    redirect('/login')
  }

  return (
    <div className={`${DEVLINK_SCOPE_CLASS} dashboard-wrapper`}>
      
      {/* 3. Render your actual Webflow-designed Navbar at the top of the page */}
      <Navbar />

      {/* Main Dashboard Space */}
      <main className="dashboard-main">
        <div className="dashboard-card">
          <div className="dashboard-icon-wrap">
            <span style={{ color: 'var(--_primitives---colors--gold)', fontSize: '24px' }}>🛡️</span>
          </div>

          <span className="dashboard-tagline">
            SECURE ACCESS AUTHORIZED
          </span>

          <h2 className="dashboard-title">
            Welcome to your Dossier
          </h2>

          {/* Display Dynamic Authenticated User Details */}
          <div className="dashboard-user-box">
            <span className="dashboard-user-title">
              AUTHENTICATED USER
            </span>
            <span className="dashboard-user-email">
              {user.email}
            </span>
          </div>

          <p className="dashboard-description">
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
