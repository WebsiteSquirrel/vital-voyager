import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { syncSubscriptionWithStripe } from '@/lib/stripe-sync'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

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

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // 1. Get the current authenticated user securely from Supabase session
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({
        authenticated: false,
        fullName: '',
        email: '',
        tier: null
      })
    }

    // Auto-cleanup: Delete any destination previews older than the current month for this traveler to keep database small
    try {
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)
      const startOfMonthISO = startOfMonth.toISOString()
      
      const adminClient = getServiceRoleClient()
      await adminClient
        .from('destination_previews')
        .delete()
        .eq('user_id', user.id)
        .lt('viewed_at', startOfMonthISO)
    } catch (err) {
      console.warn('[Session API] Failed to run database auto-cleanup:', err)
    }

    // 2. Query the custom traveler profile with a fallback to user metadata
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
      console.warn('Profile fetch failed in session API, using session metadata fallback:', err)
    }

    // 3. Resolve user details and tier
    const fullName = profile?.full_name || user.user_metadata?.full_name || 'Valued Traveler'
    const email = profile?.email || user.email || ''
    const avatarUrl = profile?.avatar_url || ''
    const phone = profile?.phone || ''
    let tier = (profile?.subscription_tier || user.user_metadata?.subscription_tier || 'explorer').toLowerCase()

    // Real-time Stripe subscription sync validation (to catch cancellations/downgrades instantly)
    if (profile && (tier === 'voyager' || tier === 'elite')) {
      tier = await syncSubscriptionWithStripe(supabase, user.id, profile)
    }

    // Resolve unique destination slugs unlocked in the current calendar month for Explorer travelers
    let unlockedDestinations: string[] = []
    if (tier === 'explorer') {
      try {
        const startOfMonth = new Date()
        startOfMonth.setDate(1)
        startOfMonth.setHours(0, 0, 0, 0)
        const startOfMonthISO = startOfMonth.toISOString()

        const { data: views, error: viewsError } = await supabase
          .from('destination_previews')
          .select('destination_slug')
          .eq('user_id', user.id)
          .gte('viewed_at', startOfMonthISO)

        if (!viewsError && views) {
          unlockedDestinations = Array.from(new Set(views.map((v: any) => v.destination_slug)))
        }
      } catch (err) {
        console.warn('Failed to query destination previews in session API:', err)
      }
    }

    return NextResponse.json({
      authenticated: true,
      fullName,
      email,
      tier,
      avatarUrl,
      phone,
      unlockedDestinations
    })
  } catch (error: any) {
    console.error('Session endpoint error:', error)
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
