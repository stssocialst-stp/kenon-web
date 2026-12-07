/**
 * Household (group) fields. Confirmed with the backend: the PMT score and the
 * PFV status live in the jsonExt of the household or of its head, under `PMT`
 * (payroll/csu2026.py PMT_KEY, read by GroupSearcher) and `estado_pfv`
 * (read by IndividualHeadPanel). The household's own value wins over the head's.
 */
import { parseJsonExt } from '../../ui/format'

export const GROUP_KEYS = { pmt: 'PMT', pfv: 'estado_pfv' } as const

export function readGroup(jsonExt: string | null | undefined, headJsonExt?: string | null) {
  const ext = parseJsonExt(jsonExt)
  const head = parseJsonExt(headJsonExt)
  const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() && !Number.isNaN(Number(v)) ? Number(v) : null)
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
  return {
    pmtScore: num(ext[GROUP_KEYS.pmt]) ?? num(head[GROUP_KEYS.pmt]),
    pfvStatus: str(ext[GROUP_KEYS.pfv]) ?? str(head[GROUP_KEYS.pfv]),
  }
}

export function pfvBadge(status: string | null): string {
  if (!status) return 'badge-neutral'
  const s = status.toLowerCase()
  if (s.includes('não') || s.includes('nao') || s.includes('not') || s.includes('inelig')) return 'badge-danger'
  if (s.includes('valid') || s.includes('pend')) return 'badge-warn'
  return 'badge-ok'
}
