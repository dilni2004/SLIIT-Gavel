import { describe, expect, it } from 'vitest'
import { loadConfig } from './config.ts'

const longSecret = 'x'.repeat(32)

describe('loadConfig', () => {
  it.each([
    { name: 'local needs only a database', env: { DATABASE_URL: 'postgres://x' }, wantError: false },
    { name: 'missing database', env: {}, wantError: true },
    { name: 'production without proxy secret', env: { DATABASE_URL: 'postgres://x', APP_ENV: 'production' }, wantError: true },
    {
      name: 'production with short proxy secret',
      env: { DATABASE_URL: 'postgres://x', APP_ENV: 'production', PROXY_SECRET: 'short' },
      wantError: true,
    },
    {
      name: 'production with proxy secret',
      env: { DATABASE_URL: 'postgres://x', APP_ENV: 'production', PROXY_SECRET: longSecret },
      wantError: false,
    },
    { name: 'PORT that is not a number', env: { DATABASE_URL: 'postgres://x', PORT: 'abc' }, wantError: true },
    { name: 'PORT out of range', env: { DATABASE_URL: 'postgres://x', PORT: '70000' }, wantError: true },
  ])('$name', ({ env, wantError }) => {
    if (wantError) {
      expect(() => loadConfig(env)).toThrow()
    } else {
      expect(() => loadConfig(env)).not.toThrow()
    }
  })

  it('applies local-development defaults', () => {
    expect(loadConfig({ DATABASE_URL: 'postgres://x' })).toEqual({
      env: 'local',
      port: 8080,
      databaseUrl: 'postgres://x',
      proxySecret: '',
    })
  })
})
