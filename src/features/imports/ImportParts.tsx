import { Select } from '../../ui/Select'
import { useEffect, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { restDownload, restUpload } from '../../api/rest'
import { Dialog } from '../../ui/Dialog'
import { Pagination } from '../../ui/Pagination'
import { Icon } from '../../ui/icons'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDateTime, parseJsonExt } from '../../ui/format'
import { toast } from '../../ui/toast'
import { BeneficiaryUploadHistoryQuery, IndividualUploadHistoryQuery, WorkflowsQuery } from './queries'

export type ImportKind = 'individual' | 'beneficiary'

/** openIMIS REST endpoints (individual and social_protection modules). */
export const IMPORT_API = {
  individual: '/api/individual/import_individuals/',
  beneficiary: '/api/social_protection/import_beneficiaries/',
  template: { individual: '/api/individual/download_template_file/', beneficiary: '/api/social_protection/download_template_benefit_plan_file/' },
  invalidItems: { individual: '/api/individual/download_invalid_items/', beneficiary: '/api/social_protection/download_invalid_items/' },
}
const WORKFLOW_GROUP: Record<ImportKind, string> = { individual: 'individual', beneficiary: 'socialProtection' }
const ACTIVE = new Set(['PENDING', 'TRIGGERED', 'IN_PROGRESS'])
const STATUS_BADGE: Record<string, string> = {
  PENDING: 'badge-neutral', TRIGGERED: 'badge-neutral', IN_PROGRESS: 'badge-info', SUCCESS: 'badge-ok', PARTIAL_SUCCESS: 'badge-warn', WAITING_FOR_VERIFICATION: 'badge-warn', FAIL: 'badge-danger',
}
const ACCEPT = '.csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel'
const MAX_MB = 20

/** Beneficiary/individual CSV template; available whatever the plan state (as in the legacy frontend). */
export const downloadTemplate = (kind: 'individual' | 'beneficiary', planId?: string) =>
  restDownload(IMPORT_API.template[kind] + (planId ? `?benefit_plan_uuid=${encodeURIComponent(planId)}` : ''), `${kind}_template.csv`).catch((e: Error) => toast(e.message, 'error'))

export function ImportDialog({ kind, planId, onClose, onDone }: { kind: ImportKind; planId?: string; onClose(): void; onDone?(): void }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const workflows = useQuery({ queryKey: ['workflows', kind], queryFn: () => gqlRequest(WorkflowsQuery, { group: WORKFLOW_GROUP[kind] }), staleTime: 600_000 })
  const list = (workflows.data?.workflow ?? []).flatMap((w) => (w?.name ? [{ name: w.name, group: w.group ?? WORKFLOW_GROUP[kind] }] : []))
  const [workflow, setWorkflow] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [groups, setGroups] = useState(false)
  const [groupColumn, setGroupColumn] = useState('group_code')
  const [error, setError] = useState<string>()
  useEffect(() => { if (!workflow && list.length) setWorkflow(list[0].name) }, [list, workflow])

  const send = useMutation({
    mutationFn: () => {
      const w = list.find((x) => x.name === workflow)!
      const form = new FormData()
      form.append('file', file!)
      form.append('workflow_name', w.name)
      form.append('workflow_group', w.group)
      if (kind === 'beneficiary') form.append('benefit_plan', planId!)
      if (kind === 'individual' && groups && groupColumn.trim()) form.append('group_aggregation_column', groupColumn.trim())
      return restUpload(IMPORT_API[kind], form)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['uploads'] })
      toast(t('imports.sent', { name: file!.name }), 'ok')
      onDone?.(); onClose()
    },
    onError: (e) => setError((e as Error).message),
  })
  const submit = () => {
    if (!file) return setError(t('imports.pickFile'))
    if (file.size > MAX_MB * 1024 * 1024) return setError(t('imports.tooBig', { mb: MAX_MB }))
    if (!/\.(csv|xlsx|xls)$/i.test(file.name)) return setError(t('imports.badType'))
    if (!workflow) return setError(t('imports.pickWorkflow'))
    setError(undefined); send.mutate()
  }
  const template = () => downloadTemplate(kind, planId)

  return (
    <Dialog title={t(kind === 'individual' ? 'imports.titleIndividuals' : 'imports.titleBeneficiaries')} onClose={onClose} className="w-[min(600px,calc(100vw-32px))]"
      actions={<>
        <button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className="btn btn-primary" disabled={send.isPending} onClick={submit}>{send.isPending ? t('imports.sending') : t('imports.send')}</button>
      </>}>
      <p className="text-sm text-ink-2">{t(kind === 'individual' ? 'imports.introIndividuals' : 'imports.introBeneficiaries')}{' '}
        <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-primary underline" onClick={() => void template()}>{t('imports.template')}</button>
      </p>
      <label className="field"><span>{t('imports.file')} <span aria-hidden="true">*</span></span>
        <input type="file" accept={ACCEPT} onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(undefined) }} />
        {file && <span className="field-hint">{file.name} · {(file.size / 1024).toFixed(0)} KB</span>}
      </label>
      <label className="field"><span>{t('imports.workflow')}</span>
        <Select value={workflow} onChange={(e) => setWorkflow(e.target.value)} disabled={workflows.isLoading}>
          {list.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
        </Select>
        <span className="field-hint">{t('imports.workflowHint')}</span>
      </label>
      {kind === 'individual' && <div className="grid gap-2">
        <label className="check"><input type="checkbox" checked={groups} onChange={(e) => setGroups(e.target.checked)} />{t('imports.groups')}</label>
        {groups && <label className="field"><span>{t('imports.groupColumn')}</span><input value={groupColumn} onChange={(e) => setGroupColumn(e.target.value)} /><span className="field-hint">{t('imports.groupColumnHint')}</span></label>}
      </div>}
      {error && <p className="field-error" role="alert">{error}</p>}
    </Dialog>
  )
}

