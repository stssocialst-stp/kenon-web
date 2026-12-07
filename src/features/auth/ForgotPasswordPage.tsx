import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { graphql } from '../../gql'
import { gqlRequest } from '../../api/client'
import { Icon } from '../../ui/icons'
import { Alert } from '../../ui/layout'
import { AuthHeading, AuthLayout } from './AuthLayout'

const ResetPasswordMutation = graphql(`
  mutation RequestPasswordReset($input: ResetPasswordMutationInput!) {
    resetPassword(input: $input) {
      success
      error
    }
  }
`)

export function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [username, setUsername] = useState('')
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(id)
  }, [cooldown])

  const send = async () => {
    setBusy(true)
    setError(null)
    try {
      await gqlRequest(ResetPasswordMutation, { input: { username: username.trim() } }, { anonymous: true })
      // Same answer whether or not the user exists, to avoid account enumeration.
      setSentTo(username.trim())
      setCooldown(60)
    } catch {
      setError(t('errors.network'))
    } finally {
      setBusy(false)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!username.trim()) return setError(t('auth.usernameRequired'))
    void send()
  }

  if (sentTo) {
    return (
      <AuthLayout>
        <div className="flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary"><Icon name="mail" size={26} /></div>
        <AuthHeading title={t('auth.checkEmail')} lead={t('auth.checkEmailBody', { username: sentTo })} />
        <Link to="/login" className="btn btn-primary btn-lg">{t('auth.backToLogin')}</Link>
        <p className="text-sm text-muted">
          {t('auth.notReceived')}{' '}
          {cooldown > 0 ? t('auth.resendIn', { seconds: cooldown }) : <button className="link-btn text-sm" onClick={() => void send()}>{t('auth.resend')}</button>}
        </p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <form onSubmit={submit} noValidate className="contents">
        <Link to="/login" className="text-sm font-semibold no-underline">← {t('auth.backToLogin')}</Link>
        <AuthHeading title={t('auth.recoverTitle')} lead={t('auth.recoverBody')} />
        {error && <Alert kind="error">{error}</Alert>}
        <label className="field field-lg">
          {t('auth.username')}
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder={t('auth.usernamePlaceholder')} autoComplete="username" autoFocus />
        </label>
        <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>{t('auth.sendLink')}</button>
        <p className="text-[13px] text-muted">{t('auth.noEmailHint')}</p>
      </form>
    </AuthLayout>
  )
}
