'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

export function ProfileBinder() {
  const pathname = usePathname()
  const [profileState, setProfileState] = useState<any>(null)

  // 1. Try to load cached profile from localStorage immediately on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem('vv_profile_cache')
      if (cached) {
        setProfileState(JSON.parse(cached))
      }
    } catch {
      console.warn('[ProfileBinder] Failed to load cached profile')
    }
  }, [])

  // 2. Clear cache on login/signup pages to prevent residual guest states, and terminate reset sessions if user leaves the reset page
  useEffect(() => {
    if (pathname === '/login' || pathname === '/signup') {
      try {
        localStorage.removeItem('vv_profile_cache')
      } catch {}
      setProfileState({ authenticated: false })
    }

    if (pathname !== '/reset-password') {
      try {
        if (localStorage.getItem('vv_reset_active') === 'true') {
          localStorage.removeItem('vv_reset_active')
          localStorage.removeItem('vv_reset_unloaded')
          localStorage.removeItem('vv_profile_cache')
          window.location.href = '/app/api/auth/signout'
        }
      } catch {}
    }
  }, [pathname])

  // 3. Load session and profile data from our Next.js API in the background
  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const response = await fetch('/app/api/auth/session')
        if (response.ok) {
          const data = await response.json() as any
          if (active) {
            if (data.authenticated) {
              const newState = {
                fullName: data.fullName,
                email: data.email,
                tier: data.tier,
                avatarUrl: data.avatarUrl,
                phone: data.phone,
                authenticated: true
              }
              setProfileState(newState)
              try {
                localStorage.setItem('vv_profile_cache', JSON.stringify(newState))
              } catch {}
            } else {
              setProfileState({ authenticated: false })
              try {
                localStorage.removeItem('vv_profile_cache')
              } catch {}
            }
          }
        } else {
          if (active) {
            setProfileState({ authenticated: false })
            try {
              localStorage.removeItem('vv_profile_cache')
            } catch {}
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

  // 4. Perform dynamic data binding & authentication gating resolution
  useEffect(() => {
    // Wait until auth state is actually known before touching the DOM.
    // profileState===null means neither cache nor API has resolved yet.
    // Running with null would wrongly treat everyone as a guest and flash the guest button.
    if (profileState === null) return

    const state = profileState

    // Helper function to bind a profile field to matching DOM elements
    function bindField(
      selector: string,
      getValue: (state: any) => string | null,
      isImage: boolean = false
    ) {
      const elements = document.querySelectorAll(selector)
      if (elements.length === 0) return

      const value = getValue(state)
      if (!value) return

      elements.forEach((el: any) => {
        if (isImage) {
          // Crossfade helper: hides placeholder instantly, preloads real image in
          // memory, then swaps src and fades in once ready — zero placeholder flash.
          const applyAvatar = (imgEl: any) => {
            if (imgEl.getAttribute('data-avatar-loaded') === value) return // already set
            imgEl.setAttribute('data-avatar-loaded', value)
            imgEl.style.opacity = '0'
            imgEl.style.transition = 'opacity 0.3s ease'
            const preload = new window.Image()
            preload.onload = () => {
              imgEl.src = value
              requestAnimationFrame(() => { imgEl.style.opacity = '1' })
            }
            preload.onerror = () => {
              imgEl.src = value
              imgEl.style.opacity = '1'
            }
            preload.src = value
          }

          if (el.tagName.toLowerCase() === 'img') {
            applyAvatar(el)
          } else {
            const innerImg = el.querySelector('img')
            if (innerImg) {
              applyAvatar(innerImg)
            } else {
              el.style.backgroundImage = `url(${value})`
              el.style.backgroundSize = 'cover'
              el.style.backgroundPosition = 'center'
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

    // Execute bindings and show/hide data-auth elements
    const runBindings = () => {
      // Bind Name
      bindField(
        '[data-user-name], [data-user-field="name"], [data-user-field="fullName"]',
        s => s.fullName
      )

      // Bind Email
      bindField(
        '[data-user-email], [data-user-field="email"]',
        s => s.email
      )

      // Bind Tier
      bindField(
        '[data-user-tier], [data-user-field="tier"]',
        s => s.tier ? s.tier.toUpperCase() : 'EXPLORER'
      )

      // Bind Phone
      bindField(
        '[data-user-phone], [data-user-field="phone"]',
        s => s.phone
      )

      // Bind Avatar
      bindField(
        '[data-user-avatar], [data-user-field="avatar"], [data-user-field="image"], [data-user-field="avatarUrl"]',
        s => s.avatarUrl,
        true
      )

      // Resolve Auth Gating (data-auth="guest" vs data-auth="authenticated" vs data-auth="logout")
      const isAuthenticated = !!state.authenticated

      // Smooth show — idempotent: only animates the FIRST time an element becomes visible
      function showElement(el: any) {
        const currentState = el.getAttribute('data-auth-state')
        if (currentState === 'visible') return // already shown — skip to prevent re-blink

        el.setAttribute('data-auth-state', 'visible')
        el.classList.remove('auth-visible')
        el.classList.add('auth-resolved')
        // Double rAF: frame 1 = element in layout at opacity:0, frame 2 = CSS transition fires
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.classList.add('auth-visible')
          })
        })
      }

      // Smooth hide — idempotent: only hides if currently visible
      function hideElement(el: any) {
        const currentState = el.getAttribute('data-auth-state')
        if (currentState === 'hidden' || !currentState) return // already hidden — skip

        el.setAttribute('data-auth-state', 'hidden')
        el.classList.remove('auth-visible')
        const onEnd = () => {
          el.classList.remove('auth-resolved')
          el.removeEventListener('transitionend', onEnd)
        }
        el.addEventListener('transitionend', onEnd)
        setTimeout(() => {
          el.classList.remove('auth-resolved')
          el.removeEventListener('transitionend', onEnd)
        }, 400)
      }

      const authElements = document.querySelectorAll('[data-auth]')
      authElements.forEach((el: any) => {
        const action = el.getAttribute('data-auth')
        if (action === 'guest') {
          if (!isAuthenticated) {
            showElement(el)
          } else {
            hideElement(el)
          }
        } else if (action === 'authenticated' || action === 'logout') {
          if (isAuthenticated) {
            showElement(el)
          } else {
            hideElement(el)
          }
          if (action === 'logout') {
            if (el.tagName.toLowerCase() === 'a') {
              el.setAttribute('href', '/app/api/auth/signout')
            }
            if (!el.hasAttribute('data-logout-bound')) {
              el.setAttribute('data-logout-bound', 'true')
              el.addEventListener('click', () => {
                try {
                  localStorage.removeItem('vv_profile_cache')
                } catch {}
                if (el.tagName.toLowerCase() !== 'a') {
                  window.location.href = '/app/api/auth/signout'
                }
              })
            }
          }
        }
      })
    }

    // Run immediately on mount
    runBindings()

    // Run once after a short delay to catch DevLink/Next.js components that render slightly later
    const timer1 = setTimeout(runBindings, 150)

    // MutationObserver: re-run bindings if new data-auth elements are injected into the DOM
    // (e.g. Navbar renders after initial paint). This replaces the 500ms + 1500ms timers.
    const observer = new MutationObserver(() => {
      runBindings()
    })
    observer.observe(document.body, { childList: true, subtree: true })

    // Disconnect observer after 3s — by then all components are guaranteed rendered
    const stopObserver = setTimeout(() => observer.disconnect(), 3000)

    return () => {
      clearTimeout(timer1)
      clearTimeout(stopObserver)
      observer.disconnect()
    }
  }, [pathname, profileState])

  return null
}
