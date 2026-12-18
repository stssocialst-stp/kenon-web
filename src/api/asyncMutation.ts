import i18n from '../i18n'
/**
 * openIMIS mutations are asynchronous: the mutation only returns the
 * `clientMutationId`, the work happens server-side and its outcome is written
 * to a MutationLog. We poll `mutationLogs(clientMutationId)` until the status
 * leaves 0 (received): 2 = success, 1 = error.
 */
import { graphql } from '../gql'
import type { TypedDocumentString } from '../gql/graphql'
import { gqlRequest } from './client'
import { journal } from './journal'

export const MUTATION_STATUS = { RECEIVED: 0, ERROR: 1, SUCCESS: 2 } as const

const MutationLogQuery = graphql(`
  query MutationLogStatus($clientMutationId: String!) {
    mutationLogs(clientMutationId: $clientMutationId) {
      edges {
        node {
          id
          status
          error
          clientMutationId
          clientMutationLabel
          jsonExt
        }
      }
    }
  }
`)

/** openIMIS HistoryModel message when an update changes no field. */
export const NO_CHANGES = /no changes in fields/i

export class MutationFailedError extends Error {
  readonly details: string[]
  constructor(details: string[]) {
    super(details[0] ?? 'Mutation failed')
    this.name = 'MutationFailedError'
    this.details = details
  }
}

export class MutationTimeoutError extends Error {
  constructor() {
    super('Mutation still processing')
    this.name = 'MutationTimeoutError'
  }
}

/** The backend stores errors as a JSON list of {message, detail}; fall back to the raw text. */
/** "['numero_familias', 'Número de famílias deve ser maior que 0']" → "Número de famílias deve ser maior que 0". */
function tidy(x: string): string {
  const m = /^\[\s*'([a-z_]+)'\s*,\s*'(.+)'\s*\]$/s.exec(x.trim())
  const text = m ? m[2] : x
  // Backend i18n keys (e.g. ['tasks_management.validation.another_task_pending']): show our wording when we have one.
  const key = /([a-z_]+\.[a-z_.]+)/.exec(text)?.[1]
  return key && i18n.exists(`backendErrors.${key}`) ? i18n.t(`backendErrors.${key}`) : text
}

export function parseMutationError(raw: string | null | undefined): string[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    const list = Array.isArray(parsed) ? parsed : [parsed]
    return list.map((e) => {
      if (typeof e === 'string') return e
      const o = e as { message?: string; detail?: string }
      // Same text twice is common; Django validation also comes as "['field', 'message']": keep the message.
      return [...new Set([o.message, o.detail].filter(Boolean).map((x) => tidy(String(x))))].join(' — ')
    })
  } catch {
    return [raw]
  }
}

export interface PollOptions {
  /** ms between polls; grows ×1.5 up to maxInterval */
  interval?: number
  maxInterval?: number
  timeout?: number
}

export async function waitForMutation(clientMutationId: string, opts: PollOptions = {}) {
  const { interval = 500, maxInterval = 3000, timeout = 60_000 } = opts
  const started = Date.now()
  let wait = interval
  for (;;) {
    const data = await gqlRequest(MutationLogQuery, { clientMutationId })
    const log = data.mutationLogs?.edges[0]?.node
    if (log && log.status === MUTATION_STATUS.SUCCESS) return log
    if (log && log.status === MUTATION_STATUS.ERROR) {
      const details = parseMutationError(log.error)
      // HistoryModel refuses a save with no field changes; related rows (e.g. TaskExecutor) may still have been written, so treat it as done.
      if (details.length && details.every((d) => NO_CHANGES.test(d))) return log
      throw new MutationFailedError(details)
    }
    if (Date.now() - started > timeout) throw new MutationTimeoutError()
    await new Promise((r) => setTimeout(r, wait))
    wait = Math.min(maxInterval, Math.round(wait * 1.5))
  }
}

type InputOf<V> = V extends { input: infer I } ? I : never

/**
 * Runs an openIMIS mutation whose variables are `{ input }`, records it in the
 * journal and resolves once the backend has processed it.
 * Returns the clientMutationId, which list/detail queries accept as a filter
 * to fetch the object that was created.
 */
export async function runAsyncMutation<TResult, TVariables extends { input: unknown }>(
  document: TypedDocumentString<TResult, TVariables>,
  input: Omit<InputOf<TVariables>, 'clientMutationId' | 'clientMutationLabel'>,
  label: string,
  poll?: PollOptions,
): Promise<string> {
  const clientMutationId = crypto.randomUUID()
  journal.add({ clientMutationId, label })
  try {
    await gqlRequest(document, {
      input: { ...input, clientMutationId, clientMutationLabel: label },
    } as unknown as TVariables)
    await waitForMutation(clientMutationId, poll)
    journal.update(clientMutationId, { status: 'success', finishedAt: Date.now() })
    return clientMutationId
  } catch (e) {
    const status = e instanceof MutationTimeoutError ? 'timeout' : 'error'
    journal.update(clientMutationId, { status, finishedAt: Date.now(), error: (e as Error).message })
    throw e
  }
}
