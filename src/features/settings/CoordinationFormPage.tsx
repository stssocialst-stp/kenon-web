import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Dialog } from '../../ui/Dialog'
import { Select } from '../../ui/Select'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { toast } from '../../ui/toast'
import { useLocations } from '../common/locations'
import { toUuid } from '../common/relayId'
import { Active, activeBadge, UserLink, usePepUsers, type Coord } from './EducationPages'
import { CoordinationsQuery, CreateCoordenacaoDistritalMutation, UpdateCoordenacaoDistritalMutation } from './eduQueries'

const BASE = '/settings/districtCoordinations'
type U = { id: string; username: string; label: string }

/** /settings/districtCoordinations/new | /:id (view) | /:id/edit — coordination with a table of operational technicians. */
export function CoordinationFormPage({ mode }: { mode: 'new' | 'view' | 'edit' }) {
  const { id: rawId = '' } = useParams()
  const uuid = toUuid(decodeURIComponent(rawId))
  const { t } = useTranslation()
  const { can } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const readOnly = mode === 'view'
  const list = useQuery({ queryKey: ['setCoords'], queryFn: () => gqlRequest(CoordinationsQuery) })
  const rows = (list.data?.coordenacoesDistritais?.edges ?? []).flatMap((e) => (e?.node ? [e.node as unknown as Coord] : []))
  const row = rows.find((r) => r.uuid === uuid || toUuid(r.id) === uuid)
  const users = usePepUsers() as U[]
  const districts = useLocations('D')
  const label = t('settings.item.districtCoordinations')
  const title = mode === 'new' ? `${label}: ${t('settings.cat.new')}` : row?.distrito?.name ?? '…'
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label, to: BASE }, { label: title }])

  const [f, setF] = useState({ district: '', coord: '', admin: '', notes: '', ativo: true })
  const [ops, setOps] = useState<string[]>([])
  const [picking, setPicking] = useState(false)
  const [tPage, setTPage] = useState(1)
  const TPAGE = 10
  const [error, setError] = useState<string>()
  useEffect(() => {
    if (!row) return
    setF({ district: row.distrito?.uuid ?? '', coord: row.coordenador?.id ?? '', admin: row.tecnicoAdministrativo?.id ?? '', notes: row.observacoes ?? '', ativo: row.ativo ?? true })
    setOps((row.tecnicosOperacionais ?? []).flatMap((x) => (x?.tecnico ? [x.tecnico.id] : [])))
  }, [row])

  const district = districts.data?.find((d) => d.uuid === f.district)
  const name = row?.distrito?.name ?? district?.name ?? ''
  const taken = rows.filter((r) => r.ativo && r.id !== row?.id).map((r) => r.distrito?.uuid ?? '')
  const existing = !row && f.district ? rows.find((r) => r.ativo && r.distrito?.uuid === f.district) : undefined
  const locked = !row && (!f.district || !!existing)
  const save = useMutation({
    mutationFn: async () => {
      const common = { coordenadorId: toUuid(f.coord), tecnicoAdministrativoId: f.admin ? toUuid(f.admin) : null, tecnicosOperacionaisIds: ops.map(toUuid), ativo: f.ativo, observacoes: f.notes.trim() || null }
      if (row) await runAsyncMutation(UpdateCoordenacaoDistritalMutation, { id: toUuid(row.id), ...common }, name)
      else await runAsyncMutation(CreateCoordenacaoDistritalMutation, { distritoId: district!.id, ...common }, name)
    },
    onSuccess: async () => {
      toast(t('settings.cat.saved', { name }), 'ok')
      let target = row?.uuid ?? (row ? toUuid(row.id) : '')
      for (let i = 0; !target && i < 4; i++) {
        const r = await qc.fetchQuery({ queryKey: ['setCoords'], queryFn: () => gqlRequest(CoordinationsQuery), staleTime: 0 })
        const n = (r.coordenacoesDistritais?.edges ?? []).map((e) => e?.node).find((x) => x?.ativo && x.distrito?.uuid === f.district)
        if (n) target = n.uuid ?? toUuid(n.id); else await new Promise((ok) => setTimeout(ok, 800))
      }
      await qc.invalidateQueries({ queryKey: ['setCoords'] })
      navigate(target ? `${BASE}/${encodeURIComponent(target)}` : BASE, { replace: true })
    },
    onError: (e) => setError(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message),
  })
  const submit = () => {
    if (!f.district || !f.coord) return setError(t('pep.forms.required'))
    if (!row && f.ativo && taken.includes(f.district)) return setError(t('settings.edu.districtTaken'))
    setError(undefined); save.mutate()
  }

  if (mode !== 'new' && list.isLoading) return <Spinner label={t('common.loading')} />
  if (list.isError) return <Page><ErrorState error={list.error} onRetry={() => void list.refetch()} /></Page>
  if (mode !== 'new' && !row) return <Page><EmptyState icon="settings" title={t('settings.edu.coordNotFound')}><Link to={BASE}>{t('common.back')}</Link></EmptyState></Page>

  const userById = (id: string) => users.find((u) => u.id === id)
  const techs = ops.map((id) => userById(id) ?? { id, username: (row?.tecnicosOperacionais ?? []).find((x) => x?.tecnico?.id === id)?.tecnico?.username ?? id, label: '' })
  return (
    <Page className="max-w-[1100px]">
      <BackLink to={BASE}>{label}</BackLink>
      <PageHeader title={title}
        actions={readOnly && can('districtCoordination') && <Link to={`${BASE}/${rawId}/edit`} className="btn btn-primary">{t('pep.forms.edit')}</Link>} />
      <Card title={t('settings.tg.general')}>
        {readOnly && row ? (
          <dl className="grid gap-x-8 gap-y-5 text-[15px] sm:grid-cols-2 lg:grid-cols-3">
            {([
              [t('fields.district'), row.distrito?.name],
              [t('pep.reports.coordinator'), <UserLink u={row.coordenador} users={users} />],
              [t('pep.forms.adminTech'), <UserLink u={row.tecnicoAdministrativo} users={users} />],
              [t('fields.status'), activeBadge(row.ativo, t)],
              [t('pep.sessions.notes'), row.observacoes || '—'],
            ] as const).map(([k, v]) => (
              <div key={k}><dt className="text-[13px] font-semibold tracking-wide text-muted uppercase">{k}</dt><dd className="mt-1 text-ink">{v ?? '—'}</dd></div>
            ))}
          </dl>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field"><span>{t('fields.district')} *</span>
              <Select value={f.district} disabled={!!row} onChange={(e) => setF({ ...f, district: e.target.value })}>
                <option value="">{t('pep.forms.choose')}</option>
                {(districts.data ?? []).map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
              </Select>
            </label>
            <label className="field"><span>{t('pep.reports.coordinator')} *</span>
              <Select value={f.coord} disabled={locked} onChange={(e) => setF({ ...f, coord: e.target.value })}>
                <option value="">{locked && !f.district ? t('pep.plan.pickDistrictFirst') : t('pep.forms.choose')}</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
              </Select>
            </label>
            <label className="field"><span>{t('pep.forms.adminTech')}</span>
              <Select value={f.admin} disabled={locked} onChange={(e) => setF({ ...f, admin: e.target.value })}>
                <option value="">—</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
              </Select>
            </label>
            {!row && !f.district && <div className="sm:col-span-2"><Alert kind="info" icon="alert">{t('settings.edu.pickDistrictFirstHint')}</Alert></div>}
            {existing && <div className="sm:col-span-2"><Alert kind="warn" icon="alert" role="alert"><span><strong>{t('settings.edu.districtHasCoord', { district: existing.distrito?.name ?? '' })}</strong>{' '}
              <Link to={`${BASE}/${encodeURIComponent(existing.uuid ?? toUuid(existing.id))}/edit`} className="font-semibold underline">{t('settings.edu.openExisting')}</Link></span></Alert></div>}
            <Active value={f.ativo} onChange={(v) => setF({ ...f, ativo: v })} />
            <label className="field sm:col-span-2"><span>{t('pep.forms.notes')}</span><textarea rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></label>
          </div>
        )}
      </Card>
      <Card title={<span className="flex w-full items-center justify-between gap-3">{`${t('settings.edu.opTechs')} (${techs.length})`}
        {!readOnly && <button type="button" className="btn btn-sm btn-primary" disabled={locked} title={locked ? t('pep.plan.pickDistrictFirst') : undefined} onClick={() => setPicking(true)}>+ {t('settings.edu.addTech')}</button>}</span>} pad={false}>
        {techs.length === 0 ? <EmptyState icon="people" title={t('settings.edu.noTechs')} /> : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>#</th><th>{t('users.name')}</th><th>{t('users.username')}</th><th><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
              <tbody>{techs.slice((tPage - 1) * TPAGE, tPage * TPAGE).map((u, i) => (
                <tr key={u.id}>
                  <td className="text-muted">{(tPage - 1) * TPAGE + i + 1}</td>
                  <td className="font-semibold"><UserLink u={u} users={users} /></td>
                  <td className="text-ink-2">{u.username}</td>
                  <td className="whitespace-nowrap text-right">
                    <Link to={`/settings/users/${encodeURIComponent(u.id)}`} className="btn btn-sm">{t('common.viewShort')}</Link>{' '}
                    {!readOnly && <button type="button" className="btn btn-sm btn-danger" onClick={() => setOps((l) => l.filter((x) => x !== u.id))}>{t('settings.tg.remove')}</button>}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {techs.length > TPAGE && <Pagination page={Math.min(tPage, Math.ceil(techs.length / TPAGE))} pageSize={TPAGE} total={techs.length} onPage={setTPage} />}
      </Card>
      {error && <Alert kind="error">{error}</Alert>}
      {!readOnly && (
        <div className="flex justify-end gap-2">
          <Link to={mode === 'edit' ? `${BASE}/${rawId}` : BASE} className="btn">{t('school.cancelBtn')}</Link>
          <button type="button" className="btn btn-primary" disabled={save.isPending || locked} onClick={submit}>{save.isPending ? t('school.saving') : t('pep.forms.save')}</button>
        </div>
      )}
      {picking && <TechPicker users={users} taken={ops} onClose={() => setPicking(false)} onAdd={(ids) => { setOps((l) => [...l, ...ids]); setPicking(false) }} />}
    </Page>
  )
}

function TechPicker({ users, taken, onClose, onAdd }: { users: U[]; taken: string[]; onClose(): void; onAdd(ids: string[]): void }) {
  const { t } = useTranslation()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string[]>([])
  const term = q.trim().toLowerCase()
  const shown = users.filter((u) => !taken.includes(u.id) && (!term || `${u.label} ${u.username}`.toLowerCase().includes(term)))
  return (
    <Dialog title={t('settings.edu.addTech')} onClose={onClose}
      actions={<><button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className="btn btn-primary" disabled={!sel.length} onClick={() => onAdd(sel)}>{t('settings.edu.addN', { count: sel.length })}</button></>}>
      <label className="field"><span>{t('common.search')}</span><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('settings.edu.searchTech')} /></label>
      <div className="mt-3 max-h-80 overflow-y-auto rounded-lg border border-line">
        {shown.length === 0 ? <p className="p-4 text-muted">{t('common.noResults')}</p> : shown.map((u) => (
          <label key={u.id} className="flex cursor-pointer items-center gap-3 border-b border-line px-4 py-2 last:border-0 hover:bg-surface-2">
            <input type="checkbox" checked={sel.includes(u.id)} onChange={() => setSel((s) => (s.includes(u.id) ? s.filter((x) => x !== u.id) : [...s, u.id]))} />
            <span className="font-semibold">{u.label}</span><span className="text-sm text-muted">{u.username}</span>
          </label>
        ))}
      </div>
    </Dialog>
  )
}
