import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { DEVLINK_SCOPE_CLASS } from '@/webflow/devlinkScope'
import { Navbar } from '@/webflow/Navbar'
import { Footer } from '@/webflow/Footer'
import { AdminDashboard } from './AdminDashboard'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: "Admin Traveler Panel",
  description: "Secure administration panel for reviewing traveler coordinates and managing subscription tiers.",
}

export const dynamic = 'force-dynamic'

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

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 1. Authorize Admin coordinates
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.is_admin) {
    redirect('/dashboard')
  }

  // 2. Fetch all registered traveler profiles using administrative client (RLS bypass)
  const adminClient = getServiceRoleClient()
  const { data: profiles, error: fetchError } = await adminClient
    .from('profiles')
    .select('*')
    .order('updated_at', { ascending: false })

  if (fetchError) {
    console.error('[Admin Panel] Failed to load traveler profiles:', fetchError.message)
  }

  // 3. Fetch previews logs for the current calendar month to calculate active preview counts
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)
  const startOfMonthISO = startOfMonth.toISOString()

  let allPreviews: any[] = []
  try {
    const { data: previewsData, error: previewsError } = await adminClient
      .from('destination_previews')
      .select('user_id, destination_slug')
      .gte('viewed_at', startOfMonthISO)
    
    if (!previewsError && previewsData) {
      allPreviews = previewsData
    }
  } catch (err) {
    console.error('[Admin Panel] Failed to query preview logs:', err)
  }

  const previewCountsMap: { [userId: string]: Set<string> } = {}
  allPreviews.forEach((p: any) => {
    if (!previewCountsMap[p.user_id]) {
      previewCountsMap[p.user_id] = new Set()
    }
    previewCountsMap[p.user_id].add(p.destination_slug)
  })

  const initialProfiles = (profiles || []).map(p => {
    const previewCount = previewCountsMap[p.id]?.size || 0
    return {
      id: p.id,
      email: p.email || '',
      full_name: p.full_name || '',
      phone: p.phone || '',
      emergency_contact_name: p.emergency_contact_name || '',
      emergency_contact_phone: p.emergency_contact_phone || '',
      subscription_tier: p.subscription_tier || 'explorer',
      updated_at: p.updated_at || '',
      is_admin: !!p.is_admin,
      preview_count: previewCount
    }
  })

  // 4. Fetch prospective lead emails using administrative client (RLS bypass)
  let initialLeads: any[] = []
  try {
    const { data: leadsData, error: leadsError } = await adminClient
      .from('lead_emails')
      .select('*')
      .order('created_at', { ascending: false })

    if (!leadsError && leadsData) {
      initialLeads = leadsData.map((l: any) => ({
        id: l.id,
        email: l.email || '',
        source: l.source || 'unknown_form',
        created_at: l.created_at || ''
      }))
    } else if (leadsError) {
      console.error('[Admin Panel] Failed to load lead emails:', leadsError.message)
    }
  } catch (err) {
    console.error('[Admin Panel] Failed to query leads:', err)
  }

  return (
    <div className={`${DEVLINK_SCOPE_CLASS} dashboard-wrapper`}>
      <Navbar />
      
      <main className="dashboard-main">
        <div className="dashboard-grid-container" style={{ gridTemplateColumns: '1fr', paddingBottom: '120px' }}>
          <div className="dashboard-content-panel" style={{ minHeight: '600px' }}>
            <span className="dashboard-tagline">Administrative Vault Operations</span>
            <h2 className="dashboard-title">Traveler Management Panel</h2>
            <p className="dashboard-description">
              Review registered traveler files, manually update active subscription plans, or reset monthly destination preview metrics. All country dossier contents remain managed via the Webflow CMS.
            </p>
            
            <AdminDashboard initialProfiles={initialProfiles} initialLeads={initialLeads} />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  )
}
