import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { toast } from '../../ui/toast'
import type { TicketStatus } from '../../gql/graphql'
import { toUuid } from '../common/relayId'
import { AdmitTicketMutation, CreateCommentMutation, RejectTicketMutation, ReopenTicketMutation, ResolveTicketMutation, UpdateTicketMutation } from './queries'

/**
 * Note: the backend's `resolution` field is a time-to-resolve in "days,hours" format, not a text,
 * so the resolution text is recorded as a comment.
 */
export interface TicketChange { status?: TicketStatus; comment?: string; admit?: { priorityId: string; functionalAreaId: string; involvesChildren: boolean; attendingStaffId?: string }; parties?: string[]; resolutionDate?: string }

const CLOSED: TicketStatus[] = ['RESOLVED', 'CLOSED', 'REJECTED']

/** Status change and/or comment on one grievance, as two async mutations (status first). */
export function useTicketChange(ticket: { id: string; code?: string | null; status: TicketStatus } | null | undefined) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string[] | null>(null)

  const save = async (change: TicketChange): Promise<boolean> => {
    if (!ticket) return false
    const code = ticket.code ?? ''
    const comment = change.comment?.trim()
    const statusChanged = change.status && change.status !== ticket.status
    if (!statusChanged && !comment) return false
    setSaving(true)
    setError(null)
    try {
      const id = toUuid(ticket.id)
      const label = t('grievances.updateLabel', { code })
      let commentUsed = false
      // Each transition goes through its dedicated mutation (and right) on the backend.
      if (statusChanged) {
        const to = change.status!
        if (to === 'RESOLVED') {
          await runAsyncMutation(ResolveTicketMutation, { id, agreements: comment || '', involvedPartyIds: change.parties ?? [], resolutionDate: change.resolutionDate || new Date().toISOString().slice(0, 10) }, label)
          commentUsed = true
        } else if (to === 'REJECTED') {
          await runAsyncMutation(RejectTicketMutation, { id, rejectionReason: comment || '' }, label)
          commentUsed = true
        } else if (CLOSED.includes(ticket.status) && to !== 'CLOSED') {
          await runAsyncMutation(ReopenTicketMutation, { id }, label)
        } else if (change.admit) {
          const { attendingStaffId, ...admit } = change.admit
          await runAsyncMutation(AdmitTicketMutation, { id, ...admit }, label)
          // admitTicket has no attendingStaffId: set the responsible right after (needs 127002).
          if (attendingStaffId) await runAsyncMutation(UpdateTicketMutation, { id, attendingStaffId }, label)
        } else {
          await runAsyncMutation(UpdateTicketMutation, { id, status: to }, label)
        }
      }
      if (comment && !commentUsed) {
        await runAsyncMutation(CreateCommentMutation, { ticketId: toUuid(ticket.id), comment }, t('grievances.commentLabel', { code }))
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tickets'] }),
        queryClient.invalidateQueries({ queryKey: ['ticketCounts'] }),
        // The detail page keys its queries by the plain uuid, ticket.id is the Relay id: invalidate by prefix.
        queryClient.invalidateQueries({ queryKey: ['ticket'] }),
        queryClient.invalidateQueries({ queryKey: ['ticketComments'] }),
      ])
      toast(statusChanged ? t('grievances.updated') : t('grievances.commented'), 'ok')
      return true
    } catch (e) {
      if (e instanceof MutationFailedError) setError(e.details.length ? e.details : [e.message])
      else if (e instanceof MutationTimeoutError) setError([t('errors.stillProcessing')])
      else setError([(e as Error).message])
      return false
    } finally {
      setSaving(false)
    }
  }
  return { save, saving, error }
}
