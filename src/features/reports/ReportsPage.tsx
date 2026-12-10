import { Select } from '../../ui/Select'
import { useQueries, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Icon } from '../../ui/icons'
import { ErrorState, SkeletonRows } from '../../ui/states'
import { formatNumber } from '../../ui/format'
import { Alert, Page, PageHeader } from '../../ui/layout'
import { Tabs } from '../common/DetailParts'
import { FilterBar } from '../common/ListParts'
import { LOCATION_LEVEL, useLocations } from '../common/locations'
import { useListParams } from '../common/useListParams'
import { BenefitPlanListQuery } from '../benefitPlans/queries'
import { occupancy } from '../benefitPlans/mapping'
import { TicketCountsQuery } from '../grievances/queries'
import { PayrollCountsQuery } from '../payrolls/queries'
import { downloadCsv } from './csv'
import { InvoiceCountsQuery, RegistryIndicatorsQuery } from './queries'

const TABS = ['individuals', 'groups', 'beneficiaries', 'payments', 'invoices', 'grievances', 'dataUpdate', 'analytics'] as const
type Tab = (typeof TABS)[number]
const FILTERS = ['tab', 'district'] as const
/** Superset lives behind the same nginx in every environment; override with VITE_SUPERSET_URL. */
export const SUPERSET_URL: string = import.meta.env.VITE_SUPERSET_URL || '/superset'

type Table = { head: string[]; rows: (string | number)[][]; total?: (string | number)[]; numeric: number[] }

