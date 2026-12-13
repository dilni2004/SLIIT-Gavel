// Loads runtime configuration from environment variables.
// Secrets live only in the host environment, never in the repo (plan §7.1).

/** The settings the API needs at startup. */
export interface Config {
  /** "local", "preview" or "production". */
  env: string
  port: number
  databaseUrl: string
  /**
   * Shared with the Cloudflare Pages proxy. When set, /api requests must carry it,
   * and only then is the forwarded client IP trusted.
   * Empty means local development: no check.
   */
  proxySecret: string
}

/**
 * Reads the config from environment variables, applying local-dev defaults.
 * Throws an Error with a readable message if something required is missing or invalid.
 * `env` is a parameter (instead of always reading process.env) so tests can pass their own values.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const appEnv = env.APP_ENV || 'local'

  const portText = env.PORT || '8080'
  const port = Number(portText)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be a whole number between 1 and 65535 (got "${portText}")`)
  }

  const databaseUrl = env.DATABASE_URL ?? ''
  if (databaseUrl === '') {
    throw new Error('DATABASE_URL is required')
  }

  const proxySecret = env.PROXY_SECRET ?? ''
  if (appEnv === 'production' && proxySecret.length < 32) {
    throw new Error('PROXY_SECRET of at least 32 characters is required in production')
  }

  return { env: appEnv, port, databaseUrl, proxySecret }
}
