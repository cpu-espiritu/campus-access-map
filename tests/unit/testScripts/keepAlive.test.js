import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { GET } from '../../../api/keep-alive'

const callWith = (authorization) =>
  GET(new Request('https://app.test/api/keep-alive', {
    headers: authorization ? { authorization } : {},
  }))

describe('keep-alive', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://db.test')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon')
    vi.stubEnv('CRON_SECRET', 'secret')
    vi.stubGlobal('fetch', vi.fn(async () => new Response('[]')))
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('rejects every request when CRON_SECRET is not set', async () => {
    vi.stubEnv('CRON_SECRET', '')
    expect((await callWith('Bearer ')).status).toBe(401)
    expect((await callWith('Bearer undefined')).status).toBe(401)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rejects a missing or wrong secret without touching the database', async () => {
    expect((await callWith()).status).toBe(401)
    expect((await callWith('Bearer wrong')).status).toBe(401)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('reads both public tables with the anon key', async () => {
    expect((await callWith('Bearer secret')).status).toBe(200)
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      'https://db.test/rest/v1/locations?select=id&limit=1',
      'https://db.test/rest/v1/accessibility_features?select=id&limit=1',
    ])
    expect(fetch.mock.calls[0][1].headers.apikey).toBe('anon')
  })

  it('returns 500 when Supabase returns an error', async () => {
    fetch.mockResolvedValueOnce(new Response('', { status: 503 }))
    expect((await callWith('Bearer secret')).status).toBe(500)
    expect(console.error).toHaveBeenCalled()
  })

  it('returns 500 when Supabase cannot be reached', async () => {
    fetch.mockRejectedValueOnce(new TypeError('fetch failed'))
    expect((await callWith('Bearer secret')).status).toBe(500)
  })
})
