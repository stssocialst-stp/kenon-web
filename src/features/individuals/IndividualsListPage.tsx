import { Select } from '../../ui/Select'
import { ImportButton } from '../imports/ImportsPage'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog } from '../../ui/Dialog'
import { Icon } from '../../ui/icons'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { ageFrom } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { toast } from '../../ui/toast'
import { LOCATION_LEVEL, useLocations } from '../common/locations'
import { sortIndicator, toggleSort, useListParams } from '../common/useListParams'
import { readIndividual } from './mapping'
import { DeleteIndividualMutation, UndoDeleteIndividualMutation, IndividualListQuery } from './queries'

const FILTERS = ['q', 'district', 'sex', 'idProblem', 'child', 'deleted'] as const

export function IndividualsListPage() {
  const { t } = useTranslation()
  const { can } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  useBreadcrumbs([{ label: t('nav.section.beneficiaries') }, { label: t('nav.individuals') }])
  const { page, sort, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: 'lastName' })
  const [search, setSearch] = useState(filters.q)
  const [toDelete, setToDelete] = useState<{ uuid: string; name: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const districts = useLocations('D')

  const variables = {
    first: pageSize,
    offset,
    orderBy: [sort],
    search: filters.q || undefined,
    sex: filters.sex || undefined,
    parentLocation: filters.district || undefined,
    parentLocationLevel: filters.district ? LOCATION_LEVEL.D : undefined,
    isIdProblem: filters.idProblem === '1' ? true : undefined,
    isChild: filters.child === '1' ? true : undefined,
    isDeleted: filters.deleted === '1',
  }
  const list = useQuery({
    queryKey: ['individuals', variables],
    queryFn: () => gqlRequest(IndividualListQuery, variables),
    placeholderData: keepPreviousData,
  })
  const rows = (list.data?.individual?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.individual?.totalCount ?? 0

  const submit = (e: FormEvent) => {
    e.preventDefault()
    update({ q: search.trim() })
  }

  const [restoring, setRestoring] = useState<string | null>(null)
  const restore = async (uuid: string, name: string) => {
    setRestoring(uuid)
    try {
      await runAsyncMutation(UndoDeleteIndividualMutation, { ids: [uuid] }, t('individuals.restoreLabel', { name }))
      toast(t('individuals.restored', { name }), 'ok')
      await queryClient.invalidateQueries({ queryKey: ['individuals'] })
    } catch (e) {
      toast(t('errors.actionFailed', { message: (e as Error).message }), 'error')
    } finally {
      setRestoring(null)
    }
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await runAsyncMutation(DeleteIndividualMutation, { ids: [toDelete.uuid] }, t('individuals.deleteLabel', { name: toDelete.name }))
      toast(t('individuals.deleted', { name: toDelete.name }), 'ok')
      await queryClient.invalidateQueries({ queryKey: ['individuals'] })
    } catch (e) {
      toast(t('errors.actionFailed', { message: (e as Error).message }), 'error')
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  const districtName = districts.data?.find((d) => d.uuid === filters.district)?.name
  const chip = (key: (typeof FILTERS)[number], label: string) => ({ key, label, onRemove: () => { if (key === 'q') setSearch(''); update({ [key]: null }) } })
  const chips = [
    filters.q && chip('q', `${t('common.search')}: ${filters.q}`),
    filters.district && chip('district', `${t('fields.district')}: ${districtName ?? '…'}`),
    filters.sex && chip('sex', `${t('fields.sex')}: ${t(`sex.${filters.sex}`)}`),
    filters.idProblem && chip('idProblem', t('individuals.filter.idProblem')),
    filters.child && chip('child', t('individuals.filter.child')),
    filters.deleted && chip('deleted', t('individuals.filter.deleted')),
  ].filter((c) => !!c)

  const th = (field: string, label: string, right = false) => (
    <th className={right ? 'text-right' : undefined} aria-sort={sort === field ? 'ascending' : sort === `-${field}` ? 'descending' : undefined}>
      <button onClick={() => update({ sort: toggleSort(sort, field) })}>{label}{sortIndicator(sort, field)}</button>
    </th>
  )

  return (
    <Page>
      <PageHeader
        title={t('nav.individuals')}
        subtitle={t('individuals.subtitle')}
        actions={can('individualCreate') && <div className="flex gap-2"><ImportButton /><Link to="/individuals/new" className="btn btn-primary"><Icon name="plus" />{t('individuals.enrol')}</Link></div>}
      />

      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, district: null, sex: null, idProblem: null, child: null, deleted: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('individuals.searchPlaceholder')} />
        <label className="field w-44">
          {t('fields.district')}
          <Select value={filters.district} onChange={(e) => update({ district: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
          </Select>
        </label>
        <label className="field w-36">
          {t('fields.sex')}
          <Select value={filters.sex} onChange={(e) => update({ sex: e.target.value })}>
            <option value="">{t('common.all')}</option>
            <option value="F">{t('sex.F')}</option>
            <option value="M">{t('sex.M')}</option>
          </Select>
        </label>
        <label className="check h-10">
          <input type="checkbox" checked={filters.idProblem === '1'} onChange={(e) => update({ idProblem: e.target.checked ? '1' : null })} />
          {t('individuals.filter.idProblem')}
        </label>
        <label className="check h-10">
          <input type="checkbox" checked={filters.child === '1'} onChange={(e) => update({ child: e.target.checked ? '1' : null })} />
          {t('individuals.filter.child')}
        </label>
        {can('individualDelete') && <label className="check h-10">
          <input type="checkbox" checked={filters.deleted === '1'} onChange={(e) => update({ deleted: e.target.checked ? '1' : null })} />
          {t('individuals.filter.deleted')}
        </label>}
      </FilterBar>

      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}

      <ResultsCard
        total={total}
        label={t('individuals.countLabel', { count: total })}
        fetching={list.isFetching && !list.isLoading}
        footer={
          <>
            {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="search" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
            {total > 0 && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
          </>
        }
      >
        <table className="table">
          <thead>
            <tr>
              {th('lastName', t('fields.name'))}
              <th>{t('fields.idNumber')}</th>
              <th>{t('fields.district')}</th>
              {th('-dob', t('fields.age'), true)}
              <th>{t('fields.sex')}</th>
              <th><span className="sr-only">{t('common.actions')}</span></th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={6} />}
            {rows.map((r) => {
              const v = readIndividual(r)
              const age = ageFrom(r.dob)
              const uuid = r.uuid ?? r.id
              return (
                <tr key={r.id}>
                  <td>
                    <Link className="font-semibold text-ink no-underline hover:underline" to={`/individuals/${uuid}`}>{v.fullName}</Link>
                    {v.nickname && <div className="text-xs text-muted-2">“{v.nickname}”</div>}
                  </td>
                  <td className={v.idNumber ? undefined : 'missing'}>{v.idNumber ?? t('common.missing')}</td>
                  <td>{r.distrito ?? r.location?.name ?? '—'}</td>
                  <td className="num">{age ?? '—'}{v.dobEstimated && <span title={t('individuals.estimatedAge')}>*</span>}</td>
                  <td>{v.sex ? t(`sex.${v.sex}`) : '—'}</td>
                  <td>
                    <div className="flex justify-end gap-0.5">
                      <button className="icon-btn icon-btn-sm" aria-label={t('common.view', { name: v.fullName })} title={t('common.viewShort')} onClick={() => navigate(`/individuals/${uuid}`)}><Icon name="eye" size={16} /></button>
                      {can('individualUpdate') && <button className="icon-btn icon-btn-sm" aria-label={t('common.edit', { name: v.fullName })} title={t('common.editShort')} onClick={() => navigate(`/individuals/${uuid}/edit`)}><Icon name="pencil" size={16} /></button>}
                      {filters.deleted === '1' ? can('individualDelete') && <button className="btn btn-sm" disabled={restoring === uuid} onClick={() => void restore(uuid, v.fullName)}>{t('individuals.restore')}</button> : <>
                      {can('individualDelete') && <button className="icon-btn icon-btn-sm" aria-label={t('common.delete', { name: v.fullName })} title={t('common.deleteShort')} onClick={() => setToDelete({ uuid, name: v.fullName })}><Icon name="trash" size={16} /></button>}
                      </>}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ResultsCard>

      {toDelete && (
        <ConfirmDialog
          title={t('individuals.deleteTitle')}
          message={t('individuals.deleteMessage', { name: toDelete.name })}
          confirmLabel={t('common.deleteShort')}
          danger
          busy={deleting}
          onConfirm={() => void confirmDelete()}
          onCancel={() => setToDelete(null)}
        />
      )}
    </Page>
  )
}
