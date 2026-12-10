import { toUuid } from '../common/relayId'
import { fetchAllNodes } from '../../api/fetchAll'
import { useState } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { toast } from '../../ui/toast'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDateTime } from '../../ui/format'
import { Alert, Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { ResultsCard } from '../common/ListParts'
import { useListParams } from '../common/useListParams'
import type { TaskStatus } from '../../gql/graphql'
import { businessStatusFor, ResolveTaskMutation, TaskListQuery } from './queries'

const FILTERS = ['tab'] as const
const TAB_STATUS: Record<'open' | 'done', TaskStatus[]> = { open: ['RECEIVED', 'ACCEPTED'], done: ['COMPLETED', 'FAILED'] }
const BADGE: Record<TaskStatus, string> = { RECEIVED: 'badge-warn', ACCEPTED: 'badge-info', COMPLETED: 'badge-ok', FAILED: 'badge-danger' }

/** Where the object behind a task lives in this app, when we have a page for it. */
export function taskEntityPath(source: string | null | undefined, entityId: string | null | undefined): string | null {
  if (!entityId) return null
  switch (source) {
    case 'payroll': return `/payrolls/${entityId}`
    case 'individual': return `/individuals/${entityId}`
    case 'group': return `/groups/${entityId}`
    case 'benefit_plan': return `/benefit-plans/${entityId}`
    default: return null
  }
}

export function TasksPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { user } = useAuth()
  const queryClient = useQueryClient()
  useBreadcrumbs([{ label: t('nav.tasks') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: '-dateCreated' })
  const tab = filters.tab === 'done' ? 'done' : 'open'
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // The task query takes a single status, so each tab asks for both of its statuses.
  const q = useQuery({
    queryKey: ['tasks', tab, page],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      // Both statuses are merged by date, so each needs its first offset + pageSize rows (in pages of 100).
      const parts = await Promise.all(TAB_STATUS[tab].map((status) => fetchAllNodes(TaskListQuery, { status }, (r) => r.task, offset + pageSize)))
      const nodes = parts.flatMap((p) => p.nodes)
      nodes.sort((x, y) => String(y.dateCreated).localeCompare(String(x.dateCreated)))
      return { rows: nodes.slice(offset, offset + pageSize), total: parts.reduce((n, p) => n + p.total, 0) }
    },
  })
  const rows = q.data?.rows ?? []
  const total = q.data?.total ?? 0

  const decide = async (task: (typeof rows)[number], decision: 'APPROVED' | 'FAILED') => {
    const name = task.entityString ?? task.businessEvent ?? task.id
    setBusy(task.id)
    setError(null)
    try {
      await runAsyncMutation(ResolveTaskMutation, { id: toUuid(task.uuid ?? task.id), businessStatus: businessStatusFor(user!.id, decision) }, t(decision === 'APPROVED' ? 'tasks.approveLabel' : 'tasks.declineLabel', { name }))
      await Promise.all(['tasks', 'payrolls', 'payrollCounts', 'payroll', 'dashboard'].map((k) => queryClient.invalidateQueries({ queryKey: [k] })))
      toast(t('tasks.resolved'), 'ok')
    } catch (e) {
      setError(e instanceof MutationFailedError ? (e.details.join(' ') || e.message) : e instanceof MutationTimeoutError ? t('errors.stillProcessing') : (e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Page>
      <PageHeader title={t('nav.tasks')} subtitle={t('tasks.subtitle')} actions={<Link to="/imports" className="btn">{t('imports.pageTitle')}</Link>} />
      <div role="tablist" aria-label={t('fields.status')} className="flex gap-2">
        {(['open', 'done'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => update({ tab: k === 'open' ? null : k })}
            className={cn('h-9 cursor-pointer rounded-full border px-4 text-sm font-semibold', tab === k ? 'border-primary bg-primary text-white' : 'border-line bg-white text-ink-2 hover:bg-hover')}>
            {t(`tasks.tab.${k}`)}
          </button>
        ))}
      </div>
      {error && <Alert kind="error">{error}</Alert>}
      {q.isError && <ErrorState error={q.error} onRetry={() => void q.refetch()} />}
      <ResultsCard
        total={total}
        label={t('tasks.countLabel', { count: total })}
        fetching={q.isFetching && !q.isLoading}
        footer={<>
          {!q.isLoading && !q.isError && rows.length === 0 && <EmptyState icon="tasks" title={t('tasks.emptyTitle')}>{t('tasks.emptyBody')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}
      >
        <table className="table">
          <thead><tr><th>{t('tasks.what')}</th><th>{t('tasks.type')}</th><th>{t('tasks.requestedBy')}</th><th>{t('tasks.when')}</th><th>{t('fields.status')}</th><th><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
          <tbody>
            {q.isLoading && <SkeletonRows cols={6} />}
            {rows.map((task) => {
              const path = taskEntityPath(task.source, task.entityId)
              const label = task.entityString || task.businessEvent || '—'
              const open = task.status === 'RECEIVED' || task.status === 'ACCEPTED'
              return (
                <tr key={task.id}>
                  <td>{path ? <Link to={path} className="font-semibold text-primary">{label}</Link> : <span className="font-semibold">{label}</span>}</td>
                  <td>{t(`tasks.source.${task.source}`, { defaultValue: task.source ?? '—' })}</td>
                  <td>{task.userCreated?.username ?? '—'}</td>
                  <td className="whitespace-nowrap">{formatDateTime(task.dateCreated, lang)}</td>
                  <td><span className={`badge ${BADGE[task.status]}`}>{t(`tasks.status.${task.status}`)}</span></td>
                  <td>
                    {open && (
                      <div className="flex justify-end gap-2">
                        <button className="btn btn-sm" disabled={busy === task.id} onClick={() => void decide(task, 'FAILED')}>{t('tasks.decline')}</button>
                        <button className="btn btn-sm btn-primary" disabled={busy === task.id} onClick={() => void decide(task, 'APPROVED')}>
                          {busy === task.id && <span className="spinner size-3.5 border-t-white" aria-hidden="true" />}{t('tasks.approve')}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ResultsCard>
    </Page>
  )
}
