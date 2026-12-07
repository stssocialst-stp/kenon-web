import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { graphql } from '../../gql'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Icon } from '../../ui/icons'
import { EmptyState, ErrorState } from '../../ui/states'
import { cn } from '../../ui/cn'
import { Card, Columns, Page, PageHeader } from '../../ui/layout'
import { formatDateTime, formatNumber } from '../../ui/format'
import { taskEntityPath } from '../tasks/TasksPage'
import { useOpenTasks } from '../tasks/useOpenTasks'

const HomeSummaryQuery = graphql(`
  query HomeSummary {
    dashboardSummary {
      individualsCount
      householdsCount
      openTicketsCount
      pendingPayrollsCount
      monthlyPayments {
        month
        count
        amount
      }
    }
  }
`)

const RecentActivityQuery = graphql(`
  query RecentActivity($first: Int) {
    mutationLogs(first: $first, orderBy: ["-requestDateTime"]) {
      edges {
        node {
          id
          clientMutationLabel
          requestDateTime
          status
          user {
            username
          }
        }
      }
    }
  }
`)

function greetingKey(d = new Date()) {
  const h = d.getHours()
  return h < 12 ? 'home.goodMorning' : h < 19 ? 'home.goodAfternoon' : 'home.goodEvening'
}

/** "2026-07" → "jul. 2026" in the UI language */
function monthLabel(month: string, lang: string) {
  const m = /^(\d{4})-(\d{2})/.exec(month)
  if (!m) return month
  return new Date(Number(m[1]), Number(m[2]) - 1, 1).toLocaleDateString(lang, { month: 'short', year: 'numeric' })
}

