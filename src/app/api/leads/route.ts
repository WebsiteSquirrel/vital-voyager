import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

// Use Service Role to insert lead records bypassing standard RLS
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
  const headersObj: Record<string, string> = {}
  request.headers.forEach((value, key) => {
    headersObj[key] = value
  })
  return NextResponse.json(headersObj)
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string; source?: string }
    const { email, source } = body

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'A valid email address is required.' },
        { status: 400 }
      )
    }

    const adminClient = getServiceRoleClient()
    
    // Save lead details
    const { error } = await adminClient
      .from('lead_emails')
      .insert({
        email: email.trim().toLowerCase(),
        source: source || 'unknown_form'
      })

    if (error) {
      console.error('Failed to insert lead email:', error)
      return NextResponse.json(
        { error: 'Failed to record lead.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Leads endpoint error:', error)
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
