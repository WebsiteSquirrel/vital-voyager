import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = await createClient()

  // 1. Get the current authenticated user on the server
  const { data: { user } } = await supabase.auth.getUser()

  const headersList = await headers()
  const forwardedHost = headersList.get('x-forwarded-host')
  const forwardedProto = headersList.get('x-forwarded-proto') || 'https'
  const basePath = '/app'

  // 2. If user is authenticated, redirect them to the secure dashboard
  if (user) {
    if (forwardedHost) {
      redirect(`${forwardedProto}://${forwardedHost}${basePath}/dashboard`)
    } else {
      redirect('/dashboard')
    }
  } else {
    // 3. Otherwise, redirect to login
    if (forwardedHost) {
      redirect(`${forwardedProto}://${forwardedHost}${basePath}/login`)
    } else {
      redirect('/login')
    }
  }
}