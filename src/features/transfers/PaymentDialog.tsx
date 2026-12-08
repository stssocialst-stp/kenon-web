import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { Dialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { CreateBillPaymentMutation, CreateInvoicePaymentMutation } from './queries'

/** Records the bank's payment of a bill (transfer) or invoice: createBillPayment / createInvoicePayment. */
export function PaymentDialog({ kind, row, onClose }: { kind: 'bills' | 'invoices'; row: { uuid: string; code: string; amountTotal: string | number | null; currencyCode?: string | null }; onClose(): void }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [amount, setAmount] = useState(String(row.amountTotal ?? ''))
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [receipt, setReceipt] = useState('')
  const [origin, setOrigin] = useState('')
  const [error, setError] = useState<string>()
  const pay = useMutation({
    mutationFn: () => {
      const common = { status: 1, amountPayed: amount, amountReceived: amount, fees: '0', datePayment: date, codeReceipt: receipt.trim() || null, paymentOrigin: origin.trim() || null, label: row.code }
      const label = t('transfers.pay.label', { code: row.code })
      return kind === 'bills'
        ? runAsyncMutation(CreateBillPaymentMutation, { ...common, billId: row.uuid }, label)
        : runAsyncMutation(CreateInvoicePaymentMutation, { ...common, invoiceId: row.uuid }, label)
    },
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['transfers'] }); toast(t('transfers.pay.done', { code: row.code }), 'ok'); onClose() },
    onError: (e) => setError(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message),
  })
  const submit = () => {
    if (!(Number(amount.replace(',', '.')) > 0)) return setError(t('transfers.pay.badAmount'))
    if (!date) return setError(t('validation.required'))
    setError(undefined); pay.mutate()
  }
  return (
    <Dialog title={t('transfers.pay.title', { code: row.code })} onClose={onClose}
      actions={<>
        <button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className="btn btn-primary" disabled={pay.isPending} onClick={submit}>{pay.isPending ? t('school.saving') : t('transfers.pay.confirm')}</button>
      </>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field"><span>{t('transfers.pay.amount')} ({row.currencyCode ?? 'STN'})</span><input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <label className="field"><span>{t('transfers.pay.date')}</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="field"><span>{t('transfers.pay.receipt')}</span><input value={receipt} onChange={(e) => setReceipt(e.target.value)} /></label>
        <label className="field"><span>{t('transfers.pay.origin')}</span><input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="BISTP" /></label>
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </Dialog>
  )
}