export function HomePage() {
  const { t, i18n } = useTranslation()
  const { user, can } = useAuth()
  const tasks = useOpenTasks(5)
  useBreadcrumbs([])
  const summary = useQuery({ queryKey: ['dashboardSummary'], queryFn: () => gqlRequest(HomeSummaryQuery) })
  const recent = useQuery({ queryKey: ['recentActivity'], queryFn: () => gqlRequest(RecentActivityQuery, { first: 5 }) })
  const s = summary.data?.dashboardSummary
  const lang = i18n.language
  const months = (s?.monthlyPayments ?? []).filter((m): m is NonNullable<typeof m> => !!m).slice(-6)
  const max = Math.max(1, ...months.map((m) => m.count ?? 0))
  const recentNodes = (recent.data?.mutationLogs?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))

  const kpis = [
    { key: 'individuals', label: t('home.kpi.individuals'), value: s?.individualsCount, to: '/individuals', cta: t('home.viewList'), show: can('individualSearch') },
    { key: 'groups', label: t('home.kpi.groups'), value: s?.householdsCount, to: '/groups', cta: t('home.viewList'), show: can('groupSearch') },
    { key: 'tickets', label: t('home.kpi.openTickets'), value: s?.openTicketsCount, to: '/grievances', cta: t('home.handle'), show: can('ticketSearch') },
    { key: 'payrolls', label: t('home.kpi.pendingPayrolls'), value: s?.pendingPayrollsCount, to: '/payrolls', cta: t('home.reviewApprove'), show: can('payrollSearch'), warn: true },
  ].filter((k) => k.show)

  return (
    <Page>
      <PageHeader
        eyebrow={<span className="first-letter:uppercase">{new Date().toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>}
        title={t(greetingKey(), { name: user?.firstName || user?.displayName })}
        actions={
          <>
            {can('ticketCreate') && <Link className="btn" to="/grievances/new">{t('home.newTicket')}</Link>}
            {can('individualCreate') && <Link className="btn btn-primary" to="/individuals/new"><Icon name="plus" />{t('individuals.enrol')}</Link>}
          </>
        }
      />

      {summary.isError && <ErrorState error={summary.error} onRetry={() => void summary.refetch()} />}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map((k) => {
          const warn = k.warn && (k.value ?? 0) > 0
          return (
            <Link key={k.key} to={k.to} className={cn('flex flex-col gap-1.5 rounded-lg border p-[18px] text-inherit no-underline transition-colors hover:border-primary', warn ? 'border-warn-line bg-warn-softer' : 'border-line bg-white')}>
              <span className={cn('text-[13px]', warn ? 'text-warn-strong' : 'text-muted')}>{k.label}</span>
              <span className={cn('text-[30px] leading-tight font-bold tabular-nums', warn && 'text-warn-strong')}>
                {summary.isLoading ? <span className="skeleton block h-[30px] w-[90px]" /> : formatNumber(k.value, lang)}
              </span>
              <span className={cn('text-[13px] font-semibold', warn ? 'text-warn' : 'text-primary')}>{k.cta} →</span>
            </Link>
          )
        })}
      </div>

      <Columns
        main={
          <Card aria-labelledby="chart-title">
            <div className="flex items-baseline justify-between">
              <h2 id="chart-title" className="text-base font-bold">{t('home.chartTitle')}</h2>
              <span className="text-[13px] text-muted">{t('home.last6Months')}</span>
            </div>
            {months.length === 0 && !summary.isLoading ? (
              <EmptyState icon="chart" title={t('home.noPayments')} />
            ) : (
              <figure className="mx-0 mt-5 mb-7 flex h-60 items-end gap-6 border-b border-line px-2" aria-label={t('home.chartTitle')}>
                {months.map((m) => (
                  <div key={m.month} className="relative flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="text-[13px] font-semibold tabular-nums">{formatNumber(m.count, lang)}</span>
                    <div className="min-h-0.5 w-full max-w-[72px] rounded-t bg-primary" style={{ height: `${Math.round(((m.count ?? 0) / max) * 170)}px` }} title={m.amount != null ? `${formatNumber(m.amount, lang)} STN` : undefined} />
                    <span className="absolute -bottom-6 text-xs whitespace-nowrap text-muted-2">{monthLabel(m.month ?? '', lang)}</span>
                  </div>
                ))}
              </figure>
            )}
          </Card>
        }
        side={
          <>
            <Card title={t('home.myTasks')}>
              {tasks.rows.length === 0 ? (
                <EmptyState icon="check" title={t('home.allDone')}>{t('home.allDoneHint')}</EmptyState>
              ) : (
                <ol className="m-0 flex list-none flex-col gap-3 p-0 text-[13px] leading-[18px]">
                  {tasks.rows.map((task) => {
                    const path = taskEntityPath(task.source, task.entityId)
                    return (
                      <li key={task.id}>
                        {path ? <Link to={path} className="font-semibold text-primary">{task.entityString ?? task.businessEvent}</Link> : <b>{task.entityString ?? task.businessEvent}</b>}
                        <br />
                        <span className="text-muted-2">{t(`tasks.source.${task.source}`, { defaultValue: task.source ?? '' })} · {formatDateTime(task.dateCreated, lang)}</span>
                      </li>
                    )
                  })}
                  {(tasks.count ?? 0) > tasks.rows.length && <li><Link to="/tasks">{t('home.viewList')}</Link></li>}
                </ol>
              )}
            </Card>
            <Card title={t('home.recent')}>
              {recent.isError && <p className="text-[13px] text-muted">{t('errors.loadFailed')}</p>}
              <ol className="m-0 flex list-none flex-col gap-3 p-0 text-[13px] leading-[18px]">
                {recentNodes.map((n) => (
                  <li key={n.id}>
                    {n.clientMutationLabel || t('home.unnamedAction')}
                    <br />
                    <span className="text-muted-2">{formatDateTime(n.requestDateTime, lang)} · {n.user?.username ?? '—'}</span>
                  </li>
                ))}
                {recent.data && recentNodes.length === 0 && <li className="text-muted">{t('home.noRecent')}</li>}
              </ol>
            </Card>
          </>
        }
      />
    </Page>
  )
}
