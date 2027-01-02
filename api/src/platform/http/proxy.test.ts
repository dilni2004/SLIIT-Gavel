import { describe, expect, it } from 'vitest'
import { checkProxy, withoutIpv4Prefix } from './proxy.ts'

const secret = '0123456789abcdef0123456789abcdef'
const peerIp = '192.0.2.1'

describe('checkProxy', () => {
  it.each([
    {
      name: 'local dev: no secret configured, peer IP used, header ignored',
      configured: '',
      sentSecret: undefined,
      forwardedIp: '203.0.113.9',
      want: { allowed: true, clientIp: peerIp },
    },
    {
      name: 'via proxy: forwarded IP trusted',
      configured: secret,
      sentSecret: secret,
      forwardedIp: '203.0.113.9',
      want: { allowed: true, clientIp: '203.0.113.9' },
    },
    {
      name: 'via proxy: invalid forwarded IP falls back to peer',
      configured: secret,
      sentSecret: secret,
      forwardedIp: 'not-an-ip',
      want: { allowed: true, clientIp: peerIp },
    },
    {
      name: 'via proxy: IPv6 forwarded IP trusted',
      configured: secret,
      sentSecret: secret,
      forwardedIp: '2001:db8::1',
      want: { allowed: true, clientIp: '2001:db8::1' },
    },
    {
      name: 'direct call without secret is rejected',
      configured: secret,
      sentSecret: undefined,
      forwardedIp: '203.0.113.9',
      want: { allowed: false },
    },
    { name: 'wrong secret is rejected', configured: secret, sentSecret: 'guess', forwardedIp: undefined, want: { allowed: false } },
  ])('$name', ({ configured, sentSecret, forwardedIp, want }) => {
    expect(checkProxy(configured, { sentSecret, forwardedIp, peerIp })).toEqual(want)
  })
})

describe('withoutIpv4Prefix', () => {
  it('strips the IPv4-mapped IPv6 prefix', () => {
    expect(withoutIpv4Prefix('::ffff:192.0.2.1')).toBe('192.0.2.1')
  })
  it('leaves other addresses alone', () => {
    expect(withoutIpv4Prefix('192.0.2.1')).toBe('192.0.2.1')
    expect(withoutIpv4Prefix('2001:db8::1')).toBe('2001:db8::1')
  })
})
