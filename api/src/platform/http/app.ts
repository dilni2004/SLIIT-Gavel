// Builds the Fastify app: shared settings, error handling and all routes.
import { randomUUID } from 'node:crypto'
import Fastify, { type FastifyError, type FastifyInstance, type FastifyServerOptions } from 'fastify'
import type { Pinger } from '../db.ts'
import { PROBLEM_CONTENT_TYPE, problem } from './problem.ts'
import { requireProxy } from './proxy.ts'

// Adds `request.clientIp` to Fastify's request type.
declare module 'fastify' {
  interface FastifyRequest {
    /** Caller's IP address for rate limiting and audit logs. Set by requireProxy on /api routes. */
    clientIp: string
  }
}

export interface AppOptions {
  db: Pinger
  /** Shared with the Cloudflare proxy; empty disables the check (local development). */
  proxySecret: string
  /** Fastify/pino logger options. Tests leave it out to keep output quiet. */
  logger?: FastifyServerOptions['logger']
}

const HEALTH_CHECK_TIMEOUT_MS = 3_000

export function buildApp(options: AppOptions): FastifyInstance {
  const app = Fastify({
    logger: options.logger ?? false,
    // Never trust X-Forwarded-For and similar headers: anyone can send them.
    // The client IP comes from requireProxy, only for requests proven to come via Cloudflare.
    trustProxy: false,
    requestTimeout: 30_000, // drop requests that take longer than 30 s
    genReqId: () => randomUUID(),
    requestIdHeader: false, // don't accept a request ID chosen by the caller
    requestIdLogLabel: 'request_id',
  })
  // Close connections that take more than 10 s to send their headers (slow-client protection).
  app.server.headersTimeout = 10_000

  app.decorateRequest('clientIp', '')

  // Return the request ID so a user's bug report can be matched to the logs.
  app.addHook('onRequest', async (request, reply) => {
    reply.header('x-request-id', request.id)
  })

  // Fastify types `error` as `unknown` (JavaScript can throw anything). The generic
  // tells TypeScript to treat it as a FastifyError, which has the optional
  // `statusCode` that Fastify sets for its own errors (e.g. 400 for a bad body).
  app.setErrorHandler<FastifyError>((error, request, reply) => {
    const status = error.statusCode !== undefined && error.statusCode >= 400 ? error.statusCode : 500
    if (status >= 500) {
      request.log.error({ err: error }, 'request failed')
    }
    // Don't leak internal error text to clients (AGENTS.md).
    const detail = status >= 500 ? 'Something went wrong. Please try again.' : error.message
    return reply.code(status).type(PROBLEM_CONTENT_TYPE).send(problem(status, detail))
  })

  app.setNotFoundHandler((_request, reply) => {
    return reply.code(404).type(PROBLEM_CONTENT_TYPE).send(problem(404, 'No such endpoint'))
  })

  // /livez says the process is running, without touching the database. Render's
  // health check and the cron-job.org keep-warm ping use it: if they hit /healthz
  // instead, the Neon database would never scale to zero and the free 100
  // CU-hours/month would run out.
  app.get('/livez', async () => ({ status: 'ok' }))

  // /healthz also checks the database. Use it for humans and the web app's status
  // display, not for frequent automated pings (see /livez).
  app.get('/healthz', async (_request, reply) => {
    try {
      await withTimeout(options.db.ping(), HEALTH_CHECK_TIMEOUT_MS)
      return { status: 'ok', database: 'ok' }
    } catch {
      return reply.code(503).send({ status: 'degraded', database: 'unreachable' })
    }
  })

  // Everything under /api/v1 must come through the Cloudflare proxy.
  app.register(
    async (api) => {
      api.addHook('onRequest', requireProxy(options.proxySecret))
      api.get('/ping', async () => ({ message: 'pong' }))
    },
    { prefix: '/api/v1' },
  )

  return app
}

/** Rejects if `promise` hasn't settled within `ms` milliseconds. */
async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`timed out after ${ms} ms`)), ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    clearTimeout(timer)
  }
}
