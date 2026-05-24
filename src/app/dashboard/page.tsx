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
    <div className={`${DEVLINK_SCOPE_CLASS} min-h-screen bg-[#faf7f2] flex flex-col`}>
      
      {/* 3. Render your actual Webflow-designed Navbar at the top of the page */}
      <Navbar />

      {/* Main Dashboard Space */}
      <main className="flex-grow flex items-center justify-center p-8 pt-28 pb-16">
        <div 
          className="w-full max-w-3xl bg-[#0f1e35] p-12 text-center shadow-2xl border border-[rgba(201,168,76,0.15)]"
          style={{
            fontFamily: 'var(--_typography---font-styles--body)',
            borderRadius: '0px',
          }}
        >
          <div 
            className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-6"
            style={{ 
              backgroundColor: 'rgba(201, 168, 76, 0.1)',
              border: '1px solid rgba(201, 168, 76, 0.2)' 
            }}
          >
            <span style={{ color: 'var(--_primitives---colors--gold)', fontSize: '24px' }}>🛡️</span>
          </div>

          <span 
            className="text-xs uppercase tracking-widest block mb-2"
            style={{ color: 'var(--_primitives---colors--gold)' }}
          >
            SECURE ACCESS AUTHORIZED
          </span>

          <h2 
            className="text-white text-4xl font-light mb-6"
            style={{ 
              fontFamily: 'var(--_typography---font-styles--heading)',
              letterSpacing: '0.02em'
            }}
          >
            Welcome to your Dossier
          </h2>

          {/* Display Dynamic Authenticated User Details */}
          <div className="bg-[#132238] p-6 max-w-md mx-auto mb-8 border border-[rgba(255,255,255,0.05)]">
            <span className="text-xs uppercase tracking-wider block text-slate-400 mb-1">
              AUTHENTICATED USER
            </span>
            <span className="text-md text-white font-medium">
              {user.email}
            </span>
          </div>

          <p className="text-sm text-slate-300 font-light leading-relaxed max-w-xl mx-auto mb-8">
            Your destination health dossiers are locked. In the next phases, we will configure membership tiers, restrict pages based on active plans, and sync Stripe subscriptions to open full dossiers dynamically.
          </p>

          {/* Secure Logout Action Button */}
          <div className="pt-4 border-t border-[rgba(255,255,255,0.05)]">
            <form action={signout}>
              <button 
                type="submit" 
                className="button w-button uppercase tracking-widest text-xs font-bold py-4 px-8 cursor-pointer"
                style={{
                  backgroundColor: 'var(--_primitives---colors--gold)',
                  color: 'var(--_primitives---colors--navy)',
                  borderRadius: '0px',
                  letterSpacing: '0.15em',
                  display: 'inline-block'
                }}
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
