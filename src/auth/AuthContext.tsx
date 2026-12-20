import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { graphql } from '../gql'
import { GraphQLRequestError, gqlRequest, setCsrfToken } from '../api/client'
import { restGet } from '../api/rest'
import { journal } from '../api/journal'
import { hasRight, type RightName } from './rights'
import { toSessionUser, type SessionUser } from './session'

export const CURRENT_USER_URL = '/api/core/users/current_user/'

const CsrfMutation = graphql(`
  mutation CsrfToken {
    getCsrfToken {
      csrfToken
    }
  }
`)

const LoginMutation = graphql(`
  mutation Login($username: String!, $password: String!) {
    tokenAuth(username: $username, password: $password) {
      refreshExpiresIn
    }
  }
`)

const LogoutMutation = graphql(`
  mutation Logout {
    deleteTokenCookie {
      deleted
    }
    deleteRefreshTokenCookie {
      deleted
    }
  }
`)

type Status = 'loading' | 'anonymous' | 'authenticated'

interface AuthValue {
  status: Status
  user: SessionUser | null
  /** True after the session expired mid-use, to explain the redirect on the login page. */
  expired: boolean
  login(username: string, password: string): Promise<void>
  logout(): Promise<void>
  can(right: RightName): boolean
}

const AuthContext = createContext<AuthValue | null>(null)

export class InvalidCredentialsError extends Error {
  constructor() {
    super('invalid-credentials')
    this.name = 'InvalidCredentialsError'
  }
}

async function fetchCsrf() {
  try {
    const data = await gqlRequest(CsrfMutation, {}, { anonymous: true })
    setCsrfToken(data.getCsrfToken?.csrfToken ?? null)
  } catch {
    // CSRF is best-effort: the cookie may already carry it.
  }
}

async function fetchUser(): Promise<SessionUser | null> {
  const raw = await restGet<Record<string, unknown>>(CURRENT_USER_URL)
  return raw ? toSessionUser(raw) : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')
  const [user, setUser] = useState<SessionUser | null>(null)
  const [expired, setExpired] = useState(false)
  const queryClient = useQueryClient()

  useEffect(() => {
    let alive = true
    ;(async () => {
      await fetchCsrf()
      const u = await fetchUser().catch(() => null)
      if (!alive) return
      setUser(u)
      setStatus(u ? 'authenticated' : 'anonymous')
    })()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const onExpired = () => {
      setUser(null)
      setExpired(true)
      setStatus('anonymous')
      queryClient.clear()
    }
    window.addEventListener('kenon:session-expired', onExpired)
    return () => window.removeEventListener('kenon:session-expired', onExpired)
  }, [queryClient])

  const login = useCallback(async (username: string, password: string) => {
    await fetchCsrf()
    try {
      await gqlRequest(LoginMutation, { username, password }, { anonymous: true })
    } catch (e) {
      if (e instanceof GraphQLRequestError) throw new InvalidCredentialsError()
      throw e
    }
    await fetchCsrf() // Django rotates the CSRF token on login
    const u = await fetchUser()
    if (!u) throw new InvalidCredentialsError()
    setUser(u)
    setExpired(false)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(async () => {
    try {
      await gqlRequest(LogoutMutation, {}, { anonymous: true })
    } finally {
      setUser(null)
      setStatus('anonymous')
      setExpired(false)
      queryClient.clear()
      journal.clear()
    }
  }, [queryClient])

  const can = useCallback((right: RightName) => !!user && hasRight(user.rights, right), [user])

  const value = useMemo(() => ({ status, user, expired, login, logout, can }), [status, user, expired, login, logout, can])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
