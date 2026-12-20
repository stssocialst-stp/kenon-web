/**
 * In-memory state of the mock backend: seeded data, mutation logs and the
 * fake JWT session. Reset between tests with `resetMockStore()`.
 */
import { createSeed, type MockGroup, type MockIndividual } from './seed'

export interface MockUser {
  id: string
  username: string
  password: string
  otherNames: string
  lastName: string
  roles: string[]
  rights: number[]
  districts: string[]
  language: string
}

export interface MockMutationLog {
  id: string
  jsonExt?: string | null
  clientMutationId: string
  clientMutationLabel: string | null
  requestDateTime: string
  status: 0 | 1 | 2
  error: string | null
  username: string
}

export interface HistoryEntry { snapshot: MockIndividual; historyId: string; date: string; user: string }

const ALL_RIGHTS = [
  159000, 159001, 159002, 159003, 159004, 170001, 170002, 170003, 180001, 180002, 180003, 180004, 160001, 160002, 160003, 160004, 160005, 159021, 159022, 159031, 159041, 159051, 159060, 159061, 159062, 159063, 159071, 159081, 159011, 159012, 159013, 159014, 159121, 159122,
  127000, 127001, 127002, 127003, 127004, 208001, 127005, 127006, 127007, 201001, 201002, 201003, 201004, 157101, 157102, 157103, 157104, 202001, 202002, 202004, 200001, 200002, 200003, 155101, 155202, 156202, 155004, 156004, 131200, 190001, 190002, 190003, 190004, 199001, 199003, 953001, 953002, 121901, 121902, 121903, 121904, 152101, 152102, 152103, 152104, 152106, 152107, 152108, 121701, 121702, 121703, 121704, 122001, 122002, 122003, 122004, 122005,
]

export const USERS: MockUser[] = [
  { id: '1', username: 'admin', password: 'admin123', otherNames: 'Ana', lastName: 'Admin', roles: ['Administrador'], rights: ALL_RIGHTS, districts: [], language: 'pt' },
  {
    id: '2', username: 'operador', password: 'operador123', otherNames: 'Osvaldo', lastName: 'Operador', roles: ['Operador distrital'],
    rights: [159001, 159002, 159003, 180001, 180002, 180003, 127000, 127001], districts: ['Água Grande'], language: 'pt',
  },
]

export const mockConfig = {
  /** How long the fake backend takes to process an async mutation. */
  mutationDelayMs: 900,
  /** Simulated network latency for every request. */
  latencyMs: 180,
}

function fresh() {
  const seed = createSeed()
  const history = new Map<string, HistoryEntry[]>()
  for (const i of seed.individuals) history.set(i.uuid, [{ snapshot: { ...i, jsonExt: structuredClone(i.jsonExt) }, historyId: crypto.randomUUID(), date: i.dateCreated, user: i.userCreated }])
  return {
    ...seed,
    history,
    logs: [] as MockMutationLog[],
    session: null as null | { username: string; accessValid: boolean },
    resetTokens: new Map<string, string>([['mneto', 'token-de-teste']]),
  }
}

export let db = fresh()

const SESSION_KEY = 'kenon.mock.session'
export function loadSession() {
  try {
    const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(SESSION_KEY) : null
    if (raw) db.session = JSON.parse(raw)
  } catch { /* ignore */ }
}
export function saveSession() {
  try {
    if (typeof sessionStorage === 'undefined') return
    if (db.session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(db.session))
    else sessionStorage.removeItem(SESSION_KEY)
  } catch { /* ignore */ }
}

export function resetMockStore() {
  db = fresh()
  saveSession()
}

export const currentUser = () => (db.session ? USERS.find((u) => u.username === db.session!.username) ?? null : null)

export type { MockGroup, MockIndividual }
