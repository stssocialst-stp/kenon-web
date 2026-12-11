/** Sentinel the backend accepts for a plan with no end date (dateValidTo is Date!). */
export const OPEN_END = '2099-12-31'
export const isOpenEnd = (d: unknown) => typeof d === 'string' && d.slice(0, 10) === OPEN_END
/** End date for display, or null when the plan has no end. */
export const planEnd = (d: unknown) => (d && !isOpenEnd(d) ? (d as string) : null)
