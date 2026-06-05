import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Strict allowlist of approved domains for redirect verification
const APPROVED_DOMAINS = [
  'vital-voyager-github.webflow.io',
  'bde109d2-dc8d-4f81-b51b-7b6f8322770c.wf-app-prod.cosmic.webflow.services',
]

function isApprovedDomain(url: URL, requestHost: string | null): boolean {
  const hostname = url.hostname.toLowerCase()
  
  // Allow local development domains
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return true
  }

  // Allow domains explicitly listed in the allowlist
  if (APPROVED_DOMAINS.includes(hostname)) {
    return true
  }

  // Allow the request host domain (e.g. if we are hosted under another public domain)
  if (requestHost) {
    const requestHostname = requestHost.split(':')[0].toLowerCase()
    if (hostname === requestHostname) {
      return true
    }
  }

  return false
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  
  // Route to redirect to after successful verification
  let next = searchParams.get('next') ?? '/dashboard'
  
  // Ensure the target path starts with /app since it is our app container basePath
  let redirectPath = next
  if (!redirectPath.startsWith('http://') && !redirectPath.startsWith('https://')) {
    if (!redirectPath.startsWith('/app/') && redirectPath !== '/app') {
      const cleanPath = redirectPath.startsWith('/') ? redirectPath : '/' + redirectPath
      redirectPath = `/app${cleanPath}`
    }
  }

  if (code) {
    const supabase = await createClient()
    
    // Exchange the verification code for a secure cookie session
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host')
      const isLocalEnv = process.env.NODE_ENV === 'development'
      
      // Standardize the next parameter: if it's an absolute URL, parse it; otherwise treat it as a relative path
      let redirectUrl: URL
      try {
        if (redirectPath.startsWith('http://') || redirectPath.startsWith('https://')) {
          redirectUrl = new URL(redirectPath)
        } else {
          // If next is a relative path, resolve it against the target host
          const baseHost = isLocalEnv ? origin : (forwardedHost ? `https://${forwardedHost}` : origin)
          // Clean up double slashes to prevent schema-relative malicious paths
          const cleanPath = redirectPath.replace(/^[/\\]+/, '/')
          redirectUrl = new URL(cleanPath, baseHost)
        }
      } catch (e) {
        const baseHost = isLocalEnv ? origin : (forwardedHost ? `https://${forwardedHost}` : origin)
        redirectUrl = new URL('/app/dashboard', baseHost)
      }

      // Check if redirectUrl points to an approved domain
      if (isApprovedDomain(redirectUrl, request.headers.get('host'))) {
        return new NextResponse(null, {
          status: 307,
          headers: {
            Location: redirectUrl.toString(),
          },
        })
      }

      // If the domain is untrusted, render a secure exit warning screen
      const targetUrlStr = redirectUrl.toString()
      const targetDomain = redirectUrl.hostname
      
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Security Alert: Leaving Vital Voyager</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-color: #0b0d19;
      --card-bg: rgba(22, 28, 45, 0.45);
      --card-border: rgba(212, 175, 55, 0.15);
      --gold: #d4af37;
      --gold-hover: #bfa030;
      --gold-glow: rgba(212, 175, 55, 0.2);
      --text-main: #f3f4f6;
      --text-muted: #9ca3af;
      --danger: #ef4444;
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      background-color: var(--bg-color);
      color: var(--text-main);
      font-family: 'Outfit', sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      overflow-x: hidden;
      position: relative;
    }

    /* Ambient background glow effects */
    body::before {
      content: '';
      position: absolute;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(212, 175, 55, 0.08) 0%, transparent 70%);
      top: -100px;
      right: -100px;
      z-index: 0;
      pointer-events: none;
    }

    body::after {
      content: '';
      position: absolute;
      width: 500px;
      height: 500px;
      background: radial-gradient(circle, rgba(239, 68, 68, 0.05) 0%, transparent 70%);
      bottom: -150px;
      left: -150px;
      z-index: 0;
      pointer-events: none;
    }
    
    .card {
      background: var(--card-bg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid var(--card-border);
      border-radius: 24px;
      padding: 48px;
      max-width: 560px;
      width: 100%;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
      z-index: 10;
      text-align: center;
      transform: translateY(0);
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .icon-wrapper {
      width: 80px;
      height: 80px;
      background: rgba(239, 68, 68, 0.1);
      border: 2px solid rgba(239, 68, 68, 0.3);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 32px auto;
      color: var(--danger);
      animation: pulse 2s infinite ease-in-out;
    }

    @keyframes pulse {
      0%, 100% {
        transform: scale(1);
        box-shadow: 0 0 0 rgba(239, 68, 68, 0);
      }
      50% {
        transform: scale(1.05);
        box-shadow: 0 0 15px rgba(239, 68, 68, 0.3);
      }
    }

    .icon-wrapper svg {
      width: 40px;
      height: 40px;
    }
    
    h1 {
      font-family: 'Playfair Display', serif;
      font-size: 32px;
      font-weight: 600;
      line-height: 1.2;
      margin-bottom: 16px;
      color: #ffffff;
      letter-spacing: -0.01em;
    }
    
    .subtitle {
      font-size: 16px;
      line-height: 1.6;
      color: var(--text-muted);
      margin-bottom: 32px;
    }
    
    .destination {
      background: rgba(11, 13, 25, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 16px 24px;
      margin-bottom: 32px;
      word-break: break-all;
    }
    
    .destination-label {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--gold);
      margin-bottom: 8px;
      font-weight: 600;
    }
    
    .destination-url {
      font-family: monospace;
      font-size: 15px;
      color: #ffffff;
      background: rgba(255, 255, 255, 0.05);
      padding: 8px 12px;
      border-radius: 8px;
      display: inline-block;
      max-width: 100%;
      overflow-x: auto;
      margin-top: 4px;
    }
    
    .warning-box {
      font-size: 13px;
      line-height: 1.5;
      color: #fca5a5;
      background: rgba(239, 68, 68, 0.05);
      border-left: 3px solid var(--danger);
      padding: 12px 16px;
      text-align: left;
      border-radius: 0 12px 12px 0;
      margin-bottom: 36px;
    }
    
    .btn-group {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    @media (min-width: 480px) {
      .btn-group {
        flex-direction: row-reverse;
      }
      .btn {
        flex: 1;
      }
    }
    
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 14px 28px;
      font-size: 15px;
      font-weight: 600;
      border-radius: 12px;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    
    .btn-primary {
      background: var(--gold);
      color: #0b0d19;
      border: 1px solid var(--gold);
      box-shadow: 0 4px 14px var(--gold-glow);
    }
    
    .btn-primary:hover {
      background: var(--gold-hover);
      border-color: var(--gold-hover);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(212, 175, 55, 0.3);
    }

    .btn-primary:active {
      transform: translateY(0);
    }
    
    .btn-secondary {
      background: transparent;
      color: var(--text-main);
      border: 1px solid rgba(255, 255, 255, 0.15);
    }
    
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.3);
      transform: translateY(-2px);
    }

    .btn-secondary:active {
      transform: translateY(0);
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon-wrapper">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
      </svg>
    </div>
    
    <h1>Security Alert</h1>
    <p class="subtitle">You are leaving Vital Voyager and being redirected to an external untrusted domain.</p>
    
    <div class="destination">
      <div class="destination-label">Target Destination</div>
      <div class="destination-url">\${targetDomain}</div>
    </div>
    
    <div class="warning-box">
      <strong>Notice:</strong> We cannot guarantee the authenticity or security of external websites. Proceed only if you recognize and trust this domain.
    </div>
    
    <div class="btn-group">
      <a href="\${targetUrlStr}" class="btn btn-primary">Accept & Continue</a>
      <a href="/app/dashboard" class="btn btn-secondary">Deny & Return</a>
    </div>
  </div>
</body>
</html>`

      return new NextResponse(html, {
        headers: { 'Content-Type': 'text/html' }
      })
    }
  }

  // Redirect to an error page if verification fails
  const host = request.headers.get('host') || ''
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
  const baseHost = isLocal ? `http://${host}` : 'https://vital-voyager-github.webflow.io'
  return NextResponse.redirect(`${baseHost}/app/auth/auth-code-error`)
}
