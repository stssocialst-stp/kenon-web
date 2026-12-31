import { Select } from '../../ui/Select'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDate, formatNumber } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { FilterBar, ResultsCard } from '../common/ListParts'
import { Tabs } from '../common/DetailParts'
import { useListParams } from '../common/useListParams'
import { ReportDocument } from './ReportDocument'
import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { DistrictReportDialog, MeetingDialog, SupervisionReportDialog, type DistrictRow, type MeetingRow, type SupervisionRow } from './PepForms'
import { RelatoriosDistritaisQuery, RelatoriosSupervisaoQuery, RoteirosQuery } from './queries'

const FILTERS = ['tab', 'year'] as const
const TABS = ['district', 'supervision', 'meetings'] as const
type Tab = (typeof TABS)[number]

function pctBadge(v: number) {
  return v >= 80 ? 'badge-ok' : v >= 50 ? 'badge-warn' : 'badge-danger'
}

export type PepReportTab = Tab
const NAV_KEY: Record<Tab, string> = { district: 'nav.pepDistrictReports', supervision: 'nav.pepSupervisionReports', meetings: 'nav.pepMeetings' }

export function ReportsPage({ fixed }: { fixed?: Tab } = {}) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.pep') }, { label: t(fixed ? NAV_KEY[fixed] : 'nav.pepReports') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: '' })
  const tab: Tab = fixed ?? ((TABS as readonly string[]).includes(filters.tab) ? (filters.tab as Tab) : 'district')
  const ano = filters.year ? Number(filters.year) : undefined
  const thisYear = new Date().getFullYear()
  const years = [thisYear, thisYear - 1, thisYear - 2]
  const base = { first: pageSize, offset }
  const district = useQuery({ queryKey: ['pepRepDistrict', base, ano], queryFn: () => gqlRequest(RelatoriosDistritaisQuery, { ...base, ano }), enabled: tab === 'district', placeholderData: keepPreviousData })
  const supervision = useQuery({ queryKey: ['pepRepSup', base, ano], queryFn: () => gqlRequest(RelatoriosSupervisaoQuery, { ...base, ano }), enabled: tab === 'supervision', placeholderData: keepPreviousData })
  const meetings = useQuery({ queryKey: ['pepRepMeet', base], queryFn: () => gqlRequest(RoteirosQuery, base), enabled: tab === 'meetings', placeholderData: keepPreviousData })
  const active = tab === 'district' ? district : tab === 'supervision' ? supervision : meetings
  const conn = tab === 'district' ? district.data?.relatoriosDistritais : tab === 'supervision' ? supervision.data?.relatoriosSupervisaoBimestral : meetings.data?.roteirosReuniaoBimestral
  const total = conn?.totalCount ?? 0
  const count = (conn?.edges ?? []).filter((e) => e?.node).length
  const { can } = useAuth()
  const canEdit = can('pepDistrictReport')
  const [editing, setEditing] = useState<{ tab: Tab; row?: unknown } | null>(null)
  const [viewing, setViewing] = useState<{ tab: Tab; row: unknown } | null>(null)
  const editBtn = (row: unknown) => <td className="text-right whitespace-nowrap"><button type="button" className="btn btn-sm" onClick={() => setViewing({ tab, row })}>{t('common.viewShort')}</button>{' '}{canEdit && <button type="button" className="btn btn-sm" onClick={() => setEditing({ tab, row })}>{t('pep.forms.edit')}</button>}</td>
  // After creating a district report the backend fills the indicators: reload and open it ready to print.
  const openCreated = async (k: { district: string; period: string; year: number }) => {
    for (let i = 0; i < 4; i++) {
      const r = await gqlRequest(RelatoriosDistritaisQuery, { first: 100, offset: 0, ano: k.year })
      const row = (r.relatoriosDistritais?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).find((x) => x.distrito.id === k.district && x.periodo === k.period)
      if (row) { setViewing({ tab: 'district', row }); return }
      await new Promise((res) => setTimeout(res, 1500))
    }
  }
  const period = (p: string, y: number) => `${t(`pep.reports.periods.${p}`, { defaultValue: p })} ${y}`

  return (
    <Page>
      <PageHeader title={t(fixed ? NAV_KEY[fixed] : 'pep.reports.title')} subtitle={t('pep.reports.subtitle')}
        actions={canEdit && <button type="button" className="btn btn-primary" onClick={() => setEditing({ tab })}>{t(`pep.forms.new.${tab}`)}</button>} />
      {editing?.tab === 'district' && <DistrictReportDialog row={editing.row as DistrictRow | undefined} onClose={() => setEditing(null)} onSaved={editing.row ? undefined : (k) => void openCreated(k)} />}
      {editing?.tab === 'supervision' && <SupervisionReportDialog row={editing.row as SupervisionRow | undefined} onClose={() => setEditing(null)} />}
      {editing?.tab === 'meetings' && <MeetingDialog row={editing.row as MeetingRow | undefined} onClose={() => setEditing(null)} />}
      {viewing?.tab === 'district' && <ReportDocument kind="district" row={viewing.row as DistrictRow} onClose={() => setViewing(null)} />}
      {viewing?.tab === 'supervision' && <ReportDocument kind="supervision" row={viewing.row as SupervisionRow} onClose={() => setViewing(null)} />}
      {viewing?.tab === 'meetings' && <ReportDocument kind="meetings" row={viewing.row as MeetingRow} onClose={() => setViewing(null)} />}
      {!fixed && <div className="mb-4 border-b border-line">
        <Tabs label={t('pep.reports.title')} active={tab} onChange={(k) => update({ tab: k === 'district' ? null : k, page: null })}
          tabs={TABS.map((k) => ({ key: k, label: t(`pep.reports.tab.${k}`) }))} />
      </div>}
      {tab !== 'meetings' && (
        <FilterBar onSubmit={(e) => e.preventDefault()} chips={[]} onClearAll={() => update({ year: null })}>
          <label className="field w-36">
            {t('pep.reports.year')}
            <Select value={filters.year} onChange={(e) => update({ year: e.target.value })}>
              <option value="">{t('common.all')}</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </Select>
          </label>
        </FilterBar>
      )}
      {active.isError && <ErrorState error={active.error} onRetry={() => void active.refetch()} />}
      <ResultsCard total={total} label={t('pep.reports.countLabel', { count: total })} fetching={active.isFetching && !active.isLoading}
        footer={<>
          {!active.isLoading && count === 0 && !active.isError && <EmptyState icon="chart" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}>
        {tab === 'district' && (
          <table className="table">
            <thead><tr><th>{t('pep.reports.period')}</th><th>{t('fields.district')}</th><th className="text-right">{t('pep.reports.sessions')}</th><th className="text-right">{t('pep.reports.families')}</th><th>{t('pep.reports.coordinator')}</th><th /></tr></thead>
            <tbody>
              {district.isLoading && <SkeletonRows cols={5} />}
              {(district.data?.relatoriosDistritais?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).map((r) => {
                const ps = Number(r.percentualSessoes), pf = Number(r.percentualFamilias)
                return (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap font-semibold">{period(r.periodo, r.ano)}</td>
                    <td>{r.distrito.name}</td>
                    <td className="num">{formatNumber(r.numeroSessoesConduzidas, lang)} / {formatNumber(r.numeroSessoesEsperadas, lang)} <span className={`badge ml-1 whitespace-nowrap ${pctBadge(ps)}`}>{formatNumber(ps, lang)}%</span></td>
                    <td className="num">{formatNumber(r.numeroFamiliasPresentes, lang)} / {formatNumber(r.numeroFamiliasEsperadas, lang)} <span className={`badge ml-1 whitespace-nowrap ${pctBadge(pf)}`}>{formatNumber(pf, lang)}%</span></td>
                    <td className="text-ink-2">{r.coordenadorDistrital.username}</td>
                    {editBtn(r)}
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        {tab === 'supervision' && (
          <table className="table">
            <thead><tr><th>{t('pep.reports.period')}</th><th>{t('fields.district')}</th><th className="text-right">{t('pep.reports.sessions')}</th><th className="text-right">{t('pep.reports.trainers')}</th><th>{t('common.notes', { defaultValue: 'Observações' })}</th><th /></tr></thead>
            <tbody>
              {supervision.isLoading && <SkeletonRows cols={5} />}
              {(supervision.data?.relatoriosSupervisaoBimestral?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap font-semibold">{period(r.periodo, r.ano)}</td>
                  <td>{r.distrito?.name ?? '—'}</td>
                  <td className="num">{formatNumber(r.numeroSessoes, lang)}</td>
                  <td className="num">{formatNumber(r.numeroTecnicosFormadores, lang)}</td>
                  <td className="text-ink-2">{r.observacoes || '—'}</td>
                  {editBtn(r)}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'meetings' && (
          <table className="table">
            <thead><tr><th>{t('pep.reports.meetingDate')}</th><th>{t('pep.reports.time')}</th><th>{t('pep.reports.challenges')}</th><th>{t('pep.reports.nextMeeting')}</th><th>{t('pep.reports.coordinator')}</th><th /></tr></thead>
            <tbody>
              {meetings.isLoading && <SkeletonRows cols={5} />}
              {(meetings.data?.roteirosReuniaoBimestral?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap font-semibold tabular-nums">{formatDate(r.dataReuniao, lang)}</td>
                  <td className="tabular-nums">{String(r.horario ?? '').slice(0, 5)}</td>
                  <td className="text-ink-2">{r.principaisDesafios}</td>
                  <td className="whitespace-nowrap tabular-nums">{r.dataProximaReuniao ? formatDate(r.dataProximaReuniao, lang) : '—'}</td>
                  <td className="text-ink-2">{r.coordenadorNacional?.username ?? '—'}</td>
                  {editBtn(r)}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ResultsCard>
    </Page>
  )
}
