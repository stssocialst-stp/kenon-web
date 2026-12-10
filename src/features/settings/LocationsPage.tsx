import { Select } from '../../ui/Select'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MAX_PAGE } from '../../api/fetchAll'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog, Dialog } from '../../ui/Dialog'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatNumber } from '../../ui/format'
import { toast } from '../../ui/toast'
import { Page, PageHeader } from '../../ui/layout'
import { Tabs } from '../common/DetailParts'
import { ResultsCard, SearchField } from '../common/ListParts'
import { SaveDialog } from './EducationPages'
import { CreateLocationMutation, DeleteLocationMutation, SettingsLocationsQuery, UpdateLocationMutation } from './locationQueries'

const LEVELS = ['R', 'D', 'W', 'V'] as const
type Level = (typeof LEVELS)[number]
type Loc = { id: string; uuid: string; code?: string | null; name?: string | null; type: string; malePopulation?: number | null; femalePopulation?: number | null; otherPopulation?: number | null; families?: number | null; parent?: { uuid: string; code?: string | null; name?: string | null } | null }
const errText = (e: unknown) => (e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message)

/** All locations of one level (paged by 100; the connection has no totalCount). */
async function loadLevel(type: Level): Promise<Loc[]> {
  const out: Loc[] = []
  for (let offset = 0; ; offset += MAX_PAGE) {
    const r = await gqlRequest(SettingsLocationsQuery, { type, first: MAX_PAGE, offset })
    const page = (r.locations?.edges ?? []).flatMap((e) => (e?.node ? [e.node as Loc] : []))
    out.push(...page)
    if (page.length < MAX_PAGE || !r.locations?.pageInfo.hasNextPage) return out
  }
}
const useLevel = (type: Level | null) => useQuery({ queryKey: ['setLocations', type], queryFn: () => loadLevel(type!), enabled: !!type, staleTime: 60_000 })
const parentLevel = (l: Level): Level | null => (l === 'R' ? null : LEVELS[LEVELS.indexOf(l) - 1])

