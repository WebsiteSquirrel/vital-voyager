'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function ProfileBinder() {
  const pathname = usePathname()
  const [profile, setProfile] = useState<any>(null)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const supabase = createClient()
    
    // Load session and profile data
    async function loadProfile() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUser(session.user)
          
          // Get public profile data
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
            
          if (profileData) {
            setProfile(profileData)
          }
        } else {
          setUser(null)
          setProfile(null)
        }
      } catch (err) {
        console.error('[ProfileBinder] Error loading session/profile:', err)
      }
    }

    loadProfile()

    // Listen for auth state changes (e.g. login, signout, profile edits)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user)
        loadProfile()
      } else {
        setUser(null)
        setProfile(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    // Helper function to bind a profile field to matching DOM elements
    function bindField(
      selector: string,
      getValue: (p: any, u: any) => string | null,
      isImage: boolean = false
    ) {
      const elements = document.querySelectorAll(selector)
      if (elements.length === 0) return

      const value = getValue(profile, user)
      if (!value) return

      elements.forEach((el: any) => {
        if (isImage) {
          if (el.tagName.toLowerCase() === 'img') {
            el.setAttribute('src', value)
          } else {
            // Check if there is an image inside
            const innerImg = el.querySelector('img')
            if (innerImg) {
              innerImg.setAttribute('src', value)
            } else {
              // Set background image
              el.style.backgroundImage = `url(${value})`
              el.style.backgroundSize = 'cover'
              el.style.backgroundPosition = 'center'
              
              // Hide placeholder content elements (like SVGs or fallback icons)
              Array.from(el.children).forEach((child: any) => {
                child.style.display = 'none'
              })
            }
          }
        } else {
          el.textContent = value
        }
      })
    }

    // Execute bindings
    const runBindings = () => {
      // 1. Bind Name
      bindField(
        '[data-user-name], [data-user-field="name"], [data-user-field="fullName"]',
        (p, u) => p?.full_name || u?.user_metadata?.full_name || u?.email || ''
      )

      // 2. Bind Email
      bindField(
        '[data-user-email], [data-user-field="email"]',
        (p, u) => p?.email || u?.email || ''
      )

      // 3. Bind Tier
      bindField(
        '[data-user-tier], [data-user-field="tier"]',
        (p) => p?.subscription_tier ? p.subscription_tier.toUpperCase() : 'EXPLORER'
      )

      // 4. Bind Phone
      bindField(
        '[data-user-phone], [data-user-field="phone"]',
        (p) => p?.phone || ''
      )

      // 5. Bind Avatar
      bindField(
        '[data-user-avatar], [data-user-field="avatar"], [data-user-field="image"], [data-user-field="avatarUrl"]',
        (p) => p?.avatar_url || '',
        true
      )
    }

    // Run immediately
    runBindings()

    // Run with a short delay to account for Next.js routing/DevLink component rendering
    const timer1 = setTimeout(runBindings, 100)
    const timer2 = setTimeout(runBindings, 500)
    const timer3 = setTimeout(runBindings, 1500)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
    }
  }, [pathname, profile, user])

  return null
}
