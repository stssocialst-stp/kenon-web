import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatNumber } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useLocations } from '../common/locations'
import { useListParams } from '../common/useListParams'
import { GrupoFamiliarListQuery } from './queries'

const FILTERS = ['q', 'district', 'active'] as const

export function FamilyGroupsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.pep') }, { label: t('nav.pepFamilyGroups') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: 'codigo' })
  const [search, setSearch] = useState(filters.q)
  const districts = useLocations('D')
  const district = districts.data?.find((d) => d.uuid === filters.district)
  // gruposFamiliares takes the district's Relay id (pep_plus decodes it).
  const vars = { first: pageSize, offset, search: filters.q || undefined, distritoId: district?.id, ativo: filters.active === '1' ? true : undefined }
  const list = useQuery({ queryKey: ['pepGroups', vars], queryFn: () => gqlRequest(GrupoFamiliarListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.gruposFamiliares?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.gruposFamiliares?.totalCount ?? 0
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.district && { key: 'district', label: `${t('fields.district')}: ${district?.name ?? '…'}`, onRemove: () => update({ district: null }) },
    filters.active && { key: 'active', label: t('pep.groups.onlyActive'), onRemove: () => update({ active: null }) },
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader title={t('pep.groups.title')} subtitle={t('pep.groups.subtitle')} />
      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, district: null, active: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('pep.groups.searchPlaceholder')} />
        <label className="field w-44">
          {t('fields.district')}
          <select value={filters.district} onChange={(e) => update({ district: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
          </select>
        </label>
        <label className="check h-10"><input type="checkbox" checked={filters.active === '1'} onChange={(e) => update({ active: e.target.checked ? '1' : null })} />{t('pep.groups.onlyActive')}</label>
      </FilterBar>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard total={total} label={t('pep.groups.countLabel', { count: total })} fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="people" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}>
        <table className="table">
          <thead><tr><th>{t('pep.groups.code')}</th><th>{t('pep.groups.name')}</th><th>{t('fields.district')}</th><th>{t('pep.groups.locality')}</th><th className="text-right">{t('pep.groups.families')}</th><th className="text-right">{t('pep.groups.sessions')}</th><th>{t('fields.status')}</th></tr></thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={7} />}
            {rows.map((g) => (
              <tr key={g.id}>
                <td className="font-mono text-[13px]">{g.codigo}</td>
                <td className="font-semibold">{g.nome}</td>
                <td>{g.distrito?.name ?? '—'}</td>
                <td>{g.localidade?.name ?? '—'}</td>
                <td className="num">{formatNumber(g.numeroFamilias, lang)}</td>
                <td className="num">{(g.sessaopepSet?.totalCount ?? 0) > 0 ? <Link to={`/pep/sessions?q=${encodeURIComponent(g.codigo.split('-')[0])}`}>{formatNumber(g.sessaopepSet?.totalCount, lang)}</Link> : '0'}</td>
                <td><span className={`badge ${g.ativo ? 'badge-ok' : 'badge-neutral'}`}>{g.ativo ? t('pep.groups.active') : t('pep.groups.inactive')}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResultsCard>
    </Page>
  )
}
