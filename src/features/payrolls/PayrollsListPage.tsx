import { Select } from '../../ui/Select'
import { BistpProgress } from './BistpStatusCard'
import { BISTP, bistpCounts } from './mapping'
import { useListUploadAccess } from './useListUploadAccess'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog } from '../../ui/Dialog'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDate, formatNumber } from '../../ui/format'
import { Alert, Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useListParams } from '../common/useListParams'
import type { PayrollStatus } from '../../gql/graphql'
import { PAYROLL_STATUS_BADGE, methodKey } from './mapping'
import { PayrollCountsQuery, PayrollFilterOptionsQuery, PayrollListQuery } from './queries'
import { usePayrollActions, type PayrollAction, type PayrollRef } from './usePayrollActions'

const PHASES = ['pending', 'approved', 'reconciled', 'rejected'] as const
type Phase = (typeof PHASES)[number]
const PHASE_STATUS: Record<Phase, PayrollStatus> = { pending: 'PENDING_APPROVAL', approved: 'APPROVE_FOR_PAYMENT', reconciled: 'RECONCILED', rejected: 'REJECTED' }
const FILTERS = ['q', 'phase', 'cycle'] as const

export function PayrollsListPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { can } = useAuth()
  const uploadAccess = useListUploadAccess()
  useBreadcrumbs([{ label: t('nav.section.payments') }, { label: t('nav.payrolls') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: '-dateCreated' })
  const [search, setSearch] = useState(filters.q)
  const [selected, setSelected] = useState<Map<string, PayrollRef & { total: number }>>(new Map())
  const [confirm, setConfirm] = useState<PayrollAction | null>(null)
  const actions = usePayrollActions()
  const phase = (PHASES.includes(filters.phase as Phase) ? filters.phase : 'pending') as Phase
  const canDecide = can('tasksSearch') && phase === 'pending'

  const variables = { first: pageSize, offset, orderBy: ['-dateCreated'], search: filters.q || undefined, statusIn: [PHASE_STATUS[phase]], cycle: filters.cycle || undefined }
  const list = useQuery({ queryKey: ['payrolls', variables], queryFn: () => gqlRequest(PayrollListQuery, variables), placeholderData: keepPreviousData })
  const counts = useQuery({ queryKey: ['payrollCounts'], queryFn: () => gqlRequest(PayrollCountsQuery) })
  const options = useQuery({ queryKey: ['payrollFilterOptions'], staleTime: 10 * 60 * 1000, queryFn: () => gqlRequest(PayrollFilterOptionsQuery) })
  const cycles = (options.data?.paymentCycle?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const rows = (list.data?.payroll?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.payroll?.totalCount ?? 0

  const changePhase = (p: Phase) => { setSelected(new Map()); update({ phase: p === 'pending' ? null : p }) }
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.cycle && { key: 'cycle', label: `${t('payrolls.cycle')}: ${cycles.find((c) => c.id === filters.cycle)?.code ?? '…'}`, onRemove: () => update({ cycle: null }) },
  ].filter((c) => !!c)

  const toggle = (r: (typeof rows)[number]) => setSelected((prev) => {
    const next = new Map(prev)
    if (next.has(r.id)) next.delete(r.id)
    else next.set(r.id, { uuid: r.uuid ?? r.id, name: r.name, status: r.status, total: r.bistpSummary?.total ?? 0 })
    return next
  })
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.id))
  const toggleAll = () => setSelected((prev) => {
    const next = new Map(prev)
    for (const r of rows) {
      if (allOnPage) next.delete(r.id)
      else next.set(r.id, { uuid: r.uuid ?? r.id, name: r.name, status: r.status, total: r.bistpSummary?.total ?? 0 })
    }
    return next
  })
  const chosen = [...selected.values()]
  const chosenBeneficiaries = chosen.reduce((s, p) => s + p.total, 0)
  const doConfirm = async () => {
    if (!confirm) return
    const ok = await actions.run(confirm, chosen)
    setConfirm(null)
    if (ok) setSelected(new Map())
  }

  return (
    <Page>
      <PageHeader title={t('nav.payrolls')} subtitle={t('payrolls.subtitle')}
        actions={<div className="flex flex-wrap gap-2">
          {uploadAccess.allowed && <Link to="/payrolls/upload-list" className="btn">{t('payrolls.upload.button')}</Link>}
          {can('payrollCreate') && <Link to="/payrolls/new" className="btn btn-primary">+ {t('payrolls.form.new')}</Link>}
        </div>} />

      <div role="tablist" aria-label={t('payrolls.stage')} className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {PHASES.map((p) => {
          const n = counts.data?.[p]?.totalCount
          return (
            <button
              key={p}
              role="tab"
              aria-selected={phase === p}
              onClick={() => changePhase(p)}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm font-semibold',
                phase === p ? 'border-primary bg-primary-soft text-primary shadow-[inset_0_-3px_0_var(--color-primary)]' : 'border-line bg-white text-ink-2 hover:bg-hover',
                p === 'rejected' && phase !== p && 'text-muted',
              )}
            >
              <span>{t(`payrolls.phase.${p}`)}</span>
              <span className="text-xl tabular-nums">{n == null ? '…' : formatNumber(n, lang)}</span>
            </button>
          )
        })}
      </div>

      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, cycle: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('payrolls.searchPlaceholder')} />
        <label className="field w-52">
          {t('payrolls.cycle')}
          <Select value={filters.cycle} onChange={(e) => update({ cycle: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {cycles.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
          </Select>
        </label>
      </FilterBar>

      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      {actions.errors && <Alert kind="error"><ul>{actions.errors.map((m) => <li key={m}>{m}</li>)}</ul></Alert>}

      <ResultsCard
        total={total}
        label={t('payrolls.countLabel', { count: total })}
        fetching={list.isFetching && !list.isLoading}
        footer={
          <>
            {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="card" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
            {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
          </>
        }
      >
        {canDecide && chosen.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-primary-soft/60 px-4 py-2.5">
            <p className="text-sm"><b>{t('payrolls.selected', { count: chosen.length })}</b> <span className="text-muted">· {t('payrolls.selectedTotals', { n: formatNumber(chosenBeneficiaries, lang) })}</span></p>
            <div className="flex gap-2">
              <button className="btn btn-sm" onClick={() => setConfirm('reject')}>{t('payrolls.reject')}</button>
              <button className="btn btn-sm btn-primary" onClick={() => setConfirm('approve')}>{t('payrolls.approveSelected')}</button>
            </div>
          </div>
        )}
        <table className="table">
          <thead>
            <tr>
              {canDecide && <th className="w-10"><input type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label={t('payrolls.selectAll')} /></th>}
              <th>{t('payrolls.payroll')}</th>
              <th className="hidden 2xl:table-cell">{t('payrolls.plan')}</th>
              <th>{t('payrolls.cycle')}</th>
              <th className="text-right">{t('payrolls.beneficiaries')}</th>
              <th>{t('payrolls.method')}</th>
              <th>{t('fields.status')}</th>
              <th><span className="sr-only">{t('common.actions')}</span></th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={canDecide ? 8 : 7} />}
            {rows.map((r) => (
              <tr key={r.id} className={selected.has(r.id) ? 'bg-primary-soft/40' : undefined}>
                {canDecide && <td><input type="checkbox" checked={selected.has(r.id)} onChange={() => toggle(r)} aria-label={t('payrolls.selectOne', { name: r.name })} /></td>}
                <td>
                  <Link to={`/payrolls/${r.uuid ?? r.id}`} className="font-semibold text-primary">{r.name}</Link>
                  <div className="text-xs text-muted-2">{t('payrolls.createdOn', { date: formatDate(r.dateCreated, lang) })}</div>
                </td>
                <td className="hidden 2xl:table-cell">{r.paymentPlan?.name ?? r.benefitPlanNameCode ?? '—'}</td>
                <td className="font-mono text-[13px]">{r.paymentCycle?.code ?? '—'}</td>
                <td className="num">{formatNumber(r.bistpSummary?.total, lang)}</td>
                <td>{methodKey(r.paymentMethod) ? t(methodKey(r.paymentMethod)!) : (r.paymentMethod ?? '—')}</td>
                <td className="whitespace-nowrap"><span className={`badge ${PAYROLL_STATUS_BADGE[r.status]}`}>{t(`payrolls.status.${r.status}`)}</span>{r.paymentMethod === BISTP && (r.status === 'APPROVE_FOR_PAYMENT' || r.status === 'RECONCILED') && (bistpCounts(r.bistpSummary).sent === 0 ? <span className="badge badge-warn ml-1.5">{t('payrolls.bistp.notSentShort')}</span> : <span className="mt-1 block"><BistpProgress summary={r.bistpSummary} /></span>)}</td>
                <td className="text-right"><Link to={`/payrolls/${r.uuid ?? r.id}`} className="btn btn-sm">{t('common.viewShort')}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResultsCard>

      {confirm && (
        <ConfirmDialog
          title={t(confirm === 'approve' ? 'payrolls.approveTitle' : 'payrolls.rejectTitle', { count: chosen.length })}
          message={confirm === 'approve' ? t('payrolls.approveMessage', { n: formatNumber(chosenBeneficiaries, lang) }) : t('payrolls.rejectMessage')}
          confirmLabel={confirm === 'approve' ? t('payrolls.approveSelected') : t('payrolls.reject')}
          danger={confirm === 'reject'}
          busy={actions.busy}
          onConfirm={() => void doConfirm()}
          onCancel={() => setConfirm(null)}
        />
      )}
    </Page>
  )
}
