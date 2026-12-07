/**
 * Household (group) fields stored in jsonExt. Keys are ASSUMED and must be
 * confirmed on the backend (PMT score and PFV status are shown in the redesign).
 */
import { parseJsonExt } from '../../ui/format'

export function readGroup(jsonExt: string | null | undefined) {
  const ext = parseJsonExt(jsonExt)
  const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() && !Number.isNaN(Number(v)) ? Number(v) : null)
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
  return {
    pmtScore: num(ext.pmt_score ?? ext.pmt),
    pfvStatus: str(ext.pfv_status ?? ext.estado_pfv),
  }
}

export function pfvBadge(status: string | null): string {
  if (!status) return 'badge-neutral'
  const s = status.toLowerCase()
  if (s.includes('não') || s.includes('nao') || s.includes('not') || s.includes('inelig')) return 'badge-danger'
  if (s.includes('valid') || s.includes('pend')) return 'badge-warn'
  return 'badge-ok'
}
