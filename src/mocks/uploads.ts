/** Mock of the openIMIS bulk imports: REST upload endpoints + upload history in GraphQL. */
export interface MockUpload {
  uuid: string; kind: 'individual' | 'beneficiary'; planId: string | null; workflow: string; sourceName: string; sourceType: string
  createdAt: number; username: string; rows: number; invalid: { row: number; error: string }[]; fatal: string | null
}

export const WORKFLOWS = [
  { name: 'Python Import Individuals', group: 'individual' },
  { name: 'Python Import Individuals With Validation', group: 'individual' },
  { name: 'Python Beneficiary Upload', group: 'socialProtection' },
  { name: 'Python Beneficiary Upload With Validation', group: 'socialProtection' },
]

export const INDIVIDUAL_COLUMNS = ['first_name', 'last_name', 'dob', 'sexo', 'num_doc_id', 'distrito', 'location_name', 'location_code', 'group_code', 'recipient_type', 'individual_role']

/** Splits a CSV (comma or semicolon) into rows of cells. Good enough for the mock; quotes are respected. */
export function parseCsv(text: string): string[][] {
  const sep = (text.split('\n')[0].match(/;/g)?.length ?? 0) > (text.split('\n')[0].match(/,/g)?.length ?? 0) ? ';' : ','
  const rows: string[][] = []
  for (const line of text.replace(/\r/g, '').split('\n')) {
    if (!line.trim()) continue
    const cells: string[] = []; let cur = ''; let q = false
    for (const ch of line) {
      if (ch === '"') q = !q
      else if (ch === sep && !q) { cells.push(cur.trim()); cur = '' }
      else cur += ch
    }
    cells.push(cur.trim()); rows.push(cells)
  }
  return rows
}

/** Status as the backend would report it a few seconds after the upload. */
export function uploadStatus(u: MockUpload, now = Date.now()) {
  const age = now - u.createdAt
  if (age < 1500) return 'PENDING'
  if (age < 4000) return 'IN_PROGRESS'
  if (u.fatal || u.rows === 0) return 'FAIL'
  if (u.workflow.includes('Validation')) return 'WAITING_FOR_VERIFICATION'
  return u.invalid.length ? 'PARTIAL_SUCCESS' : 'SUCCESS'
}

export interface MockRecon { uuid: string; payrollId: string; fileName: string; createdAt: number; username: string; rows: number; reconciled: number; errors: { row: number; error: string }[]; fatal: string | null }

export const RECON_COLUMNS = ['code', 'beneficiary', 'nib', 'amount', 'status', 'paid', 'receipt', 'payment_date']
