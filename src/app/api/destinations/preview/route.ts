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

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // 1. Authenticate user session
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({
        allowed: false,
        reason: 'guest',
        message: 'Authentication mandatory'
      })
    }

    // 2. Parse request body
    let body: { slug?: string } = {}
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }

    const { slug } = body
    if (!slug) {
      return NextResponse.json({ error: 'Missing destination slug parameter' }, { status: 400 })
    }

    // 3. Retrieve user profile details to check active tier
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
      console.warn('[Preview API] Failed to fetch traveler profile:', err)
    }

    let tier = (profile?.subscription_tier || user.user_metadata?.subscription_tier || 'explorer').toLowerCase()

    // Sync Stripe status dynamically for Voyager/Elite members to prevent gating bypasses
    if (profile && (tier === 'voyager' || tier === 'elite')) {
      tier = await syncSubscriptionWithStripe(supabase, user.id, profile)
    }

    // 4. Evaluate access based on tier
    if (tier === 'voyager' || tier === 'elite') {
      return NextResponse.json({
        allowed: true,
        unlimited: true,
        tier
      })
    }

    // 5. Explorer tier: query destination views logged in the current calendar month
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
      console.warn('[Preview API] Failed to run database auto-cleanup:', err)
    }

    const { data: views, error: fetchError } = await supabase
      .from('destination_previews')
      .select('destination_slug')
      .eq('user_id', user.id)
      .gte('viewed_at', startOfMonthISO)

    if (fetchError) {
      console.error('[Preview API] Failed to fetch destination views:', fetchError.message)
      // Fail secure: if DB query fails, restrict previews
      return NextResponse.json({
        allowed: false,
        reason: 'error',
        message: 'Could not verify preview history'
      })
    }

    // Resolve unique slugs viewed by user this month
    const viewedSlugs = Array.from(new Set((views || []).map(v => v.destination_slug)))
    const isAlreadyViewed = viewedSlugs.includes(slug)

    if (isAlreadyViewed) {
      return NextResponse.json({
        allowed: true,
        unlimited: false,
        currentViews: viewedSlugs.length,
        maxViews: 3,
        tier
      })
    }

    // If it's a new destination view
    if (viewedSlugs.length >= 3) {
      return NextResponse.json({
        allowed: false,
        reason: 'limit_reached',
        currentViews: viewedSlugs.length,
        maxViews: 3,
        tier
      })
    }

    // Increment preview count: log the view
    const { error: insertError } = await supabase
      .from('destination_previews')
      .insert({
        user_id: user.id,
        destination_slug: slug
      })

    if (insertError) {
      console.error('[Preview API] Failed to register destination view:', insertError.message)
      return NextResponse.json({
        allowed: false,
        reason: 'error',
        message: 'Failed to record destination preview'
      })
    }

    return NextResponse.json({
      allowed: true,
      unlimited: false,
      currentViews: viewedSlugs.length + 1,
      maxViews: 3,
      tier
    })
  } catch (error: any) {
    console.error('[Preview API] Server error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
