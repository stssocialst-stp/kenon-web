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
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useListParams } from '../common/useListParams'
import type { PaymentCycleStatus } from '../../gql/graphql'
import { PaymentCycleListQuery } from './queries'

const FILTERS = ['q', 'status'] as const
const STATUSES: PaymentCycleStatus[] = ['ACTIVE', 'PENDING', 'SUSPENDED']
const BADGE: Record<PaymentCycleStatus, string> = { ACTIVE: 'badge-ok', PENDING: 'badge-warn', SUSPENDED: 'badge-neutral' }

export function PaymentCyclesPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.section.payments') }, { label: t('nav.paymentCycles') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: '-startDate' })
  const [search, setSearch] = useState(filters.q)
  const vars = { first: pageSize, offset, search: filters.q || undefined, status: (filters.status || undefined) as PaymentCycleStatus | undefined }
  const list = useQuery({ queryKey: ['paymentCycles', vars], queryFn: () => gqlRequest(PaymentCycleListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.paymentCycle?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.paymentCycle?.totalCount ?? 0
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.status && { key: 'status', label: `${t('fields.status')}: ${t(`paymentCycles.status.${filters.status}`)}`, onRemove: () => update({ status: null }) },
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader title={t('nav.paymentCycles')} subtitle={t('paymentCycles.subtitle')} />
      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, status: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('paymentCycles.searchPlaceholder')} />
        <label className="field w-44">
          {t('fields.status')}
          <select value={filters.status} onChange={(e) => update({ status: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {STATUSES.map((s) => <option key={s} value={s}>{t(`paymentCycles.status.${s}`)}</option>)}
          </select>
        </label>
      </FilterBar>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard
        total={total}
        label={t('paymentCycles.countLabel', { count: total })}
        fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="cycle" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}
      >
        <table className="table">
          <thead><tr><th>{t('paymentCycles.code')}</th><th>{t('paymentCycles.period')}</th><th>{t('fields.status')}</th><th>{t('fields.created')}</th><th><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={5} />}
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="font-mono text-[13px] font-semibold">{c.code}</td>
                <td className="tabular-nums">{formatDate(c.startDate, lang)} – {formatDate(c.endDate, lang)}</td>
                <td><span className={`badge ${BADGE[c.status]}`}>{t(`paymentCycles.status.${c.status}`)}</span></td>
                <td>{formatDate(c.dateCreated, lang)}</td>
                <td className="text-right"><Link className="btn btn-sm" to={`/payrolls?cycle=${encodeURIComponent(c.id)}`}>{t('paymentCycles.payrolls')}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResultsCard>
    </Page>
  )
}
