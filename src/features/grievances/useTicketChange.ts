import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { toast } from '../../ui/toast'
import type { TicketStatus } from '../../gql/graphql'
import { CreateCommentMutation, UpdateTicketMutation } from './queries'

/**
 * Note: the backend's `resolution` field is a time-to-resolve in "days,hours" format, not a text,
 * so the resolution text is recorded as a comment.
 */
export interface TicketChange { status?: TicketStatus; comment?: string }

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
      if (statusChanged) {
        await runAsyncMutation(UpdateTicketMutation, { id: ticket.id, status: change.status }, t('grievances.updateLabel', { code }))
      }
      if (comment) {
        await runAsyncMutation(CreateCommentMutation, { ticketId: ticket.id, comment }, t('grievances.commentLabel', { code }))
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tickets'] }),
        queryClient.invalidateQueries({ queryKey: ['ticketCounts'] }),
        queryClient.invalidateQueries({ queryKey: ['ticket', ticket.id] }),
        queryClient.invalidateQueries({ queryKey: ['ticketComments', ticket.id] }),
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
