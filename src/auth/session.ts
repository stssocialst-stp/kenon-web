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
  /** Django is_staff (some REST endpoints accept staff without the right). */
  isStaff: boolean
}

type Raw = Record<string, unknown>
const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v))

/**
 * openIMIS shape (confirmed): everything lives in `i_user` (rights, roles,
 * username, first_name, last_name, language, locations). A flat payload is still
 * accepted as a fallback. Unknown fields are ignored so a richer payload never
 * breaks login.
 */
export function toSessionUser(raw: Raw): SessionUser {
  const iUser = (raw.i_user ?? raw.iUser ?? {}) as Raw
  const pick = (...keys: string[]) => {
    for (const k of keys) if (iUser[k] != null && iUser[k] !== '') return iUser[k]
    for (const k of keys) if (raw[k] != null && raw[k] !== '') return raw[k]
    return undefined
  }
  const firstName = str(pick('first_name', 'other_names'))
  const lastName = str(pick('last_name'))
  const username = str(pick('username', 'login_name'))
  const displayName = [firstName, lastName].filter(Boolean).join(' ') || username
  const initials =
    (firstName && lastName ? firstName[0] + lastName[0] : displayName.slice(0, 2)).toUpperCase() || '?'
  const rawRoles = (pick('roles') ?? []) as unknown[]
  const roles = rawRoles.map((r) => (typeof r === 'string' ? r : str((r as Raw).name))).filter(Boolean)
  const rawLocations = (pick('locations', 'districts') ?? []) as unknown[]
  const locations = rawLocations.map((l) =>
    typeof l === 'string' ? { name: l } : { uuid: str((l as Raw).uuid) || undefined, name: str((l as Raw).name), type: str((l as Raw).type) || undefined },
  )
  const rawRights = (pick('rights') ?? []) as unknown[]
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
    language: str(pick('language')) || 'pt',
    isStaff: Boolean(pick('is_staff', 'isStaff')),
  }
}
