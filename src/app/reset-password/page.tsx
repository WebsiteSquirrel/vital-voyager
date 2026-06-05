import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ResetPasswordForm } from './ResetPasswordForm'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: "Set new password",
  description: "Reset your password securely to regain access to your travel dossier.",
}

export default async function ResetPasswordPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/app/login')
  }

  return <ResetPasswordForm />
}
