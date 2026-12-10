import { Select } from '../../ui/Select'
import { useAuth } from '../../auth/AuthContext'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDate } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { decodeId, useLocations } from '../common/locations'
import { useListParams } from '../common/useListParams'
import type { SessaoPepStatus } from '../../gql/graphql'
import { PepLookupsQuery, SessaoListQuery } from './queries'
import { sessionProgress, STEP_KEYS } from './progress'

const FILTERS = ['q', 'district', 'module', 'status'] as const
const STATUSES: SessaoPepStatus[] = ['PLAN', 'EXEC', 'CANC']

export function SessionsPage() {
  const { can } = useAuth()
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.pep') }, { label: t('nav.pepSessions') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: '-dataSessao' })
  const [search, setSearch] = useState(filters.q)
  const districts = useLocations('D')
  const lookups = useQuery({ queryKey: ['pepLookups'], staleTime: 10 * 60 * 1000, queryFn: () => gqlRequest(PepLookupsQuery) })
  const modules = (lookups.data?.modulosPep?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const district = districts.data?.find((d) => d.uuid === filters.district)
  // pep_plus filters sessions on the district's integer id (django-filter on distrito_id).
  const vars = {
    first: pageSize,
    offset,
    codigo: filters.q || undefined,
    distritoId: district ? String(decodeId(district.id) ?? '') : undefined,
    moduloId: filters.module || undefined,
    status: (filters.status || undefined) as SessaoPepStatus | undefined,
  }
  const list = useQuery({ queryKey: ['pepSessions', vars], queryFn: () => gqlRequest(SessaoListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.sessoesPep?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.sessoesPep?.totalCount ?? 0
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.district && { key: 'district', label: `${t('fields.district')}: ${district?.name ?? '…'}`, onRemove: () => update({ district: null }) },
    filters.module && { key: 'module', label: `${t('pep.sessions.module')}: ${modules.find((m) => m.id === filters.module)?.codigo ?? '…'}`, onRemove: () => update({ module: null }) },
    filters.status && { key: 'status', label: `${t('pep.sessions.phase')}: ${t(`pep.sessions.status.${filters.status}`)}`, onRemove: () => update({ status: null }) },
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader title={t('pep.sessions.title')} subtitle={t('pep.sessions.subtitle')}
        actions={can('pepSessionCreate') && <Link to="/pep/sessions/new" className="btn btn-primary">+ {t('pep.plan.new')}</Link>} />
      <section className="card p-4" aria-label={t('pep.sessions.cycle')}>
        <p className="text-[13px] font-semibold text-muted">{t('pep.sessions.cycle')}</p>
        <ol className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">
          {STEP_KEYS.map((k, i) => (
            <li key={k} className="flex items-start gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{i + 1}</span>
              <span className="text-sm leading-5"><b>{t(`pep.sessions.steps.${k}`)}</b><br /><span className="text-muted">{t(`pep.sessions.stepHints.${k}`)}</span></span>
            </li>
          ))}
        </ol>
      </section>

      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, district: null, module: null, status: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('pep.sessions.searchPlaceholder')} />
        <label className="field w-44">
          {t('fields.district')}
          <Select value={filters.district} onChange={(e) => update({ district: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
          </Select>
        </label>
        <label className="field w-48">
          {t('pep.sessions.module')}
          <Select value={filters.module} onChange={(e) => update({ module: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {modules.map((m) => <option key={m.id} value={m.id}>{m.codigo} · {m.nome}</option>)}
          </Select>
        </label>
        <label className="field w-40">
          {t('pep.sessions.phase')}
          <Select value={filters.status} onChange={(e) => update({ status: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {STATUSES.map((s) => <option key={s} value={s}>{t(`pep.sessions.status.${s}`)}</option>)}
          </Select>
        </label>
      </FilterBar>

      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard
        total={total}
        label={t('pep.sessions.countLabel', { count: total })}
        fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="calendar" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}
      >
        <table className="table">
          <thead>
            <tr>
              <th>{t('pep.sessions.session')}</th><th>{t('pep.sessions.module')}</th><th>{t('fields.district')}</th><th>{t('pep.sessions.date')}</th>
              <th>{t('pep.sessions.trainers')}</th><th>{t('pep.sessions.progress')}</th><th><span className="sr-only">{t('common.actions')}</span></th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={7} />}
            {rows.map((s) => {
              const pr = sessionProgress(s)
              const to = `/pep/sessions/${s.uuid ?? s.id}`
              return (
                <tr key={s.id}>
                  <td>
                    <Link to={to} className="font-mono text-[13px] font-semibold text-primary">{s.codigoSessao}</Link>
                    {s.grupoFamilia && <div className="text-xs text-muted-2">{s.grupoFamilia.nome}</div>}
                  </td>
                  <td>{s.modulo?.nome ?? '—'}</td>
                  <td>{s.distrito?.name ?? '—'}</td>
                  <td className="whitespace-nowrap tabular-nums">{formatDate(s.dataSessao, lang)} <span className="text-muted">{String(s.horaSessao ?? '').slice(0, 5)}</span></td>
                  <td>{t('pep.sessions.trainers', { count: s.tecnicosFormadores?.length ?? 0 })}</td>
                  <td>
                    <div className="flex gap-1" aria-hidden="true">
                      {pr.steps.map((done, i) => <span key={i} className={cn('h-1.5 w-6 rounded-full', done ? 'bg-primary' : 'bg-line')} />)}
                    </div>
                    <span className={cn('mt-1 block text-xs', pr.late ? 'font-semibold text-warn' : 'text-muted')}>
                      {t(`pep.sessions.status.${s.status}`)}{pr.hint && ` · ${t(`pep.sessions.nextHint.${pr.hint}`)}`}
                    </span>
                  </td>
                  <td className="text-right">
                    <Link to={pr.tab ? `${to}?tab=${pr.tab}` : to} className="btn btn-sm whitespace-nowrap" title={pr.next ? t(`pep.sessions.next.${pr.next}`) : undefined}>{t('common.viewShort')}</Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ResultsCard>
    </Page>
  )
}
