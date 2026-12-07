/** Where a PEP+ session is in its cycle: planned → attendance → executed → supervised. */
export const STEP_KEYS = ['planned', 'attendance', 'executed', 'supervised'] as const

interface SessionLike {
  status: string
  dataSessao: string
  temSupervisao: boolean
  presencas?: { totalCount?: number | null } | null
  execucao?: { id: string } | null
  supervisoes?: { totalCount?: number | null } | null
}

export function sessionProgress(s: SessionLike, today = new Date().toISOString().slice(0, 10)) {
  const attendance = (s.presencas?.totalCount ?? 0) > 0
  const executed = s.status === 'EXEC' || !!s.execucao
  const supervised = (s.supervisoes?.totalCount ?? 0) > 0
  const steps = [true, attendance, executed, s.temSupervisao ? supervised : executed]
  if (s.status === 'CANC') return { steps: [true, false, false, false], next: null, tab: null, hint: null, late: false }
  if (!attendance) {
    const late = s.dataSessao < today
    return { steps, next: 'attendance' as const, tab: 'attendance', hint: late ? ('attendanceLate' as const) : null, late }
  }
  if (!executed) return { steps, next: 'execution' as const, tab: 'execution', hint: null, late: s.dataSessao < today }
  if (s.temSupervisao && !supervised) return { steps, next: 'supervision' as const, tab: 'supervision', hint: 'waitingSupervision' as const, late: false }
  return { steps, next: null, tab: null, hint: s.temSupervisao ? null : ('noSupervision' as const), late: false }
}
