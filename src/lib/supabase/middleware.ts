import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  // Create an initial response
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Avoid using supabase.auth.getSession() here.
  // Using getUser() is security-hardened as it fetches the user object 
  // from Supabase to verify the session JWT is actually valid.
  await supabase.auth.getUser()

  return supabaseResponse
}