export function ReportsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.section.analysis') }, { label: t('nav.reports') }])
  const { filters, update } = useListParams(FILTERS, { sort: '' })
  const tab: Tab = (TABS as readonly string[]).includes(filters.tab) ? (filters.tab as Tab) : 'individuals'
  const registry = tab === 'individuals' || tab === 'groups'
  const districts = useLocations('D')
  const shown = (districts.data ?? []).filter((d) => !filters.district || d.uuid === filters.district)

  const byDistrict = useQueries({
    queries: shown.map((d) => ({
      queryKey: ['report', 'registry', d.uuid],
      queryFn: () => gqlRequest(RegistryIndicatorsQuery, { loc: d.uuid, level: LOCATION_LEVEL.D }),
      enabled: registry,
      staleTime: 60_000,
    })),
  })
  const plans = useQuery({ queryKey: ['report', 'plans'], queryFn: () => gqlRequest(BenefitPlanListQuery, { first: 100, orderBy: ['code'] }), enabled: tab === 'beneficiaries' })
  const payrolls = useQuery({ queryKey: ['payrollCounts'], queryFn: () => gqlRequest(PayrollCountsQuery), enabled: tab === 'payments' })
  const invoices = useQuery({ queryKey: ['report', 'invoices'], queryFn: () => gqlRequest(InvoiceCountsQuery), enabled: tab === 'invoices' })
  const tickets = useQuery({ queryKey: ['ticketCounts'], queryFn: () => gqlRequest(TicketCountsQuery), enabled: tab === 'grievances' })

  const n = (v: number | null | undefined) => v ?? 0
  const sum = (rows: (string | number)[][], i: number) => rows.reduce((a, r) => a + Number(r[i] || 0), 0)
  let table: Table | null = null
  let loading = false
  let error: unknown = null
  let retry = () => {}

  if (registry) {
    loading = districts.isLoading || byDistrict.some((q) => q.isLoading)
    const failed = byDistrict.find((q) => q.isError)
    error = districts.error ?? failed?.error ?? null
    retry = () => byDistrict.forEach((q) => void q.refetch())
    const rows = shown.map((d, i) => {
      const r = byDistrict[i]?.data
      return tab === 'individuals'
        ? [d.name ?? '', n(r?.individuals?.totalCount), n(r?.women?.totalCount), n(r?.children?.totalCount), n(r?.idProblems?.totalCount)]
        : [d.name ?? '', n(r?.groups?.totalCount), n(r?.groupsWithChild?.totalCount), n(r?.groupIdProblems?.totalCount)]
    })
    const head = tab === 'individuals'
      ? [t('fields.district'), t('reports.col.individuals'), t('reports.col.women'), t('reports.col.children'), t('reports.col.idProblems')]
      : [t('fields.district'), t('reports.col.groups'), t('reports.col.withChild'), t('reports.col.idProblems')]
    const numeric = head.map((_, i) => i).slice(1)
    table = { head, rows, numeric, total: rows.length > 1 ? [t('reports.total'), ...numeric.map((i) => sum(rows, i))] : undefined }
  } else if (tab === 'beneficiaries') {
    loading = plans.isLoading; error = plans.error; retry = () => void plans.refetch()
    const rows = (plans.data?.benefitPlan?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).map((p) => {
      const active = n(p.beneficiarySet?.totalCount) + n(p.groupbeneficiarySet?.totalCount)
      const occ = occupancy(active, p.maxBeneficiaries)
      return [`${p.code} · ${p.name}`, String(t(`benefitPlans.type.${p.type}`)), active, p.maxBeneficiaries ?? '—', occ == null ? '—' : `${occ}%`]
    })
    table = { head: [t('reports.col.plan'), t('reports.col.type'), t('reports.col.active'), t('reports.col.max'), t('reports.col.occupancy')], rows, numeric: [2, 3, 4], total: [t('reports.total'), '', sum(rows, 2), '', ''] }
  } else if (tab === 'payments') {
    loading = payrolls.isLoading; error = payrolls.error; retry = () => void payrolls.refetch()
    const d = payrolls.data
    const rows = [
      [t('payrolls.status.PENDING_APPROVAL'), n(d?.pending?.totalCount)],
      [t('payrolls.status.APPROVE_FOR_PAYMENT'), n(d?.approved?.totalCount)],
      [t('payrolls.status.RECONCILED'), n(d?.reconciled?.totalCount)],
      [t('payrolls.status.REJECTED'), n(d?.rejected?.totalCount)],
    ]
    table = { head: [t('fields.status'), t('reports.col.payrolls')], rows, numeric: [1], total: [t('reports.total'), sum(rows, 1)] }
  } else if (tab === 'invoices') {
    loading = invoices.isLoading; error = invoices.error; retry = () => void invoices.refetch()
    const d = invoices.data
    const rows: [string, number][] = [
      [t('transfers.status.0'), n(d?.draft?.totalCount)], [t('transfers.status.1'), n(d?.validated?.totalCount)],
      [t('transfers.status.2'), n(d?.paid?.totalCount)], [t('transfers.status.6'), n(d?.unpaid?.totalCount)],
      [t('transfers.status.7'), n(d?.reconciled?.totalCount)], [t('transfers.status.3'), n(d?.cancelled?.totalCount)],
    ]
    table = { head: [t('fields.status'), t('reports.col.invoices')], rows, numeric: [1], total: [t('reports.total'), sum(rows, 1)] }
  } else if (tab === 'grievances') {
    loading = tickets.isLoading; error = tickets.error; retry = () => void tickets.refetch()
    const d = tickets.data
    const rows = [
      [t('grievances.tab.received'), n(d?.received?.totalCount)], [t('grievances.tab.inProgress'), n(d?.inProgress?.totalCount)],
      [t('grievances.tab.resolved'), n(d?.resolved?.totalCount)], [t('grievances.tab.closed'), n(d?.closed?.totalCount)],
    ]
    table = { head: [t('fields.status'), t('reports.col.tickets')], rows, numeric: [1], total: [t('reports.total'), sum(rows, 1)] }
  }

  const exportCsv = () => table && downloadCsv(`kenon-${tab}-${new Date().toISOString().slice(0, 10)}`, [table.head, ...table.rows, ...(table.total ? [table.total] : [])])
  const fmt = (v: string | number) => (typeof v === 'number' ? formatNumber(v, lang) : v)

  return (
    <Page>
      <PageHeader title={t('nav.reports')} subtitle={t('reports.subtitle')}
        actions={table && <>
          <button className="btn print:hidden" onClick={() => window.print()}><Icon name="download" />{t('reports.exportPdf')}</button>
          <button className="btn print:hidden" onClick={exportCsv} disabled={loading}><Icon name="download" />{t('reports.exportExcel')}</button>
        </>} />
      <div className="mb-4 border-b border-line print:hidden">
        <Tabs label={t('nav.reports')} active={tab} onChange={(k) => update({ tab: k === 'individuals' ? null : k, district: null })}
          tabs={TABS.map((k) => ({ key: k, label: t(`reports.tab.${k}`) }))} />
      </div>
      {registry && (
        <FilterBar onSubmit={(e) => e.preventDefault()} chips={[]} onClearAll={() => update({ district: null })}>
          <label className="field w-48">
            {t('fields.district')}
            <Select value={filters.district} onChange={(e) => update({ district: e.target.value })}>
              <option value="">{t('common.all')}</option>
              {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
            </Select>
          </label>
        </FilterBar>
      )}
      {tab === 'analytics' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted">{t('reports.analyticsHint')}</p>
            <a className="btn" href={SUPERSET_URL} target="_blank" rel="noopener noreferrer">{t('reports.openAnalytics')}</a>
          </div>
          <iframe title={t('reports.tab.analytics')} src={SUPERSET_URL} className="h-[75vh] w-full rounded-md border border-line bg-white" />
        </div>
      )}
      {tab === 'dataUpdate' && (
        <Alert kind="info">
          {t(`reports.soon.${tab}`)}{' '}
          {tab === 'dataUpdate' && <Link to="/tasks">{t('nav.tasks')}</Link>}
        </Alert>
      )}
      {error != null && <ErrorState error={error} onRetry={retry} />}
      {table && error == null && (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead><tr>{table.head.map((h, i) => <th key={h} className={table.numeric.includes(i) ? 'text-right' : undefined}>{h}</th>)}</tr></thead>
            <tbody>
              {loading && <SkeletonRows cols={table.head.length} rows={4} />}
              {!loading && table.rows.map((r, ri) => (
                <tr key={ri}>{r.map((c, i) => <td key={i} className={table.numeric.includes(i) ? 'num' : i === 0 ? 'font-semibold' : undefined}>{fmt(c)}</td>)}</tr>
              ))}
              {!loading && table.total && (
                <tr className="bg-subtle">{table.total.map((c, i) => <td key={i} className={`font-bold ${table.numeric.includes(i) ? 'num' : ''}`}>{fmt(c)}</td>)}</tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </Page>
  )
}
