import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { getBaseHost } from '@/lib/host'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = await createClient()

  // 1. Get the current authenticated user on the server
  const { data: { user } } = await supabase.auth.getUser()

  const headersList = await headers()
  const baseHost = getBaseHost(headersList)
  const basePath = '/app'

  // 2. If user is authenticated, redirect them to the secure dashboard
  if (user) {
    redirect(`${baseHost}${basePath}/dashboard`)
  } else {
    // 3. Otherwise, redirect to login
    redirect(`${baseHost}${basePath}/login`)
  }
}