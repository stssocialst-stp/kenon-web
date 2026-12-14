import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { restDownload, restUpload } from '../../api/rest'
import { useAuth } from '../../auth/AuthContext'
import { ConfirmDialog } from '../../ui/Dialog'
import { Icon } from '../../ui/icons'
import { Card } from '../../ui/layout'
import { formatDateTime, parseJsonExt } from '../../ui/format'
import { toast } from '../../ui/toast'
import { MakePaymentMutation, ReconciliationUploadsQuery } from './queries'
import { BISTP, bistpCounts, type BistpSummary } from './mapping'

/** openIMIS payroll REST endpoints for the CSV payment / reconciliation file. */
export const RECON_API = {
  base: '/api/payroll/csv_reconciliation/',
}
const ACTIVE = new Set(['TRIGGERED', 'IN_PROGRESS'])
const BADGE: Record<string, string> = { TRIGGERED: 'badge-neutral', IN_PROGRESS: 'badge-info', SUCCESS: 'badge-ok', PARTIAL_SUCCESS: 'badge-warn', WAITING_FOR_VERIFICATION: 'badge-warn', FAIL: 'badge-danger' }

/**
 * Side card of an approved/reconciled payroll: send it for payment (BISTP), download the
 * payment file, upload the bank's return file and follow each reconciliation upload.
 */
