import { useQuery } from '@tanstack/react-query'
import { gqlRequest } from '../../api/client'
import type { TicketStatus } from '../../gql/graphql'
import { TicketLookupsQuery } from './queries'

export const TICKET_TABS = ['open', 'received', 'inProgress', 'resolved', 'closed'] as const
export type TicketTab = (typeof TICKET_TABS)[number]
export const TAB_STATUSES: Record<TicketTab, TicketStatus[]> = {
  open: ['RECEIVED', 'OPEN', 'IN_PROGRESS'],
  received: ['RECEIVED', 'OPEN'],
  inProgress: ['IN_PROGRESS'],
  resolved: ['RESOLVED'],
  closed: ['CLOSED', 'REJECTED'],
}
/** Statuses an operator can move a grievance to by hand (the backend accepts any of TicketStatusEnum). */
export const EDITABLE_STATUSES: TicketStatus[] = ['RECEIVED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED', 'CLOSED']

export const STATUS_BADGE: Record<TicketStatus, string> = {
  RECEIVED: 'badge-neutral',
  OPEN: 'badge-neutral',
  IN_PROGRESS: 'badge-warn',
  RESOLVED: 'badge-ok',
  REJECTED: 'badge-danger',
  CLOSED: 'badge-neutral',
}

/** Dot colour by priority order (1 = highest). */
export function priorityColor(ordem: number | null | undefined): string {
  if (ordem === 1) return '#b42318'
  if (ordem === 2) return '#c98a00'
  return '#5f6b66'
}

export function daysSince(iso: string | null | undefined, now = new Date()): number | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return Math.max(0, Math.floor((now.getTime() - d.getTime()) / 86400000))
}

export function daysUntil(date: string | null | undefined, now = new Date()): number | null {
  if (!date) return null
  const d = new Date(date.slice(0, 10) + 'T23:59:59')
  if (Number.isNaN(d.getTime())) return null
  return Math.floor((d.getTime() - now.getTime()) / 86400000)
}

export function reporterLabel(t: { isAnonymous?: boolean | null; reporterName?: string | null; reporterFirstName?: string | null; reporterLastName?: string | null }, anonymous: string): string | null {
  if (t.isAnonymous) return anonymous
  const full = [t.reporterFirstName, t.reporterLastName].filter(Boolean).join(' ')
  return full || t.reporterName || null
}

export function useTicketLookups() {
  return useQuery({
    queryKey: ['ticketLookups'],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const r = await gqlRequest(TicketLookupsQuery)
      const nodes = <T,>(c: { edges: ({ node?: T | null } | null)[] } | null | undefined) => (c?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
      return {
        priorities: nodes(r.ticketPriorities),
        categories: nodes(r.ticketCategories),
        channels: nodes(r.ticketChannels),
        flags: nodes(r.ticketFlags),
      }
    },
  })
}
