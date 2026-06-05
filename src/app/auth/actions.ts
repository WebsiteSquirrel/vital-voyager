'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import Stripe from 'stripe'

// Initialize Stripe safely using environment variables
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_to_prevent_build_crashes'
const stripe = new Stripe(stripeSecretKey, {
  // @ts-ignore
  apiVersion: '2023-10-16', // Standard stable Stripe API version
  httpClient: Stripe.createFetchHttpClient(),
})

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

  // Hardcode siteUrl to the production Webflow URL as requested to ensure verification emails
  // always contain the production domain instead of localhost redirects.
  const siteUrl = 'https://vital-voyager-github.webflow.io'

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Exchange code via our secure backend callback route
      emailRedirectTo: `${siteUrl}/app/auth/callback`,
      data: {
        full_name: fullName || '',
        subscription_tier: 'explorer', // All registered accounts start on Free (Explorer) until checkout succeeds
        intended_tier: subscriptionOption || 'explorer', // Save their initial purchase intent
      }
    },
  })

  if (error) {
    console.error('Signup error:', error.message)
    return { error: error.message }
  }

  const headersList = await headers()
  const host = headersList.get('host') || 'localhost:3000'
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
  const baseHost = isLocal ? `http://${host}` : 'https://vital-voyager-github.webflow.io'
  const basePath = '/app'

  if (data.session) {
    redirect(`${baseHost}${basePath}/dashboard`)
  } else {
    redirect(`${baseHost}${basePath}/signup/verify`)
  }
}

/**
 * Resends the verification email to the user
 */
export async function resendVerificationEmail(email: string) {
  const supabase = await createClient()
  const siteUrl = 'https://vital-voyager-github.webflow.io'

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: {
      emailRedirectTo: `${siteUrl}/app/auth/callback`,
    },
  })

  if (error) {
    console.error('Resend verification error:', error.message)
    return { error: error.message }
  }

  return { success: true }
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

  const headersList = await headers()
  const host = headersList.get('host') || 'localhost:3000'
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
  const baseHost = isLocal ? `http://${host}` : 'https://vital-voyager-github.webflow.io'
  const basePath = '/app'
  redirect(`${baseHost}${basePath}/dashboard`)
}

/**
 * Handles user logout/signout and clears session cookies
 */
export async function signout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  
  const headersList = await headers()
  const host = headersList.get('host') || 'localhost:3000'
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
  const baseHost = isLocal ? `http://${host}` : 'https://vital-voyager-github.webflow.io'
  const basePath = '/app'
  redirect(`${baseHost}${basePath}/login`)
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
  const avatarUrl = formData.get('avatarUrl') as string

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
    return { error: error.message }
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

  // Trigger server-side revalidation of the dashboard layout
  revalidatePath('/dashboard')

  return { success: true }
}

/**
 * Initiates an email update in Supabase Auth and updates public database
 */
export async function updateEmail(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in to update your email.' }
  }

  const email = formData.get('email') as string
  if (!email) {
    return { error: 'Email address is required.' }
  }

  const { error } = await supabase.auth.updateUser({ email })

  if (error) {
    console.error('Email update error:', error.message)
    return { error: error.message }
  }

  // Sync to database profile record
  await supabase
    .from('profiles')
    .update({ email })
    .eq('id', user.id)

  revalidatePath('/dashboard')
  return { success: true }
}

/**
 * Re-authenticates the user with their existing password, and updates it with the new password
 */
export async function changePassword(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in to change your password.' }
  }

  const existingPassword = formData.get('existingPassword') as string
  const newPassword = formData.get('newPassword') as string
  const confirmPassword = formData.get('confirmPassword') as string

  if (!existingPassword || !newPassword || !confirmPassword) {
    return { error: 'All password fields are required.' }
  }

  if (newPassword !== confirmPassword) {
    return { error: 'New password and confirm password do not match.' }
  }

  // Verify existing password via temporary sign in check
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email || '',
    password: existingPassword,
  })

  if (signInError) {
    return { error: 'Existing password is incorrect.' }
  }

  // Update password in Supabase Auth
  const { error } = await supabase.auth.updateUser({ password: newPassword })

  if (error) {
    console.error('Password update error:', error.message)
    return { error: error.message }
  }

  return { success: true }
}

/**
 * Initiates a password reset email request via Supabase Auth
 */
export async function forgotPassword(formData: FormData) {
  const email = formData.get('email') as string

  if (!email) {
    return { error: 'Email address is required.' }
  }

  const supabase = await createClient()
  
  // Resolve base host based on incoming headers to support local/webflow redirects
  const headersList = await headers()
  const host = headersList.get('host') || 'localhost:3000'
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
  const baseHost = isLocal ? `http://${host}` : 'https://vital-voyager-github.webflow.io'
  
  const redirectTo = `${baseHost}/app/auth/callback?next=/app/reset-password`

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  })

  if (error) {
    console.error('Forgot password error:', error.message)
    return { error: error.message }
  }

  return { success: true }
}

/**
 * Updates the password for the current authenticated user session
 */
export async function resetPassword(formData: FormData) {
  const password = formData.get('password') as string
  const confirmPassword = formData.get('confirmPassword') as string

  if (!password || !confirmPassword) {
    return { error: 'Both password fields are required.' }
  }

  if (password !== confirmPassword) {
    return { error: 'Passwords do not match.' }
  }

  const supabase = await createClient()

  // Ensure user is authenticated before changing password
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized: Authentication session required.' }
  }

  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    console.error('Password reset update error:', error.message)
    return { error: error.message }
  }

  return { success: true }
}

