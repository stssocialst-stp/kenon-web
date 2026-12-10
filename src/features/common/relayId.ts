/**
 * Extract the raw UUID (or primary key) from a base64 Relay Global ID
 * such as `BenefitPlanGQLType:38d9a775-7ea3-4c09-8f52-2f60a93cd9bc`.
 * If `raw` is already a plain UUID/ID, returns it unchanged.
 */
export function toUuid(raw: string): string {
  if (!raw) return raw
  try {
    const decoded = atob(raw)
    const idx = decoded.indexOf(':')
    if (idx > 0) return decoded.slice(idx + 1)
  } catch {
    // Already a plain UUID/ID
  }
  return raw
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Relay Global ID for a node: plain UUIDs become base64("<Type>:<uuid>"); a global id is returned unchanged. */
export function toGlobalId(type: string, raw: string): string {
  return raw && UUID_RE.test(raw) ? btoa(`${type}:${raw}`) : raw
}
