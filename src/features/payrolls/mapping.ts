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
