import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  // Create an initial response
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // If environment variables are missing during edge routing, log a warning 
  // and skip session checks to prevent fatal server crashes on static loads.
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase environment variables are missing in Middleware!')
    return supabaseResponse
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // Update cookies on the request for downstream routing
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          
          // Update cookies on the response so the browser gets the fresh cookies
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => {
            // Harden cookie options to enforce SameSite=Lax (the secure minimum requirement)
            // if SameSite is unset or set to 'None' ('none').
            const secureOptions = {
              ...options,
              sameSite: (options?.sameSite === 'none' || !options?.sameSite) ? 'lax' as const : options.sameSite,
            }
            supabaseResponse.cookies.set(name, value, secureOptions)
          })
        },
      },
    }
  )


  // IMPORTANT: Avoid using supabase.auth.getSession() here.
  // Using getUser() is security-hardened as it fetches the user object 
  // from Supabase to verify the session JWT is actually valid.
  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  // If traveler is already logged in and attempts to access guest pages (/login or /signup),
  // redirect them instantly to the secure dashboard.
  if (user && (path === '/login' || path === '/signup')) {
    const basePath = request.nextUrl.basePath || ''
    const forwardedHost = request.headers.get('x-forwarded-host')
    const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'
    if (forwardedHost) {
      return NextResponse.redirect(`${forwardedProto}://${forwardedHost}${basePath}/dashboard`)
    }
    return NextResponse.redirect(new URL(`${basePath}/dashboard`, request.url))
  }

  return supabaseResponse
}