export function LocationsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t('settings.item.locations') }])
  const { can } = useAuth()
  const canCreate = can('locationCreate'), canUpdate = can('locationUpdate'), canDelete = can('locationDelete')
  const qc = useQueryClient()
  const [level, setLevel] = useState<Level>('D')
  const [parentFilter, setParentFilter] = useState('')
  const [q, setQ] = useState('')
  const list = useLevel(level)
  const parents = useLevel(parentLevel(level))
  const [viewing, setViewing] = useState<Loc | null>(null)
  const [editing, setEditing] = useState<Loc | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Loc | null>(null)
  const del = useMutation({
    mutationFn: (l: Loc) => runAsyncMutation(DeleteLocationMutation, { uuid: l.uuid, code: l.code ?? '' }, l.name ?? ''),
    onSuccess: async (_x, l) => { await qc.invalidateQueries({ queryKey: ['setLocations'] }); await qc.invalidateQueries({ queryKey: ['locations'] }); toast(t('settings.cat.deleted', { name: l.name }), 'ok'); setDeleting(null) },
    onError: (e) => { toast(errText(e), 'error'); setDeleting(null) },
  })
  const needle = q.trim().toLocaleLowerCase()
  const rows = (list.data ?? []).filter((l) => (!parentFilter || l.parent?.uuid === parentFilter) && (!needle || `${l.code} ${l.name}`.toLocaleLowerCase().includes(needle)))
  const pop = (l: Loc) => (l.malePopulation ?? 0) + (l.femalePopulation ?? 0) + (l.otherPopulation ?? 0)

  return (
    <Page>
      <PageHeader eyebrow={<Link to="/settings">{t('nav.settings')}</Link>} title={t('settings.item.locations')} subtitle={t('settings.loc.subtitle')}
        actions={canCreate && <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>{t('settings.loc.new', { level: t(`settings.loc.one.${level}`) })}</button>} />
      <div className="mt-4 border-b border-line">
        <Tabs label={t('settings.item.locations')} active={level} onChange={(k) => { setLevel(k as Level); setParentFilter('') }} tabs={LEVELS.map((l) => ({ key: l, label: t(`settings.level.${l}`) }))} />
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="w-full max-w-md"><SearchField value={q} onChange={setQ} placeholder={t('settings.listSearch')} /></div>
        {parentLevel(level) && (
          <label className="field w-64"><span>{t(`settings.loc.one.${parentLevel(level)}`)}</span>
            <Select value={parentFilter} onChange={(e) => setParentFilter(e.target.value)}>
              <option value="">{t('common.all')}</option>
              {(parents.data ?? []).map((p) => <option key={p.uuid} value={p.uuid}>{p.name}</option>)}
            </Select>
          </label>
        )}
      </div>
      {list.isError && <div className="mt-4"><ErrorState error={list.error} onRetry={() => void list.refetch()} /></div>}
      <div className="mt-4">
        <ResultsCard total={rows.length} label={t('settings.countLabel', { count: rows.length })} fetching={list.isFetching && !list.isLoading}
          footer={!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="settings" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}>
          <table className="table">
            <thead><tr><th>{t('settings.col.code')}</th><th>{t('settings.col.name')}</th>{level !== 'R' && <th>{t('settings.loc.parent')}</th>}<th className="text-right">{t('settings.loc.population')}</th><th className="text-right">{t('settings.loc.families')}</th><th /></tr></thead>
            <tbody>
              {list.isLoading && <SkeletonRows cols={6} />}
              {rows.map((l) => (
                <tr key={l.uuid}>
                  <td className="font-mono text-[13px]">{l.code || '—'}</td>
                  <td><button type="button" className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-ink hover:underline" onClick={() => setViewing(l)}>{l.name}</button></td>
                  {level !== 'R' && <td className="text-ink-2">{l.parent?.name ?? '—'}</td>}
                  <td className="num">{pop(l) ? formatNumber(pop(l), lang) : '—'}</td>
                  <td className="num">{l.families != null ? formatNumber(l.families, lang) : '—'}</td>
                  <td className="whitespace-nowrap text-right space-x-1">
                    <button type="button" className="btn btn-sm" onClick={() => setViewing(l)}>{t('settings.loc.view')}</button>
                    {canUpdate && <button type="button" className="btn btn-sm" onClick={() => setEditing(l)}>{t('pep.forms.edit')}</button>}
                    {canDelete && <button type="button" className="btn btn-sm btn-danger" onClick={() => setDeleting(l)}>{t('settings.cat.delete')}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResultsCard>
      </div>
      {viewing && (
        <Dialog title={viewing.name ?? ''} onClose={() => setViewing(null)}
          actions={<>
            {canUpdate && <button type="button" className="btn" onClick={() => { setEditing(viewing); setViewing(null) }}>{t('pep.forms.edit')}</button>}
            <button type="button" className="btn btn-primary" onClick={() => setViewing(null)}>{t('common.close')}</button>
          </>}>
          <dl className="kv">
            <dt>{t('settings.col.code')}</dt><dd className="font-mono">{viewing.code || '—'}</dd>
            <dt>{t('settings.loc.level')}</dt><dd>{t(`settings.loc.one.${viewing.type}`)}</dd>
            {viewing.parent && <><dt>{t('settings.loc.parent')}</dt><dd>{viewing.parent.name} <span className="text-ink-3">({viewing.parent.code})</span></dd></>}
            <dt>{t('settings.loc.male')}</dt><dd>{viewing.malePopulation ?? '—'}</dd>
            <dt>{t('settings.loc.female')}</dt><dd>{viewing.femalePopulation ?? '—'}</dd>
            <dt>{t('settings.loc.other')}</dt><dd>{viewing.otherPopulation ?? '—'}</dd>
            <dt>{t('settings.loc.families')}</dt><dd>{viewing.families ?? '—'}</dd>
          </dl>
        </Dialog>
      )}
      {editing && <LocationDialog level={level} row={editing === 'new' ? undefined : editing} parents={parents.data ?? []} defaultParent={parentFilter} onClose={() => setEditing(null)} />}
      {deleting && <ConfirmDialog danger title={t('settings.cat.deleteTitle', { name: deleting.name })} message={t('settings.loc.deleteMsg')} confirmLabel={t('settings.cat.delete')} busy={del.isPending} onConfirm={() => del.mutate(deleting)} onCancel={() => setDeleting(null)} />}
    </Page>
  )
}

function LocationDialog({ level, row, parents, defaultParent, onClose }: { level: Level; row?: Loc; parents: Loc[]; defaultParent: string; onClose(): void }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const type = (row?.type as Level) ?? level
  const [f, setF] = useState({
    code: row?.code ?? '', name: row?.name ?? '', parent: row?.parent?.uuid ?? defaultParent,
    male: row?.malePopulation != null ? String(row.malePopulation) : '', female: row?.femalePopulation != null ? String(row.femalePopulation) : '',
    other: row?.otherPopulation != null ? String(row.otherPopulation) : '', families: row?.families != null ? String(row.families) : '',
  })
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const int = (v: string) => (v === '' ? null : Math.max(0, Math.trunc(Number(v))))
  const input = {
    code: f.code.trim(), name: f.name.trim(), type, parentUuid: type === 'R' ? null : f.parent || null,
    malePopulation: int(f.male), femalePopulation: int(f.female), otherPopulation: int(f.other), families: int(f.families),
  }
  return (
    <SaveDialog title={row ? `${t(`settings.loc.one.${type}`)}: ${row.name}` : t('settings.loc.new', { level: t(`settings.loc.one.${type}`) })} queryKey="setLocations" extraKeys={['locations']} name={input.name}
      onClose={() => { void qc.invalidateQueries({ queryKey: ['locations'] }); onClose() }}
      validate={() => (!input.code || !input.name || (type !== 'R' && !input.parentUuid) ? t('pep.forms.required') : input.code.length > 8 ? t('settings.loc.codeTooLong') : undefined)}
      save={() => row ? runAsyncMutation(UpdateLocationMutation, { uuid: row.uuid, ...input }, input.name) : runAsyncMutation(CreateLocationMutation, input, input.name)}>
      <label className="field"><span>{t('settings.col.code')} *</span><input value={f.code} maxLength={8} onChange={set('code')} /></label>
      <label className="field"><span>{t('settings.col.name')} *</span><input value={f.name} onChange={set('name')} /></label>
      {type !== 'R' && (
        <label className="field sm:col-span-2"><span>{t(`settings.loc.one.${parentLevel(type)}`)} *</span>
          <Select value={f.parent} onChange={set('parent')}>
            <option value="">{t('pep.forms.choose')}</option>
            {parents.map((p) => <option key={p.uuid} value={p.uuid}>{p.name} ({p.code})</option>)}
          </Select>
        </label>
      )}
      <label className="field"><span>{t('settings.loc.male')}</span><input type="number" min={0} value={f.male} onChange={set('male')} /></label>
      <label className="field"><span>{t('settings.loc.female')}</span><input type="number" min={0} value={f.female} onChange={set('female')} /></label>
      <label className="field"><span>{t('settings.loc.other')}</span><input type="number" min={0} value={f.other} onChange={set('other')} /></label>
      <label className="field"><span>{t('settings.loc.families')}</span><input type="number" min={0} value={f.families} onChange={set('families')} /></label>
    </SaveDialog>
  )
}
