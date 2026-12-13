// Entry point: runs the SLIIT Gavel API.
// Wiring only (config, database, app, shutdown). No business logic here.
import { loadConfig } from './platform/config.ts'
import { createDatabase } from './platform/db.ts'
import { buildApp } from './platform/http/app.ts'

const SHUTDOWN_TIMEOUT_MS = 10_000

async function main(): Promise<void> {
  const config = loadConfig()

  // The callback only runs later, once connections exist, so `app` is defined by then.
  const db = createDatabase(config.databaseUrl, (err) => {
    app.log.warn({ err }, 'idle database connection closed')
  })

  // Fastify's default logger writes one JSON line per log entry (pino).
  const app = buildApp({ db, proxySecret: config.proxySecret, logger: { level: 'info' } })

  // Render (and Docker) stop the server with SIGTERM; Ctrl+C sends SIGINT.
  const shutdown = async (signal: string) => {
    app.log.info({ signal }, 'shutting down')
    // If something hangs, exit anyway after 10 s. unref() lets the process exit earlier.
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref()
    try {
      await app.close() // stops accepting requests and waits for the ones in progress
      await db.close()
    } catch (err) {
      app.log.error({ err }, 'error during shutdown')
      process.exitCode = 1
    }
  }
  process.once('SIGTERM', (signal) => void shutdown(signal))
  process.once('SIGINT', (signal) => void shutdown(signal))

  // 0.0.0.0 (all interfaces) is required inside Docker and on Render;
  // Fastify's default (localhost) would not be reachable from outside the container.
  await app.listen({ host: '0.0.0.0', port: config.port })
  app.log.info({ port: config.port, env: config.env }, 'listening')
}

main().catch((err: unknown) => {
  // Startup failed (e.g. missing DATABASE_URL). Log one JSON line in the same shape as
  // Fastify's logger (level 50 = error), then exit with a failure code.
  const message = err instanceof Error ? err.message : String(err)
  console.error(JSON.stringify({ level: 50, time: Date.now(), msg: 'server stopped', error: message }))
  process.exitCode = 1
})
