import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'
import { expireAccessToken } from './resolvers'
import { mockConfig, resetMockStore } from './store'

export const worker = setupWorker(...handlers)

// Handy in the browser console while developing against mocks.
Object.assign(window, { __kenonMock: { expireAccessToken, resetMockStore, mockConfig } })
