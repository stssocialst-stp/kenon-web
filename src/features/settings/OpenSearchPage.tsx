import { ViewOnly } from '../../ui/viewOnly'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { runAsyncMutation } from '../../api/asyncMutation'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDateTime } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { ResultsCard } from '../common/ListParts'
import { toUuid } from '../common/relayId'
import { useAuth } from '../../auth/AuthContext'
import { SaveDialog, nodes } from './EducationPages'
import { DashboardsQuery, UpdateDashboardMutation } from './openSearchQueries'

type Dash = { id: string; uuid?: string | null; name: string; url: string; synchDisabled: boolean; dateUpdated?: string | null }

/** OpenSearch dashboards: the backend creates them; here they are renamed, re-pointed and their sync toggled. */
export function OpenSearchPage() {
  const { t, i18n } = useTranslation()
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t('settings.item.opensearch') }])
  const q = useQuery({ queryKey: ['setDashboards'], queryFn: () => gqlRequest(DashboardsQuery) })
  const rows = nodes<Dash>(q.data?.opensearchDashboard as never)
  const [editing, setEditing] = useState<Dash | null>(null)
  const [viewing, setViewing] = useState<Dash | null>(null)
  const canEdit = useAuth().can('dashboardUpdate')
  return (
    <Page>
      <PageHeader eyebrow={<Link to="/settings">{t('nav.settings')}</Link>} title={t('settings.item.opensearch')} subtitle={t('settings.os.subtitle')} />
      {q.isError && <div className="mt-4"><ErrorState error={q.error} onRetry={() => void q.refetch()} /></div>}
      <div className="mt-4">
        <ResultsCard total={rows.length} label={t('settings.countLabel', { count: rows.length })} fetching={q.isFetching && !q.isLoading}
          footer={!q.isLoading && rows.length === 0 && !q.isError && <EmptyState icon="chart" title={t('common.noResults')}>{t('settings.os.empty')}</EmptyState>}>
          <table className="table">
            <thead><tr><th>{t('settings.col.name')}</th><th>{t('settings.os.url')}</th><th>{t('settings.os.sync')}</th><th>{t('fields.updated')}</th><th /></tr></thead>
            <tbody>
              {q.isLoading && <SkeletonRows cols={5} />}
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="font-semibold">{r.name}</td>
                  <td className="max-w-[360px] truncate"><a href={r.url} target="_blank" rel="noreferrer">{r.url}</a></td>
                  <td><span className={`badge ${r.synchDisabled ? 'badge-neutral' : 'badge-ok'}`}>{t(r.synchDisabled ? 'settings.os.off' : 'settings.os.on')}</span></td>
                  <td className="whitespace-nowrap text-ink-2">{r.dateUpdated ? formatDateTime(r.dateUpdated, i18n.language) : '—'}</td>
                  <td className="text-right whitespace-nowrap"><button type="button" className="btn btn-sm" onClick={() => setViewing(r)}>{t('common.viewShort')}</button>{' '}{canEdit && <button type="button" className="btn btn-sm" onClick={() => setEditing(r)}>{t('pep.forms.edit')}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResultsCard>
      </div>
      {editing && <DashDialog row={editing} onClose={() => setEditing(null)} />}
      {viewing && <ViewOnly><DashDialog row={viewing} onClose={() => setViewing(null)} /></ViewOnly>}
    </Page>
  )
}

function DashDialog({ row, onClose }: { row: Dash; onClose(): void }) {
  const { t } = useTranslation()
  const [f, setF] = useState({ name: row.name, url: row.url, sync: !row.synchDisabled })
  const input = { id: toUuid(row.uuid ?? row.id), name: f.name.trim(), url: f.url.trim(), synchDisabled: !f.sync }
  return (
    <SaveDialog title={row.name} queryKey="setDashboards" name={input.name} onClose={onClose}
      validate={() => (!input.name || !input.url ? t('pep.forms.required') : !/^https?:\/\//i.test(input.url) ? t('settings.os.badUrl') : undefined)}
      save={() => runAsyncMutation(UpdateDashboardMutation, input, input.name)}>
      <label className="field sm:col-span-2"><span>{t('settings.col.name')} *</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="field sm:col-span-2"><span>{t('settings.os.url')} *</span><input type="url" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} /></label>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={f.sync} onChange={(e) => setF({ ...f, sync: e.target.checked })} /> {t('settings.os.syncLabel')}</label>
    </SaveDialog>
  )
}
