import { Select } from '../../ui/Select'
import { planEnd } from './openEnd'
import { useMemo, useState, type FormEvent } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { runAsyncMutation } from '../../api/asyncMutation'
import { ConfirmDialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows, Spinner } from '../../ui/states'
import { formatDate, formatDateTime, formatNumber } from '../../ui/format'
import { BackLink, Card, Page } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { DetailHeader, Tabs } from '../common/DetailParts'
import { LOCATION_LEVEL, useLocations } from '../common/locations'
import { toUuid } from '../common/relayId'
import { readIndividual } from '../individuals/mapping'
import { useAuth } from '../../auth/AuthContext'
import { downloadTemplate, ImportDialog, UploadHistory } from '../imports/ImportParts'
import { restDownload } from '../../api/rest'
import { AddBeneficiaryDialog, BENEFICIARY_STATUSES, useChangeStatus, type BeneficiaryStatusValue } from './BeneficiaryActions'
import { isTestPlan, nowIso, planState, STATE_BADGE } from './mapping'
import {
  BenefitPlanDetailQuery,
  BeneficiaryExportQuery,
  GroupBeneficiaryExportQuery,
  CloseBenefitPlanMutation,
  DeleteBenefitPlanMutation,
  BenefitPlanHistoryQuery,
  GroupBeneficiaryCountsQuery,
  GroupBeneficiaryListQuery,
  IndividualBeneficiaryCountsQuery,
  IndividualBeneficiaryListQuery,
} from './queries'

type Tab = 'beneficiaries' | 'imports' | 'history'
const STATUSES = ['all', 'POTENTIAL', 'ACTIVE', 'GRADUATED', 'SUSPENDED'] as const
type Status = (typeof STATUSES)[number]
const PAGE_SIZE = 20

