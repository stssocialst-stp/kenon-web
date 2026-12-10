import { toUuid } from '../common/relayId'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { toast } from '../../ui/toast'
import { businessStatusFor, ResolveTaskMutation, TaskListQuery } from '../tasks/queries'
import { ClosePayrollMutation, DeletePayrollMutation, RejectPayrollMutation } from './queries'

export interface PayrollRef { uuid: string; name: string; status: string }
export type PayrollAction = 'approve' | 'reject' | 'close' | 'delete'

/**
 * Payroll decisions as the openIMIS backend expects them:
 *  - pending payrolls are approved or rejected by resolving their approval task
 *    (resolveTask with businessStatus {"<user id>": "APPROVED" | "FAILED"});
 *  - approved payrolls are rejected with rejectPayroll or reconciled with closePayroll.
 */
export function usePayrollActions() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<string[] | null>(null)

  const viaTask = async (p: PayrollRef, decision: 'APPROVED' | 'FAILED') => {
    const r = await gqlRequest(TaskListQuery, { source: 'payroll', entityIds: [p.uuid], first: 10 })
    const task = (r.task?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).find((x) => x.status === 'RECEIVED' || x.status === 'ACCEPTED')
    if (!task) throw new Error(t('payrolls.noTask', { name: p.name }))
    await runAsyncMutation(ResolveTaskMutation, { id: toUuid(task.uuid ?? task.id), businessStatus: businessStatusFor(user!.id, decision) }, t(decision === 'APPROVED' ? 'payrolls.approveLabel' : 'payrolls.rejectLabel', { name: p.name }))
  }

  const run = async (action: PayrollAction, payrolls: PayrollRef[]): Promise<boolean> => {
    setBusy(true)
    setErrors(null)
    const failed: string[] = []
    for (const p of payrolls) {
      try {
        if (action === 'approve') await viaTask(p, 'APPROVED')
        else if (action === 'reject' && p.status === 'PENDING_APPROVAL') await viaTask(p, 'FAILED')
        else if (action === 'reject') await runAsyncMutation(RejectPayrollMutation, { ids: [p.uuid] }, t('payrolls.rejectLabel', { name: p.name }))
        else if (action === 'delete') await runAsyncMutation(DeletePayrollMutation, { ids: [p.uuid] }, t('payrolls.deleteLabel', { name: p.name }))
        else await runAsyncMutation(ClosePayrollMutation, { ids: [p.uuid] }, t('payrolls.closeLabel', { name: p.name }))
      } catch (e) {
        const msg = e instanceof MutationFailedError ? (e.details.join(' ') || e.message) : e instanceof MutationTimeoutError ? t('errors.stillProcessing') : (e as Error).message
        failed.push(`${p.name}: ${msg}`)
      }
    }
    await Promise.all(['payrolls', 'payrollCounts', 'payroll', 'payrollBenefits', 'payrollSummary', 'tasks'].map((k) => queryClient.invalidateQueries({ queryKey: [k] })))
    setBusy(false)
    if (failed.length) { setErrors(failed); return false }
    toast(t(action === 'approve' ? 'payrolls.approved' : action === 'reject' ? 'payrolls.rejected' : action === 'delete' ? 'payrolls.deleted' : 'payrolls.closed'), 'ok')
    return true
  }
  return { run, busy, errors, clearErrors: () => setErrors(null) }
}
