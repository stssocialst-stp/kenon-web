import { PaymentFiles } from './PaymentFiles'
import { BistpStatusCard } from './BistpStatusCard'
import { runAsyncMutation } from '../../api/asyncMutation'
import { Dialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog } from '../../ui/Dialog'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows, Spinner } from '../../ui/states'
import { formatDate, formatDateTime, formatNumber } from '../../ui/format'
import { Alert, BackLink, Card, Page } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { DetailHeader, Tabs } from '../common/DetailParts'
import { readIndividual } from '../individuals/mapping'
import type { BenefitConsumptionStatus } from '../../gql/graphql'
import { BISTP, bistpBenefitState, bistpCounts, EXCLUDED_BENEFIT_STATUSES, formatAmount, INCLUDED_BENEFIT_STATUSES, PAYROLL_STATUS_BADGE, methodKey } from './mapping'
import { PayrollBenefitsQuery, PayrollDetailQuery, PayrollSummaryQuery, UpdatePayrollPaymentDateMutation } from './queries'
import { usePayrollActions, type PayrollAction } from './usePayrollActions'

import { toUuid } from '../common/relayId'

type Tab = 'included' | 'excluded'
const PAGE_SIZE = 20

const BEN_BADGE: Record<string, string> = { ACTIVE: 'badge-ok', SUSPENDED: 'badge-warn', GRADUATED: 'badge-info', POTENTIAL: 'badge-neutral' }

/** Fallback NIA until BenefitConsumption exposes it: jsonExt.agregado_id of the paid individual. */
const niaOf = (j: unknown): string | null => { try { const o = typeof j === 'string' ? JSON.parse(j) : j; const v = o?.agregado_id; return v == null || v === '' ? null : String(v) } catch { return null } }

