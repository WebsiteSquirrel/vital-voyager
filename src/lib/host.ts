/**
 * Extracts the real client-facing host name from request or response headers,
 * prioritizing reverse-proxy headers (like X-Forwarded-Host) set by Webflow.
 */
export function getHostFromHeaders(headers: { get: (name: string) => string | null }): string {
  const wfOriginalHost = headers.get('x-wf-original-host')
  if (wfOriginalHost) {
    return wfOriginalHost.split(',')[0].trim()
  }
  const forwardedHost = headers.get('x-forwarded-host')
  if (forwardedHost) {
    // If multiple proxies exist, take the first client-facing host
    return forwardedHost.split(',')[0].trim()
  }
  return headers.get('host') || 'localhost:3000'
}

/**
 * Resolves the client-facing base URL (including protocol) from headers.
 */
export function getBaseHost(headers: { get: (name: string) => string | null }): string {
  const host = getHostFromHeaders(headers)
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1')
  if (isLocal) {
    return `http://${host}`
  }
  const wfProto = headers.get('x-wf-forwarded-proto') || headers.get('x-forwarded-proto')
  const proto = wfProto || 'https'
  return `${proto}://${host}`
}
