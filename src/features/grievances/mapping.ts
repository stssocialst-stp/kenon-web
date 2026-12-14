import { useQuery } from '@tanstack/react-query'
import { gqlRequest } from '../../api/client'
import type { TicketStatus } from '../../gql/graphql'
import { StaffUsersQuery, TicketLookupsQuery } from './queries'
import { fetchAllNodes } from '../../api/fetchAll'
import { toUuid } from '../common/relayId'

/** Roteiro work lists. "mine" is tickets(myQueue: true): Received ones for 127007, plus Pending ones of the user's functional areas. */
export const TICKET_TABS = ['mine', 'received', 'pending', 'resolved', 'closed'] as const
export type TicketTab = (typeof TICKET_TABS)[number]
export const TAB_STATUSES: Record<TicketTab, TicketStatus[] | undefined> = {
  mine: undefined,
  received: ['RECEIVED'],
  pending: ['OPEN', 'IN_PROGRESS'],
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

type Cat = { id: string; uuid: string; nome: string; parent?: { id: string } | null }
/** Roteiro: main categories (no parent) and their subcategories. A main category without subcategories ("Outros") is chosen directly. */
export const mainCategories = <T extends Cat>(all: T[] | undefined) => (all ?? []).filter((c) => !c.parent)
export const subcategoriesOf = <T extends Cat>(all: T[] | undefined, mainId: string) => (all ?? []).filter((c) => c.parent?.id === mainId)
/** Leaf categories ("Main › Sub", or the main one when it has no subcategories), for flat selects. */
export function leafCategories<T extends Cat>(all: T[] | undefined): { id: string; uuid: string; nome: string }[] {
  return mainCategories(all).flatMap((m) => {
    const subs = subcategoriesOf(all, m.id)
    return subs.length ? subs.map((s) => ({ id: s.id, uuid: s.uuid, nome: `${m.nome} › ${s.nome}` })) : [{ id: m.id, uuid: m.uuid, nome: m.nome }]
  })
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

/** Users that can be the responsible (attendingStaff) of a ticket. `id` is the plain uuid updateTicket expects. */
export function useStaffUsers(enabled = true) {
  return useQuery({
    queryKey: ['staffUsers'],
    enabled,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => (await fetchAllNodes(StaffUsersQuery, {}, (r) => r.users)).nodes.map((u) => {
      const full = [u.iUser?.otherNames, u.iUser?.lastName].filter(Boolean).join(' ')
      return { id: toUuid(u.id), username: u.username, nome: full ? `${full} (${u.username})` : u.username }
    }),
  })
}
