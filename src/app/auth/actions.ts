'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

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

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Exchange code via our secure backend callback route
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/app/auth/callback`,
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

