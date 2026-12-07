import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import i18n from '../i18n'
import { server } from '../mocks/node'
import { mockConfig, resetMockStore } from '../mocks/store'

mockConfig.latencyMs = 0
mockConfig.mutationDelayMs = 20

beforeAll(async () => {
  server.listen({ onUnhandledFrame: 'error' })
  // jsdom has no base URL for fetch('/api/…'): resolve against the page origin.
  const patched = globalThis.fetch
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
    patched(typeof input === 'string' && input.startsWith('/') ? new URL(input, window.location.origin) : input, init)) as typeof fetch
  await i18n.changeLanguage('pt')
})
afterEach(() => {
  cleanup()
  server.resetHandlers()
  resetMockStore()
  sessionStorage.clear()
})
afterAll(() => server.close())
