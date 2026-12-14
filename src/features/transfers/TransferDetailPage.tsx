import { useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog } from '../../ui/Dialog'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { formatDate, formatDateTime, parseJsonExt } from '../../ui/format'
import { BackLink, Card, Page } from '../../ui/layout'
import { toast } from '../../ui/toast'
import { DetailHeader, Tabs } from '../common/DetailParts'
import { toUuid } from '../common/relayId'
import { formatAmount } from '../payrolls/mapping'
import { PaymentDialog } from './PaymentDialog'
import { BillDetailQuery, PaymentInvoicesBySubjectQuery, DeleteBillMutation, DeleteInvoiceMutation, InvoiceDetailQuery } from './queries'

export type TransferKind = 'bill' | 'invoice'
type Tab = 'lines' | 'payments' | 'details'
const BADGE: Record<string, string> = { '0': 'badge-neutral', '1': 'badge-info', '2': 'badge-ok', '3': 'badge-danger', '4': 'badge-danger', '5': 'badge-warn', '6': 'badge-warn', '7': 'badge-ok' }
const PAID = '2'
const RECON_BADGE: Record<string, string> = { '0': 'badge-warn', '1': 'badge-ok', '2': 'badge-neutral', '3': 'badge-danger' }
const PAY_BADGE: Record<string, string> = { '0': 'badge-danger', '1': 'badge-ok', '2': 'badge-warn', '3': 'badge-neutral' }
const code = (status: string) => status.replace(/^A_/, '')
const obj = (raw: unknown) => parseJsonExt(typeof raw === 'string' ? raw : JSON.stringify(raw ?? null))
const nameOf = (raw: unknown) => { const o = obj(raw); return (o.name ?? o.code ?? o.label ?? null) as string | null }

