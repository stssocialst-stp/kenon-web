import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { graphql } from '../../gql'
import { gqlRequest } from '../../api/client'
import { Alert } from '../../ui/layout'
import { AuthHeading, AuthLayout } from './AuthLayout'
import { PasswordInput } from './PasswordInput'

const SetPasswordMutation = graphql(`
  mutation SetNewPassword($input: SetPasswordMutationInput!) {
    setPassword(input: $input) {
      success
      error
    }
  }
`)

/** Public page opened from the e-mail link: /set-password?username=…&token=… */
export function SetPasswordPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const username = params.get('username') ?? ''
  const token = params.get('token') ?? ''
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (pw.length < 8) return setError(t('auth.pwTooShort'))
    if (pw !== pw2) return setError(t('auth.pwMismatch'))
    setBusy(true)
    setError(null)
    try {
      const res = await gqlRequest(SetPasswordMutation, { input: { username, token, newPassword: pw } }, { anonymous: true })
      if (res.setPassword?.success) setDone(true)
      else setError(res.setPassword?.error || t('auth.linkInvalid'))
    } catch {
      setError(t('errors.network'))
    } finally {
      setBusy(false)
    }
  }

  if (!username || !token) {
    return (
      <AuthLayout>
        <AuthHeading title={t('auth.linkInvalidTitle')} lead={t('auth.linkInvalid')} />
        <Link to="/forgot-password" className="btn btn-primary btn-lg">{t('auth.requestNewLink')}</Link>
      </AuthLayout>
    )
  }

  if (done) {
    return (
      <AuthLayout>
        <AuthHeading title={t('auth.pwChanged')} lead={t('auth.pwChangedBody')} />
        <Link to="/login" className="btn btn-primary btn-lg">{t('auth.signIn')}</Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <form onSubmit={submit} noValidate className="contents">
        <AuthHeading title={t('auth.newPasswordTitle')} lead={t('auth.newPasswordBody', { username })} />
        {error && <Alert kind="error">{error}</Alert>}
        <label className="field field-lg">
          {t('auth.newPassword')}
          <PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" autoFocus />
          <span className="field-hint">{t('auth.pwRule')}</span>
        </label>
        <label className="field field-lg">
          {t('auth.confirmPassword')}
          <PasswordInput value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
        </label>
        <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>{t('auth.savePassword')}</button>
      </form>
    </AuthLayout>
  )
}
