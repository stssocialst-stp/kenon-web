import { Fragment, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { toast } from '../../ui/toast'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { formatDateTime } from '../../ui/format'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { toGlobalId, toUuid } from '../common/relayId'
import { BADGE, taskEntityPath, taskLabel } from './TasksPage'
import { businessStatusFor, ResolveTaskMutation, TaskDetailQuery } from './queries'

const parse = (s: unknown): Record<string, unknown> => { try { const v = typeof s === 'string' ? JSON.parse(s) : s; return v && typeof v === 'object' ? (v as Record<string, unknown>) : {} } catch { return {} } }
const show = (v: unknown) => (v == null || v === '' ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v))

/** /tasks/:id — everything about one approval task, with the decision buttons. */
export function TaskDetailPage() {
  const { id: raw = '' } = useParams()
  const uuid = toUuid(decodeURIComponent(raw))
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { user } = useAuth()
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['tasks', 'detail', uuid], queryFn: () => gqlRequest(TaskDetailQuery, { id: toGlobalId('TaskGQLType', uuid) }) })
  const task = q.data?.task?.edges[0]?.node
  const label = taskLabel(task?.entityString) || task?.businessEvent || '…'
  useBreadcrumbs([{ label: t('nav.tasks'), to: '/tasks' }, { label }])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (q.isLoading) return <Spinner label={t('common.loading')} />
  if (q.isError) return <Page><ErrorState error={q.error} onRetry={() => void q.refetch()} /></Page>
  if (!task) return <Page><EmptyState icon="tasks" title={t('tasks.detail.notFound')}><Link to="/tasks">{t('common.back')}</Link></EmptyState></Page>

  const open = task.status === 'RECEIVED' || task.status === 'ACCEPTED'
  const path = taskEntityPath(task.source, task.entityId)
  const decisions = Object.entries(parse(task.businessStatus))
  const data = Object.entries(parse(task.businessData))
  const decide = async (decision: 'APPROVED' | 'FAILED') => {
    setBusy(true); setError(null)
    try {
      await runAsyncMutation(ResolveTaskMutation, { id: toUuid(task.uuid ?? task.id), businessStatus: businessStatusFor(user!.id, decision) }, t(decision === 'APPROVED' ? 'tasks.approveLabel' : 'tasks.declineLabel', { name: label }))
      await Promise.all(['tasks', 'payrolls', 'payrollCounts', 'payroll', 'dashboard'].map((k) => qc.invalidateQueries({ queryKey: [k] })))
      toast(t('tasks.resolved'), 'ok')
    } catch (e) {
      setError(e instanceof MutationFailedError ? (e.details.join(' ') || e.message) : e instanceof MutationTimeoutError ? t('errors.stillProcessing') : (e as Error).message)
    } finally { setBusy(false) }
  }

  return (
    <Page className="max-w-[1100px]">
      <BackLink to="/tasks">{t('nav.tasks')}</BackLink>
      <PageHeader title={label}
        actions={<div className="flex flex-wrap gap-2">
          {path && <Link to={path} className="btn">{t('tasks.detail.openRecord')}</Link>}
          {open && <button className="btn" disabled={busy} onClick={() => void decide('FAILED')}>{t('tasks.decline')}</button>}
          {open && <button className="btn btn-primary" disabled={busy} onClick={() => void decide('APPROVED')}>{busy && <span className="spinner size-4 border-t-white" aria-hidden="true" />}{t('tasks.approve')}</button>}
        </div>} />
      {error && <Alert kind="error">{error}</Alert>}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card title={t('tasks.detail.title')}>
          <dl className="kv">
            <dt>{t('fields.status')}</dt><dd><span className={`badge ${BADGE[task.status]}`}>{t(`tasks.status.${task.status}`)}</span></dd>
            <dt>{t('tasks.type')}</dt><dd>{t(`tasks.source.${task.source}`, { defaultValue: task.source ?? '—' })}</dd>
            <dt>{t('tasks.detail.event')}</dt><dd>{task.businessEvent ?? '—'}</dd>
            <dt>{t('tasks.what')}</dt><dd>{task.entityString ?? '—'}</dd>
            <dt>{t('tasks.detail.group')}</dt><dd>{task.taskGroup?.code ?? '—'}</dd>
            <dt>{t('tasks.requestedBy')}</dt><dd>{task.userCreated?.username ?? '—'}</dd>
            <dt>{t('tasks.when')}</dt><dd>{formatDateTime(task.dateCreated, lang)}</dd>
            <dt>{t('tasks.detail.updated')}</dt><dd>{formatDateTime(task.dateUpdated, lang)}</dd>
          </dl>
        </Card>
        <Card title={t('tasks.detail.decisions')}>
          {decisions.length === 0 ? <p className="text-sm text-muted">{t('tasks.detail.noDecisions')}</p> : (
            <dl className="kv">{decisions.map(([k, v]) => <Fragment key={k}><dt className="font-mono text-xs">{k}</dt><dd>{show(v)}</dd></Fragment>)}</dl>
          )}
        </Card>
        {data.length > 0 && (
          <Card title={t('tasks.detail.data')} className="lg:col-span-2">
            <dl className="kv">{data.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{show(v)}</dd></Fragment>)}</dl>
          </Card>
        )}
      </div>
    </Page>
  )
}
