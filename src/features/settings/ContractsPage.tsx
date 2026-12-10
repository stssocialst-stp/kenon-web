import { Select } from '../../ui/Select'
import { ViewOnly } from '../../ui/viewOnly'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog } from '../../ui/Dialog'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDate, formatNumber } from '../../ui/format'
import { toast } from '../../ui/toast'
import { Page, PageHeader } from '../../ui/layout'
import { ResultsCard, SearchField } from '../common/ListParts'
import { toUuid } from '../common/relayId'
import { SaveDialog, nodes } from './EducationPages'
import {
  ApproveContractMutation, ContractsQuery, CounterContractMutation, CreateContractMutation, DeleteContractMutation, PolicyHoldersQuery, SubmitContractMutation, UpdateContractMutation,
} from './contractQueries'

/** openIMIS contract states (contract/models.py). */
const STATE: Record<number, { key: string; badge: string }> = {
  1: { key: 'info', badge: 'badge-neutral' }, 2: { key: 'draft', badge: 'badge-neutral' }, 3: { key: 'offer', badge: 'badge-info' }, 4: { key: 'negotiable', badge: 'badge-warn' },
  5: { key: 'executable', badge: 'badge-ok' }, 6: { key: 'addendumDraft', badge: 'badge-neutral' }, 7: { key: 'effective', badge: 'badge-ok' }, 8: { key: 'executed', badge: 'badge-ok' },
  9: { key: 'disputed', badge: 'badge-danger' }, 10: { key: 'terminated', badge: 'badge-neutral' }, 11: { key: 'counter', badge: 'badge-danger' },
}
const EDITABLE = [1, 2, 6]
type Contract = { id: string; code: string; state?: number | null; amountDue?: number | null; amountNotified?: number | null; paymentReference?: string | null
  dateValidFrom: string; dateValidTo?: string | null; datePaymentDue?: string | null; amendment: number; policyHolder?: { id: string; code: string; tradeName: string } | null }
type Action = 'submit' | 'approve' | 'counter' | 'delete'
const errText = (e: unknown) => (e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message)

