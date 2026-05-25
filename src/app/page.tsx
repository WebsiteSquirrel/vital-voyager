import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = await createClient()

  // 1. Get the current authenticated user on the server
  const { data: { user } } = await supabase.auth.getUser()

  // 2. If user is authenticated, redirect them to the secure dashboard
  if (user) {
    redirect('/dashboard')
  } else {
    // 3. Otherwise, redirect to login
    redirect('/login')
  }
}