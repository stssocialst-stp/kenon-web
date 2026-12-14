import { Select } from '../../ui/Select'
import { useEffect, useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatNumber } from '../../ui/format'
import { Alert, Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useListParams } from '../common/useListParams'
import type { TicketListQuery as TicketListResult, TicketStatus } from '../../gql/graphql'
import { useStaffUsers, leafCategories, daysSince, priorityColor, reporterLabel, STATUS_BADGE, TAB_STATUSES, TICKET_TABS, useTicketLookups, type TicketTab } from './mapping'
import { FunctionalAreasQuery, TicketCountsQuery, TicketListQuery } from './queries'
import { useLocations } from '../common/locations'
import { useTicketChange } from './useTicketChange'

const FILTERS = ['q', 'tab', 'priority', 'category', 'channel', 'flag', 'area', 'district', 'staff', 'children', 'anon'] as const
type Row = NonNullable<NonNullable<NonNullable<TicketListResult['tickets']>['edges'][number]>['node']>

export function GrievancesListPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { can } = useAuth()
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.grievances') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: '-dateCreated' })
  const [search, setSearch] = useState(filters.q)
  const [selected, setSelected] = useState<string | null>(null)
  const tab = (TICKET_TABS.includes(filters.tab as TicketTab) ? filters.tab : 'mine') as TicketTab
  const lookups = useTicketLookups()
  const districts = useLocations('D')
  const staff = useStaffUsers()
  const areas = useQuery({ queryKey: ['functionalAreas'], staleTime: 300_000, queryFn: () => gqlRequest(FunctionalAreasQuery), select: (d) => (d.role?.edges ?? []).flatMap((e) => (e?.node ? [{ id: e.node.id, nome: e.node.name ?? '' }] : [])) })

  const variables = {
    first: pageSize,
    offset,
    orderBy: ['-dateCreated'],
    search: filters.q || undefined,
    statusIn: TAB_STATUSES[tab],
    priorityId: filters.priority || undefined,
    categoryId: filters.category || undefined,
    channelId: filters.channel || undefined,
    flagsId: filters.flag || undefined,
    myQueue: tab === 'mine' || undefined,
    functionalAreaId: filters.area || undefined,
    reporterDistrictId: filters.district || undefined,
    attendingStaffId: filters.staff || undefined,
    involvesChildren: filters.children === '1' || undefined,
    isAnonymous: filters.anon === '1' ? true : filters.anon === '0' ? false : undefined,
  }
  const list = useQuery({ queryKey: ['tickets', variables], queryFn: () => gqlRequest(TicketListQuery, variables), placeholderData: keepPreviousData })
  const counts = useQuery({ queryKey: ['ticketCounts'], queryFn: () => gqlRequest(TicketCountsQuery) })
  const rows = (list.data?.tickets?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.tickets?.totalCount ?? 0
  const current = rows.find((r) => r.id === selected) ?? null

  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const nameOf = (list: { id: string; nome: string }[] | undefined, id: string) => list?.find((x) => x.id === id)?.nome ?? '…'
  const chip = (key: (typeof FILTERS)[number], label: string) => ({ key, label, onRemove: () => { if (key === 'q') setSearch(''); update({ [key]: null }) } })
  const chips = [
    filters.q && chip('q', `${t('common.search')}: ${filters.q}`),
    filters.priority && chip('priority', `${t('grievances.priority')}: ${nameOf(lookups.data?.priorities, filters.priority)}`),
    filters.category && chip('category', `${t('grievances.category')}: ${nameOf(lookups.data?.categories, filters.category)}`),
    filters.flag && chip('flag', `${t('grievances.flags')}: ${nameOf(lookups.data?.flags, filters.flag)}`),
    filters.area && chip('area', `${t('grievances.functionalArea')}: ${nameOf(areas.data, filters.area)}`),
    filters.district && chip('district', `${t('grievances.form.district')}: ${districts.data?.find((d) => d.id === filters.district)?.name ?? '…'}`),
    filters.staff && chip('staff', `${t('grievances.assignee')}: ${nameOf(staff.data, filters.staff)}`),
    filters.children && chip('children', t('grievances.involvesChildren')),
    filters.anon && chip('anon', filters.anon === '1' ? t('grievances.anonymous') : t('grievances.identified')),
    filters.channel && chip('channel', `${t('grievances.channel')}: ${nameOf(lookups.data?.channels, filters.channel)}`),
  ].filter((c) => !!c)
  const select = (label: string, key: 'priority' | 'category' | 'channel' | 'flag' | 'area' | 'district' | 'staff', options?: { id: string; nome: string }[]) => (
    <label className="field w-40">
      {label}
      <Select value={filters[key]} onChange={(e) => update({ [key]: e.target.value })}>
        <option value="">{t('common.all')}</option>
        {options?.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
      </Select>
    </label>
  )
  const age = (iso: string | null | undefined) => {
    const d = daysSince(iso)
    return d == null ? '—' : d === 0 ? t('grievances.today') : t('grievances.days', { count: d })
  }

  return (
    <Page>
      <PageHeader
        title={t('grievances.title')}
        subtitle={t('grievances.subtitle')}
        actions={can('ticketCreate') && <Link to="/grievances/new" className="btn btn-primary">{t('grievances.new')}</Link>}
      />

      <div role="tablist" aria-label={t('fields.status')} className="flex flex-wrap gap-2">
        {TICKET_TABS.map((k) => {
          const n = counts.data?.[k]?.totalCount
          return (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => { setSelected(null); update({ tab: k === 'mine' ? null : k }) }}
              className={cn('inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold', tab === k ? 'border-primary bg-primary text-white' : 'border-line bg-white text-ink-2 hover:bg-hover')}
            >
              {t(`grievances.tab.${k}`)}
              {n != null && <span className={cn('rounded-full px-2 text-xs tabular-nums', tab === k ? 'bg-white/20' : 'bg-neutral-soft')}>{formatNumber(n, lang)}</span>}
            </button>
          )
        })}
      </div>

      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, priority: null, category: null, channel: null, flag: null, area: null, district: null, staff: null, children: null, anon: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('grievances.searchPlaceholder')} />
        {select(t('grievances.priority'), 'priority', lookups.data?.priorities)}
        {select(t('grievances.category'), 'category', leafCategories(lookups.data?.categories))}
        {select(t('grievances.channel'), 'channel', lookups.data?.channels)}
        {select(t('grievances.flags'), 'flag', lookups.data?.flags)}
        {select(t('grievances.functionalArea'), 'area', areas.data)}
        {select(t('grievances.assignee'), 'staff', staff.data)}
        {select(t('grievances.form.district'), 'district', districts.data?.map((d) => ({ id: d.id, nome: d.name ?? '' })))}
        <label className="field w-40">{t('grievances.reporter')}
          <Select value={filters.anon} onChange={(e) => update({ anon: e.target.value })}>
            <option value="">{t('common.all')}</option><option value="1">{t('grievances.anonymous')}</option><option value="0">{t('grievances.identified')}</option>
          </Select>
        </label>
        <label className="check self-end pb-2"><input type="checkbox" checked={filters.children === '1'} onChange={(e) => update({ children: e.target.checked ? '1' : null })} /> {t('grievances.involvesChildren')}</label>
      </FilterBar>

      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <ResultsCard
          total={total}
          label={t('grievances.countLabel', { count: total })}
          fetching={list.isFetching && !list.isLoading}
          footer={
            <>
              {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="chat" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
              {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
            </>
          }
        >
          <table className="table">
            <thead>
              <tr>
                <th>{t('grievances.priority')}</th>
                <th>{t('grievances.grievance')}</th>
                <th>{t('grievances.reporter')}</th>
                <th className="hidden 2xl:table-cell">{t('grievances.category')}</th>
                <th>{t('fields.status')}</th>
                <th className="text-right">{t('grievances.openFor')}</th>
                <th><span className="sr-only">{t('common.actions')}</span></th>
              </tr>
            </thead>
            <tbody>
              {list.isLoading && <SkeletonRows cols={7} />}
              {rows.map((r) => (
                <tr key={r.id} className={cn('cursor-pointer', selected === r.id && 'bg-primary-soft/60')} onClick={() => setSelected(r.id)} aria-selected={selected === r.id}>
                  <td className="whitespace-nowrap">
                    {r.priority ? <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full" style={{ background: priorityColor(r.priority.ordem) }} />{r.priority.nome}</span> : '—'}
                  </td>
                  <td>
                    <Link to={`/grievances/${r.id}`} className="font-semibold text-primary" onClick={(e) => e.stopPropagation()}>{r.title || '—'}</Link>
                    <div className="text-xs text-muted-2"><span className="font-mono">{r.code}</span>{r.channel && ` · ${r.channel.nome}`}</div>
                  </td>
                  <td>{reporterLabel(r, t('grievances.anonymous')) ?? '—'}</td>
                  <td className="hidden 2xl:table-cell">{r.category?.nome ?? '—'}</td>
                  <td className="whitespace-nowrap"><span className={`badge ${STATUS_BADGE[r.status]}`}>{t(`grievances.status.${r.status}`)}</span></td>
                  <td className="num whitespace-nowrap">{age(r.dateCreated)}</td>
                  <td className="text-right"><Link to={`/grievances/${r.id}`} className="btn btn-sm" onClick={(e) => e.stopPropagation()}>{t('common.viewShort')}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResultsCard>
        <Preview ticket={current} canEdit={can('ticketUpdate')} />
      </div>
    </Page>
  )
}

function Preview({ ticket, canEdit }: { ticket: Row | null; canEdit: boolean }) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<TicketStatus | ''>('')
  const [comment, setComment] = useState('')
  const change = useTicketChange(ticket)
  useEffect(() => { setStatus(ticket?.status ?? ''); setComment('') }, [ticket?.id, ticket?.status])

  if (!ticket) {
    return (
      <aside aria-label={t('grievances.preview')} className="card p-5 text-sm text-muted">
        {t('grievances.pickOne')}
      </aside>
    )
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (await change.save({ status: status || undefined, comment })) setComment('')
  }
  return (
    <aside aria-label={t('grievances.preview')} className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[13px] text-muted">{ticket.code}</span>
        {ticket.priority && <span className="badge badge-neutral"><span aria-hidden="true" className="mr-1.5 inline-block size-2 rounded-full" style={{ background: priorityColor(ticket.priority.ordem) }} />{ticket.priority.nome}</span>}
      </div>
      <h2 className="mt-2 text-lg leading-6 font-bold">{ticket.title}</h2>
      <dl className="kv mt-3">
        <dt>{t('grievances.reporter')}</dt><dd>{reporterLabel(ticket, t('grievances.anonymous')) ?? '—'}</dd>
        <dt>{t('grievances.channel')}</dt><dd>{ticket.channel?.nome ?? '—'}</dd>
        <dt>{t('grievances.category')}</dt><dd>{ticket.category?.nome ?? '—'}</dd>
        <dt>{t('grievances.assignee')}</dt><dd className={ticket.attendingStaff ? undefined : 'missing'}>{ticket.attendingStaff?.username ?? t('grievances.unassigned')}</dd>
      </dl>
      {ticket.description && <p className="mt-3 line-clamp-4 text-sm text-ink-2">{ticket.description}</p>}
      {canEdit ? (
        <form onSubmit={submit} className="mt-4 flex flex-col gap-3 border-t border-line-soft pt-4">
          <label className="field">
            {t('grievances.changeStatus')}
            <Select value={status} onChange={(e) => setStatus(e.target.value as TicketStatus)}>
              {[ticket.status, ...quickTargets(ticket.status)].map((s) => <option key={s} value={s}>{t(`grievances.status.${s}`)}</option>)}
            </Select>
          </label>
          <label className="field">
            {t('grievances.comment')}
            <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t('grievances.commentPlaceholder')} />
          </label>
          {change.error && <Alert kind="error">{change.error.join(' ')}</Alert>}
          <div className="flex justify-between gap-2">
            <Link to={`/grievances/${ticket.id}`} className="btn">{t('grievances.openRecord')}</Link>
            <button type="submit" className="btn btn-primary" disabled={change.saving || (status === ticket.status && !comment.trim())}>
              {change.saving && <span className="spinner size-4" aria-hidden="true" />}{t('grievances.save')}
            </button>
          </div>
        </form>
      ) : (
        <Link to={`/grievances/${ticket.id}`} className="btn mt-4">{t('grievances.openRecord')}</Link>
      )}
    </aside>
  )
}

/** Transições rápidas que não exigem dados extra; admitir, rejeitar e resolver fazem-se na página da reclamação. */
function quickTargets(from: TicketStatus): TicketStatus[] {
  if (from === 'OPEN') return ['IN_PROGRESS']
  if (from === 'IN_PROGRESS') return ['OPEN']
  if (from === 'RESOLVED' || from === 'CLOSED' || from === 'REJECTED') return ['OPEN']
  return []
}
