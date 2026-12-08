/**
 * Thin GraphQL client for the openIMIS backend.
 *
 * - Auth is a JWT in an HttpOnly cookie, so every request uses `credentials: 'include'`.
 * - Django needs the CSRF token in `X-CSRFToken` for POSTs.
 * - When the backend says the user is not authenticated, we try `refreshToken` once
 *   and replay the request. If the refresh fails the session is over and we emit
 *   `kenon:session-expired`; the AuthProvider sends the user back to the login page.
 */
import { graphql } from '../gql'
import type { TypedDocumentString } from '../gql/graphql'

export const GRAPHQL_URL = `/api/graphql`

export interface GraphQLErrorItem {
  message: string
  path?: (string | number)[]
}

export class GraphQLRequestError extends Error {
  readonly errors: GraphQLErrorItem[]
  constructor(errors: GraphQLErrorItem[]) {
    super(errors.map((e) => e.message).join('; '))
    this.name = 'GraphQLRequestError'
    this.errors = errors
  }
}

/** Not logged in (or session could not be refreshed). */
export class UnauthenticatedError extends Error {
  constructor() {
    super('unauthenticated')
    this.name = 'UnauthenticatedError'
  }
}

/** Logged in, but missing the right for this operation. */
export class ForbiddenError extends Error {
  constructor(message = 'forbidden') {
    super(message)
    this.name = 'ForbiddenError'
  }
}

let csrfToken: string | null = null
export function setCsrfToken(token: string | null) {
  csrfToken = token
}
export const getCsrfToken = () => csrfToken

const AUTH_ERROR = /signature has expired|not authenticated|unauthori[sz]ed|authentication credentials|error decoding signature|login required/i
const isAuthError = (errors: GraphQLErrorItem[]) => errors.some((e) => AUTH_ERROR.test(e.message))

interface RawResponse<T> {
  data?: T | null
  errors?: GraphQLErrorItem[]
}

async function post<T>(query: string, variables: unknown): Promise<{ status: number; body: RawResponse<T> }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' }
  if (csrfToken) headers['X-CSRFToken'] = csrfToken
  const res = await fetch(GRAPHQL_URL, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ query, variables: variables ?? {} }),
  })
  if (res.status === 401 || res.status === 403) return { status: res.status, body: { errors: [{ message: 'Unauthorized' }] } }
  if (!res.ok && res.status !== 400) throw new Error(`HTTP ${res.status}`)
  return { status: res.status, body: (await res.json()) as RawResponse<T> }
}

const REFRESH_MUTATION = graphql(`
  mutation RefreshSession {
    refreshToken {
      refreshExpiresIn
    }
  }
`).toString()
let refreshing: Promise<boolean> | null = null

/** Single-flight refresh: concurrent 401s share one refresh call. */
export function refreshSession(): Promise<boolean> {
  refreshing ??= post<{ refreshToken: unknown }>(REFRESH_MUTATION, {})
    .then(({ body }) => !body.errors?.length && !!body.data?.refreshToken)
    .catch(() => false)
    .finally(() => {
      setTimeout(() => (refreshing = null), 0)
    })
  return refreshing
}

export interface RequestOptions {
  /** Public operations (login, reset password) must not trigger refresh/redirect. */
  anonymous?: boolean
}

export async function gqlRequest<TResult, TVariables>(
  document: TypedDocumentString<TResult, TVariables>,
  variables?: TVariables,
  options: RequestOptions = {},
): Promise<TResult> {
  const query = document.toString()
  let { body } = await post<TResult>(query, variables)

  if (body.errors?.length && isAuthError(body.errors) && !options.anonymous) {
    const refreshed = await refreshSession()
    if (!refreshed) {
      window.dispatchEvent(new CustomEvent('kenon:session-expired'))
      throw new UnauthenticatedError()
    }
    ;({ body } = await post<TResult>(query, variables))
    // Still refused after a fresh token: it is a rights problem, not a session problem.
    if (body.errors?.length && isAuthError(body.errors)) throw new ForbiddenError(body.errors[0].message)
  }
  if (body.errors?.length) throw new GraphQLRequestError(body.errors)
  if (!body.data) throw new GraphQLRequestError([{ message: 'Empty response' }])
  return body.data
}
