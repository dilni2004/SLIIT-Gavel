// Forwards a request from the Cloudflare Pages site to the Node.js API on Render.
//
// Why a proxy: the browser only ever talks to the Pages domain, so the API's
// session cookies are first-party (same origin) and no CORS is needed (plan §2.2).
// Used by web/functions/api/[[path]].ts and web/functions/healthz.ts.

export interface ProxyEnv {
  /** e.g. https://sliit-gavel-api.onrender.com (no trailing slash needed). Set in Cloudflare Pages settings. */
  API_ORIGIN?: string
  /** Shared secret; must equal PROXY_SECRET on Render. Set as an encrypted variable in Cloudflare Pages. */
  PROXY_SECRET?: string
}

// Headers a client must never be able to set itself: the API trusts them only from us.
const TRUSTED_HEADERS = ['x-proxy-secret', 'x-client-ip']

export async function forwardToApi(
  request: Request,
  env: ProxyEnv,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  if (!env.API_ORIGIN || !env.PROXY_SECRET) {
    return problem(500, 'Proxy not configured', 'API_ORIGIN and PROXY_SECRET must be set in Cloudflare Pages.')
  }

  const incoming = new URL(request.url)
  const target = new URL(incoming.pathname + incoming.search, env.API_ORIGIN)

  const headers = new Headers(request.headers)
  headers.delete('host')
  for (const name of TRUSTED_HEADERS) headers.delete(name)
  headers.set('X-Proxy-Secret', env.PROXY_SECRET)
  const clientIP = request.headers.get('CF-Connecting-IP') // set by Cloudflare, can't be spoofed by the client
  if (clientIP) headers.set('X-Client-IP', clientIP)
  headers.set('X-Forwarded-Host', incoming.host)
  headers.set('X-Forwarded-Proto', incoming.protocol.replace(':', ''))

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'

  try {
    const response = await fetchImpl(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: 'manual', // pass redirects (and their cookies) to the browser untouched
    })
    // Copy status, headers (including Set-Cookie) and body back to the browser.
    return new Response(response.body, response)
  } catch {
    // Render's free instance may be waking up (~1 min) or down.
    return problem(502, 'API unreachable', 'The server is starting up or unavailable. Please try again in a minute.')
  }
}

function problem(status: number, title: string, detail: string): Response {
  return new Response(JSON.stringify({ type: 'about:blank', title, status, detail }), {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}
