// Only lets /api requests through that came via our Cloudflare Pages proxy
// (web/proxy/forward.ts), proven by a shared secret.
//
// Without this, anyone could call the Render URL directly and fake the client IP
// header. That is also why Fastify's `trustProxy` stays off (see app.ts).
import { createHash, timingSafeEqual } from 'node:crypto'
import { isIP } from 'node:net'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { PROBLEM_CONTENT_TYPE, problem } from './problem.ts'

// Headers set by the Cloudflare Pages proxy (lower case: Node lower-cases header names).
export const HEADER_PROXY_SECRET = 'x-proxy-secret'
export const HEADER_CLIENT_IP = 'x-client-ip'

/** What we know about a request when deciding whether it came through the proxy. */
export interface ProxyRequestInfo {
  /** Value of X-Proxy-Secret, if sent. */
  sentSecret: string | undefined
  /** Value of X-Client-IP, if sent. */
  forwardedIp: string | undefined
  /** IP address of the TCP connection (on Render: Render's load balancer). */
  peerIp: string
}

export type ProxyDecision = { allowed: true; clientIp: string } | { allowed: false }

/**
 * Decides whether a request may continue and which IP to treat as the caller's.
 *
 * - Empty `secret` means local development: everything is allowed, the peer IP is used.
 * - Otherwise the request must carry the secret. Only then is X-Client-IP trusted,
 *   and only if it is a valid IP address.
 */
export function checkProxy(secret: string, request: ProxyRequestInfo): ProxyDecision {
  if (secret === '') {
    return { allowed: true, clientIp: request.peerIp }
  }
  if (request.sentSecret === undefined || !sameSecret(request.sentSecret, secret)) {
    return { allowed: false }
  }
  const forwarded = request.forwardedIp?.trim()
  const clientIp = forwarded !== undefined && isIP(forwarded) !== 0 ? forwarded : request.peerIp
  return { allowed: true, clientIp }
}

/**
 * Fastify `onRequest` hook for every /api route. Rejects requests that didn't come
 * through the proxy with 403, and sets `request.clientIp` for the ones that did.
 */
export function requireProxy(secret: string) {
  return async function checkRequestCameFromProxy(request: FastifyRequest, reply: FastifyReply) {
    const decision = checkProxy(secret, {
      sentSecret: firstValue(request.headers[HEADER_PROXY_SECRET]),
      forwardedIp: firstValue(request.headers[HEADER_CLIENT_IP]),
      peerIp: withoutIpv4Prefix(request.ip),
    })

    // Don't pass the secret further down (e.g. into logs or handlers).
    delete request.headers[HEADER_PROXY_SECRET]

    if (!decision.allowed) {
      // In an async hook, "return reply" after sending stops the request here.
      return reply
        .code(403)
        .type(PROBLEM_CONTENT_TYPE)
        .send(problem(403, 'requests must come through the website'))
    }
    request.clientIp = decision.clientIp
    return undefined
  }
}

/**
 * Compares two secrets in constant time, so an attacker can't guess the secret
 * byte by byte from how long the comparison takes. Both are hashed first because
 * timingSafeEqual needs inputs of equal length.
 */
function sameSecret(sent: string, expected: string): boolean {
  const a = createHash('sha256').update(sent).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}

/** A header can arrive more than once; use the first value. */
function firstValue(header: string | string[] | undefined): string | undefined {
  return Array.isArray(header) ? header[0] : header
}

/** Node reports IPv4 callers on a dual-stack socket as "::ffff:1.2.3.4"; keep just "1.2.3.4". */
export function withoutIpv4Prefix(ip: string): string {
  return ip.startsWith('::ffff:') && isIP(ip.slice(7)) === 4 ? ip.slice(7) : ip
}
