import { Select } from '../../ui/Select'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog } from '../../ui/Dialog'
import { Pagination } from '../../ui/Pagination'
import { Icon } from '../../ui/icons'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { Page, PageHeader } from '../../ui/layout'
import { toast } from '../../ui/toast'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useListParams } from '../common/useListParams'
import { DeleteRoleMutation, RoleListQuery } from './queries'

const FILTERS = ['q', 'status', 'type'] as const

export function RolesPage() {
  const { t } = useTranslation()
  const { can } = useAuth()
  const queryClient = useQueryClient()
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t('settings.item.roles') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: 'name' })
  const [search, setSearch] = useState(filters.q)
  const vars = {
    first: pageSize, offset, str: filters.q || undefined,
    isBlocked: filters.status === 'blocked' ? true : filters.status === 'active' ? false : undefined,
    isSystem: filters.type === 'system' ? true : filters.type === 'custom' ? false : undefined,
  }
  const list = useQuery({ queryKey: ['roles', vars], queryFn: () => gqlRequest(RoleListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.role?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.role?.totalCount ?? 0
  const [target, setTarget] = useState<{ uuid: string; name: string } | null>(null)
  const del = useMutation({
    mutationFn: (r: { uuid: string; name: string }) => runAsyncMutation(DeleteRoleMutation, { uuids: [r.uuid] }, t('roles.deleteLabel', { name: r.name })),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['roles'] }); toast(t('roles.deleted'), 'ok'); setTarget(null) },
    onError: (e) => toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error'),
  })
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.status && { key: 'status', label: t(`roles.status.${filters.status}`), onRemove: () => update({ status: null }) },
    filters.type && { key: 'type', label: t(`roles.type.${filters.type}`), onRemove: () => update({ type: null }) },
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader eyebrow={<Link to="/settings">{t('nav.settings')}</Link>} title={t('settings.item.roles')} subtitle={t('roles.subtitle')}
        actions={can('roleCreate') && <Link to="/settings/roles/new" className="btn btn-primary">+ {t('roles.new')}</Link>} />
      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, status: null, type: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('roles.searchPlaceholder')} />
        <label className="field w-40">{t('fields.status')}
          <Select value={filters.status} onChange={(e) => update({ status: e.target.value })}>
            <option value="">{t('common.all')}</option>
            <option value="active">{t('roles.status.active')}</option>
            <option value="blocked">{t('roles.status.blocked')}</option>
          </Select>
        </label>
        <label className="field w-44">{t('roles.typeLabel')}
          <Select value={filters.type} onChange={(e) => update({ type: e.target.value })}>
            <option value="">{t('common.all')}</option>
            <option value="system">{t('roles.type.system')}</option>
            <option value="custom">{t('roles.type.custom')}</option>
          </Select>
        </label>
      </FilterBar>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard total={total} label={t('roles.countLabel', { count: total })} fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="settings" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}>
        <table className="table">
          <thead><tr><th>{t('roles.name')}</th><th>{t('roles.typeLabel')}</th><th className="text-right">{t('roles.rightsCount')}</th><th>{t('fields.status')}</th><th className="w-1"><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={5} />}
            {rows.map((r) => (
              <tr key={r.uuid}>
                <td>
                  <Link to={`/settings/roles/${r.uuid}`} className="font-semibold text-ink no-underline hover:underline">{r.name}</Link>
                  {r.altLanguage && <div className="text-[12px] text-ink-3">{r.altLanguage}</div>}
                </td>
                <td>{r.isSystem > 0 ? <span className="badge badge-info">{t('roles.type.system')}</span> : t('roles.type.custom')}</td>
                <td className="num">{r.rights.totalCount ?? 0}</td>
                <td><span className={`badge ${r.isBlocked ? 'badge-neutral' : 'badge-ok'}`}>{t(r.isBlocked ? 'roles.status.blocked' : 'roles.status.active')}</span></td>
                <td>
                  <div className="flex justify-end gap-1">
                    <Link to={`/settings/roles/${r.uuid}`} className="btn btn-sm" aria-label={t('common.view', { name: r.name })} title={t('common.viewShort')}><Icon name="eye" size={16} /></Link>
                    {can('roleUpdate') && <Link to={`/settings/roles/${r.uuid}/edit`} className="btn btn-sm" title={t('roles.edit', { name: r.name })} aria-label={t('roles.edit', { name: r.name })}><Icon name="pencil" size={16} /></Link>}
                    {can('roleDuplicate') && <Link to={`/settings/roles/new?from=${r.uuid}`} className="btn btn-sm" title={t('roles.duplicate', { name: r.name })} aria-label={t('roles.duplicate', { name: r.name })}><Icon name="copy" size={16} /></Link>}
                    {can('roleDelete') && r.isSystem === 0 && <button type="button" className="btn btn-sm" title={t('roles.delete', { name: r.name })} aria-label={t('roles.delete', { name: r.name })} onClick={() => setTarget({ uuid: r.uuid, name: r.name })}><Icon name="trash" size={16} /></button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResultsCard>
      {target && <ConfirmDialog title={t('roles.deleteTitle')} message={t('roles.deleteMessage', { name: target.name })} confirmLabel={t('roles.deleteConfirm')} danger busy={del.isPending}
        onConfirm={() => del.mutate(target)} onCancel={() => setTarget(null)} />}
    </Page>
  )
}