export function BenefitPlanDetailPage() {
  const { id: rawId = '' } = useParams()
  const id = toUuid(rawId)
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [tab, setTab] = useState<Tab>('beneficiaries')
  const { can } = useAuth()
  const q = useQuery({ queryKey: ['benefitPlan', id], queryFn: () => gqlRequest(BenefitPlanDetailQuery, { id }) })
  const p = q.data?.benefitPlan?.edges[0]?.node
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.benefitPlans'), to: '/benefit-plans' }, { label: p?.name ?? '…' }])
  const isGroup = p?.type === 'GROUP'
  const counts = useQuery({
    queryKey: ['beneficiaryCounts', id, p?.type],
    enabled: !!p,
    queryFn: () => (isGroup ? gqlRequest(GroupBeneficiaryCountsQuery, { plan: id }) : gqlRequest(IndividualBeneficiaryCountsQuery, { plan: id })),
  })
  const now = useMemo(() => nowIso(), [])
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [dialog, setDialog] = useState<'close' | 'delete' | null>(null)
  const act = useMutation({
    mutationFn: async (kind: 'close' | 'delete') => {
      if (kind === 'close') await runAsyncMutation(CloseBenefitPlanMutation, { ids: [id] }, t('benefitPlans.actions.closeLabel', { name: p?.name }))
      else await runAsyncMutation(DeleteBenefitPlanMutation, { ids: [id] }, t('benefitPlans.actions.deleteLabel', { name: p?.name }))
      return kind
    },
    onSuccess: async (kind) => {
      setDialog(null)
      await qc.invalidateQueries({ queryKey: ['benefitPlans'] })
      await qc.invalidateQueries({ queryKey: ['benefitPlan', id] })
      toast(t(`benefitPlans.actions.${kind}d`), 'ok')
      if (kind === 'delete') navigate('/benefit-plans', { replace: true })
    },
    onError: (e) => toast((e as Error).message, 'error'),
  })

  if (q.isLoading) return <Spinner label={t('common.loading')} />
  if (q.isError) return <Page><ErrorState error={q.error} onRetry={() => void q.refetch()} /></Page>
  if (!p) return <Page><EmptyState icon="plan" title={t('benefitPlans.notFound')}><Link to="/benefit-plans">{t('benefitPlans.backToList')}</Link></EmptyState></Page>

  const test = isTestPlan(p)
  const state = test ? 'test' : planState(p, now)
  const c = counts.data
  const active = c?.active?.totalCount ?? null
  const limitReached = active != null && p.maxBeneficiaries != null && active >= p.maxBeneficiaries
  const period = `${formatDate(p.dateValidFrom, lang)} – ${planEnd(p.dateValidTo) ? formatDate(planEnd(p.dateValidTo), lang) : t('benefitPlans.noEnd')}`
  const kpi = (label: string, value: number | null | undefined, extra?: React.ReactNode) => (
    <div className="card p-4">
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value == null ? <span className="skeleton inline-block h-6 w-16" /> : formatNumber(value, lang)}{extra}</p>
    </div>
  )

  return (
    <>
      <DetailHeader tabs={<Tabs<Tab> label={t('nav.benefitPlans')} active={tab} onChange={setTab} tabs={[{ key: 'beneficiaries', label: t('benefitPlans.tabs.beneficiaries') }, ...(can('beneficiaryCreate') ? [{ key: 'imports' as const, label: t('imports.tab') }] : []), { key: 'history', label: t('benefitPlans.tabs.history') }]} />}>
        <BackLink to="/benefit-plans">{t('nav.benefitPlans')}</BackLink>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-[26px] leading-[34px] font-bold">{p.name}</h1>
          <span className={`badge ${STATE_BADGE[state]}`}>{t(`benefitPlans.state.${state}`)}</span>
          <div className="ml-auto flex gap-2">
            {can('payrollCreate') && (p.hasPaymentPlans
              ? <Link className="btn" to={`/payrolls/new?plan=${encodeURIComponent(p.id)}`}>{t('benefitPlans.actions.createPayroll')}</Link>
              : <button type="button" className="btn" disabled title={t('benefitPlans.actions.createPayrollHint')}>{t('benefitPlans.actions.createPayroll')}</button>)}
            {can('benefitPlanUpdate') && <Link className="btn" to={`/benefit-plans/${rawId}/edit`}>{t('pep.forms.edit')}</Link>}
            {can('benefitPlanClose') && state !== 'ended' && <button type="button" className="btn" onClick={() => setDialog('close')}>{t('benefitPlans.actions.close')}</button>}
            {can('benefitPlanDelete') && <button type="button" className="btn btn-danger" onClick={() => setDialog('delete')}>{t('benefitPlans.actions.delete')}</button>}
          </div>
        </div>
        <p className="mt-1 text-sm text-muted">
          <span className="font-mono">{p.code}</span> · {t('benefitPlans.beneficiaryLabel', { type: t(`benefitPlans.type.${p.type}`).toLowerCase() })} · {period}
        </p>
      </DetailHeader>
      {dialog && <ConfirmDialog danger={dialog === 'delete'} title={t(`benefitPlans.actions.${dialog}Title`, { name: p.name })} message={t(`benefitPlans.actions.${dialog}Msg`)} confirmLabel={t(`benefitPlans.actions.${dialog}`)} busy={act.isPending} onConfirm={() => act.mutate(dialog)} onCancel={() => setDialog(null)} />}
      <Page>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpi(t('benefitPlans.occupancy'), active, p.maxBeneficiaries ? <span className="text-base font-medium text-muted"> / {formatNumber(p.maxBeneficiaries, lang)}</span> : null)}
          {kpi(t('benefitPlans.kpi.potential'), c?.potential?.totalCount)}
          {kpi(t('benefitPlans.kpi.suspended'), c?.suspended?.totalCount)}
          {kpi(t('benefitPlans.kpi.graduated'), c?.graduated?.totalCount)}
        </div>
        {limitReached && <p className="-mt-2 text-sm font-semibold text-warn">{t('benefitPlans.limitReached')}</p>}

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === 'beneficiaries'
              ? <Beneficiaries planId={id} isGroup={isGroup} planOpen={planState(p, nowIso()) !== 'ended'} counts={c as Record<Status, { totalCount?: number | null } | null> | undefined} />
              : tab === 'imports' ? <PlanImports planId={id} canImport={planState(p, nowIso()) !== 'ended'} /> : <History planId={id} />}
          </div>
          <Card title={t('benefitPlans.details')} as="aside">
            <dl className="kv">
              <dt>{t('fields.code')}</dt><dd className="font-mono">{p.code}</dd>
              <dt>{t('benefitPlans.beneficiaryType')}</dt><dd>{t(`benefitPlans.type.${p.type}`)}</dd>
              <dt>{t('benefitPlans.period')}</dt><dd>{period}</dd>
              <dt>{t('benefitPlans.maximum')}</dt><dd>{p.maxBeneficiaries ? t(`benefitPlans.maxUnits.${p.type}`, { n: formatNumber(p.maxBeneficiaries, lang) }) : t('benefitPlans.noLimit')}</dd>
              {p.ceilingPerBeneficiary != null && <><dt>{t('benefitPlans.ceiling')}</dt><dd>{formatNumber(Number(p.ceilingPerBeneficiary), lang)} STN</dd></>}
              <dt>{t('benefitPlans.institution')}</dt><dd className={p.institution ? undefined : 'missing'}>{p.institution || t('common.notFilled')}</dd>
              <dt>{t('benefitPlans.description')}</dt><dd className={p.description ? undefined : 'missing'}>{p.description || t('common.notFilled')}</dd>
              <dt>{t('fields.updated')}</dt><dd>{formatDateTime(p.dateUpdated, lang)}</dd>
            </dl>
          </Card>
        </div>
      </Page>
    </>
  )
}