export function PayrollDetailPage() {
  const { id: rawId = '' } = useParams()
  const id = toUuid(rawId)
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { can } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('included')
  const [confirm, setConfirm] = useState<PayrollAction | null>(null)
  const [editingDate, setEditingDate] = useState(false)
  const actions = usePayrollActions()
  const q = useQuery({ queryKey: ['payroll', id], queryFn: () => gqlRequest(PayrollDetailQuery, { id }) })
  const summary = useQuery({ queryKey: ['payrollSummary', id], queryFn: () => gqlRequest(PayrollSummaryQuery, { payrollId: id }) })
  const p = q.data?.payroll?.edges[0]?.node
  useBreadcrumbs([{ label: t('nav.section.payments') }, { label: t('nav.payrolls'), to: '/payrolls' }, { label: p?.name ?? '…' }])

  if (q.isLoading) return <Spinner label={t('common.loading')} />
  if (q.isError) return <Page><ErrorState error={q.error} onRetry={() => void q.refetch()} /></Page>
  if (!p) return <Page><EmptyState icon="card" title={t('payrolls.notFound')}><Link to="/payrolls">{t('payrolls.backToList')}</Link></EmptyState></Page>

  const s = p.bistpSummary
  // Benefits without NIB or with a failed batch stay ACCEPTED (still in the included list, counted as "to send").
  const excluded = s?.rejected ?? 0
  const ref = { uuid: p.uuid ?? p.id, name: p.name, status: p.status }
  const pending = p.status === 'PENDING_APPROVAL'
  const approved = p.status === 'APPROVE_FOR_PAYMENT'
  const isBistp = p.paymentMethod === BISTP
  const bc = bistpCounts(s)
  const reached = { created: true, approved: approved || p.status === 'RECONCILED', paid: p.status === 'RECONCILED' || (isBistp ? bc.sent > 0 : !!p.paymentDate), reconciled: p.status === 'RECONCILED' }
  const canEditDate = can('payrollCreate') && (pending || approved) && !(isBistp && bc.sent > 0)
  const steps: { key: keyof typeof reached; when: string }[] = [
    { key: 'created', when: `${formatDate(p.dateCreated, lang)} · ${p.userCreated?.username ?? ''}` },
    { key: 'approved', when: reached.approved ? '✓' : p.status === 'REJECTED' ? t('payrolls.status.REJECTED') : t('payrolls.steps.waiting') },
    { key: 'paid', when: isBistp ? (bc.sent > 0 ? t('payrolls.bistp.sentOf', { sent: formatNumber(bc.sent, lang), total: formatNumber(bc.total, lang) }) : t('payrolls.bistp.notSentShort')) : p.paymentDate ? formatDate(p.paymentDate, lang) : '—' },
    { key: 'reconciled', when: reached.reconciled ? '✓' : '—' },
  ]
  const doConfirm = async () => {
    if (!confirm) return
    const ok = await actions.run(confirm, [ref])
    setConfirm(null)
    if (ok && confirm === 'delete') navigate('/payrolls', { replace: true })
  }
  const kpi = (label: string, value: React.ReactNode) => (
    <div className="card p-4">
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
    </div>
  )

  return (
    <>
      <DetailHeader tabs={<Tabs<Tab> label={t('nav.payrolls')} active={tab} onChange={setTab} tabs={[{ key: 'included', label: t('payrolls.tabs.included') }, { key: 'excluded', label: `${t('payrolls.tabs.excluded')} (${formatNumber(excluded, lang)})` }]} />}>
        <BackLink to="/payrolls">{t('nav.payrolls')}</BackLink>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[26px] leading-[34px] font-bold">{p.name}</h1>
            <p className="mt-1 text-sm text-muted">{[p.paymentPlan?.name, p.paymentCycle?.code].filter(Boolean).join(' · ')}</p>
            <span className={`badge mt-1.5 ${PAYROLL_STATUS_BADGE[p.status]}`}>{t(`payrolls.status.${p.status}`)}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {pending && can('tasksSearch') && <>
              <button className="btn" onClick={() => setConfirm('reject')}>{t('payrolls.reject')}</button>
              <button className="btn btn-primary" onClick={() => setConfirm('approve')}>{t('payrolls.approve')}</button>
            </>}
            {approved && can('payrollSearch') && <>
              <button className="btn" onClick={() => setConfirm('reject')}>{t('payrolls.reject')}</button>
              <button className="btn btn-primary" onClick={() => setConfirm('close')}>{t('payrolls.close')}</button>
            </>}
            {(pending || p.status === 'REJECTED') && can('payrollDelete') && <button className="btn btn-danger" onClick={() => setConfirm('delete')}>{t('settings.cat.delete')}</button>}
          </div>
        </div>
      </DetailHeader>
      <Page>
        {actions.errors && <Alert kind="error"><ul>{actions.errors.map((m) => <li key={m}>{m}</li>)}</ul></Alert>}
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Card title={t('payrolls.stage')}>
              <ol className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {steps.map((st) => (
                  <li key={st.key} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className={cn('mt-1 size-3 shrink-0 rounded-full border-2', reached[st.key] ? 'border-primary bg-primary' : 'border-line-strong bg-white')} />
                    <span>
                      <span className={cn('block text-sm font-semibold', !reached[st.key] && 'text-muted')}>{t(`payrolls.steps.${st.key === 'paid' && isBistp ? 'sentBank' : st.key}`)}</span>
                      <span className="block text-xs text-muted-2">{st.when}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {kpi(t('payrolls.beneficiaries'), formatNumber(s?.total, lang))}
              {kpi(t('payrolls.total'), summary.data ? <>{formatAmount(summary.data.benefitsSummary?.totalAmountDue, lang)} <span className="text-base font-medium text-muted">STN</span></> : <span className="skeleton inline-block h-6 w-24" />)}
              {kpi(t('payrolls.excluded'), formatNumber(excluded, lang))}
            </div>
            {isBistp && (approved || p.status === 'RECONCILED') && <BistpStatusCard summary={s} status={p.status} />}
          </div>
          <div className="flex flex-col gap-4">
            <Card title={t('grievances.details')} as="aside">
              <dl className="kv">
                <dt>{t('payrolls.plan')}</dt><dd>{p.paymentPlan?.name ?? p.benefitPlanNameCode ?? '—'}</dd>
                <dt>{t('payrolls.cycle')}</dt><dd>{p.paymentCycle ? `${p.paymentCycle.code} (${formatDate(p.paymentCycle.startDate, lang)} – ${formatDate(p.paymentCycle.endDate, lang)})` : '—'}</dd>
                <dt>{t('payrolls.method')}</dt><dd>{methodKey(p.paymentMethod) ? t(methodKey(p.paymentMethod)!) : (p.paymentMethod ?? '—')}</dd>
                <dt>{t('payrolls.paymentPoint')}</dt><dd>{p.paymentPoint?.name ?? '—'}</dd>
                {(p.paymentDate || canEditDate) && <><dt>{t(isBistp ? 'payrolls.scheduledDate' : 'payrolls.paymentDate')}</dt><dd>{p.paymentDate ? formatDate(p.paymentDate, lang) : '—'}{canEditDate && <> · <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-primary underline" onClick={() => setEditingDate(true)}>{t('payrolls.changeDate')}</button></>}</dd></>}
                {summary.data?.benefitsSummary?.totalAmountReceived && Number(summary.data.benefitsSummary.totalAmountReceived) > 0 && <><dt>{t('payrolls.received')}</dt><dd>{formatAmount(summary.data.benefitsSummary.totalAmountReceived, lang)} STN</dd></>}
                <dt>{t('payrolls.createdBy')}</dt><dd>{p.userCreated?.username ?? '—'} · {formatDateTime(p.dateCreated, lang)}</dd>
              </dl>
            </Card>
            {(approved || p.status === 'RECONCILED') && <PaymentFiles payroll={{ uuid: ref.uuid, name: p.name, status: p.status, paymentMethod: p.paymentMethod, bistpSummary: s }} />}
            {pending && (
              <div className="rounded-lg border border-warn-line bg-warn-softer p-4 text-sm text-warn-strong">
                <p className="font-semibold">{t('payrolls.pendingHintTitle')}</p>
                <p className="mt-1">{t('payrolls.pendingHint')}</p>
              </div>
            )}
          </div>
        </div>
        <Benefits key={tab} payrollId={ref.uuid} tab={tab} bistp={isBistp} />
      </Page>
      {editingDate && <PaymentDateDialog payrollId={ref.uuid} name={p.name} current={p.paymentDate ?? ''} onClose={() => setEditingDate(false)} />}
      {confirm && (
        <ConfirmDialog
          title={confirm === 'delete' ? t('payrolls.deleteTitle', { name: p.name }) : confirm === 'close' ? t('payrolls.closeTitle') : t(confirm === 'approve' ? 'payrolls.approveTitle' : 'payrolls.rejectTitle', { count: 1 })}
          message={confirm === 'delete' ? t('payrolls.deleteMessage') : confirm === 'close' ? t('payrolls.closeMessage') : confirm === 'approve' ? t('payrolls.approveMessage', { n: formatNumber(s?.total, lang) }) : t('payrolls.rejectMessage')}
          confirmLabel={confirm === 'delete' ? t('settings.cat.delete') : confirm === 'close' ? t('payrolls.close') : confirm === 'approve' ? t('payrolls.approve') : t('payrolls.reject')}
          danger={confirm === 'reject' || confirm === 'delete'}
          busy={actions.busy}
          onConfirm={() => void doConfirm()}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  )
}

function Benefits({ payrollId, tab, bistp }: { payrollId: string; tab: Tab; bistp: boolean }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [page, setPage] = useState(1)
  const [term, setTerm] = useState('')
  const [search, setSearch] = useState('')
  const statusIn = [...(tab === 'included' ? INCLUDED_BENEFIT_STATUSES : EXCLUDED_BENEFIT_STATUSES)] as BenefitConsumptionStatus[]
  const vars = { payroll: payrollId, first: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, statusIn, lastName: term || undefined }
  const q = useQuery({ queryKey: ['payrollBenefits', vars], queryFn: () => gqlRequest(PayrollBenefitsQuery, vars), placeholderData: keepPreviousData })
  const rows = (q.data?.benefitConsumptionByPayroll?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = q.data?.benefitConsumptionByPayroll?.totalCount ?? 0
  const submit = (e: FormEvent) => { e.preventDefault(); setPage(1); setTerm(search.trim()) }
  return (
    <section className="card overflow-hidden" role="tabpanel" aria-labelledby={`tab-${tab}`}>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line p-4">
        <p className="text-sm"><b className="tabular-nums">{formatNumber(total, lang)}</b> <span className="text-muted">{t('benefitPlans.beneficiaryCount', { count: total })}</span></p>
        <form onSubmit={submit} className="flex items-end gap-2">
          <label className="field w-56">{t('payrolls.searchBeneficiary')}<input value={search} onChange={(e) => setSearch(e.target.value)} /></label>
          <button className="btn" type="submit">{t('common.search')}</button>
        </form>
      </div>
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>{t('fields.code')}</th>
              <th>NIA</th>
              <th>{t('fields.name')}</th>
              <th>{t('fields.nickname')}</th>
              <th>{t('fields.district')}</th>
              <th>{t('fields.nib')}</th>
              <th className="text-right">{t('payrolls.amount')}</th>
              <th>{t('payrolls.beneficiaryStatus')}</th>
              <th>{t('fields.status')}</th>
              {tab === 'included' && <th>{t('payrolls.receipt')}</th>}
            </tr>
          </thead>
          <tbody>
            {q.isLoading && <SkeletonRows cols={10} />}
            {rows.map((b) => {
              const v = readIndividual(b.individual)
              return (
                <tr key={b.id}>
                  <td className="font-mono text-[13px]">{b.code}</td>
                  <td className="font-mono text-[13px]">{b.nia || niaOf(b.individual.jsonExt) || '—'}</td>
                  <td><Link to={`/individuals/${b.individual.uuid ?? b.individual.id}`} className="font-semibold text-ink no-underline hover:underline">{v.fullName}</Link></td>
                  <td>{b.individual.vulgo || '—'}</td>
                  <td>{b.individual.distrito ?? v.legacyDistrict ?? '—'}</td>
                  <td className={v.nib ? 'font-mono text-[13px] text-muted' : 'missing'}>{v.nib ? `•••• ${v.nib.slice(-4)}` : t('common.missing')}</td>
                  <td className="num">{formatAmount(b.amount, lang)}</td>
                  <td>{b.beneficiaryStatus ? <span className={`badge ${BEN_BADGE[b.beneficiaryStatus] ?? 'badge-neutral'}`}>{t(`payrolls.benStatus.${b.beneficiaryStatus}`, { defaultValue: b.beneficiaryStatus })}</span> : '—'}</td>
                  <td>{bistp && b.status !== 'DUPLICATE' && b.status !== 'PENDING_DELETION' ? (() => { const st = bistpBenefitState(b.status, b.jsonExt); return <><span className={`badge ${st.badge}`}>{t(`payrolls.bistp.state.${st.key}`)}</span>{st.reason && <span className="mt-0.5 block text-[12px] text-danger">{st.reason}</span>}</> })() : <span className={`badge ${b.status === 'RECONCILED' ? 'badge-ok' : b.status === 'REJECTED' || b.status === 'DUPLICATE' ? 'badge-danger' : 'badge-neutral'}`}>{t(`payrolls.benefitStatus.${b.status}`)}</span>}</td>
                  {tab === 'included' && <td className="font-mono text-[13px] text-muted">{b.receipt ?? '—'}</td>}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {q.isError && <ErrorState error={q.error} onRetry={() => void q.refetch()} />}
      {!q.isLoading && !q.isError && rows.length === 0 && <EmptyState icon="people" title={t('common.noResults')} />}
      {total > PAGE_SIZE && <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPage={setPage} />}
    </section>
  )
}

function PaymentDateDialog({ payrollId, name, current, onClose }: { payrollId: string; name: string; current: string; onClose(): void }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const today = new Date().toISOString().slice(0, 10)
  const [date, setDate] = useState(current && current >= today ? current : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const save = async () => {
    setBusy(true); setError(null)
    try {
      await runAsyncMutation(UpdatePayrollPaymentDateMutation, { id: payrollId, paymentDate: date }, t('payrolls.changeDateLabel', { name }))
      await qc.invalidateQueries({ queryKey: ['payroll'] })
      toast(t('payrolls.changeDateDone'), 'ok'); onClose()
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e)
      setError(m.includes('payment_date_locked') ? t('payrolls.changeDateLocked') : m.includes('payment_date_in_past') ? t('payrolls.form.datePast') : m)
    } finally { setBusy(false) }
  }
  return (
    <Dialog title={t('payrolls.changeDate')} onClose={onClose}
      actions={<><button className="btn" onClick={onClose}>{t('common.cancel')}</button><button className="btn btn-primary" disabled={busy || !date || date < today} onClick={() => void save()}>{t('common.save')}</button></>}>
      <label className="field">{t('payrolls.scheduledDate')} *<input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <p className="mt-2 text-[13px] text-muted">{t('payrolls.changeDateHint')}</p>
      {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
    </Dialog>
  )
}
