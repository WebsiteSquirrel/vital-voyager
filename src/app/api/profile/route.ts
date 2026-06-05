import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'You must be logged in to modify profile settings.' }, { status: 401 })
    }

    let body: any = {}
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }

    const { action } = body

    if (action === 'update-profile') {
      const { fullName, phone, emergencyContactName, emergencyContactPhone, avatarUrl } = body

      // Update profiles table in public database
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName || '',
          phone: phone || '',
          emergency_contact_name: emergencyContactName || '',
          emergency_contact_phone: emergencyContactPhone || '',
          avatar_url: avatarUrl || '',
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) {
        console.error('Database profile update error:', error.message)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      // Also sync to auth metadata so user session stays fresh
      // Note: We explicitly set avatar_url to null in user_metadata to avoid
      // cookie size explosion (502 Bad Gateway). Avatars are stored in public.profiles.
      await supabase.auth.updateUser({
        data: {
          full_name: fullName || '',
          phone: phone || '',
          avatar_url: null,
        }
      })

      revalidatePath('/dashboard')
      return NextResponse.json({ success: true })
    }

    if (action === 'update-email') {
      const { email } = body
      if (!email) {
        return NextResponse.json({ error: 'Email address is required.' }, { status: 400 })
      }

      const { error } = await supabase.auth.updateUser({ email })

      if (error) {
        console.error('Email update error:', error.message)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      // Sync to database profile record
      await supabase
        .from('profiles')
        .update({ email })
        .eq('id', user.id)

      revalidatePath('/dashboard')
      return NextResponse.json({ success: true })
    }

    if (action === 'change-password') {
      const { existingPassword, newPassword, confirmPassword } = body

      if (!existingPassword || !newPassword || !confirmPassword) {
        return NextResponse.json({ error: 'All password fields are required.' }, { status: 400 })
      }

      if (newPassword !== confirmPassword) {
        return NextResponse.json({ error: 'New password and confirm password do not match.' }, { status: 400 })
      }

      // Verify existing password via temporary sign in check
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email || '',
        password: existingPassword,
      })

      if (signInError) {
        return NextResponse.json({ error: 'Existing password is incorrect.' }, { status: 400 })
      }

      // Update password in Supabase Auth
      const { error } = await supabase.auth.updateUser({ password: newPassword })

      if (error) {
        console.error('Password update error:', error.message)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ success: true })
    }

    if (action === 'send-reset-email') {
      const host = request.headers.get('host') || 'localhost:3000'
      const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
      const baseHost = isLocal ? `http://${host}` : 'https://vital-voyager-github.webflow.io'
      const redirectTo = `${baseHost}/app/auth/callback?next=/app/reset-password`

      const { error } = await supabase.auth.resetPasswordForEmail(user.email || '', {
        redirectTo,
      })

      if (error) {
        console.error('Password reset request error:', error.message)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Invalid action parameter' }, { status: 400 })
  } catch (error: any) {
    console.error('[Profile API] Server error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