function Beneficiaries({ planId, isGroup, planOpen, counts }: { planId: string; isGroup: boolean; planOpen: boolean; counts?: Record<Status, { totalCount?: number | null } | null> }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [params, setParams] = useSearchParams()
  const status = (STATUSES.includes(params.get('status') as Status) ? params.get('status') : 'all') as Status
  const district = params.get('district') ?? ''
  const term = params.get('q') ?? ''
  const page = Math.max(1, Number(params.get('page') ?? 1) || 1)
  const [search, setSearch] = useState(term)
  const districts = useLocations('D')
  const { can } = useAuth()
  const canAdd = can('beneficiaryCreate') && planOpen
  const canChange = can('beneficiaryUpdate')
  const [adding, setAdding] = useState(false)
  const [selected, setSelected] = useState<Map<string, { uuid: string; name: string; dateValidFrom?: string | null }>>(new Map())
  const [bulkStatus, setBulkStatus] = useState<BeneficiaryStatusValue>('ACTIVE')
  const change = useChangeStatus(planId, isGroup)
  const set = (patch: Record<string, string | null>) => setParams((prev) => {
    const next = new URLSearchParams(prev)
    for (const [k, v] of Object.entries(patch)) { if (v) next.set(k, v); else next.delete(k) }
    if (!('page' in patch)) next.delete('page')
    return next
  })

  const common = {
    plan: planId,
    first: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
    status: status === 'all' ? undefined : status,
    parentLocation: district || undefined,
    parentLocationLevel: district ? LOCATION_LEVEL.D : undefined,
  }
  const list = useQuery({
    queryKey: ['beneficiaries', isGroup, common, term],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      if (isGroup) {
        const r = await gqlRequest(GroupBeneficiaryListQuery, { ...common, code: term || undefined })
        return {
          total: r.groupBeneficiary?.totalCount ?? 0,
          rows: (r.groupBeneficiary?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).map((b) => {
            const h = b.group.head ? readIndividual(b.group.head) : null
            const loc = b.group.location
            return {
              id: b.id, uuid: b.uuid ?? toUuid(b.id), dateValidFrom: b.dateValidFrom, status: b.status, code: b.group.code, to: `/groups/${b.group.uuid ?? b.group.id}`,
              name: h?.fullName ?? null, nickname: h?.nickname ?? null, idNumber: h?.idNumber ?? null, sex: h?.sex ?? null, dob: b.group.head?.dob ?? null,
              district: (loc?.type === 'D' ? loc.name : loc?.parent?.type === 'D' ? loc.parent.name : loc?.name) ?? null,
            }
          }),
        }
      }
      const r = await gqlRequest(IndividualBeneficiaryListQuery, { ...common, lastName: term || undefined })
      return {
        total: r.beneficiary?.totalCount ?? 0,
        rows: (r.beneficiary?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).map((b) => {
          const v = readIndividual(b.individual)
          return {
            id: b.id, uuid: b.uuid ?? toUuid(b.id), dateValidFrom: b.dateValidFrom, status: b.status, code: null, to: `/individuals/${b.individual.uuid ?? b.individual.id}`,
            name: v.fullName, nickname: v.nickname, idNumber: v.idNumber, sex: v.sex, dob: b.individual.dob,
            district: b.individual.distrito ?? v.legacyDistrict,
          }
        }),
      }
    },
  })
  const rows = list.data?.rows ?? []
  const total = list.data?.total ?? 0
  const submit = (e: FormEvent) => { e.preventDefault(); set({ q: search.trim() || null }) }
  const rowName = (r: (typeof rows)[number]) => (isGroup ? r.code ?? '' : r.name ?? '')
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.uuid))
  const toggleRow = (r: (typeof rows)[number], on: boolean) => setSelected((prev) => {
    const n = new Map(prev); if (on) n.set(r.uuid, { uuid: r.uuid, name: rowName(r), dateValidFrom: r.dateValidFrom }); else n.delete(r.uuid); return n
  })
  const [exporting, setExporting] = useState(false)
  const exportCsv = async () => {
    setExporting(true)
    try {
      const vars = { plan: planId, status: common.status, parentLocation: common.parentLocation, parentLocationLevel: common.parentLocationLevel }
      const file = isGroup
        ? (await gqlRequest(GroupBeneficiaryExportQuery, { ...vars, status: vars.status as never, code: term || undefined, fields: ['id', 'group.code', 'status', 'group.location.name', 'group.location.parent.name', 'group.id', 'json_ext'], fieldsColumns: JSON.stringify({ id: 'ID', group__code: t('benefitPlans.export.code'), status: t('benefitPlans.export.status'), group__location__name: t('benefitPlans.export.district'), group__location__parent__name: t('benefitPlans.export.region'), group__id: t('benefitPlans.export.group'), group__head_name: t('benefitPlans.export.head'), group__nib: t('benefitPlans.export.nib'), group__pan: t('benefitPlans.export.pan'), group__subconta: t('benefitPlans.export.subconta') }) })).groupBeneficiaryExport
        : (await gqlRequest(BeneficiaryExportQuery, { ...vars, lastName: term || undefined, fields: ['id', 'individual.first_name', 'individual.last_name', 'individual.dob', 'status', 'individual.location.name', 'individual.location.parent.name', 'json_ext'], fieldsColumns: JSON.stringify({ id: 'ID', status: t('benefitPlans.export.status'), individual__location__name: t('benefitPlans.export.location'), individual__location__parent__name: t('benefitPlans.export.parentLocation'), individual__first_name: t('benefitPlans.export.firstName'), individual__last_name: t('benefitPlans.export.lastName'), individual__dob: t('benefitPlans.export.dob') }) })).beneficiaryExport
      if (!file) throw new Error(t('benefitPlans.export.failed'))
      await restDownload(`/api/core/fetch_export?export=${encodeURIComponent(file)}`, `${t('benefitPlans.export.fileName')}.csv`)
    } catch (e) { toast((e as Error).message, 'error') } finally { setExporting(false) }
  }
  const applyBulk = async () => { if (await change.run([...selected.values()], bulkStatus)) setSelected(new Map()) }

  return (
    <section className="card overflow-hidden" aria-label={t('benefitPlans.tabs.beneficiaries')}>
      <div className="flex flex-wrap items-end gap-3 border-b border-line p-4">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('fields.status')}>
          {STATUSES.map((s) => {
            const n = counts?.[s === 'all' ? 'all' : (s.toLowerCase() as Status)]?.totalCount
            return (
              <button
                key={s}
                type="button"
                aria-pressed={status === s}
                onClick={() => set({ status: s === 'all' ? null : s })}
                className={cn('h-8 cursor-pointer rounded-full border px-3 text-[13px] font-semibold', status === s ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-white text-ink-2 hover:bg-hover')}
              >
                {t(`benefitPlans.status.${s}`)}{n != null && <span className="ml-1.5 font-normal tabular-nums">{formatNumber(n, lang)}</span>}
              </button>
            )
          })}
        </div>
        <form onSubmit={submit} className="ml-auto flex flex-wrap items-end gap-2">
          <button type="button" className="btn" disabled={exporting || total === 0} onClick={() => void exportCsv()}>{exporting ? t('benefitPlans.export.running') : t('benefitPlans.export.button')}</button>
          <label className="field w-52">
            {isGroup ? t('benefitPlans.searchGroup') : t('benefitPlans.searchIndividual')}
            <input value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <label className="field w-44">
            {t('fields.district')}
            <Select value={district} onChange={(e) => set({ district: e.target.value || null })}>
              <option value="">{t('common.all')}</option>
              {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
            </Select>
          </label>
          <button type="submit" className="btn">{t('common.search')}</button>
          {canAdd && <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>+ {t(isGroup ? 'benefitPlans.ben.addGroup' : 'benefitPlans.ben.addIndividual')}</button>}
        </form>
      </div>
      {canChange && selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line bg-primary-soft px-4 py-2.5 text-sm" role="region" aria-label={t('benefitPlans.ben.bulk')}>
          <span className="font-semibold">{t('benefitPlans.ben.selected', { count: selected.size })}</span>
          <label className="flex items-center gap-2">{t('benefitPlans.ben.changeTo')}
            <Select className="h-8 rounded-md border border-line bg-white px-2" value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value as BeneficiaryStatusValue)}>
              {BENEFICIARY_STATUSES.map((s) => <option key={s} value={s}>{t(`benefitPlans.status.${s}`)}</option>)}
            </Select>
          </label>
          <button type="button" className="btn btn-sm btn-primary" disabled={!!change.progress} onClick={() => void applyBulk()}>
            {change.progress ? t('benefitPlans.ben.progress', change.progress) : t('benefitPlans.ben.apply')}
          </button>
          <button type="button" className="btn btn-sm ml-auto" disabled={!!change.progress} onClick={() => setSelected(new Map())}>{t('benefitPlans.ben.clear')}</button>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              {canChange && <th className="w-1"><input type="checkbox" aria-label={t('benefitPlans.ben.selectPage')} checked={allOnPage} onChange={(e) => { for (const row of rows) toggleRow(row, e.target.checked) }} /></th>}
              {isGroup && <th>{t('fields.code')}</th>}
              <th>{isGroup ? t('groups.head') : t('fields.name')}</th>
              <th>{t('fields.district')}</th>
              <th>{t('fields.idNumber')}</th>
              <th>{t('fields.dob')}</th>
              <th>{t('fields.sex')}</th>
              <th>{t('fields.status')}</th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={(isGroup ? 7 : 6) + (canChange ? 1 : 0)} />}
            {rows.map((r) => (
              <tr key={r.id} className={selected.has(r.uuid) ? 'bg-primary-soft/40' : undefined}>
                {canChange && <td><input type="checkbox" aria-label={t('benefitPlans.ben.selectRow', { name: rowName(r) })} checked={selected.has(r.uuid)} onChange={(e) => toggleRow(r, e.target.checked)} /></td>}
                {isGroup && <td className="font-mono text-[13px]"><Link to={r.to} className="text-primary">{r.code}</Link></td>}
                <td>
                  {r.name ? (isGroup ? <span className="font-semibold">{r.name}</span> : <Link to={r.to} className="font-semibold text-ink no-underline hover:underline">{r.name}</Link>) : <span className="missing">{t('groups.noHead')}</span>}
                  {r.nickname && <div className="text-xs text-muted-2">“{r.nickname}”</div>}
                </td>
                <td>{r.district ?? '—'}</td>
                <td className={r.idNumber ? 'text-muted' : 'missing'}>{r.idNumber ?? '—'}</td>
                <td className="tabular-nums">{formatDate(r.dob, lang)}</td>
                <td>{r.sex ?? '—'}</td>
                <td>
                  {canChange
                    ? <Select className="h-8 rounded-md border border-line bg-white px-2 text-[13px]" aria-label={t('benefitPlans.ben.statusOf', { name: rowName(r) })} value={r.status} disabled={!!change.progress}
                        onChange={(e) => void change.run([{ uuid: r.uuid, name: rowName(r), dateValidFrom: r.dateValidFrom }], e.target.value as BeneficiaryStatusValue)}>
                        {BENEFICIARY_STATUSES.map((s) => <option key={s} value={s}>{t(`benefitPlans.status.${s}`)}</option>)}
                      </Select>
                    : <span className={`badge ${r.status === 'ACTIVE' ? 'badge-ok' : r.status === 'SUSPENDED' ? 'badge-warn' : 'badge-neutral'}`}>{t(`benefitPlans.status.${r.status}`)}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      {!list.isLoading && !list.isError && rows.length === 0 && <EmptyState icon="people" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
      {total > PAGE_SIZE && <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPage={(n) => set({ page: String(n) })} />}
      {adding && <AddBeneficiaryDialog planId={planId} isGroup={isGroup} onClose={() => setAdding(false)} />}
    </section>
  )
}

function History({ planId }: { planId: string }) {
  const { t, i18n } = useTranslation()
  const q = useQuery({ queryKey: ['benefitPlanHistory', planId], queryFn: () => gqlRequest(BenefitPlanHistoryQuery, { id: planId }) })
  const rows = (q.data?.benefitPlanHistory?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  if (q.isLoading) return <Card><SkeletonRows cols={1} /></Card>
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />
  if (!rows.length) return <Card><EmptyState icon="clock" title={t('benefitPlans.noHistory')} /></Card>
  return (
    <section className="card overflow-hidden">
      <table className="table">
        <thead>
          <tr><th>{t('fields.version')}</th><th>{t('benefitPlans.plan')}</th><th>{t('benefitPlans.maximum')}</th><th>{t('fields.updated')}</th></tr>
        </thead>
        <tbody>
          {rows.map((h) => (
            <tr key={h.id + h.version}>
              <td className="num">{h.version}</td>
              <td>{h.name}</td>
              <td className="num">{formatNumber(h.maxBeneficiaries, i18n.language)}</td>
              <td>{formatDateTime(h.dateUpdated, i18n.language)}{h.userUpdated?.username && <span className="text-muted"> · {h.userUpdated.username}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function PlanImports({ planId, canImport }: { planId: string; canImport: boolean }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-2">{t('imports.planIntro')}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => void downloadTemplate('beneficiary', planId)}>{t('imports.template')}</button>
          {canImport && <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>{t('imports.new')}</button>}
        </div>
      </div>
      <UploadHistory kind="beneficiary" planId={planId} />
      {open && <ImportDialog kind="beneficiary" planId={planId} onClose={() => setOpen(false)} />}
    </div>
  )
}
