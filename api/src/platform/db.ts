// Owns the PostgreSQL connection pool.
import pg from 'pg'

/** What the HTTP layer needs from the database. An interface keeps routes testable with a fake. */
export interface Pinger {
  ping(): Promise<void>
}

/** The database handle the server uses. */
export interface Database extends Pinger {
  /** Closes every connection. Call once, when the server shuts down. */
  close(): Promise<void>
}

/**
 * Creates the connection pool.
 *
 * Connections are opened lazily (on the first query), so startup does not fail while
 * the database is starting up or asleep on Neon's free plan; /healthz reports the
 * database status instead.
 *
 * `onIdleError` is called when an idle connection is closed by the server. Neon does
 * this when it scales to zero after 5 idle minutes. Without a listener, Node treats it
 * as an unhandled 'error' event and the whole process crashes.
 */
export function createDatabase(url: string, onIdleError: (err: Error) => void): Database {
  const pool = new pg.Pool({
    connectionString: url,
    max: 5, // small pool: free-tier Postgres has tight connection limits
    connectionTimeoutMillis: 5_000, // give up waiting for a connection after 5 s
  })
  pool.on('error', onIdleError)

  return {
    async ping() {
      await pool.query('SELECT 1')
    },
    close() {
      return pool.end()
    },
  }
}