/** Detail of a transfer (Bill) or an invoice (Invoice): head panel, line items, payments, details; pay and delete. */
export function TransferDetailPage({ kind }: { kind: TransferKind }) {
  const { id: rawId = '' } = useParams()
  const id = toUuid(rawId)
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { can } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [tab, setTab] = useState<Tab>('lines')
  const [paying, setPaying] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const listTab = kind === 'bill' ? 'bills' : 'invoices'

  const q = useQuery({
    queryKey: ['transfers', 'detail', kind, id],
    queryFn: async () => {
      if (kind === 'bill') {
        const n = (await gqlRequest(BillDetailQuery, { id })).bill?.edges[0]?.node
        return n ? { ...n, date: n.dateBill, lines: n.lineItemsBill, pays: n.paymentsBill } : null
      }
      const n = (await gqlRequest(InvoiceDetailQuery, { id })).invoice?.edges[0]?.node
      return n ? { ...n, date: n.dateInvoice, lines: n.lineItems, pays: n.payments } : null
    },
  })
  const r = q.data
  const recon = useQuery({ queryKey: ['transfers', 'recon', id], enabled: tab === 'payments', queryFn: () => gqlRequest(PaymentInvoicesBySubjectQuery, { subject: id }) })
  const reconRows = (recon.data?.paymentInvoice?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  useBreadcrumbs([{ label: t('nav.section.payments') }, { label: t('nav.transfers'), to: `/transfers?tab=${listTab}` }, { label: r?.code ?? '…' }])

  const del = useMutation({
    mutationFn: () => kind === 'bill'
      ? runAsyncMutation(DeleteBillMutation, { uuids: [id] }, t('transfers.detail.deleteLabel', { code: r?.code }))
      : runAsyncMutation(DeleteInvoiceMutation, { uuids: [id] }, t('transfers.detail.deleteLabel', { code: r?.code })),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['transfers'] }); toast(t('transfers.detail.deleted', { code: r?.code }), 'ok'); navigate(`/transfers?tab=${listTab}`, { replace: true }) },
    onError: (e) => { setDeleting(false); toast((e as Error).message, 'error') },
  })

  if (q.isLoading) return <Spinner label={t('common.loading')} />
  if (q.isError) return <Page><ErrorState error={q.error} onRetry={() => void q.refetch()} /></Page>
  if (!r) return <Page><EmptyState icon="transfer" title={t('transfers.detail.notFound')}><Link to={`/transfers?tab=${listTab}`}>{t('transfers.detail.back')}</Link></EmptyState></Page>

  const st = code(r.status)
  const cur = r.currencyCode || 'STN'
  const money = (v: unknown) => (v == null || v === '' ? '—' : <>{formatAmount(v as string, lang)} <span className="text-muted">{cur}</span></>)
  const subject = nameOf(r.subject)
  const subjectId = obj(r.subject).id as string | undefined
  const lines = (r.lines?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const pays = (r.pays?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const canPay = st !== PAID && (st === '1' || st === '6') && can(kind === 'bill' ? 'billPaymentCreate' : 'invoicePaymentCreate')
  const canDelete = st !== PAID && can(kind === 'bill' ? 'billDelete' : 'invoiceDelete')
  const kpi = (label: string, value: ReactNode, strong = false) => (
    <div className="card p-4">
      <p className="text-[13px] text-muted">{label}</p>
      <p className={strong ? 'mt-1 text-2xl font-bold tabular-nums' : 'mt-1 text-xl font-semibold tabular-nums'}>{value}</p>
    </div>
  )
  const kv = (label: string, value: ReactNode) => (
    <div><dt className="text-[13px] font-semibold tracking-wide text-muted uppercase">{label}</dt><dd className="mt-1 text-[15px]">{value === null || value === undefined || value === '' ? '—' : value}</dd></div>
  )

  return (
    <>
      <DetailHeader tabs={<Tabs<Tab> label={r.code} active={tab} onChange={setTab} tabs={[
        { key: 'lines', label: `${t('transfers.detail.tabs.lines')} (${r.lines?.totalCount ?? lines.length})` },
        { key: 'payments', label: `${t('transfers.detail.tabs.payments')} (${r.pays?.totalCount ?? pays.length})` },
        { key: 'details', label: t('transfers.detail.tabs.details') },
      ]} />}>
        <BackLink to={`/transfers?tab=${listTab}`}>{t(`transfers.tab.${listTab}`)}</BackLink>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-[24px] leading-[34px] font-bold">{r.code}</h1>
          <span className={`badge ${BADGE[st] ?? 'badge-neutral'}`}>{t(`transfers.status.${st}`, { defaultValue: st })}</span>
          <span className="badge badge-neutral">{r.currencyTpCode || cur}</span>
          <div className="ml-auto flex flex-wrap gap-2">
            {canPay && <button type="button" className="btn btn-primary" onClick={() => setPaying(true)}>{t('transfers.pay.button')}</button>}
            {canDelete && <button type="button" className="btn btn-danger" onClick={() => setDeleting(true)}>{t('settings.cat.delete')}</button>}
          </div>
        </div>
        <p className="mt-1 text-sm text-muted">{t(`transfers.detail.kind.${kind}`)}{r.paymentReference && <> · {t('transfers.reference')}: <span className="font-mono">{r.paymentReference}</span></>}</p>
      </DetailHeader>
      <Page>
        <div className="grid gap-3 sm:grid-cols-3">
          {kpi(t('transfers.detail.net'), money(r.amountNet))}
          {kpi(t('transfers.detail.discount'), money(r.amountDiscount && Number(r.amountDiscount) ? r.amountDiscount : null))}
          {kpi(t('transfers.detail.total'), money(r.amountTotal), true)}
        </div>
        <Card>
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {kv(t(`transfers.detail.issued.${kind}`), formatDate(r.date, lang))}
            {kv(t('transfers.due'), formatDate(r.dateDue, lang))}
            {kv(t('transfers.detail.paidOn'), r.datePayed ? formatDate(r.datePayed, lang) : null)}
            {kv(t('transfers.thirdparty'), <>{nameOf(r.thirdparty) ?? '—'}{r.thirdpartyTypeName && <span className="text-muted"> · {r.thirdpartyTypeName}</span>}</>)}
            {kv(t('transfers.subject'), r.subjectTypeName === 'payroll' && subjectId ? <Link to={`/payrolls/${subjectId}`} className="text-primary">{subject}</Link> : subject)}
            {kv(t('transfers.detail.extCode'), r.codeExt)}
          </dl>
        </Card>

        {tab === 'lines' && (
          <Card pad={false}>
            {lines.length === 0 ? <EmptyState icon="transfer" title={t('transfers.detail.noLines')} /> : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead><tr>
                    <th>{t('transfers.code')}</th><th>{t('transfers.detail.description')}</th><th className="text-right">{t('transfers.detail.qty')}</th>
                    <th className="text-right">{t('transfers.detail.unitPrice')}</th><th className="text-right">{t('transfers.detail.discount')}</th>
                    <th className="text-right">{t('transfers.detail.deduction')}</th><th className="text-right">{t('transfers.detail.net')}</th><th className="text-right">{t('transfers.detail.gross')}</th>
                  </tr></thead>
                  <tbody>{lines.map((l) => (
                    <tr key={l.id}>
                      <td className="font-mono text-[13px]">{l.code}</td><td>{l.description ?? '—'}</td><td className="num">{l.quantity}</td>
                      <td className="num">{formatAmount(l.unitPrice, lang)}</td><td className="num">{formatAmount(l.discount, lang)}</td>
                      <td className="num">{formatAmount(l.deduction, lang)}</td><td className="num">{formatAmount(l.amountNet, lang)}</td><td className="num font-semibold">{formatAmount(l.amountTotal, lang)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {tab === 'payments' && (
          <Card pad={false}>
            {pays.length === 0 ? <EmptyState icon="card" title={t('transfers.detail.noPayments')}>{canPay && <button type="button" className="btn btn-primary mt-2" onClick={() => setPaying(true)}>{t('transfers.pay.button')}</button>}</EmptyState> : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead><tr>
                    <th>{t('transfers.pay.date')}</th><th>{t('transfers.pay.receipt')}</th><th className="text-right">{t('transfers.pay.amount')}</th>
                    <th className="text-right">{t('transfers.detail.fees')}</th><th>{t('transfers.pay.origin')}</th><th>{t('fields.status')}</th>
                  </tr></thead>
                  <tbody>{pays.map((p) => (
                    <tr key={p.id}>
                      <td>{formatDate(p.datePayment, lang)}</td>
                      <td className="font-mono text-[13px]">{p.codeReceipt || p.codeExt || p.codeTp || p.label || '—'}</td>
                      <td className="num">{money(p.amountReceived ?? p.amountPayed)}</td>
                      <td className="num">{formatAmount(p.fees, lang)}</td>
                      <td>{p.paymentOrigin ?? '—'}</td>
                      <td><span className={`badge ${PAY_BADGE[code(p.status)] ?? 'badge-neutral'}`}>{t(`transfers.detail.payStatus.${code(p.status)}`, { defaultValue: code(p.status) })}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </Card>
        )}
        {tab === 'payments' && reconRows.length > 0 && (
          <Card title={t('transfers.detail.reconTitle')} pad={false}>
            <div className="overflow-x-auto">
              <table className="table">
                <thead><tr>
                  <th>{t('transfers.pay.date')}</th><th>{t('transfers.pay.receipt')}</th><th>{t('transfers.detail.payer')}</th><th className="text-right">{t('transfers.pay.amount')}</th>
                  <th className="text-right">{t('transfers.detail.fees')}</th><th>{t('transfers.pay.origin')}</th><th>{t('transfers.detail.reconciliation')}</th>
                </tr></thead>
                <tbody>{reconRows.map((p) => { const rc = code(p.reconciliationStatus); return (
                  <tr key={p.id}>
                    <td>{formatDate(p.datePayment, lang)}</td>
                    <td className="font-mono text-[13px]">{p.codeReceipt || p.codeExt || p.codeTp || p.label || '—'}</td>
                    <td>{p.payerName || p.payerRef}</td>
                    <td className="num">{money(p.amountReceived)}</td>
                    <td className="num">{formatAmount(p.fees, lang)}</td>
                    <td>{p.paymentOrigin ?? '—'}</td>
                    <td><span className={`badge ${RECON_BADGE[rc] ?? 'badge-neutral'}`}>{t(`transfers.detail.recon.${rc}`, { defaultValue: rc })}</span></td>
                  </tr>
                ) })}</tbody>
              </table>
            </div>
          </Card>
        )}

        {tab === 'details' && (
          <Card>
            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <div className="sm:col-span-2">{kv(t('transfers.detail.terms'), r.terms)}</div>
              <div className="sm:col-span-2">{kv(t('transfers.detail.note'), r.note)}</div>
              {kv(t('fields.created'), r.dateCreated ? `${formatDateTime(r.dateCreated, lang)} · ${r.userCreated?.username ?? ''}` : null)}
              {kv(t('fields.updated'), r.dateUpdated ? `${formatDateTime(r.dateUpdated, lang)} · ${r.userUpdated?.username ?? ''}` : null)}
            </dl>
          </Card>
        )}
      </Page>
      {paying && <PaymentDialog kind={listTab} row={{ uuid: id, code: r.code, amountTotal: r.amountTotal, currencyCode: cur }} onClose={() => setPaying(false)} />}
      {deleting && <ConfirmDialog danger title={t('transfers.detail.deleteTitle', { code: r.code })} message={t('transfers.detail.deleteMsg')} confirmLabel={t('settings.cat.delete')} busy={del.isPending} onConfirm={() => del.mutate()} onCancel={() => setDeleting(false)} />}
    </>
  )
}
