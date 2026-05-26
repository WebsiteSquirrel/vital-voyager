'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

/**
 * Handles user signup using Supabase SSR server client
 */
export async function signup(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('fullName') as string
  const subscriptionOption = formData.get('subscriptionOption') as string

  if (!email || !password) {
    return { error: 'Email and password are required.' }
  }

  // Resolve the siteUrl dynamically.
  // In development, we use the local request host dynamically.
  // In production, we explicitly use the Webflow domain to avoid localhost redirects in verification emails.
  const headersList = await headers()
  const host = headersList.get('host')
  const isLocal = host?.startsWith('localhost') || host?.startsWith('127.0.0.1') || process.env.NODE_ENV === 'development'
  const siteUrl = isLocal ? `http://${host || 'localhost:3000'}` : 'https://vital-voyager-github.webflow.io'

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Exchange code via our secure backend callback route
      emailRedirectTo: `${siteUrl}/app/auth/callback`,
      data: {
        full_name: fullName || '',
        subscription_tier: subscriptionOption || 'explorer',
      }
    },
  })

  if (error) {
    console.error('Signup error:', error.message)
    return { error: error.message }
  }

  redirect('/signup/verify')
}

/**
 * Handles user login using Supabase SSR server client
 */
export async function login(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required.' }
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    console.error('Login error:', error.message)
    return { error: error.message }
  }

  redirect('/dashboard')
}

/**
 * Handles user logout/signout and clears session cookies
 */
export async function signout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

/**
 * Updates the user's travel profile in the database and metadata session.
 */
export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in to update your profile.' }
  }

  const fullName = formData.get('fullName') as string
  const phone = formData.get('phone') as string
  const emergencyContactName = formData.get('emergencyContactName') as string
  const emergencyContactPhone = formData.get('emergencyContactPhone') as string

  // Update profiles table in public database
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName || '',
      phone: phone || '',
      emergency_contact_name: emergencyContactName || '',
      emergency_contact_phone: emergencyContactPhone || '',
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) {
    console.error('Database profile update error:', error.message)
    return { error: error.message }
  }

  // Also sync to auth metadata so user session stays fresh
  await supabase.auth.updateUser({
    data: {
      full_name: fullName || '',
      phone: phone || '',
    }
  })

  // Trigger server-side revalidation of the dashboard layout
  revalidatePath('/dashboard')

  return { success: true }
}

