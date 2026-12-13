import type { PayrollStatus } from '../../gql/graphql'

export const PAYROLL_STATUS_BADGE: Record<PayrollStatus, string> = {
  PENDING_APPROVAL: 'badge-warn',
  APPROVE_FOR_PAYMENT: 'badge-info',
  RECONCILED: 'badge-ok',
  REJECTED: 'badge-danger',
}

/** Benefit consumption statuses that mean "not paid in this payroll". */
export const EXCLUDED_BENEFIT_STATUSES = ['REJECTED', 'DUPLICATE', 'PENDING_DELETION'] as const
export const INCLUDED_BENEFIT_STATUSES = ['ACCEPTED', 'CREATED', 'APPROVE_FOR_PAYMENT', 'RECONCILED'] as const

export function formatAmount(v: string | number | null | undefined, lang: string): string {
  if (v == null || v === '') return '—'
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isNaN(n) ? String(v) : n.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** openIMIS payment strategies (payroll.paymentMethod). Seeds and old payrolls may hold free text. */
export const PAYMENT_METHODS = ['StrategyBistpPayment', 'StrategyOnlinePayment', 'StrategyOfflinePayment'] as const
export function methodKey(v: string | null | undefined): string | null {
  return v && (PAYMENT_METHODS as readonly string[]).includes(v) ? `payrolls.methods.${v}` : null
}

export const BISTP = 'StrategyBistpPayment'
export type BistpSummary = { total?: number | null; reconciled?: number | null; rejected?: number | null; pending?: number | null; skippedNib?: number | null; sendFailed?: number | null } | null | undefined

/**
 * What has really happened with the bank, from payroll.bistpSummary (benefit statuses):
 * APPROVE_FOR_PAYMENT = accepted by BISTP (sent), RECONCILED = paid (bank callback),
 * REJECTED = refused, ACCEPTED = not sent yet (no NIB, failed batch, or never sent).
 * payroll.paymentDate is the scheduled date and is set at creation, so it is not proof of sending.
 */
export function bistpCounts(s: BistpSummary) {
  const total = s?.total ?? 0, paid = s?.reconciled ?? 0, atBank = s?.pending ?? 0, rejected = s?.rejected ?? 0
  const skippedNib = s?.skippedNib ?? 0, sendFailed = s?.sendFailed ?? 0
  const sent = atBank + paid
  const toSend = Math.max(0, total - sent - rejected)
  return { total, paid, atBank, rejected, skippedNib, sendFailed, sent, toSend, progress: total ? Math.round((paid / total) * 100) : 0 }
}

/** Per-benefit BISTP state, like the legacy BenefitConsumptionSearcher badge. */
export function bistpBenefitState(status: string, jsonExt: unknown): { key: 'paid' | 'atBank' | 'rejected' | 'noNib' | 'sendFailed' | 'toSend'; badge: string; reason?: string } {
  let j: Record<string, unknown> = {}
  try { j = (typeof jsonExt === 'string' ? JSON.parse(jsonExt) : jsonExt) ?? {} } catch { /* ignore */ }
  if (status === 'RECONCILED') return { key: 'paid', badge: 'badge-ok' }
  if (status === 'APPROVE_FOR_PAYMENT') return { key: 'atBank', badge: 'badge-info' }
  if (status === 'REJECTED') return { key: 'rejected', badge: 'badge-danger', reason: typeof j.bistp_rejection_reason === 'string' ? j.bistp_rejection_reason : undefined }
  if (j.bistp_skip_reason === 'nib_ausente') return { key: 'noNib', badge: 'badge-warn' }
  if (j.bistp_skip_reason === 'batch_falhou' || j.bistp_skip_reason === 'envio_falhou') return { key: 'sendFailed', badge: 'badge-danger' }
  return { key: 'toSend', badge: 'badge-neutral' }
}