const PAGE = 10

/** Upload history with live status: refreshes every 3 s while an import is still running. */
export function UploadHistory({ kind, planId }: { kind: ImportKind; planId?: string }) {
  const { t, i18n } = useTranslation()
  const [page, setPage] = useState(1)
  const vars = { first: PAGE, offset: (page - 1) * PAGE }
  const q = useQuery({
    queryKey: ['uploads', kind, planId, page],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      if (kind === 'beneficiary') {
        const r = await gqlRequest(BeneficiaryUploadHistoryQuery, { ...vars, plan: planId })
        return { total: r.beneficiaryDataUploadHistory?.totalCount ?? 0, rows: (r.beneficiaryDataUploadHistory?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])) }
      }
      const r = await gqlRequest(IndividualUploadHistoryQuery, vars)
      return { total: r.individualDataUploadHistory?.totalCount ?? 0, rows: (r.individualDataUploadHistory?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])) }
    },
    refetchInterval: (query) => (query.state.data?.rows.some((r) => ACTIVE.has(r.dataUpload.status)) ? 3000 : false),
  })
  const rows = q.data?.rows ?? []
  const total = q.data?.total ?? 0
  const download = (uploadId: string, name: string) =>
    restDownload(`${IMPORT_API.invalidItems[kind]}?upload_id=${encodeURIComponent(uploadId)}`, `erros_${name}.csv`).catch((e: Error) => toast(e.message, 'error'))

  return (
    <section className="card overflow-hidden" aria-label={t('imports.history')}>
      <div className="overflow-x-auto">
        <table className="table">
          <thead><tr><th>{t('imports.file')}</th><th>{t('imports.workflow')}</th><th>{t('fields.status')}</th><th className="text-right">{t('imports.rows')}</th><th>{t('imports.problems')}</th><th>{t('imports.by')}</th></tr></thead>
          <tbody>
            {q.isLoading && <SkeletonRows cols={6} rows={3} />}
            {rows.map((r) => {
              const u = r.dataUpload
              const ext = parseJsonExt(r.jsonExt)
              const err = parseJsonExt(u.error)
              const fatal = typeof err.error === 'string' ? err.error : null
              const invalid = typeof err.invalid_rows === 'number' ? err.invalid_rows : 0
              return (
                <tr key={r.id}>
                  <td><span className="font-semibold">{u.sourceName}</span><div className="text-[12px] text-ink-3">{u.sourceType}</div></td>
                  <td className="text-[13px]">{r.workflow}</td>
                  <td><span className={`badge whitespace-nowrap ${STATUS_BADGE[u.status] ?? 'badge-neutral'}`}>{ACTIVE.has(u.status) && <span className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-current" aria-hidden="true" />}{t(`imports.status.${u.status}`)}</span></td>
                  <td className="num">{typeof ext.rows === 'number' ? <>{typeof ext.imported === 'number' && <span className="text-ink-3">{ext.imported} / </span>}{ext.rows}</> : '—'}</td>
                  <td className="text-[13px]">
                    {fatal && <span className="text-danger">{fatal}</span>}
                    {invalid > 0 && <button type="button" className="btn btn-sm" onClick={() => void download(u.uuid ?? u.id, u.sourceName)}><Icon name="download" size={14} />{t('imports.invalidRows', { count: invalid })}</button>}
                    {!fatal && !invalid && '—'}
                    {kind === 'beneficiary' && planId && <button type="button" className="btn btn-sm ml-1" title={t('imports.downloadOriginal')} onClick={() => void restDownload(`/api/social_protection/download_beneficiary_upload_file/?benefit_plan_id=${encodeURIComponent(planId)}&filename=${encodeURIComponent(u.sourceName)}`, u.sourceName).catch((e: Error) => toast(e.message, 'error'))}><Icon name="download" size={14} />{t('imports.downloadOriginal')}</button>}
                  </td>
                  <td className="whitespace-nowrap text-[13px]">{r.userCreated.username}<div className="text-ink-3">{formatDateTime(r.dateCreated, i18n.language)}</div></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {q.isError && <ErrorState error={q.error} onRetry={() => void q.refetch()} />}
      {!q.isLoading && !q.isError && rows.length === 0 && <EmptyState icon="upload" title={t('imports.empty')}>{t('imports.emptyHint')}</EmptyState>}
      {total > PAGE && <Pagination page={page} pageSize={PAGE} total={total} onPage={setPage} />}
    </section>
  )
}