export function PaymentFiles({ payroll }: { payroll: { uuid: string; name: string; status: string; paymentMethod?: string | null; bistpSummary?: BistpSummary } }) {
  const { t, i18n } = useTranslation()
  const { can } = useAuth()
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmPay, setConfirmPay] = useState(false)
  const approved = payroll.status === 'APPROVE_FOR_PAYMENT'
  const canManage = can('payrollCreate')
  const isBistp = payroll.paymentMethod === BISTP
  const c = bistpCounts(payroll.bistpSummary)
  const nothingToSend = isBistp && c.toSend === 0
  const uploads = useQuery({
    queryKey: ['reconUploads', payroll.uuid],
    queryFn: () => gqlRequest(ReconciliationUploadsQuery, { payroll: payroll.uuid, first: 5 }),
    refetchInterval: (q) => ((q.state.data?.csvReconciliationUpload?.edges ?? []).some((e) => e?.node && ACTIVE.has(e.node.status)) ? 3000 : false),
  })
  const rows = (uploads.data?.csvReconciliationUpload?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const wasRunning = useRef(false)
  const running = rows.some((r) => ACTIVE.has(r.status))
  // When a reconciliation finishes, the benefits and totals have changed: reload them.
  useEffect(() => {
    if (wasRunning.current && !running) void Promise.all(['payroll', 'payrollBenefits', 'payrollSummary'].map((k) => qc.invalidateQueries({ queryKey: [k] })))
    wasRunning.current = running
  }, [running, qc])

  const pay = useMutation({
    mutationFn: () => runAsyncMutation(MakePaymentMutation, { ids: [payroll.uuid] }, t('payrolls.pay.label', { name: payroll.name })),
    onSuccess: async () => { setConfirmPay(false); await Promise.all(['payroll', 'payrollBenefits', 'payrollSummary', 'payrolls'].map((k) => qc.invalidateQueries({ queryKey: [k] }))); toast(t(isBistp ? 'payrolls.pay.doneBistp' : 'payrolls.pay.done'), 'ok') },
    onError: (e) => { setConfirmPay(false); toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error') },
  })
  const upload = useMutation({
    mutationFn: (file: File) => { const f = new FormData(); f.append('file', file); return restUpload(`${RECON_API.base}?payroll_id=${encodeURIComponent(payroll.uuid)}`, f) },
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['reconUploads', payroll.uuid] }); toast(t('payrolls.recon.sent'), 'ok') },
    onError: (e) => toast((e as Error).message, 'error'),
    onSettled: () => { if (fileRef.current) fileRef.current.value = '' },
  })
  const download = (path: string, name: string) => restDownload(path, name).catch((e: Error) => toast(e.message, 'error'))

  return (
    <Card title={t('payrolls.recon.title')} as="aside">
      <div className="flex flex-col gap-2">
        {approved && canManage && <button type="button" className="btn btn-primary justify-center" onClick={() => setConfirmPay(true)} disabled={pay.isPending || nothingToSend} title={nothingToSend ? t('payrolls.pay.nothingToSend') : undefined}>
          <Icon name="transfer" size={16} />{pay.isPending ? t('payrolls.pay.sending') : isBistp ? t(c.sent > 0 ? 'payrolls.pay.againBistp' : 'payrolls.pay.sendBistp', { count: c.toSend }) : t('payrolls.pay.send')}
        </button>}
        <button type="button" className="btn justify-center" onClick={() => void download(`${RECON_API.base}?payroll_id=${encodeURIComponent(payroll.uuid)}&blank=true`, `${payroll.name}.csv`)}>
          <Icon name="download" size={16} />{t('payrolls.recon.export')}
        </button>
        <button type="button" className="btn justify-center" onClick={() => void download(`${RECON_API.base}?payroll_id=${encodeURIComponent(payroll.uuid)}&blank=true&format=xlsx`, `${payroll.name}.xlsx`)}>
          <Icon name="download" size={16} />{t('payrolls.recon.exportXlsx')}
        </button>
        {approved && canManage && <>
          <button type="button" className="btn justify-center" disabled={upload.isPending} onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={16} />{upload.isPending ? t('imports.sending') : t('payrolls.recon.import')}
          </button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" aria-label={t('payrolls.recon.import')} onChange={(e) => { const f = e.target.files?.[0]; if (f) upload.mutate(f) }} />
        </>}
        <p className="text-[12px] text-ink-3">{t(approved ? 'payrolls.recon.hint' : 'payrolls.recon.hintClosed')}</p>
      </div>
      {rows.length > 0 && (
        <ul className="mt-3 divide-y divide-line-soft border-t border-line-soft text-[13px]">
          {rows.map((r) => {
            const ext = parseJsonExt(r.jsonExt); const err = parseJsonExt(r.error)
            const invalid = typeof err.invalid_rows === 'number' ? err.invalid_rows : 0
            return (
              <li key={r.id} className="py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium" title={r.fileName ?? ''}>{r.fileName}</span>
                  <span className={`badge whitespace-nowrap ${BADGE[r.status] ?? 'badge-neutral'}`}>{t(`imports.status.${r.status}`)}</span>
                </div>
                <div className="text-ink-3">{r.userCreated.username} · {formatDateTime(r.dateCreated, i18n.language)}</div>
                {typeof ext.reconciled === 'number' && <div>{t('payrolls.recon.result', { reconciled: ext.reconciled, rows: ext.rows })}</div>}
                {typeof err.error === 'string' && <div className="text-danger">{err.error}</div>}
                {invalid > 0 && r.fileName && <button type="button" className="mt-1 cursor-pointer border-0 bg-transparent p-0 text-primary underline" onClick={() => void download(`${RECON_API.base}?payroll_id=${encodeURIComponent(payroll.uuid)}&payroll_file_name=${encodeURIComponent(r.fileName!)}`, `resultado_${r.fileName}`)}>{t('imports.invalidRows', { count: invalid })}</button>}
              </li>
            )
          })}
        </ul>
      )}
      {confirmPay && <ConfirmDialog title={t(isBistp ? 'payrolls.pay.titleBistp' : 'payrolls.pay.title')} message={isBistp ? t('payrolls.pay.messageBistp', { name: payroll.name, count: c.toSend }) : t('payrolls.pay.message', { name: payroll.name })} confirmLabel={t(isBistp ? 'payrolls.pay.confirmBistp' : 'payrolls.pay.send')} busy={pay.isPending}
        onConfirm={() => pay.mutate()} onCancel={() => setConfirmPay(false)} />}
    </Card>
  )
}
