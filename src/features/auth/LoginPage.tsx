import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { InvalidCredentialsError, useAuth } from '../../auth/AuthContext'
import { Alert } from '../../ui/layout'
import { AuthHeading, AuthLayout } from './AuthLayout'
import { PasswordInput } from './PasswordInput'

export function LoginPage() {
  const { t } = useTranslation()
  const { login, status, expired } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (status === 'authenticated') return <Navigate to={from} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password) return setError(t('auth.required'))
    setBusy(true)
    setError(null)
    try {
      await login(username.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof InvalidCredentialsError ? t('auth.invalidCredentials') : t('errors.network'))
      setPassword('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout>
      <form onSubmit={submit} noValidate className="contents">
        <AuthHeading title={t('auth.welcome')} lead={t('auth.enterCredentials')} />
        {expired && !error && <Alert kind="warn" icon="clock">{t('auth.sessionExpired')}</Alert>}
        {error && <Alert kind="error">{error}</Alert>}
        <label className="field field-lg">
          {t('auth.username')}
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder={t('auth.usernamePlaceholder')} autoComplete="username" autoFocus aria-invalid={!!error} />
        </label>
        <label className="field field-lg">
          {t('auth.password')}
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" aria-invalid={!!error} />
        </label>
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-semibold">{t('auth.forgot')}</Link>
        </div>
        <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
          {busy && <span className="spinner size-4 border-t-white" />}
          {t('auth.signIn')}
        </button>
      </form>
    </AuthLayout>
  )
}
