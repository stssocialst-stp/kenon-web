import { Select } from '../../ui/Select'
import { fetchAllNodes } from '../../api/fetchAll'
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
import { formatDateTime } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { toast } from '../../ui/toast'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { decodeId, useLocations } from '../common/locations'
import { useListParams } from '../common/useListParams'
import { toUuid } from '../common/relayId'
import { RoleListQuery } from './queries'
import { DeleteUserMutation, UserListQuery } from './userQueries'

const FILTERS = ['q', 'role', 'district', 'deleted'] as const

export function UsersPage() {
  const { t, i18n } = useTranslation()
  const { can, user } = useAuth()
  const queryClient = useQueryClient()
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t('settings.item.users') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: 'name' })
  const [search, setSearch] = useState(filters.q)
  const roles = useQuery({ queryKey: ['roles', 'all'], queryFn: () => fetchAllNodes(RoleListQuery, {}, (r) => r.role), staleTime: 60_000 })
  const roleList = roles.data?.nodes ?? []
  const districts = useLocations('D')
  const role = roleList.find((r) => r.uuid === filters.role)
  const district = districts.data?.find((d) => d.uuid === filters.district)
  const vars = {
    first: pageSize, offset, str: filters.q || undefined, roleId: role ? decodeId(role.id) ?? undefined : undefined,
    districtId: district ? decodeId(district.id) ?? undefined : undefined, showDeleted: filters.deleted === '1' || undefined,
  }
  const list = useQuery({ queryKey: ['users', vars], queryFn: () => gqlRequest(UserListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.users?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.users?.totalCount ?? 0
  const [target, setTarget] = useState<{ id: string; name: string } | null>(null)
  const del = useMutation({
    mutationFn: (u: { id: string; name: string }) => runAsyncMutation(DeleteUserMutation, { uuids: [toUuid(u.id)] }, t('users.deleteLabel', { name: u.name })),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['users'] }); toast(t('users.deleted'), 'ok'); setTarget(null) },
    onError: (e) => toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error'),
  })
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.role && { key: 'role', label: `${t('users.roles')}: ${role?.name ?? '…'}`, onRemove: () => update({ role: null }) },
    filters.district && { key: 'district', label: `${t('fields.district')}: ${district?.name ?? '…'}`, onRemove: () => update({ district: null }) },
    filters.deleted && { key: 'deleted', label: t('users.showDeleted'), onRemove: () => update({ deleted: null }) },
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader eyebrow={<Link to="/settings">{t('nav.settings')}</Link>} title={t('settings.item.users')} subtitle={t('users.subtitle')}
        actions={can('userCreate') && <Link to="/settings/users/new" className="btn btn-primary">+ {t('users.new')}</Link>} />
      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, role: null, district: null, deleted: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('users.searchPlaceholder')} />
        <label className="field w-52">{t('users.roles')}
          <Select value={filters.role} onChange={(e) => update({ role: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {roleList.map((r) => <option key={r.uuid} value={r.uuid}>{r.name}</option>)}
          </Select>
        </label>
        <label className="field w-40">{t('fields.district')}
          <Select value={filters.district} onChange={(e) => update({ district: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
          </Select>
        </label>
        <label className="check h-10"><input type="checkbox" checked={filters.deleted === '1'} onChange={(e) => update({ deleted: e.target.checked ? '1' : null })} />{t('users.showDeleted')}</label>
      </FilterBar>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard total={total} label={t('users.countLabel', { count: total })} fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="people" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}>
        <table className="table">
          <thead><tr><th>{t('users.name')}</th><th>{t('users.username')}</th><th>{t('users.roles')}</th><th>{t('users.contact')}</th><th>{t('users.lastLogin')}</th><th className="w-1"><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={6} />}
            {rows.map((u) => {
              const name = `${u.iUser?.otherNames ?? ''} ${u.iUser?.lastName ?? ''}`.trim() || u.username
              const self = u.username === user?.username
              return (
                <tr key={u.id}>
                  <td>{filters.deleted ? <span className="font-semibold">{name}</span> : <Link to={`/settings/users/${encodeURIComponent(u.id)}`} className="font-semibold text-ink no-underline hover:underline">{name}</Link>}</td>
                  <td className="font-mono text-[13px]">{u.username}</td>
                  <td><div className="flex flex-wrap gap-1">{(u.iUser?.roles ?? []).flatMap((r) => (r ? [<span key={r.id} className="badge badge-neutral">{r.name}</span>] : []))}</div></td>
                  <td className="text-[13px]">{u.iUser?.email ?? '—'}<div className="text-ink-3">{u.iUser?.phone ?? ''}</div></td>
                  <td className="whitespace-nowrap text-[13px]">{u.iUser?.lastLogin ? formatDateTime(u.iUser.lastLogin, i18n.language) : t('users.never')}</td>
                  <td>
                    {!filters.deleted && <div className="flex justify-end gap-1">
                      {can('userUpdate') && <Link to={`/settings/users/${encodeURIComponent(u.id)}`} className="btn btn-sm" title={t('users.edit', { name })} aria-label={t('users.edit', { name })}><Icon name="pencil" size={16} /></Link>}
                      {can('userDelete') && !self && <button type="button" className="btn btn-sm" title={t('users.delete', { name })} aria-label={t('users.delete', { name })} onClick={() => setTarget({ id: u.id, name })}><Icon name="trash" size={16} /></button>}
                    </div>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ResultsCard>
      {target && <ConfirmDialog title={t('users.deleteTitle')} message={t('users.deleteMessage', { name: target.name })} confirmLabel={t('roles.deleteConfirm')} danger busy={del.isPending}
        onConfirm={() => del.mutate(target)} onCancel={() => setTarget(null)} />}
    </Page>
  )
}
