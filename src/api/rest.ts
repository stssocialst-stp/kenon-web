import { getCsrfToken } from './client'

/** REST helpers for the few endpoints that are not in GraphQL. */
export async function restGet<T>(path: string): Promise<T | null> {
  const res = await fetch(path, { credentials: 'include', headers: { Accept: 'application/json' } })
  if (res.status === 401 || res.status === 403) return null
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${path}`)
  return (await res.json()) as T
}

/** Reads the error Django REST sends back ({ success: false, error: "..." } or { detail: "..." }). */
async function restError(res: Response, path: string) {
  try {
    const body = (await res.json()) as { error?: unknown; detail?: unknown; message?: unknown }
    const msg = body.error ?? body.detail ?? body.message
    if (msg) return new Error(typeof msg === 'string' ? msg : JSON.stringify(msg))
  } catch { /* not JSON */ }
  return new Error(`HTTP ${res.status} on ${path}`)
}

/** multipart/form-data POST, as the openIMIS import endpoints expect. */
export async function restUpload<T>(path: string, form: FormData): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const csrf = getCsrfToken()
  if (csrf) headers['X-CSRFToken'] = csrf
  const res = await fetch(path, { method: 'POST', credentials: 'include', headers, body: form })
  if (!res.ok) throw await restError(res, path)
  return (await res.json().catch(() => ({}))) as T
}

/** Downloads a file from a REST endpoint and saves it with the server's name (or `fallbackName`). */
export async function restDownload(path: string, fallbackName: string) {
  const res = await fetch(path, { credentials: 'include' })
  if (!res.ok) throw await restError(res, path)
  const blob = await res.blob()
  const name = fileNameFrom(res.headers.get('Content-Disposition')) ?? fallbackName
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Name from a Content-Disposition header: RFC 5987 `filename*=UTF-8''…` first, then `filename="…"`. */
export function fileNameFrom(header: string | null): string | undefined {
  if (!header) return undefined
  const star = /filename\*\s*=\s*(?:UTF-8|utf-8)?''([^;]+)/.exec(header)?.[1]
  if (star) { try { return decodeURIComponent(star.trim().replace(/^"|"$/g, '')) } catch { /* fall through */ } }
  return (/filename\s*=\s*"([^"]+)"/.exec(header)?.[1] ?? /filename\s*=\s*([^;]+)/.exec(header)?.[1]?.trim()) || undefined
}
