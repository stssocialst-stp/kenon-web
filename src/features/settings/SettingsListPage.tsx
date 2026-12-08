import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { Page, PageHeader } from '../../ui/layout'
import { NotFoundPage } from '../common/ComingSoonPage'
import { Tabs } from '../common/DetailParts'
import { ResultsCard, SearchField } from '../common/ListParts'
import { useLocations } from '../common/locations'
import { TicketLookupsQuery } from '../grievances/queries'
import { PepLookupsQuery } from '../pep/queries'
import { SchoolLookupsQuery } from '../school/queries'
import { fetchAllNodes } from '../../api/fetchAll'
import { CATALOG_KINDS, CatalogPage } from './CatalogPage'
import { PaymentPlansPage, PaymentPointsPage } from './PaymentPages'
import { TaskGroupsPage } from './TaskGroupsPage'
import { OpenSearchPage } from './OpenSearchPage'
import { ContractsPage } from './ContractsPage'
import { ApiImportPage } from './ApiImportPage'
import { LocationsPage } from './LocationsPage'
import { CoordinationsPage, GradesPage, SubjectsPage } from './EducationPages'

type Row = { id: string; code: string | null; name: string; extra?: string | null }
const LEVELS = ['R', 'D', 'W', 'V'] as const
type Level = (typeof LEVELS)[number]
const KINDS = ['locations', 'pepModules', 'schools', 'ticketCategories', 'ticketChannels', 'ticketPriorities'] as const
type Kind = (typeof KINDS)[number]

const nodes = <T,>(c: { edges: ({ node: T | null } | null)[] } | null | undefined): T[] => (c?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))

export function SettingsListPage() {
  const { kind } = useParams()
  if (kind === 'locations') return <LocationsPage />
  if (kind === 'apiImport') return <ApiImportPage />
  if (kind === 'contracts') return <ContractsPage />
  if (kind === 'opensearch') return <OpenSearchPage />
  if (kind === 'taskGroups') return <TaskGroupsPage />
  if (kind === 'paymentPoints') return <PaymentPointsPage />
  if (kind === 'paymentPlans') return <PaymentPlansPage />
  if (kind === 'subjects') return <SubjectsPage />
  if (kind === 'grades') return <GradesPage />
  if (kind === 'districtCoordinations') return <CoordinationsPage />
  if (CATALOG_KINDS.includes(kind ?? '')) return <CatalogPage kind={kind!} key={kind} />
  return (KINDS as readonly string[]).includes(kind ?? '') ? <SettingsList kind={kind as Kind} key={kind} /> : <NotFoundPage />
}

function SettingsList({ kind }: { kind: Kind }) {
  const { t } = useTranslation()
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t(`settings.item.${kind}`) }])
  const [q, setQ] = useState('')
  const [level, setLevel] = useState<Level>('D')
  const locations = useLocations(level, null, kind === 'locations')
  const pep = useQuery({ queryKey: ['pepLookups'], queryFn: () => gqlRequest(PepLookupsQuery), enabled: kind === 'pepModules' })
  const schools = useQuery({ queryKey: ['schoolLookups'], queryFn: () => fetchAllNodes(SchoolLookupsQuery, {}, (r) => r.escolas), enabled: kind === 'schools', staleTime: 300_000 })
  const tickets = useQuery({ queryKey: ['ticketLookups'], queryFn: () => gqlRequest(TicketLookupsQuery), enabled: kind.startsWith('ticket') })

  const source = kind === 'locations' ? locations : kind === 'pepModules' ? pep : kind === 'schools' ? schools : tickets
  let rows: Row[] = []
  let extraLabel: string | null = null
  if (kind === 'locations') rows = (locations.data ?? []).map((l) => ({ id: l.id, code: l.code, name: l.name ?? '' }))
  if (kind === 'pepModules') { extraLabel = t('settings.col.order'); rows = nodes(pep.data?.modulosPep).map((m) => ({ id: m.id, code: m.codigo, name: m.nome, extra: String(m.ordem) })) }
  if (kind === 'schools') { extraLabel = t('fields.district'); rows = (schools.data?.nodes ?? []).map((s) => ({ id: s.id, code: s.codigo ?? '', name: s.nome, extra: s.distrito?.name })) }
  if (kind === 'ticketCategories') {
    const all = nodes(tickets.data?.ticketCategories)
    extraLabel = t('settings.col.parent')
    rows = all.map((c) => ({ id: c.id, code: c.codigo, name: c.nome, extra: all.find((p) => p.id === c.parent?.id)?.nome }))
  }
  if (kind === 'ticketChannels') rows = nodes(tickets.data?.ticketChannels).map((c) => ({ id: c.id, code: c.codigo, name: c.nome }))
  if (kind === 'ticketPriorities') { extraLabel = t('settings.col.order'); rows = nodes(tickets.data?.ticketPriorities).map((p) => ({ id: p.id, code: p.codigo, name: p.nome, extra: String(p.ordem) })) }

  const needle = q.trim().toLocaleLowerCase()
  const shown = needle ? rows.filter((r) => `${r.code ?? ""} ${r.name}`.toLocaleLowerCase().includes(needle)) : rows
  const cols = extraLabel ? 4 : 3

  return (
    <Page>
      <PageHeader eyebrow={<Link to="/settings">{t('nav.settings')}</Link>} title={t(`settings.item.${kind}`)} subtitle={t('settings.readOnly')} />
      {kind === 'locations' && (
        <div className="mt-4 border-b border-line">
          <Tabs label={t('settings.item.locations')} active={level} onChange={(k) => setLevel(k as Level)} tabs={LEVELS.map((l) => ({ key: l, label: t(`settings.level.${l}`) }))} />
        </div>
      )}
      <div className="mt-4 max-w-md"><SearchField value={q} onChange={setQ} placeholder={t('settings.listSearch')} /></div>
      {source.isError && <div className="mt-4"><ErrorState error={source.error} onRetry={() => void source.refetch()} /></div>}
      <div className="mt-4">
        <ResultsCard total={shown.length} label={t('settings.countLabel', { count: shown.length })} fetching={false}
          footer={!source.isLoading && shown.length === 0 && !source.isError && <EmptyState icon="settings" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}>
          <table className="table">
            <thead><tr><th>{t('settings.col.code')}</th><th>{t('settings.col.name')}</th>{extraLabel && <th>{extraLabel}</th>}<th>{t('fields.status')}</th></tr></thead>
            <tbody>
              {source.isLoading && <SkeletonRows cols={cols} />}
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className="font-mono text-[13px]">{r.code || '—'}</td>
                  <td className="font-semibold">{r.name}</td>
                  {extraLabel && <td className="text-ink-2">{r.extra ?? '—'}</td>}
                  <td><span className="badge badge-ok">{t('settings.active')}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResultsCard>
      </div>
    </Page>
  )
}
