import Fastify from 'fastify'
import { describe, expect, it } from 'vitest'
import { buildApp } from './app.ts'
import { HEADER_CLIENT_IP, HEADER_PROXY_SECRET, requireProxy } from './proxy.ts'

const secret = '0123456789abcdef0123456789abcdef'

/** A fake database that counts pings and optionally fails them. */
function fakeDb(error?: Error) {
  const db = {
    pings: 0,
    async ping() {
      db.pings++
      if (error) throw error
    },
  }
  return db
}

describe('GET /healthz', () => {
  it.each([
    { name: 'database up', error: undefined, wantStatus: 200, wantBody: { status: 'ok', database: 'ok' } },
    {
      name: 'database down',
      error: new Error('connection refused'),
      wantStatus: 503,
      wantBody: { status: 'degraded', database: 'unreachable' },
    },
  ])('$name', async ({ error, wantStatus, wantBody }) => {
    const app = buildApp({ db: fakeDb(error), proxySecret: '' })
    const res = await app.inject({ method: 'GET', url: '/healthz' })
    expect(res.statusCode).toBe(wantStatus)
    expect(res.json()).toEqual(wantBody)
  })
})

// /livez must never touch the database, or keep-warm pings stop Neon from sleeping.
describe('GET /livez', () => {
  it('does not ping the database', async () => {
    const db = fakeDb(new Error('database asleep'))
    const app = buildApp({ db, proxySecret: '' })
    const res = await app.inject({ method: 'GET', url: '/livez' })
    expect(res.statusCode).toBe(200)
    expect(db.pings).toBe(0)
  })
})

describe('GET /api/v1/ping', () => {
  it('is rejected without the proxy secret', async () => {
    const app = buildApp({ db: fakeDb(), proxySecret: secret })
    const res = await app.inject({ method: 'GET', url: '/api/v1/ping' })
    expect(res.statusCode).toBe(403)
    expect(res.headers['content-type']).toContain('application/problem+json')
  })

  it('works through the proxy', async () => {
    const app = buildApp({ db: fakeDb(), proxySecret: secret })
    const res = await app.inject({ method: 'GET', url: '/api/v1/ping', headers: { [HEADER_PROXY_SECRET]: secret } })
    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({ message: 'pong' })
  })
})

describe('requireProxy', () => {
  // A tiny app with one guarded route that reports what the handler sees.
  function guardedApp(configuredSecret: string) {
    const app = Fastify()
    app.decorateRequest('clientIp', '')
    app.addHook('onRequest', requireProxy(configuredSecret))
    app.get('/echo', async (request) => ({
      clientIp: request.clientIp,
      secretHeader: request.headers[HEADER_PROXY_SECRET] ?? null,
    }))
    return app
  }

  it('sets the forwarded client IP and hides the secret from handlers', async () => {
    const res = await guardedApp(secret).inject({
      method: 'GET',
      url: '/echo',
      headers: { [HEADER_PROXY_SECRET]: secret, [HEADER_CLIENT_IP]: '203.0.113.9' },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({ clientIp: '203.0.113.9', secretHeader: null })
  })

  it('ignores the client IP header in local development', async () => {
    const res = await guardedApp('').inject({ method: 'GET', url: '/echo', headers: { [HEADER_CLIENT_IP]: '203.0.113.9' } })
    expect(res.statusCode).toBe(200)
    expect(res.json<{ clientIp: string }>().clientIp).not.toBe('203.0.113.9')
  })
})

describe('shared behaviour', () => {
  it('returns a request ID header', async () => {
    const app = buildApp({ db: fakeDb(), proxySecret: '' })
    const res = await app.inject({ method: 'GET', url: '/livez' })
    expect(res.headers['x-request-id']).toBeTruthy()
  })

  it('answers unknown routes with problem+json 404', async () => {
    const app = buildApp({ db: fakeDb(), proxySecret: '' })
    const res = await app.inject({ method: 'GET', url: '/nope' })
    expect(res.statusCode).toBe(404)
    expect(res.headers['content-type']).toContain('application/problem+json')
    expect(res.json()).toMatchObject({ status: 404, title: 'Not Found' })
  })
})
