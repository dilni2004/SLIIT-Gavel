import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows the API as up when /healthz returns 200', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })))
    render(<App />)

    expect(screen.getByRole('heading', { name: 'SLIIT Gavel' })).toBeInTheDocument()
    expect(await screen.findByText('API and database are up')).toBeInTheDocument()
  })

  it('shows the API as offline when the request fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    render(<App />)

    expect(await screen.findByText('API is offline')).toBeInTheDocument()
  })
})
