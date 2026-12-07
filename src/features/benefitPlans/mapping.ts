/** Helpers shared by the benefit plan pages. */

export type PlanPeriod = 'active' | 'upcoming' | 'ended' | 'all'
export const PERIODS: PlanPeriod[] = ['active', 'upcoming', 'ended', 'all']

/** Local time without zone, as Graphene DateTime filters expect (`2026-12-07T21:00:00`). */
export function nowIso(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`
}

/** Variables that select one validity tab. */
export function periodVariables(period: PlanPeriod, now: string) {
  switch (period) {
    case 'active': return { validFromLte: now, validToGte: now }
    case 'upcoming': return { validFromGt: now }
    case 'ended': return { validToLt: now }
    default: return {}
  }
}

export function planState(p: { dateValidFrom: string; dateValidTo?: string | null }, now: string): Exclude<PlanPeriod, 'all'> {
  if (p.dateValidFrom.slice(0, 19) > now) return 'upcoming'
  if (p.dateValidTo && p.dateValidTo.slice(0, 19) < now) return 'ended'
  return 'active'
}

/** Plans named or coded "teste" are flagged so they can be hidden in production. */
export const isTestPlan = (p: { code: string; name: string }) => /\btest/i.test(p.code) || /\bteste?\b/i.test(p.name)

export const STATE_BADGE: Record<Exclude<PlanPeriod, 'all'> | 'test', string> = {
  active: 'badge-ok',
  upcoming: 'badge-info',
  ended: 'badge-neutral',
  test: 'badge-neutral',
}

/** Share of the limit already used, 0–100, or null when there is no limit. */
export function occupancy(count: number, max: number | null | undefined): number | null {
  if (!max) return null
  return Math.min(100, Math.round((count / max) * 100))
}
