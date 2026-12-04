import { useEffect, useState } from 'react'

type ApiStatus = 'checking' | 'ok' | 'degraded' | 'offline'

const statusLabel: Record<ApiStatus, string> = {
  checking: 'Checking API…',
  ok: 'API and database are up',
  degraded: 'API is up, database is unreachable',
  offline: 'API is offline',
}

function App() {
  const [status, setStatus] = useState<ApiStatus>('checking')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/healthz', { signal: controller.signal })
      .then((res) => setStatus(res.ok ? 'ok' : 'degraded'))
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          console.error(err)
          setStatus('offline')
        }
      })
    return () => controller.abort()
  }, [])

  return (
    <main>
      <h1>SLIIT Gavel</h1>
      <p>Website under construction.</p>
      <p role="status" data-status={status}>
        {statusLabel[status]}
      </p>
    </main>
  )
}

export default App
