import { Select } from '../../ui/Select'
import { useAuth } from '../../auth/AuthContext'
import { toUuid } from '../common/relayId'
import { PaymentDialog } from './PaymentDialog'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDate, parseJsonExt } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useListParams } from '../common/useListParams'
import { formatAmount } from '../payrolls/mapping'
import type { BillStatus, InvoiceStatus } from '../../gql/graphql'
import { BillListQuery, InvoiceListQuery } from './queries'

const FILTERS = ['q', 'tab', 'status'] as const
/** openIMIS invoice/bill status codes (Graphene exposes them as A_0 … A_7). */
const STATUS_CODES = ['0', '1', '2', '3', '5', '6', '7'] as const
const BADGE: Record<string, string> = { '0': 'badge-neutral', '1': 'badge-info', '2': 'badge-ok', '3': 'badge-danger', '4': 'badge-danger', '5': 'badge-warn', '6': 'badge-warn', '7': 'badge-ok' }
const code = (status: string) => status.replace(/^A_/, '')
const nameOf = (raw: unknown) => {
  const o = parseJsonExt(typeof raw === 'string' ? raw : JSON.stringify(raw ?? null))
  return (o.name ?? o.code ?? o.label ?? null) as string | null
}

export function TransfersPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.section.payments') }, { label: t('nav.transfers') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: '-date' })
  const [search, setSearch] = useState(filters.q)
  const tab = filters.tab === 'invoices' ? 'invoices' : 'bills'
  const { can } = useAuth()
  const canPay = can(tab === 'bills' ? 'billPaymentCreate' : 'invoicePaymentCreate')
  const [paying, setPaying] = useState<{ uuid: string; code: string; amountTotal: string | number | null; currencyCode?: string | null } | null>(null)
  const vars = { first: pageSize, offset, code: filters.q || undefined, status: filters.status ? `A_${filters.status}` : undefined }
  const list = useQuery({
    queryKey: ['transfers', tab, vars],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      if (tab === 'bills') {
        const r = await gqlRequest(BillListQuery, { ...vars, status: vars.status as BillStatus | undefined })
        return { total: r.bill?.totalCount ?? 0, rows: (r.bill?.edges ?? []).flatMap((e) => (e?.node ? [{ ...e.node, date: e.node.dateBill }] : [])) }
      }
      const r = await gqlRequest(InvoiceListQuery, { ...vars, status: vars.status as InvoiceStatus | undefined })
      return { total: r.invoice?.totalCount ?? 0, rows: (r.invoice?.edges ?? []).flatMap((e) => (e?.node ? [{ ...e.node, date: e.node.dateInvoice }] : [])) }
    },
  })
  const rows = list.data?.rows ?? []
  const total = list.data?.total ?? 0
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.status && { key: 'status', label: `${t('fields.status')}: ${t(`transfers.status.${filters.status}`)}`, onRemove: () => update({ status: null }) },
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader title={t('nav.transfers')} subtitle={t('transfers.subtitle')} />
      <div role="tablist" aria-label={t('nav.transfers')} className="flex gap-2">
        {(['bills', 'invoices'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => update({ tab: k === 'bills' ? null : k, status: null })}
            className={cn('h-9 cursor-pointer rounded-full border px-4 text-sm font-semibold', tab === k ? 'border-primary bg-primary text-white' : 'border-line bg-white text-ink-2 hover:bg-hover')}>
            {t(`transfers.tab.${k}`)}
          </button>
        ))}
      </div>
      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, status: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('transfers.searchPlaceholder')} />
        <label className="field w-44">
          {t('fields.status')}
          <Select value={filters.status} onChange={(e) => update({ status: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {STATUS_CODES.map((s) => <option key={s} value={s}>{t(`transfers.status.${s}`)}</option>)}
          </Select>
        </label>
      </FilterBar>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard
        total={total}
        label={t('transfers.countLabel', { count: total })}
        fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="transfer" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}
      >
        <table className="table">
          <thead>
            <tr>
              <th>{t('transfers.code')}</th><th>{t('transfers.subject')}</th><th>{t('transfers.thirdparty')}</th>
              <th>{t('transfers.date')}</th><th>{t('transfers.due')}</th><th className="text-right">{t('transfers.total')}</th><th>{t('fields.status')}</th><th className="w-1"><span className="sr-only">{t('common.actions')}</span></th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={8} />}
            {rows.map((r) => {
              const subject = nameOf(r.subject)
              const subjectId = parseJsonExt(typeof r.subject === 'string' ? r.subject : null).id as string | undefined
              const st = code(r.status)
              return (
                <tr key={r.id}>
                  <td className="font-mono text-[13px]"><Link to={`/transfers/${tab}/${toUuid(r.id)}`} className="font-semibold text-primary">{r.code}</Link>{r.paymentReference && <div className="text-xs text-muted-2">{r.paymentReference}</div>}</td>
                  <td>{r.subjectTypeName === 'payroll' && subjectId ? <Link to={`/payrolls/${subjectId}`} className="text-primary">{subject}</Link> : subject ?? '—'}</td>
                  <td>{nameOf(r.thirdparty) ?? '—'}</td>
                  <td className="tabular-nums">{formatDate(r.date, lang)}</td>
                  <td className="tabular-nums">{formatDate(r.dateDue, lang)}</td>
                  <td className="num whitespace-nowrap">{formatAmount(r.amountTotal, lang)} <span className="text-muted">{r.currencyCode || 'STN'}</span></td>
                  <td><span className={`badge ${BADGE[st] ?? 'badge-neutral'}`}>{t(`transfers.status.${st}`, { defaultValue: st })}</span>{r.datePayed && <div className="text-xs text-muted-2">{formatDate(r.datePayed, lang)}</div>}</td>
                  <td className="whitespace-nowrap text-right"><Link to={`/transfers/${tab}/${toUuid(r.id)}`} className="btn btn-sm">{t('common.viewShort')}</Link>{' '}{canPay && (st === '1' || st === '6') && <button type="button" className="btn btn-sm whitespace-nowrap" onClick={() => setPaying({ uuid: toUuid(r.id), code: r.code, amountTotal: r.amountTotal, currencyCode: r.currencyCode })}>{t('transfers.pay.button')}</button>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ResultsCard>
      {paying && <PaymentDialog kind={tab} row={paying} onClose={() => setPaying(null)} />}
    </Page>
  )
}
