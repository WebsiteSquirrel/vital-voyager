'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

export function ProfileBinder() {
  const pathname = usePathname()
  const [profileState, setProfileState] = useState<any>(null)

  useEffect(() => {
    let active = true

    // Load session and profile data from our Next.js API
    async function loadProfile() {
      try {
        const response = await fetch('/app/api/auth/session')
        if (response.ok) {
          const data = await response.json() as any
          if (active) {
            if (data.authenticated) {
              setProfileState({
                fullName: data.fullName,
                email: data.email,
                tier: data.tier,
                avatarUrl: data.avatarUrl,
                phone: data.phone
              })
            } else {
              setProfileState(null)
            }
          }
        }
      } catch (err) {
        console.error('[ProfileBinder] Error loading session/profile:', err)
      }
    }

    loadProfile()

    // Re-fetch on window focus to keep navbar and page bindings perfectly synced
    window.addEventListener('focus', loadProfile)
    
    // Fallback periodic refresh
    const interval = setInterval(loadProfile, 10000)

    return () => {
      active = false
      window.removeEventListener('focus', loadProfile)
      clearInterval(interval)
    }
  }, [pathname])

  useEffect(() => {
    if (!profileState) return

    // Helper function to bind a profile field to matching DOM elements
    function bindField(
      selector: string,
      getValue: (state: any) => string | null,
      isImage: boolean = false
    ) {
      const elements = document.querySelectorAll(selector)
      if (elements.length === 0) return

      const value = getValue(profileState)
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
        state => state.fullName
      )

      // 2. Bind Email
      bindField(
        '[data-user-email], [data-user-field="email"]',
        state => state.email
      )

      // 3. Bind Tier
      bindField(
        '[data-user-tier], [data-user-field="tier"]',
        state => state.tier ? state.tier.toUpperCase() : 'EXPLORER'
      )

      // 4. Bind Phone
      bindField(
        '[data-user-phone], [data-user-field="phone"]',
        state => state.phone
      )

      // 5. Bind Avatar
      bindField(
        '[data-user-avatar], [data-user-field="avatar"], [data-user-field="image"], [data-user-field="avatarUrl"]',
        state => state.avatarUrl,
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
  }, [pathname, profileState])

  return null
}
