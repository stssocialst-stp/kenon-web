import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog } from '../../ui/Dialog'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDateTime } from '../../ui/format'
import { toast } from '../../ui/toast'
import { Page, PageHeader } from '../../ui/layout'
import { ResultsCard } from '../common/ListParts'
import { EtlServicesQuery, RunEtlMutation } from './etlQueries'

type Run = { at: string; ok: boolean; error?: string }

/** api_etl: lists the ETL services the backend knows and runs one on demand (etlServiceMutation). */
export function ApiImportPage() {
  const { t, i18n } = useTranslation()
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t('settings.item.apiImport') }])
  const canRun = useAuth().can('etlRun')
  const q = useQuery({ queryKey: ['etlServices'], queryFn: () => gqlRequest(EtlServicesQuery) })
  const services = (q.data?.etlServicesByServiceName?.etlServices ?? []).flatMap((s) => (s?.nameOfService ? [s.nameOfService] : []))
  const [confirm, setConfirm] = useState<string | null>(null)
  const [runs, setRuns] = useState<Record<string, Run>>({})
  const run = useMutation({
    mutationFn: (name: string) => runAsyncMutation(RunEtlMutation, { nameOfService: name }, t('settings.etl.label', { name })),
    onSuccess: (_x, name) => { setRuns((r) => ({ ...r, [name]: { at: new Date().toISOString(), ok: true } })); toast(t('settings.etl.done', { name }), 'ok'); setConfirm(null) },
    onError: (e, name) => {
      const error = e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message
      setRuns((r) => ({ ...r, [name]: { at: new Date().toISOString(), ok: false, error } })); toast(error, 'error'); setConfirm(null)
    },
  })
  return (
    <Page>
      <PageHeader eyebrow={<Link to="/settings">{t('nav.settings')}</Link>} title={t('settings.item.apiImport')} subtitle={t('settings.etl.subtitle')} />
      {q.isError && <div className="mt-4"><ErrorState error={q.error} onRetry={() => void q.refetch()} /></div>}
      <div className="mt-4">
        <ResultsCard total={services.length} label={t('settings.countLabel', { count: services.length })} fetching={q.isFetching && !q.isLoading}
          footer={!q.isLoading && services.length === 0 && !q.isError && <EmptyState icon="settings" title={t('common.noResults')}>{t('settings.etl.empty')}</EmptyState>}>
          <table className="table">
            <thead><tr><th>{t('settings.etl.service')}</th><th>{t('settings.etl.lastRun')}</th>{canRun && <th />}</tr></thead>
            <tbody>
              {q.isLoading && <SkeletonRows cols={3} />}
              {services.map((s) => {
                const r = runs[s]
                return (
                  <tr key={s}>
                    <td className="font-mono text-[13px] font-semibold">{s}</td>
                    <td>{r ? <><span className={`badge ${r.ok ? 'badge-ok' : 'badge-danger'}`}>{t(r.ok ? 'settings.etl.ok' : 'settings.etl.failed')}</span> <span className="text-ink-3">{formatDateTime(r.at, i18n.language)}</span>{r.error && <div className="text-[13px] text-danger">{r.error}</div>}</> : '—'}</td>
                    {canRun && <td className="text-right"><button type="button" className="btn btn-sm btn-primary" disabled={run.isPending} onClick={() => setConfirm(s)}>{run.isPending && run.variables === s ? t('settings.etl.running') : t('settings.etl.run')}</button></td>}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </ResultsCard>
      </div>
      {confirm && <ConfirmDialog title={t('settings.etl.confirm', { name: confirm })} message={t('settings.etl.confirmMsg')} confirmLabel={t('settings.etl.run')} busy={run.isPending} onConfirm={() => run.mutate(confirm)} onCancel={() => setConfirm(null)} />}
    </Page>
  )
}
