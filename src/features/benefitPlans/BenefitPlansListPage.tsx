import { Select } from '../../ui/Select'
import { planEnd } from './openEnd'
import { useAuth } from '../../auth/AuthContext'
import { useMemo, useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDate, formatNumber } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { sortIndicator, toggleSort, useListParams } from '../common/useListParams'
import { isTestPlan, nowIso, occupancy, periodVariables, PERIODS, planState, STATE_BADGE, type PlanPeriod } from './mapping'
import { BenefitPlanCountsQuery, BenefitPlanListQuery } from './queries'

const FILTERS = ['q', 'period', 'type', 'from', 'to'] as const

export function BenefitPlansListPage() {
  const { can } = useAuth()
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.benefitPlans') }])
  const { page, sort, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: 'code' })
  const [search, setSearch] = useState(filters.q)
  const period = (PERIODS.includes(filters.period as PlanPeriod) ? filters.period : 'active') as PlanPeriod
  // One "now" per visit, so the tab counts and the list agree.
  const now = useMemo(() => nowIso(), [])

  const variables = {
    first: pageSize,
    offset,
    orderBy: [sort],
    search: filters.q || undefined,
    type: (filters.type || undefined) as 'GROUP' | 'INDIVIDUAL' | undefined,
    validFromGte: filters.from ? `${filters.from}T00:00:00` : undefined,
    validToLte: filters.to ? `${filters.to}T23:59:59` : undefined,
    ...periodVariables(period, now),
  }
  const list = useQuery({ queryKey: ['benefitPlans', variables], queryFn: () => gqlRequest(BenefitPlanListQuery, variables), placeholderData: keepPreviousData })
  const counts = useQuery({ queryKey: ['benefitPlanCounts', now], queryFn: () => gqlRequest(BenefitPlanCountsQuery, { now }) })
  const rows = (list.data?.benefitPlan?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.benefitPlan?.totalCount ?? 0

  const submit = (e: FormEvent) => {
    e.preventDefault()
    update({ q: search.trim() })
  }
  const chip = (key: (typeof FILTERS)[number], label: string) => ({ key, label, onRemove: () => { if (key === 'q') setSearch(''); update({ [key]: null }) } })
  const chips = [
    filters.q && chip('q', `${t('common.search')}: ${filters.q}`),
    filters.type && chip('type', `${t('benefitPlans.beneficiaryType')}: ${t(`benefitPlans.type.${filters.type}`)}`),
    filters.from && chip('from', `${t('benefitPlans.validFrom')}: ${formatDate(filters.from, lang)}`),
    filters.to && chip('to', `${t('benefitPlans.validTo')}: ${formatDate(filters.to, lang)}`),
  ].filter((c) => !!c)

  const th = (field: string, label: string, right = false) => (
    <th className={right ? 'text-right' : undefined} aria-sort={sort === field ? 'ascending' : sort === `-${field}` ? 'descending' : undefined}>
      <button onClick={() => update({ sort: toggleSort(sort, field) })}>{label}{sortIndicator(sort, field)}</button>
    </th>
  )

  return (
    <Page>
      <PageHeader title={t('nav.benefitPlans')} subtitle={t('benefitPlans.subtitle')}
        actions={can('benefitPlanCreate') && <Link to="/benefit-plans/new" className="btn btn-primary">+ {t('benefitPlans.form.new')}</Link>} />

      <div role="tablist" aria-label={t('benefitPlans.period')} className="flex flex-wrap gap-2">
        {PERIODS.map((p) => {
          const n = counts.data?.[p]?.totalCount
          return (
            <button
              key={p}
              role="tab"
              aria-selected={period === p}
              onClick={() => update({ period: p === 'active' ? null : p })}
              className={cn(
                'inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold',
                period === p ? 'border-primary bg-primary text-white' : 'border-line bg-white text-ink-2 hover:bg-hover',
              )}
            >
              {t(`benefitPlans.tab.${p}`)}
              {n != null && <span className={cn('rounded-full px-2 text-xs tabular-nums', period === p ? 'bg-white/20' : 'bg-neutral-soft')}>{formatNumber(n, lang)}</span>}
            </button>
          )
        })}
      </div>

      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, type: null, from: null, to: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('benefitPlans.searchPlaceholder')} />
        <label className="field w-48">
          {t('benefitPlans.beneficiaryType')}
          <Select value={filters.type} onChange={(e) => update({ type: e.target.value })}>
            <option value="">{t('common.all')}</option>
            <option value="INDIVIDUAL">{t('benefitPlans.type.INDIVIDUAL')}</option>
            <option value="GROUP">{t('benefitPlans.type.GROUP')}</option>
          </Select>
        </label>
        <label className="field w-44">
          {t('benefitPlans.validFrom')}
          <input type="date" value={filters.from} onChange={(e) => update({ from: e.target.value })} />
        </label>
        <label className="field w-44">
          {t('benefitPlans.validTo')}
          <input type="date" value={filters.to} onChange={(e) => update({ to: e.target.value })} />
        </label>
      </FilterBar>

      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}

      <ResultsCard
        total={total}
        label={t('benefitPlans.countLabel', { count: total })}
        fetching={list.isFetching && !list.isLoading}
        footer={
          <>
            {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="plan" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
            {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
          </>
        }
      >
        <table className="table">
          <thead>
            <tr>
              {th('code', t('fields.code'))}
              {th('name', t('benefitPlans.plan'))}
              <th>{t('fields.type')}</th>
              {th('dateValidFrom', t('benefitPlans.period'))}
              <th className="min-w-52">{t('benefitPlans.occupancy')}</th>
              <th>{t('fields.status')}</th>
              <th><span className="sr-only">{t('common.actions')}</span></th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={7} />}
            {rows.map((p) => {
              const uuid = p.uuid ?? p.id
              const count = (p.type === 'GROUP' ? p.groupbeneficiarySet.totalCount : p.beneficiarySet.totalCount) ?? 0
              const pct = occupancy(count, p.maxBeneficiaries)
              const test = isTestPlan(p)
              const state = planState(p, now)
              return (
                <tr key={p.id}>
                  <td className="font-mono text-[13px]">{p.code}</td>
                  <td>
                    <Link to={`/benefit-plans/${uuid}`} className="font-semibold text-primary">{p.name}</Link>
                    {test && <div className="text-xs text-muted-2">{t('benefitPlans.testHint')}</div>}
                  </td>
                  <td>{t(`benefitPlans.type.${p.type}`)}</td>
                  <td className="whitespace-nowrap tabular-nums">{formatDate(p.dateValidFrom, lang)} – {planEnd(p.dateValidTo) ? formatDate(planEnd(p.dateValidTo), lang) : t('benefitPlans.noEnd')}</td>
                  <td>
                    <div className="flex justify-between gap-3 text-sm tabular-nums">
                      <span className="font-semibold">{formatNumber(count, lang)}</span>
                      <span className="text-muted">{p.maxBeneficiaries ? formatNumber(p.maxBeneficiaries, lang) : t('benefitPlans.noLimit')}</span>
                    </div>
                    {pct != null && (
                      <div className="mt-1 h-1.5 rounded-full bg-line-soft" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={t('benefitPlans.occupancy')}>
                        <div className={cn('h-1.5 rounded-full', pct >= 90 ? 'bg-[#c98a00]' : 'bg-primary')} style={{ width: `${pct}%` }} />
                      </div>
                    )}
                  </td>
                  <td><span className={`badge ${STATE_BADGE[test ? 'test' : state]}`}>{t(`benefitPlans.state.${test ? 'test' : state}`)}</span></td>
                  <td className="whitespace-nowrap text-right">
                    <Link to={`/benefit-plans/${uuid}`} className="btn btn-sm">{t('common.viewShort')}</Link>{' '}
                    {can('benefitPlanUpdate') && <Link to={`/benefit-plans/${uuid}/edit`} className="btn btn-sm">{t('pep.forms.edit')}</Link>}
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
