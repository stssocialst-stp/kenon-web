import { useState } from 'react'
import { toUuid } from '../common/relayId'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pagination } from '../../ui/Pagination'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog, Dialog } from '../../ui/Dialog'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { formatDate } from '../../ui/format'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { toast } from '../../ui/toast'
import { LOCATION_LEVEL } from '../common/locations'
import { SearchField } from '../common/ListParts'
import { GroupListQuery } from '../groups/queries'
import { AdicionarFamiliasGrupoMutation, GrupoFamiliarDetailQuery, GrupoFamiliarMembrosQuery, RemoverFamiliaGrupoMutation } from './queries'

type Membro = { id: string; dataEntrada: string; dataSaida?: string | null; observacoes?: string | null; agregado: { id: string; uuid: string; code: string; head?: { firstName: string; lastName: string } | null; location?: { name: string } | null } }

const errText = (e: unknown) => (e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message)

/** /pep/family-groups/:codigo — family group with its households (agregados). */
export function FamilyGroupDetailPage() {
  const { codigo: raw = '' } = useParams()
  const codigo = decodeURIComponent(raw)
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { can } = useAuth()
  const canEdit = can('pepFamilyGroup')
  const qc = useQueryClient()
  const PAGE = 20
  const [sPage, setSPage] = useState(1)
  const [mPage, setMPage] = useState(1)
  const detail = useQuery({ queryKey: ['pepGroups', 'detail', codigo, sPage], queryFn: () => gqlRequest(GrupoFamiliarDetailQuery, { codigo, sFirst: PAGE, sOffset: (sPage - 1) * PAGE }), placeholderData: keepPreviousData })
  const g = detail.data?.gruposFamiliares?.edges[0]?.node
  const [showOld, setShowOld] = useState(false)
  const [q, setQ] = useState('')
  const members = useQuery({ queryKey: ['pepGroups', 'members', codigo, showOld, q, mPage], queryFn: () => gqlRequest(GrupoFamiliarMembrosQuery, { codigo, ativos: showOld ? false : true, search: q || undefined, first: PAGE, offset: (mPage - 1) * PAGE }), placeholderData: keepPreviousData })
  const mTotal = members.data?.gruposFamiliares?.edges[0]?.node?.membros?.totalCount ?? 0
  const rows = (members.data?.gruposFamiliares?.edges[0]?.node?.membros?.edges ?? []).flatMap((e) => (e?.node ? [e.node as Membro] : []))
  useBreadcrumbs([{ label: t('nav.pep') }, { label: t('nav.pepFamilyGroups'), to: '/pep/family-groups' }, { label: g?.nome ?? codigo }])
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<Membro | null>(null)
  const refresh = () => qc.invalidateQueries({ queryKey: ['pepGroups'] })

  if (detail.isLoading) return <Spinner label={t('common.loading')} />
  if (detail.isError) return <Page><ErrorState error={detail.error} onRetry={() => void detail.refetch()} /></Page>
  if (!g) return <Page><EmptyState icon="people" title={t('pep.groups.notFound')}><Link to="/pep/family-groups">{t('common.back')}</Link></EmptyState></Page>

  const sessions = (g.sessaopepSet?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  return (
    <Page className="max-w-[1100px]">
      <BackLink to="/pep/family-groups">{t('nav.pepFamilyGroups')}</BackLink>
      <PageHeader title={g.nome} subtitle={g.codigo} />
      <Card title={t('settings.tg.general')}>
        <dl className="grid gap-x-8 gap-y-5 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
          {([
            [t('fields.district'), g.distrito?.name],
            [t('pep.groups.locality'), g.localidade?.name],
            [t('pep.groups.families'), String(g.numeroFamilias ?? 0)],
            [t('fields.status'), <span className={`badge ${g.ativo ? 'badge-ok' : 'badge-neutral'}`}>{g.ativo ? t('pep.groups.active') : t('pep.groups.inactive')}</span>],
          ] as const).map(([k, v]) => (
            <div key={k}><dt className="text-[13px] font-semibold tracking-wide text-muted uppercase">{k}</dt><dd className="mt-1 text-ink">{v || '—'}</dd></div>
          ))}
        </dl>
      </Card>
      <Card pad={false} title={<span className="flex w-full flex-wrap items-center justify-between gap-3">
        <span>{t('pep.groups.membersTitle')} ({members.data?.gruposFamiliares?.edges[0]?.node?.membros?.totalCount ?? '…'})</span>
        {canEdit && <button type="button" className="btn btn-sm btn-primary" onClick={() => setAdding(true)}>+ {t('pep.groups.addFamilies')}</button>}
      </span>}>
        <div className="flex flex-wrap items-center gap-4 border-b border-line p-4">
          <div className="max-w-sm flex-1"><SearchField value={q} onChange={(v) => { setQ(v); setMPage(1) }} placeholder={t('pep.groups.searchMember')} /></div>
          <label className="check"><input type="checkbox" checked={showOld} onChange={(e) => { setShowOld(e.target.checked); setMPage(1) }} /> {t('pep.groups.showLeft')}</label>
        </div>
        {members.isLoading ? <div className="p-6"><Spinner label={t('common.loading')} /></div> : rows.length === 0 ? (
          <EmptyState icon="people" title={showOld ? t('pep.groups.noLeft') : t('pep.groups.noMembers')}>{!showOld && canEdit && t('pep.groups.noMembersHint')}</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>{t('pep.groups.householdCode')}</th><th>{t('pep.groups.head')}</th><th>{t('pep.groups.locality')}</th><th>{t('pep.groups.joined')}</th>{showOld && <th>{t('pep.groups.left')}</th>}<th><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
              <tbody>{rows.map((m) => (
                <tr key={m.id}>
                  <td className="font-mono text-[13px]">{m.agregado.code}</td>
                  <td className="font-semibold">{m.agregado.head ? `${m.agregado.head.firstName} ${m.agregado.head.lastName}` : '—'}</td>
                  <td>{m.agregado.location?.name ?? '—'}</td>
                  <td>{formatDate(m.dataEntrada, lang)}</td>
                  {showOld && <td>{m.dataSaida ? formatDate(m.dataSaida, lang) : '—'}{m.observacoes && <div className="text-xs text-muted">{m.observacoes}</div>}</td>}
                  <td className="whitespace-nowrap text-right">
                    <Link to={`/groups/${encodeURIComponent(m.agregado.uuid)}`} className="btn btn-sm">{t('common.viewShort')}</Link>{' '}
                    {canEdit && !m.dataSaida && <button type="button" className="btn btn-sm btn-danger" onClick={() => setRemoving(m)}>{t('pep.groups.removeFamily')}</button>}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {mTotal > PAGE && <Pagination page={mPage} pageSize={PAGE} total={mTotal} onPage={setMPage} />}
      </Card>
      <Card pad={false} title={`${t('pep.groups.sessions')} (${g.sessaopepSet?.totalCount ?? 0})`}>
        {sessions.length === 0 ? <EmptyState icon="calendar" title={t('pep.groups.noSessions')} /> : (
          <table className="table">
            <thead><tr><th>{t('pep.groups.code')}</th><th>{t('pep.sessions.date')}</th><th>{t('pep.sessions.phase')}</th></tr></thead>
            <tbody>{sessions.map((s) => (
              <tr key={s.id}><td><Link to={`/pep/sessions/${toUuid(s.id)}`} className="font-mono text-[13px]">{s.codigoSessao}</Link></td><td>{s.dataSessao ? formatDate(s.dataSessao, lang) : '—'}</td><td>{t(`pep.sessions.status.${s.status}`)}</td></tr>
            ))}</tbody>
          </table>
        )}
        {(g.sessaopepSet?.totalCount ?? 0) > PAGE && <Pagination page={sPage} pageSize={PAGE} total={g.sessaopepSet?.totalCount ?? 0} onPage={setSPage} />}
      </Card>
      {adding && g.distrito && <AddFamiliesDialog grupoId={g.id} districtUuid={g.distrito.uuid} taken={rows.filter((m) => !m.dataSaida).map((m) => m.agregado.uuid)} onClose={() => setAdding(false)} onDone={async (n) => { setAdding(false); await refresh(); toast(t('pep.groups.added', { count: n }), 'ok') }} />}
      {removing && <RemoveDialog m={removing} onClose={() => setRemoving(null)} onDone={async () => { setRemoving(null); await refresh(); toast(t('pep.groups.removed'), 'ok') }} />}
    </Page>
  )
}

function AddFamiliesDialog({ grupoId, districtUuid, taken, onClose, onDone }: { grupoId: string; districtUuid: string; taken: string[]; onClose(): void; onDone(n: number): void }) {
  const { t } = useTranslation()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<Record<string, string>>({})
  const [error, setError] = useState<string>()
  const [moveAsk, setMoveAsk] = useState<string>()
  // Households placed on a village of the district (level D) or on the district itself (level V); merged.
  const found = useQuery({
    queryKey: ['groups', 'pepAdd', districtUuid, q],
    queryFn: async () => {
      const ask = (level: number) => gqlRequest(GroupListQuery, { first: 50, offset: 0, search: q || undefined, parentLocation: districtUuid, parentLocationLevel: level, orderBy: ['code'] })
      const [a, b] = await Promise.all([ask(LOCATION_LEVEL.D), ask(LOCATION_LEVEL.V)])
      const seen = new Set<string>()
      return [...(b.group?.edges ?? []), ...(a.group?.edges ?? [])].flatMap((e) => (e?.node && !seen.has(e.node.id) && seen.add(e.node.id) ? [e.node] : []))
    },
  })
  const list = (found.data ?? []).filter((g) => !taken.includes(g.uuid ?? g.id))
  const save = useMutation({
    mutationFn: (mover: boolean) => runAsyncMutation(AdicionarFamiliasGrupoMutation, { grupoFamiliarId: grupoId, agregadoIds: Object.keys(sel), moverSeNoutroGrupo: mover }, t('pep.groups.addLabel', { count: Object.keys(sel).length })),
    onSuccess: () => onDone(Object.keys(sel).length),
    onError: (e) => { const m = errText(e); if (m.includes('agregado_noutro_grupo')) setMoveAsk(m); else setError(m.replace(/agregado_fora_do_distrito/g, t('pep.groups.errOutside'))) },
  })
  const n = Object.keys(sel).length
  return (
    <Dialog title={t('pep.groups.addFamilies')} onClose={onClose}
      actions={<><button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className="btn btn-primary" disabled={!n || save.isPending} onClick={() => { setError(undefined); save.mutate(false) }}>{save.isPending ? t('school.saving') : t('pep.groups.addN', { count: n })}</button></>}>
      <p className="mb-3 text-sm text-muted">{t('pep.groups.addHint')}</p>
      <div><SearchField value={q} onChange={setQ} placeholder={t('pep.groups.searchHousehold')} /></div>
      <div className="max-h-[50vh] overflow-y-auto rounded-lg border border-line">
        {found.isLoading ? <div className="p-4"><Spinner label={t('common.loading')} /></div> : list.length === 0 ? <p className="p-4 text-muted">{t('common.noResults')}</p> : list.map((g) => {
          const name = g.head ? `${g.head.firstName} ${g.head.lastName}` : g.code
          return (
            <label key={g.id} className="flex cursor-pointer items-center gap-3 border-b border-line px-4 py-2 last:border-0 hover:bg-surface-2">
              <input type="checkbox" checked={!!sel[g.id]} onChange={() => setSel((s) => { const c = { ...s }; if (c[g.id]) delete c[g.id]; else c[g.id] = name; return c })} />
              <span className="font-mono text-[13px]">{g.code}</span><span className="font-semibold">{name}</span><span className="text-sm text-muted">{g.location?.name}</span>
            </label>)
        })}
      </div>
      {n > 0 && <p className="mt-2 text-sm text-ink-2">{t('pep.groups.selectedN', { count: n })}: {Object.values(sel).join(', ')}</p>}
      {error && <div className="mt-3"><Alert kind="error">{error}</Alert></div>}
      {moveAsk && <ConfirmDialog title={t('pep.groups.moveTitle')} message={<>{moveAsk.replace(/agregado_noutro_grupo/g, t('pep.groups.errOther'))}<br />{t('pep.groups.moveMsg')}</>} confirmLabel={t('pep.groups.moveConfirm')} busy={save.isPending}
        onConfirm={() => { setMoveAsk(undefined); save.mutate(true) }} onCancel={() => setMoveAsk(undefined)} />}
    </Dialog>
  )
}

function RemoveDialog({ m, onClose, onDone }: { m: Membro; onClose(): void; onDone(): void }) {
  const { t } = useTranslation()
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string>()
  const name = m.agregado.head ? `${m.agregado.head.firstName} ${m.agregado.head.lastName}` : m.agregado.code
  const save = useMutation({
    mutationFn: () => runAsyncMutation(RemoverFamiliaGrupoMutation, { membroId: m.id, dataSaida: date || null, observacoes: notes.trim() || null }, name),
    onSuccess: onDone, onError: (e) => setError(errText(e)),
  })
  return (
    <Dialog title={t('pep.groups.removeTitle', { name })} onClose={onClose}
      actions={<><button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className="btn btn-danger" disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? t('school.saving') : t('pep.groups.removeFamily')}</button></>}>
      <p className="mb-3 text-sm text-muted">{t('pep.groups.removeHint')}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field"><span>{t('pep.groups.left')}</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="field sm:col-span-2"><span>{t('pep.forms.notes')}</span><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      </div>
      {error && <div className="mt-3"><Alert kind="error">{error}</Alert></div>}
    </Dialog>
  )
}
