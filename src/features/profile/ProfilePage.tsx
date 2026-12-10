import { Select } from '../../ui/Select'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { graphql } from '../../gql'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { LANGUAGES, setLanguage } from '../../i18n'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Alert, Card, Page, PageHeader } from '../../ui/layout'
import { toast } from '../../ui/toast'
import { PasswordInput } from '../auth/PasswordInput'

const ChangePasswordMutation = graphql(`
  mutation ChangeMyPassword($input: ChangePasswordMutationInput!) {
    changePassword(input: $input) {
      clientMutationId
    }
  }
`)

export function ProfilePage({ focusPassword = false }: { focusPassword?: boolean }) {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  useBreadcrumbs([{ label: t('user.profile') }])
  const [oldPw, setOldPw] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  if (!user) return null

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (pw.length < 8) return setError(t('auth.pwTooShort'))
    if (pw !== pw2) return setError(t('auth.pwMismatch'))
    setBusy(true)
    setError(null)
    try {
      await gqlRequest(ChangePasswordMutation, { input: { username: user.username, oldPassword: oldPw, newPassword: pw } })
      toast(t('auth.pwChanged'), 'ok')
      setOldPw(''); setPw(''); setPw2('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page>
      <PageHeader title={t('user.profile')} />
      <div className="grid max-w-[1000px] grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title={t('user.account')}>
          <dl className="kv">
            <dt>{t('fields.name')}</dt><dd>{user.displayName}</dd>
            <dt>{t('auth.username')}</dt><dd>{user.username}</dd>
            <dt>{t('user.roles')}</dt><dd>{user.roles.join(', ') || '—'}</dd>
            <dt>{t('user.locations')}</dt><dd>{user.locations.map((l) => l.name).join(', ') || t('user.national')}</dd>
          </dl>
          <label className="field mt-[18px] max-w-60">
            {t('common.language')}
            <Select value={i18n.language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </Select>
          </label>
        </Card>
        <Card title={t('user.changePassword')}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-3.5">
            {error && <Alert kind="error">{error}</Alert>}
            <label className="field">{t('user.currentPassword')}<PasswordInput value={oldPw} onChange={(e) => setOldPw(e.target.value)} autoComplete="current-password" autoFocus={focusPassword} /></label>
            <label className="field">{t('auth.newPassword')}<PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /><span className="field-hint">{t('auth.pwRule')}</span></label>
            <label className="field">{t('auth.confirmPassword')}<PasswordInput value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" /></label>
            <div><button className="btn btn-primary" disabled={busy || !oldPw || !pw}>{t('auth.savePassword')}</button></div>
          </form>
        </Card>
      </div>
    </Page>
  )
}
