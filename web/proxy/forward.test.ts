// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { forwardToApi } from './forward'

const env = { API_ORIGIN: 'https://api.example.onrender.com', PROXY_SECRET: 'proxy-secret-value' }

function okFetch() {
  return vi.fn<typeof fetch>().mockResolvedValue(
    new Response('{"ok":true}', { status: 201, headers: { 'Set-Cookie': 'session=abc; HttpOnly; Secure' } }),
  )
}

describe('forwardToApi', () => {
  it('forwards path, query, method and body to the API origin', async () => {
    const fetchMock = okFetch()
    const req = new Request('https://gavel.pages.dev/api/v1/members?cursor=x', {
      method: 'POST',
      body: '{"name":"Kasun"}',
      headers: { 'Content-Type': 'application/json' },
    })

    await forwardToApi(req, env, fetchMock)

    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toBe('https://api.example.onrender.com/api/v1/members?cursor=x')
    expect(init?.method).toBe('POST')
    expect(new TextDecoder().decode(init?.body as ArrayBuffer)).toBe('{"name":"Kasun"}')
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json')
  })

  it('adds the proxy secret and the real client IP, ignoring spoofed values', async () => {
    const fetchMock = okFetch()
    const req = new Request('https://gavel.pages.dev/api/v1/ping', {
      headers: { 'CF-Connecting-IP': '203.0.113.9', 'X-Client-IP': '6.6.6.6', 'X-Proxy-Secret': 'attacker' },
    })

    await forwardToApi(req, env, fetchMock)

    const headers = new Headers(fetchMock.mock.calls[0][1]?.headers)
    expect(headers.get('X-Proxy-Secret')).toBe('proxy-secret-value')
    expect(headers.get('X-Client-IP')).toBe('203.0.113.9')
    expect(headers.get('X-Forwarded-Host')).toBe('gavel.pages.dev')
  })

  it('drops a spoofed client IP when Cloudflare provides none', async () => {
    const fetchMock = okFetch()
    await forwardToApi(new Request('https://gavel.pages.dev/api/v1/ping', { headers: { 'X-Client-IP': '6.6.6.6' } }), env, fetchMock)

    expect(new Headers(fetchMock.mock.calls[0][1]?.headers).has('X-Client-IP')).toBe(false)
  })

  it('passes status and Set-Cookie back to the browser', async () => {
    const res = await forwardToApi(new Request('https://gavel.pages.dev/api/v1/login', { method: 'POST' }), env, okFetch())

    expect(res.status).toBe(201)
    expect(res.headers.get('Set-Cookie')).toContain('session=abc')
  })

  it('returns 502 problem+json when the API is unreachable', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('connect failed'))
    const res = await forwardToApi(new Request('https://gavel.pages.dev/api/v1/ping'), env, fetchMock)

    expect(res.status).toBe(502)
    expect(res.headers.get('Content-Type')).toBe('application/problem+json')
  })

  it('returns 500 when the proxy is not configured', async () => {
    const fetchMock = okFetch()
    const res = await forwardToApi(new Request('https://gavel.pages.dev/api/v1/ping'), {}, fetchMock)

    expect(res.status).toBe(500)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
