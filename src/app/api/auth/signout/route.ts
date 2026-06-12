import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getBaseHost } from '@/lib/host'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()
  await supabase.auth.signOut()

  const headersList = await headers()
  const baseHost = getBaseHost(headersList)
  
  return NextResponse.redirect(`${baseHost}/app/login`)
}
