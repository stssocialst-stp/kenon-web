import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { ErrorState, Spinner } from '../../ui/states'
import { toast } from '../../ui/toast'
import { SearchField } from '../common/ListParts'
import { ConfirmDialog } from '../../ui/Dialog'
import { CreateRoleMutation, DeleteRoleMutation, DuplicateRoleMutation, ModulesPermissionsQuery, RoleDetailQuery, RoleRightsQuery, UpdateRoleMutation } from './queries'
import { fetchAllNodes } from '../../api/fetchAll'

/** gql_mutation_create_roles_perms -> "mutation create roles" */
export function permLabel(name: string) {
  return name.replace(/^gql_/, '').replace(/_perms$/, '').replace(/_/g, ' ')
}

export function RoleFormPage({ view = false }: { view?: boolean }) {
  const { t } = useTranslation()
  const { uuid } = useParams()
  const [params] = useSearchParams()
  const from = params.get('from')
  const mode: 'new' | 'edit' | 'duplicate' | 'view' = uuid ? (view ? 'view' : 'edit') : from ? 'duplicate' : 'new'
  const sourceUuid = uuid ?? from
  const navigate = useNavigate()
  const { can } = useAuth()
  const queryClient = useQueryClient()
  const detail = useQuery({ queryKey: ['role', sourceUuid], queryFn: () => gqlRequest(RoleDetailQuery, { uuid: sourceUuid! }), enabled: !!sourceUuid })
  const roleRights = useQuery({ queryKey: ['roleRights', sourceUuid], queryFn: () => fetchAllNodes(RoleRightsQuery, { uuid: sourceUuid! }, (r) => r.roleRight), enabled: !!sourceUuid })
  const perms = useQuery({ queryKey: ['modulesPermissions'], queryFn: () => gqlRequest(ModulesPermissionsQuery), staleTime: 3_600_000 })
  const role = detail.data?.role?.edges[0]?.node
  const [name, setName] = useState('')
  const [alt, setAlt] = useState('')
  const [blocked, setBlocked] = useState(false)
  const [rights, setRights] = useState<Set<number>>(new Set())
  const [nameError, setNameError] = useState('')
  const [filter, setFilter] = useState('')
  const [onlySelected, setOnlySelected] = useState(view)
  const [open, setOpen] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!role || !roleRights.data) return
    setName(mode === 'duplicate' ? t('roles.copyOf', { name: role.name }) : role.name)
    setAlt(role.altLanguage ?? ''); setBlocked(mode === 'duplicate' ? false : role.isBlocked)
    setRights(new Set(roleRights.data.nodes.map((n) => n.rightId)))
  }, [role, roleRights.data, mode, t])

  const modules = useMemo(() => (perms.data?.modulesPermissions?.modulePermsList ?? []).flatMap((m) => m?.moduleName ? [{
    name: m.moduleName,
    perms: (m.permissions ?? []).flatMap((p) => p?.permsName && p.permsValue != null ? [{ name: p.permsName, value: p.permsValue }] : []),
  }] : []).sort((a, b) => a.name.localeCompare(b.name)), [perms.data])
  const needle = filter.trim().toLowerCase()
  const visible = modules.map((m) => ({
    ...m,
    shown: m.perms.filter((p) => (!onlySelected || rights.has(p.value)) && (!needle || m.name.toLowerCase().includes(needle) || permLabel(p.name).includes(needle) || String(p.value).includes(needle))),
  })).filter((m) => m.shown.length > 0)
  const known = new Set(modules.flatMap((m) => m.perms.map((p) => p.value)))
  const unknown = [...rights].filter((r) => !known.has(r)).sort((a, b) => a - b)

  const readOnly = mode === 'view' || (mode === 'edit' ? !can('roleUpdate') : mode === 'duplicate' ? !can('roleDuplicate') : !can('roleCreate'))
  const title = mode === 'edit' || mode === 'view' ? role?.name ?? t('settings.item.roles') : mode === 'duplicate' ? t('roles.duplicateTitle') : t('roles.new')
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t('settings.item.roles'), to: '/settings/roles' }, { label: title }])

  const toggle = (values: number[], on: boolean) => setRights((prev) => { const n = new Set(prev); for (const v of values) { if (on) n.add(v); else n.delete(v) } return n })
  const [confirmDelete, setConfirmDelete] = useState(false)
  const del = useMutation({
    mutationFn: () => runAsyncMutation(DeleteRoleMutation, { uuids: [role!.uuid] }, t('roles.deleteLabel', { name: role!.name })),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['roles'] }); toast(t('roles.deleted'), 'ok'); navigate('/settings/roles') },
    onError: (e) => { setConfirmDelete(false); toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error') },
  })
  const save = useMutation({
    mutationFn: () => {
      const common = { name: name.trim(), altLanguage: alt.trim() || null, isBlocked: blocked, isSystem: false, rightsId: [...rights].sort((a, b) => a - b) }
      if (mode === 'edit') return runAsyncMutation(UpdateRoleMutation, { ...common, uuid: role!.uuid, isSystem: role!.isSystem > 0 }, t('roles.updateLabel', { name: common.name }))
      if (mode === 'duplicate') return runAsyncMutation(DuplicateRoleMutation, { ...common, uuid: role!.uuid }, t('roles.duplicateLabel', { name: common.name }))
      return runAsyncMutation(CreateRoleMutation, common, t('roles.createLabel', { name: common.name }))
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['roles'] })
      await queryClient.invalidateQueries({ queryKey: ['role'] })
      toast(t(mode === 'edit' ? 'roles.updated' : 'roles.created'), 'ok')
      navigate(mode === 'edit' && role ? `/settings/roles/${role.uuid}` : '/settings/roles')
    },
    onError: (e) => toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error'),
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setNameError(t('validation.required')); return }
    save.mutate()
  }

  if (sourceUuid && (detail.isLoading || roleRights.isLoading)) return <Page><Spinner /></Page>
  if (detail.isError || roleRights.isError) return <Page><ErrorState error={detail.error ?? roleRights.error} onRetry={() => { void detail.refetch(); void roleRights.refetch() }} /></Page>
  if (sourceUuid && !role) return <Page><Alert kind="warn">{t('roles.notFound')}</Alert></Page>

  return (
    <Page>
      <BackLink to="/settings/roles">{t('settings.item.roles')}</BackLink>
      <PageHeader title={title} subtitle={mode === 'duplicate' && role ? t('roles.duplicateFrom', { name: role.name }) : mode === 'view' && role ? <>{role.altLanguage && `${role.altLanguage} · `}{t(role.isSystem > 0 ? 'roles.type.system' : 'roles.type.custom')} · {t(role.isBlocked ? 'roles.status.blocked' : 'roles.status.active')}</> : undefined}
        actions={mode === 'view' && role && <div className="flex gap-2">
          {can('roleUpdate') && <Link to={`/settings/roles/${role.uuid}/edit`} className="btn">{t('school.editBtn')}</Link>}
          {can('roleDuplicate') && <Link to={`/settings/roles/new?from=${role.uuid}`} className="btn">{t('roles.duplicateBtn')}</Link>}
          {can('roleDelete') && role.isSystem === 0 && <button type="button" className="btn btn-danger" onClick={() => setConfirmDelete(true)}>{t('school.deleteBtn')}</button>}
        </div>} />
      {role && role.isSystem > 0 && (mode === 'edit' || mode === 'view') && <div className="mb-4"><Alert kind="info">{t('roles.systemNote')}</Alert></div>}
      <form onSubmit={submit} noValidate>
        <fieldset disabled={save.isPending} className="grid gap-5">
          <Card title={t('roles.details')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field"><span>{t('roles.name')} <span aria-hidden="true">*</span></span>
                <input disabled={readOnly} value={name} onChange={(e) => { setName(e.target.value); setNameError('') }} aria-invalid={!!nameError} />
                {nameError && <span className="field-error">{nameError}</span>}
              </label>
              <label className="field"><span>{t('roles.altLanguage')}</span><input disabled={readOnly} value={alt} onChange={(e) => setAlt(e.target.value)} /></label>
            </div>
            <label className="check mt-4"><input type="checkbox" disabled={readOnly} checked={blocked} onChange={(e) => setBlocked(e.target.checked)} />{t('roles.blocked')}</label>
          </Card>
          <Card title={<span>{t('roles.permissions')} <span className="ml-1 text-sm font-normal text-ink-3">{t('roles.selectedCount', { count: rights.size })}</span></span>}>
            <div className="mb-4 flex flex-wrap items-end gap-4">
              <div className="w-72"><SearchField value={filter} onChange={setFilter} placeholder={t('roles.filterPlaceholder')} /></div>
              <label className="check h-10"><input type="checkbox" checked={onlySelected} onChange={(e) => setOnlySelected(e.target.checked)} />{t('roles.onlySelected')}</label>
              <div className="ml-auto flex gap-2">
                <button type="button" className="btn btn-sm" onClick={() => setOpen(new Set(modules.map((m) => m.name)))}>{t('roles.expandAll')}</button>
                <button type="button" className="btn btn-sm" onClick={() => setOpen(new Set())}>{t('roles.collapseAll')}</button>
              </div>
            </div>
            {perms.isLoading && <Spinner />}
            {perms.isError && <ErrorState error={perms.error} onRetry={() => void perms.refetch()} />}
            <ul className="divide-y divide-line-soft rounded-md border border-line">
              {visible.map((m) => {
                const values = m.perms.map((p) => p.value)
                const n = values.filter((v) => rights.has(v)).length
                const isOpen = open.has(m.name) || !!needle || onlySelected
                return (
                  <li key={m.name}>
                    <div className="flex items-center gap-3 px-4 py-2.5">
                      <input type="checkbox" disabled={readOnly} aria-label={t('roles.allOfModule', { module: m.name })} checked={n === values.length} ref={(el) => { if (el) el.indeterminate = n > 0 && n < values.length }}
                        onChange={(e) => toggle(values, e.target.checked)} />
                      <button type="button" className="flex flex-1 cursor-pointer items-center justify-between border-0 bg-transparent p-0 text-left" aria-expanded={isOpen}
                        onClick={() => setOpen((p) => { const s = new Set(p); if (s.has(m.name)) s.delete(m.name); else s.add(m.name); return s })}>
                        <span className="font-mono text-sm font-semibold">{m.name}</span>
                        <span className="text-[13px] text-ink-3">{n} / {values.length} {isOpen ? '▾' : '▸'}</span>
                      </button>
                    </div>
                    {isOpen && (
                      <div className="grid gap-x-6 gap-y-1.5 bg-subtle px-4 py-3 pl-11 sm:grid-cols-2 xl:grid-cols-3">
                        {m.shown.map((p) => (
                          <label key={`${m.name}-${p.name}`} className="check text-sm">
                            <input type="checkbox" disabled={readOnly} checked={rights.has(p.value)} onChange={(e) => toggle([p.value], e.target.checked)} />
                            <span>{permLabel(p.name)} <span className="font-mono text-[12px] text-ink-3">{p.value}</span></span>
                          </label>
                        ))}
                      </div>
                    )}
                  </li>
                )
              })}
              {!perms.isLoading && visible.length === 0 && <li className="px-4 py-3 text-sm text-ink-3">{t('common.noResults')}</li>}
            </ul>
            {unknown.length > 0 && <p className="mt-3 text-[13px] text-ink-3">{t('roles.unknownRights', { codes: unknown.join(', ') })}</p>}
          </Card>
          {!readOnly && <div className="flex justify-end gap-2">
            <Link to={mode === 'edit' && role ? `/settings/roles/${role.uuid}` : '/settings/roles'} className="btn">{t('school.cancelBtn')}</Link>
            <button type="submit" className="btn btn-primary">{save.isPending ? t('school.saving') : t('school.saveBtn')}</button>
          </div>}
        </fieldset>
      </form>
      {confirmDelete && role && <ConfirmDialog title={t('roles.deleteTitle')} message={t('roles.deleteMessage', { name: role.name })} confirmLabel={t('roles.deleteConfirm')} danger busy={del.isPending}
        onConfirm={() => del.mutate()} onCancel={() => setConfirmDelete(false)} />}
    </Page>
  )
}
