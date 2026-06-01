import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { syncSubscriptionWithStripe } from '@/lib/stripe-sync'

export const dynamic = 'force-dynamic'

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
    let tier = (profile?.subscription_tier || user.user_metadata?.subscription_tier || 'explorer').toLowerCase()

    // Real-time Stripe subscription sync validation (to catch cancellations/downgrades instantly)
    if (profile && (tier === 'voyager' || tier === 'elite')) {
      tier = await syncSubscriptionWithStripe(supabase, user.id, profile)
    }

    return NextResponse.json({
      authenticated: true,
      fullName,
      email,
      tier
    })
  } catch (error: any) {
    console.error('Session endpoint error:', error)
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
