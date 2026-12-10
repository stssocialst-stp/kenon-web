import { Select } from '../../ui/Select'
import { fetchAllNodes } from '../../api/fetchAll'
import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { ErrorState, Spinner } from '../../ui/states'
import { toast } from '../../ui/toast'
import { decodeId, useLocations } from '../common/locations'
import { toUuid } from '../common/relayId'
import { RoleListQuery } from './queries'
import { CreateUserMutation, UpdateUserMutation, UserDetailQuery } from './userQueries'

const LANGS = ['pt', 'en', 'fr'] as const
type Form = { otherNames: string; lastName: string; username: string; email: string; phone: string; language: string; password: string; confirm: string }
const EMPTY: Form = { otherNames: '', lastName: '', username: '', email: '', phone: '', language: 'pt', password: '', confirm: '' }

export function UserFormPage() {
  const { t } = useTranslation()
  const { id: rawId } = useParams()
  const id = rawId ? toUuid(rawId) : undefined
  const mode = id ? 'edit' : 'new'
  const navigate = useNavigate()
  const { can } = useAuth()
  const queryClient = useQueryClient()
  const detail = useQuery({ queryKey: ['user', id], queryFn: () => gqlRequest(UserDetailQuery, { id: id! }), enabled: !!id })
  const roles = useQuery({ queryKey: ['roles', 'all'], queryFn: () => fetchAllNodes(RoleListQuery, {}, (r) => r.role), staleTime: 60_000 })
  const roleList = roles.data?.nodes ?? []
  const districts = useLocations('D')
  const u = detail.data?.users?.edges[0]?.node
  const [f, setF] = useState<Form>(EMPTY)
  const [roleIds, setRoleIds] = useState<Set<string>>(new Set())
  const [districtIds, setDistrictIds] = useState<Set<string>>(new Set())
  const [changeDistricts, setChangeDistricts] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof Form | 'roles', string>>>({})
  useEffect(() => {
    if (!u) return
    setF({ ...EMPTY, otherNames: u.iUser?.otherNames ?? '', lastName: u.iUser?.lastName ?? '', username: u.username, email: u.iUser?.email ?? '', phone: u.iUser?.phone ?? '', language: u.iUser?.languageId ?? 'pt' })
    setRoleIds(new Set((u.iUser?.roles ?? []).flatMap((r) => (r ? [r.id] : []))))
  }, [u])
  const name = u ? `${u.iUser?.otherNames ?? ''} ${u.iUser?.lastName ?? ''}`.trim() : ''
  const title = mode === 'new' ? t('users.new') : name || u?.username || t('settings.item.users')
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t('settings.item.users'), to: '/settings/users' }, { label: title }])
  const readOnly = mode === 'new' ? !can('userCreate') : !can('userUpdate')
  const set = (k: keyof Form, v: string) => { setF((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: undefined })) }
  const toggle = (setter: typeof setRoleIds, key: string, on: boolean) => setter((p) => { const n = new Set(p); if (on) n.add(key); else n.delete(key); return n })

  const save = useMutation({
    mutationFn: () => {
      const rolesInt = roleList.filter((r) => roleIds.has(r.id)).flatMap((r) => { const n = decodeId(r.id); return n == null ? [] : [n] })
      const districtsInt = (districts.data ?? []).filter((d) => districtIds.has(d.uuid)).flatMap((d) => { const n = decodeId(d.id); return n == null ? [] : [n] })
      const common = {
        otherNames: f.otherNames.trim(), lastName: f.lastName.trim(), username: f.username.trim(), email: f.email.trim() || null, phone: f.phone.trim() || null,
        language: f.language, roles: rolesInt, userTypes: ['INTERACTIVE'], ...(f.password ? { password: f.password } : {}),
        ...(mode === 'new' || changeDistricts ? { districts: districtsInt } : {}),
      }
      const label = t(mode === 'new' ? 'users.createLabel' : 'users.updateLabel', { name: `${common.otherNames} ${common.lastName}` })
      return mode === 'new' ? runAsyncMutation(CreateUserMutation, common, label) : runAsyncMutation(UpdateUserMutation, { ...common, uuid: toUuid(u!.id) }, label)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      await queryClient.invalidateQueries({ queryKey: ['user'] })
      toast(t(mode === 'new' ? 'users.created' : 'users.updated'), 'ok')
      navigate('/settings/users')
    },
    onError: (e) => toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error'),
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const err: typeof errors = {}
    for (const k of ['otherNames', 'lastName', 'username'] as const) if (!f[k].trim()) err[k] = t('validation.required')
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) err.email = t('users.invalidEmail')
    if (mode === 'new' && !f.password) err.password = t('validation.required')
    if (f.password && f.password.length < 8) err.password = t('users.passwordShort')
    if (f.password !== f.confirm) err.confirm = t('users.passwordMismatch')
    if (roleIds.size === 0) err.roles = t('users.pickRole')
    setErrors(err)
    if (Object.keys(err).length === 0) save.mutate()
  }

  if (id && detail.isLoading) return <Page><Spinner /></Page>
  if (detail.isError) return <Page><ErrorState error={detail.error} onRetry={() => void detail.refetch()} /></Page>
  if (id && !u) return <Page><Alert kind="warn">{t('users.notFound')}</Alert></Page>

  const input = (k: keyof Form, label: string, props: { type?: string; required?: boolean; autoComplete?: string } = {}) => (
    <label className="field"><span>{label}{props.required && <span aria-hidden="true"> *</span>}</span>
      <input type={props.type ?? 'text'} autoComplete={props.autoComplete} value={f[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={!!errors[k]} />
      {errors[k] && <span className="field-error">{errors[k]}</span>}
    </label>
  )

  return (
    <Page>
      <BackLink to="/settings/users">{t('settings.item.users')}</BackLink>
      <PageHeader title={title} subtitle={u ? u.username : undefined} />
      <form onSubmit={submit} noValidate>
        <fieldset disabled={readOnly || save.isPending} className="grid gap-5">
          <Card title={t('users.identity')}>
            <div className="grid gap-4 sm:grid-cols-2">
              {input('otherNames', t('fields.firstName'), { required: true })}
              {input('lastName', t('fields.lastName'), { required: true })}
              {input('email', t('users.email'), { type: 'email', autoComplete: 'off' })}
              {input('phone', t('users.phone'))}
              <label className="field"><span>{t('users.language')}</span>
                <Select value={f.language} onChange={(e) => set('language', e.target.value)}>{LANGS.map((l) => <option key={l} value={l}>{t(`users.languages.${l}`)}</option>)}</Select>
              </label>
            </div>
          </Card>
          <Card title={t('users.access')}>
            <div className="grid gap-4 sm:grid-cols-3">
              {input('username', t('users.username'), { required: true, autoComplete: 'off' })}
              {input('password', mode === 'new' ? t('users.password') : t('users.newPassword'), { type: 'password', required: mode === 'new', autoComplete: 'new-password' })}
              {input('confirm', t('users.confirmPassword'), { type: 'password', required: mode === 'new', autoComplete: 'new-password' })}
            </div>
            {mode === 'edit' && <p className="mt-2 text-[13px] text-ink-3">{t('users.passwordKeep')}</p>}
          </Card>
          <Card title={<span>{t('users.roles')} <span aria-hidden="true">*</span> <span className="ml-1 text-sm font-normal text-ink-3">{t('roles.selectedCount', { count: roleIds.size })}</span></span>}>
            {roles.isLoading && <Spinner />}
            <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
              {roleList.map((r) => (
                <label key={r.id} className="check text-sm">
                  <input type="checkbox" checked={roleIds.has(r.id)} disabled={r.isBlocked && !roleIds.has(r.id)} onChange={(e) => { toggle(setRoleIds, r.id, e.target.checked); setErrors((p) => ({ ...p, roles: undefined })) }} />
                  <span>{r.name}{r.isBlocked && <span className="ml-1 text-ink-3">({t('roles.status.blocked')})</span>} <span className="text-[12px] text-ink-3">· {t('users.rightsN', { count: r.rights.totalCount ?? 0 })}</span></span>
                </label>
              ))}
            </div>
            {errors.roles && <p className="field-error mt-2">{errors.roles}</p>}
            {can('roleSearch') && <p className="mt-3 text-[13px]"><Link to="/settings/roles">{t('users.manageRoles')}</Link></p>}
          </Card>
          <Card title={t('users.districts')}>
            {mode === 'edit' && <label className="check mb-3"><input type="checkbox" checked={changeDistricts} onChange={(e) => setChangeDistricts(e.target.checked)} />{t('users.changeDistricts')}</label>}
            {(mode === 'new' || changeDistricts) && <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2 xl:grid-cols-4">
              {districts.data?.map((d) => (
                <label key={d.uuid} className="check text-sm"><input type="checkbox" checked={districtIds.has(d.uuid)} onChange={(e) => toggle(setDistrictIds, d.uuid, e.target.checked)} />{d.name}</label>
              ))}
            </div>}
            <p className="mt-3 text-[13px] text-ink-3">{t(mode === 'edit' && !changeDistricts ? 'users.districtsKeep' : 'users.districtsHint')}</p>
          </Card>
          {!readOnly && <div className="flex justify-end gap-2">
            <Link to="/settings/users" className="btn">{t('school.cancelBtn')}</Link>
            <button type="submit" className="btn btn-primary">{save.isPending ? t('school.saving') : t('school.saveBtn')}</button>
          </div>}
        </fieldset>
      </form>
    </Page>
  )
}
