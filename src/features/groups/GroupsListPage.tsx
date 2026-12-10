import { Select } from '../../ui/Select'
import { ImportButton } from '../imports/ImportsPage'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Icon } from '../../ui/icons'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { ageFrom } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { LOCATION_LEVEL, useLocations } from '../common/locations'
import { sortIndicator, toggleSort, useListParams } from '../common/useListParams'
import { readIndividual } from '../individuals/mapping'
import { pfvBadge, readGroup } from './mapping'
import { GroupListQuery } from './queries'
import { useAuth } from '../../auth/AuthContext'
import { GroupDialog } from './GroupForms'

const FILTERS = ['q', 'district', 'sex', 'child', 'idProblem'] as const

export function GroupsListPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  useBreadcrumbs([{ label: t('nav.section.beneficiaries') }, { label: t('nav.groups') }])
  const { page, sort, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: 'code' })
  const [search, setSearch] = useState(filters.q)
  const districts = useLocations('D')
  const lang = i18n.language

  const variables = {
    first: pageSize,
    offset,
    orderBy: [sort],
    search: filters.q || undefined,
    sex: filters.sex || undefined,
    parentLocation: filters.district || undefined,
    parentLocationLevel: filters.district ? LOCATION_LEVEL.D : undefined,
    hasChild: filters.child === '1' ? true : undefined,
    isIdProblem: filters.idProblem === '1' ? true : undefined,
  }
  const { can } = useAuth()
  const [creating, setCreating] = useState(false)
  const list = useQuery({ queryKey: ['groups', variables], queryFn: () => gqlRequest(GroupListQuery, variables), placeholderData: keepPreviousData })
  const rows = (list.data?.group?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.group?.totalCount ?? 0

  const submit = (e: FormEvent) => {
    e.preventDefault()
    update({ q: search.trim() })
  }
  const districtName = districts.data?.find((d) => d.uuid === filters.district)?.name
  const chip = (key: (typeof FILTERS)[number], label: string) => ({ key, label, onRemove: () => { if (key === 'q') setSearch(''); update({ [key]: null }) } })
  const chips = [
    filters.q && chip('q', `${t('common.search')}: ${filters.q}`),
    filters.district && chip('district', `${t('fields.district')}: ${districtName ?? '…'}`),
    filters.sex && chip('sex', `${t('groups.headSex')}: ${t(`sex.${filters.sex}`)}`),
    filters.child && chip('child', t('groups.filter.hasChild')),
    filters.idProblem && chip('idProblem', t('individuals.filter.idProblem')),
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader title={t('nav.groups')} subtitle={t('groups.subtitle')} actions={<><ImportButton />{can('groupCreate') && <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>{t('groups.form.new')}</button>}</>} />
      {creating && <GroupDialog onClose={() => setCreating(false)} onCreated={(code) => { setSearch(code); update({ q: code, page: null }) }} />}

      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, district: null, sex: null, child: null, idProblem: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('groups.searchPlaceholder')} />
        <label className="field w-44">
          {t('fields.district')}
          <Select value={filters.district} onChange={(e) => update({ district: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
          </Select>
        </label>
        <label className="field w-40">
          {t('groups.headSex')}
          <Select value={filters.sex} onChange={(e) => update({ sex: e.target.value })}>
            <option value="">{t('common.all')}</option>
            <option value="F">{t('sex.F')}</option>
            <option value="M">{t('sex.M')}</option>
          </Select>
        </label>
        <label className="check h-10">
          <input type="checkbox" checked={filters.child === '1'} onChange={(e) => update({ child: e.target.checked ? '1' : null })} />
          {t('groups.filter.hasChild')}
        </label>
        <label className="check h-10">
          <input type="checkbox" checked={filters.idProblem === '1'} onChange={(e) => update({ idProblem: e.target.checked ? '1' : null })} />
          {t('individuals.filter.idProblem')}
        </label>
      </FilterBar>

      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}

      <ResultsCard
        total={total}
        label={t('groups.countLabel', { count: total })}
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
              <th aria-sort={sort === 'code' ? 'ascending' : sort === '-code' ? 'descending' : undefined}><button onClick={() => update({ sort: toggleSort(sort, 'code') })}>{t('fields.code')}{sortIndicator(sort, 'code')}</button></th>
              <th>{t('groups.head')}</th>
              <th>{t('fields.district')}</th>
              <th>{t('fields.idNumber')}</th>
              <th className="text-right">{t('fields.age')}</th>
              <th>{t('fields.sex')}</th>
              <th className="text-right">PMT</th>
              <th>{t('groups.pfvStatus')}</th>
              <th><span className="sr-only">{t('common.actions')}</span></th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={9} />}
            {rows.map((g) => {
              const h = g.head ? readIndividual(g.head) : null
              const x = readGroup(g.jsonExt, g.head?.jsonExt)
              const uuid = g.uuid ?? g.id
              return (
                <tr key={g.id}>
                  <td className="font-mono text-[13px]"><Link to={`/groups/${uuid}`} className="text-primary">{g.code}</Link></td>
                  <td>
                    {h ? <Link className="font-semibold text-ink no-underline hover:underline" to={`/individuals/${g.head!.uuid ?? g.head!.id}`}>{h.fullName}</Link> : <span className="missing">{t('groups.noHead')}</span>}
                    {h?.nickname && <div className="text-xs text-muted-2">“{h.nickname}”</div>}
                  </td>
                  <td>{(g.location?.type === 'D' ? g.location.name : g.location?.parent?.type === 'D' ? g.location.parent.name : g.location?.name) ?? '—'}</td>
                  <td className={h?.idNumber ? 'text-muted' : 'missing'}>{h?.idNumber ?? '—'}</td>
                  <td className="num">{g.head ? ageFrom(g.head.dob) ?? '—' : '—'}</td>
                  <td>{h?.sex ?? '—'}</td>
                  <td className="num">{x.pmtScore != null ? x.pmtScore.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}</td>
                  <td>{x.pfvStatus ? <span className={`badge ${pfvBadge(x.pfvStatus)}`}>{x.pfvStatus}</span> : '—'}</td>
                  <td><div className="flex justify-end"><button className="icon-btn icon-btn-sm" aria-label={t('common.view', { name: g.code })} onClick={() => navigate(`/groups/${uuid}`)}><Icon name="eye" size={16} /></button></div></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ResultsCard>
    </Page>
  )
}