export function ContractsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t('settings.item.contracts') }])
  const { can } = useAuth()
  const canCreate = can('contractCreate'), canUpdate = can('contractUpdate'), canDelete = can('contractDelete'), canApprove = can('contractApprove'), canSubmit = can('contractSubmit')
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['setContracts'], queryFn: () => gqlRequest(ContractsQuery) })
  const rows = nodes<Contract>(q.data?.contract as never)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Contract | 'new' | null>(null)
  const [acting, setActing] = useState<{ c: Contract; a: Action } | null>(null)
  const [viewing, setViewing] = useState<Contract | null>(null)
  const act = useMutation({
    mutationFn: ({ c, a }: { c: Contract; a: Action }) => {
      const id = toUuid(c.id)
      if (a === 'delete') return runAsyncMutation(DeleteContractMutation, { uuids: [id] }, c.code)
      if (a === 'submit') return runAsyncMutation(SubmitContractMutation, { id }, c.code)
      if (a === 'approve') return runAsyncMutation(ApproveContractMutation, { id }, c.code)
      return runAsyncMutation(CounterContractMutation, { id }, c.code)
    },
    onSuccess: async (_x, { c, a }) => { await qc.invalidateQueries({ queryKey: ['setContracts'] }); toast(t(`settings.ct.done.${a}`, { code: c.code }), 'ok'); setActing(null) },
    onError: (e) => { toast(errText(e), 'error'); setActing(null) },
  })
  const needle = search.trim().toLocaleLowerCase()
  const shown = needle ? rows.filter((r) => `${r.code} ${r.policyHolder?.tradeName ?? ''}`.toLocaleLowerCase().includes(needle)) : rows
  const btn = (c: Contract, a: Action, show: boolean, danger = false) => show && <button key={a} type="button" className={`btn btn-sm ${danger ? 'btn-danger' : ''}`} onClick={() => setActing({ c, a })}>{t(`settings.ct.action.${a}`)}</button>

  return (
    <Page>
      <PageHeader eyebrow={<Link to="/settings">{t('nav.settings')}</Link>} title={t('settings.item.contracts')} subtitle={t('settings.ct.subtitle')}
        actions={canCreate && <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>{t('settings.cat.new')}</button>} />
      <div className="mt-4 max-w-md"><SearchField value={search} onChange={setSearch} placeholder={t('settings.listSearch')} /></div>
      {q.isError && <div className="mt-4"><ErrorState error={q.error} onRetry={() => void q.refetch()} /></div>}
      <div className="mt-4">
        <ResultsCard total={shown.length} label={t('settings.countLabel', { count: shown.length })} fetching={q.isFetching && !q.isLoading}
          footer={!q.isLoading && shown.length === 0 && !q.isError && <EmptyState icon="settings" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}>
          <table className="table">
            <thead><tr><th>{t('settings.col.code')}</th><th>{t('settings.ct.holder')}</th><th className="text-right">{t('settings.ct.amountDue')}</th><th>{t('settings.pay.validity')}</th><th>{t('fields.status')}</th><th /></tr></thead>
            <tbody>
              {q.isLoading && <SkeletonRows cols={6} />}
              {shown.map((c) => {
                const st = STATE[c.state ?? 2] ?? STATE[2]
                const draft = EDITABLE.includes(c.state ?? 2)
                return (
                  <tr key={c.id}>
                    <td className="font-mono text-[13px] font-semibold">{c.code}</td>
                    <td>{c.policyHolder ? `${c.policyHolder.code} · ${c.policyHolder.tradeName}` : '—'}</td>
                    <td className="num">{c.amountDue != null ? formatNumber(c.amountDue, lang) : '—'}</td>
                    <td className="whitespace-nowrap">{formatDate(c.dateValidFrom, lang)}{c.dateValidTo ? ` – ${formatDate(c.dateValidTo, lang)}` : ''}</td>
                    <td><span className={`badge ${st.badge}`}>{t(`settings.ct.state.${st.key}`)}</span></td>
                    <td className="whitespace-nowrap text-right space-x-1">
                      <button type="button" className="btn btn-sm" onClick={() => setViewing(c)}>{t('common.viewShort')}</button>
                      {canUpdate && draft && <button type="button" className="btn btn-sm" onClick={() => setEditing(c)}>{t('pep.forms.edit')}</button>}
                      {btn(c, 'submit', canSubmit && draft)}
                      {btn(c, 'approve', canApprove && c.state === 4)}
                      {btn(c, 'counter', canApprove && c.state === 4, true)}
                      {btn(c, 'delete', canDelete && draft, true)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </ResultsCard>
      </div>
      {editing && <ContractDialog row={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {viewing && <ViewOnly><ContractDialog row={viewing} onClose={() => setViewing(null)} /></ViewOnly>}
      {acting && <ConfirmDialog danger={acting.a === 'delete' || acting.a === 'counter'} title={t(`settings.ct.confirm.${acting.a}`, { code: acting.c.code })} message={t(`settings.ct.confirmMsg.${acting.a}`)}
        confirmLabel={t(`settings.ct.action.${acting.a}`)} busy={act.isPending} onConfirm={() => act.mutate(acting)} onCancel={() => setActing(null)} />}
    </Page>
  )
}

function ContractDialog({ row, onClose }: { row?: Contract; onClose(): void }) {
  const { t } = useTranslation()
  const holders = useQuery({ queryKey: ['policyHolders'], queryFn: () => gqlRequest(PolicyHoldersQuery), staleTime: 300_000 })
  const [f, setF] = useState({
    code: row?.code ?? '', holder: row?.policyHolder?.id ?? '', from: row?.dateValidFrom?.slice(0, 10) ?? new Date().toISOString().slice(0, 10), to: row?.dateValidTo?.slice(0, 10) ?? '',
    due: row?.datePaymentDue ?? '', ref: row?.paymentReference ?? '',
  })
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const input = { code: f.code.trim(), policyHolderId: f.holder ? toUuid(f.holder) : null, dateValidFrom: f.from, dateValidTo: f.to || null, datePaymentDue: f.due || null, paymentReference: f.ref.trim() || null }
  return (
    <SaveDialog title={row ? row.code : `${t('settings.item.contracts')}: ${t('settings.cat.new')}`} queryKey="setContracts" name={input.code} onClose={onClose}
      validate={() => (!input.code || !input.policyHolderId || !input.dateValidFrom ? t('pep.forms.required') : input.dateValidTo && input.dateValidTo < input.dateValidFrom ? t('settings.pay.badDates') : undefined)}
      save={() => row ? runAsyncMutation(UpdateContractMutation, { id: toUuid(row.id), ...input }, input.code) : runAsyncMutation(CreateContractMutation, input, input.code)}>
      <label className="field"><span>{t('settings.col.code')} *</span><input value={f.code} onChange={set('code')} /></label>
      <label className="field"><span>{t('settings.ct.holder')} *</span>
        <Select value={f.holder} onChange={set('holder')}>
          <option value="">{t('pep.forms.choose')}</option>
          {nodes<{ id: string; code: string; tradeName: string }>(holders.data?.policyHolder as never).map((h) => <option key={h.id} value={h.id}>{h.code} · {h.tradeName}</option>)}
        </Select>
      </label>
      <label className="field"><span>{t('settings.pay.from')} *</span><input type="date" value={f.from} onChange={set('from')} /></label>
      <label className="field"><span>{t('settings.pay.to')}</span><input type="date" value={f.to} onChange={set('to')} /></label>
      <label className="field"><span>{t('settings.ct.paymentDue')}</span><input type="date" value={f.due} onChange={set('due')} /></label>
      <label className="field"><span>{t('settings.ct.reference')}</span><input value={f.ref} onChange={set('ref')} /></label>
      <p className="text-[13px] text-ink-3 sm:col-span-2">{t('settings.ct.amountsHint')}</p>
    </SaveDialog>
  )
}
