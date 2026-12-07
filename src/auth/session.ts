/** Session user, normalised from GET /api/core/users/current_user/. */
export interface SessionUser {
  id: string
  username: string
  firstName: string
  lastName: string
  displayName: string
  initials: string
  roles: string[]
  /** District/region names the user is restricted to (empty = national). */
  locations: { uuid?: string; name: string; type?: string }[]
  rights: Set<number>
  language: string
}

type Raw = Record<string, unknown>
const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v))

/**
 * Accepts both the flat shape and the openIMIS shape where names/roles live in
 * `i_user`. Unknown fields are ignored so a richer payload never breaks login.
 */
export function toSessionUser(raw: Raw): SessionUser {
  const iUser = (raw.i_user ?? raw.iUser ?? {}) as Raw
  const firstName = str(iUser.other_names ?? raw.other_names ?? raw.first_name)
  const lastName = str(iUser.last_name ?? raw.last_name)
  const username = str(raw.username ?? iUser.login_name)
  const displayName = [firstName, lastName].filter(Boolean).join(' ') || username
  const initials =
    (firstName && lastName ? firstName[0] + lastName[0] : displayName.slice(0, 2)).toUpperCase() || '?'
  const rawRoles = (raw.roles ?? iUser.roles ?? []) as unknown[]
  const roles = rawRoles.map((r) => (typeof r === 'string' ? r : str((r as Raw).name))).filter(Boolean)
  const rawLocations = (raw.locations ?? raw.districts ?? iUser.districts ?? []) as unknown[]
  const locations = rawLocations.map((l) =>
    typeof l === 'string' ? { name: l } : { uuid: str((l as Raw).uuid) || undefined, name: str((l as Raw).name), type: str((l as Raw).type) || undefined },
  )
  const rawRights = (raw.rights ?? iUser.rights ?? []) as unknown[]
  return {
    id: str(raw.id ?? iUser.id),
    username,
    firstName,
    lastName,
    displayName,
    initials,
    roles,
    locations,
    rights: new Set(rawRights.map(Number).filter((n) => !Number.isNaN(n))),
    language: str(iUser.language ?? raw.language) || 'pt',
  }
}
