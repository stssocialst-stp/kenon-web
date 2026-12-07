import { render } from '@testing-library/react'
import { App } from '../app/App'

/** Renders the whole app (router, auth, query client) at a given in-app path. */
export function renderApp(path = '/') {
  window.history.pushState({}, '', `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`)
  return render(<App />)
}
