/** PEP+ session code: DISTRITO-MODULO-MMM-AAAA (ex.: AG-MO03-DEZ-2026), with -n for extra sessions. */
export const MONTH_CODES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'] as const
export const WEEKDAY_CODES = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'] as const

export function sessionCode(district: string, module: string, isoDate: string, index = 0): string {
  const [y, m] = isoDate.split('-').map(Number)
  const base = `${district.trim()}-${module.trim().replace(/\s+/g, "")}-${MONTH_CODES[(m ?? 1) - 1]}-${y}`
  return index > 0 ? `${base}-${index + 1}` : base
}

/** Weekday code for a yyyy-mm-dd date, computed in UTC so the browser time zone does not shift it. */
export function weekdayCode(isoDate: string): (typeof WEEKDAY_CODES)[number] {
  return WEEKDAY_CODES[new Date(`${isoDate}T00:00:00Z`).getUTCDay()]
}
