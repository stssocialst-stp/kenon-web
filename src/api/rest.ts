/** REST helpers for the few endpoints that are not in GraphQL. */
export async function restGet<T>(path: string): Promise<T | null> {
  const res = await fetch(path, { credentials: 'include', headers: { Accept: 'application/json' } })
  if (res.status === 401 || res.status === 403) return null
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${path}`)
  return (await res.json()) as T
}
