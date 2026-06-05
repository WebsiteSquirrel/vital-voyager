'use server'

import { createClient as createCookieClient } from '@/lib/supabase/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

// Helper to create service-role admin client that bypasses RLS
function createServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Supabase administrative service role credentials missing!')
  }
  
  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    }
  })
}

// Security Gate to ensure the calling session is an authorized Admin
async function checkAdminAuthorization() {
  const cookieClient = await createCookieClient()
  const { data: { user } } = await cookieClient.auth.getUser()
  
  if (!user) {
    throw new Error('Authentication coordinates required.')
  }
  
  const { data: profile, error } = await cookieClient
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()
    
  if (error || !profile?.is_admin) {
    throw new Error('Unauthorized: Administrative access mandatory.')
  }
  
  return { callerId: user.id }
}

export async function updateUserTier(targetUserId: string, newTier: string) {
  try {
    await checkAdminAuthorization()
    
    const adminClient = createServiceRoleClient()
    const resolvedTier = newTier.toLowerCase()
    
    // 1. Update public.profiles table
    const { error: dbError } = await adminClient
      .from('profiles')
      .update({ 
        subscription_tier: resolvedTier,
        updated_at: new Date().toISOString()
      })
      .eq('id', targetUserId)
      
    if (dbError) {
      return { success: false, error: dbError.message }
    }
    
    // 2. Update auth.users metadata for self-healing session fallback
    const { error: authError } = await adminClient.auth.admin.updateUserById(targetUserId, {
      user_metadata: { 
        subscription_tier: resolvedTier,
        intended_tier: resolvedTier 
      }
    })
    
    if (authError) {
      console.warn('[Admin Override] Profile database tier updated, but auth metadata sync failed:', authError.message)
    }
    
    revalidatePath('/dashboard')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Server Action Failure' }
  }
}

export async function resetUserPreviews(targetUserId: string) {
  try {
    await checkAdminAuthorization()
    
    const adminClient = createServiceRoleClient()
    
    // Delete all destination previews logged in the current calendar month for this user
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)
    const startOfMonthISO = startOfMonth.toISOString()
    
    const { error: deleteError } = await adminClient
      .from('destination_previews')
      .delete()
      .eq('user_id', targetUserId)
      .gte('viewed_at', startOfMonthISO)
      
    if (deleteError) {
      return { success: false, error: deleteError.message }
    }
    
    revalidatePath('/dashboard')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Server Action Failure' }
  }
}
