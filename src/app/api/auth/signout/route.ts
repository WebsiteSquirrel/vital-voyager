import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()
  await supabase.auth.signOut()

  const headersList = await headers()
  const host = headersList.get('host') || 'localhost:3000'
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
  const baseHost = isLocal ? `http://${host}` : 'https://vital-voyager-github.webflow.io'
  
  return NextResponse.redirect(`${baseHost}/app/login`)
}
