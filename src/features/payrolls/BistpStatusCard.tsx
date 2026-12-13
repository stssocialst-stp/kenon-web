import { useTranslation } from 'react-i18next'
import { Card } from '../../ui/layout'
import { formatNumber } from '../../ui/format'
import { cn } from '../../ui/cn'
import { bistpCounts, type BistpSummary } from './mapping'

/** "Where is the money?" — BISTP sending / payment status of a payroll. */
export function BistpStatusCard({ summary, status }: { summary: BistpSummary; status: string }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const c = bistpCounts(summary)
  const notSent = status === 'APPROVE_FOR_PAYMENT' && c.sent === 0
  const metric = (label: string, value: number, tone?: string) => (
    <div className="rounded-md border border-line-soft p-3">
      <p className="text-[12px] text-muted">{label}</p>
      <p className={cn('mt-0.5 text-xl font-bold tabular-nums', tone)}>{formatNumber(value, lang)}</p>
    </div>
  )
  return (
    <Card title={t('payrolls.bistp.title')}>
      {notSent ? (
        <div className="mb-3 rounded-md border border-warn-line bg-warn-softer p-3 text-sm text-warn-strong">
          <p className="font-semibold">{t('payrolls.bistp.notSentTitle')}</p>
          <p className="mt-0.5">{t('payrolls.bistp.notSent')}</p>
        </div>
      ) : c.toSend > 0 && status === 'APPROVE_FOR_PAYMENT' ? (
        <div className="mb-3 rounded-md border border-warn-line bg-warn-softer p-3 text-sm text-warn-strong">{t('payrolls.bistp.partial', { count: c.toSend })}</div>
      ) : null}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
        {metric(t('payrolls.bistp.total'), c.total)}
        {metric(t('payrolls.bistp.paid'), c.paid, 'text-ok')}
        {metric(t('payrolls.bistp.atBank'), c.atBank)}
        {metric(t('payrolls.bistp.toSend'), c.toSend, c.toSend ? 'text-warn-strong' : undefined)}
        {metric(t('payrolls.bistp.rejected'), c.rejected, c.rejected ? 'text-danger' : undefined)}
      </div>
      {(c.skippedNib > 0 || c.sendFailed > 0) && (
        <p className="mt-2 text-[13px] text-muted">{t('payrolls.bistp.toSendDetail', { noNib: c.skippedNib, failed: c.sendFailed })}</p>
      )}
      <div className="mt-3">
        <div className="flex justify-between text-[13px]"><span>{t('payrolls.bistp.progress')}</span><span className="tabular-nums">{formatNumber(c.paid, lang)}/{formatNumber(c.total, lang)} · {c.progress}%</span></div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-line-soft" role="progressbar" aria-valuenow={c.progress} aria-valuemin={0} aria-valuemax={100} aria-label={t('payrolls.bistp.progress')}>
          <div className="h-full bg-primary" style={{ width: `${c.progress}%` }} />
        </div>
      </div>
    </Card>
  )
}

/** Compact paid/total bar for list rows. */
export function BistpProgress({ summary }: { summary: BistpSummary }) {
  const c = bistpCounts(summary)
  return (
    <span className="inline-flex min-w-[110px] items-center gap-2" title={`${c.paid}/${c.total}`}>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line-soft"><span className="block h-full bg-primary" style={{ width: `${c.progress}%` }} /></span>
      <span className="text-[12px] tabular-nums text-muted">{c.paid}/{c.total}</span>
    </span>
  )
}
