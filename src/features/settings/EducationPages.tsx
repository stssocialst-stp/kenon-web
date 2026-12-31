import { Select } from '../../ui/Select'
import { useViewOnly } from '../../ui/viewOnly'
import { ViewDialog } from '../../ui/ViewDialog'
import { useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { fetchAllNodes } from '../../api/fetchAll'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import type { RightName } from '../../auth/rights'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog, Dialog } from '../../ui/Dialog'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { toast } from '../../ui/toast'
import { Page, PageHeader } from '../../ui/layout'
import { ResultsCard, SearchField } from '../common/ListParts'
import { useLocations, useLocalities } from '../common/locations'
import { toUuid } from '../common/relayId'
import { PepUsersQuery } from '../pep/queries'
import {
  CoordinationsQuery, CreateClasseMutation, CreateEscolaMutation, DeleteEscolaMutation, SchoolsQuery, UpdateEscolaMutation, CreateCoordenacaoDistritalMutation, CreateDisciplinaMutation, DeleteClasseMutation, DeleteCoordenacaoDistritalMutation,
  DeleteDisciplinaMutation, GradesQuery, SubjectsQuery, UpdateClasseMutation, UpdateCoordenacaoDistritalMutation, UpdateDisciplinaMutation,
} from './eduQueries'

const errText = (e: unknown) => (e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message)
export const nodes = <T,>(c: { edges: ({ node?: T | null } | null)[] } | null | undefined): T[] => (c?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
const SUBJECT_LEVELS = ['BASICA', 'AVANCADA'] as const
const GRADE_LEVELS = ['EP1', 'EP2', 'ESG1', 'ESG2', 'OUTRO'] as const

/** Page shell shared by the three settings screens: header, search, table, edit + delete dialogs. */
export function Shell<R extends { id: string }>({ kind, right, deleteRight, queryKey, rows, query, head, cells, cols, extra, viewExtra, search, form, remove, name, page }: {
  kind: string; right: RightName; deleteRight?: RightName; queryKey: string; rows: R[]; query: { isLoading: boolean; isError: boolean; error: unknown; isFetching: boolean; refetch(): unknown }
  head: ReactNode[]; cells(r: R): ReactNode[]; search(r: R): string; name(r: R): string
  /** Columns (indexes into head/cells) shown in the table; every column is shown in Visualizar. */
  cols?: number[]
  /** More label/value pairs shown only in Visualizar. */
  extra?(r: R): [string, ReactNode][]
  /** Block shown below the details in Visualizar (e.g. a table). */
  viewExtra?(r: R): ReactNode
  form?(row: R | undefined, close: () => void): ReactNode; remove(r: R): Promise<unknown>
  /** When set, view/edit/new are pages at `${page}/new`, `${page}/:id`, `${page}/:id/edit`. */
  page?: string
}) {
  const { t } = useTranslation()
  const { can } = useAuth()
  const canEdit = can(right), canDelete = can(deleteRight ?? right)
  const qc = useQueryClient()
  const title = t(`settings.item.${kind}`)
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: title }])
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState<R | 'new' | null>(null)
  const [viewing, setViewing] = useState<R | null>(null)
  const show = (i: number) => !cols || cols.includes(i)
  const [deleting, setDeleting] = useState<R | null>(null)
  const del = useMutation({
    mutationFn: remove,
    onSuccess: async (_x, r) => { await qc.invalidateQueries({ queryKey: [queryKey] }); toast(t('settings.cat.deleted', { name: name(r) }), 'ok'); setDeleting(null) },
    onError: (e) => { toast(errText(e), 'error'); setDeleting(null) },
  })
  const needle = q.trim().toLocaleLowerCase()
  const shown = needle ? rows.filter((r) => search(r).toLocaleLowerCase().includes(needle)) : rows
  return (
    <Page>
      <PageHeader eyebrow={<Link to="/settings">{t('nav.settings')}</Link>} title={title} subtitle={canEdit ? t('settings.cat.subtitle') : t('settings.readOnly')}
        actions={canEdit && (page ? <Link to={`${page}/new`} className="btn btn-primary">{t('settings.cat.new')}</Link> : <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>{t('settings.cat.new')}</button>)} />
      <div className="mt-4 max-w-md"><SearchField value={q} onChange={setQ} placeholder={t('settings.listSearch')} /></div>
      {query.isError && <div className="mt-4"><ErrorState error={query.error} onRetry={() => void query.refetch()} /></div>}
      <div className="mt-4">
        <ResultsCard total={shown.length} label={t('settings.countLabel', { count: shown.length })} fetching={query.isFetching && !query.isLoading}
          footer={!query.isLoading && shown.length === 0 && !query.isError && <EmptyState icon="settings" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}>
          <table className="table">
            <thead><tr>{head.map((h, i) => show(i) && <th key={i}>{h}</th>)}<th /></tr></thead>
            <tbody>
              {query.isLoading && <SkeletonRows cols={(cols?.length ?? head.length) + 1} />}
              {shown.map((r) => (
                <tr key={r.id}>
                  {cells(r).map((c, i) => show(i) && <td key={i} className={i === 0 ? 'font-semibold' : 'text-ink-2'}>{c}</td>)}
                  <td className="whitespace-nowrap text-right">
                    {page ? <Link to={`${page}/${encodeURIComponent((r as { uuid?: string | null }).uuid ?? toUuid(r.id))}`} className="btn btn-sm">{t('common.viewShort')}</Link> : <button type="button" className="btn btn-sm" onClick={() => setViewing(r)}>{t('common.viewShort')}</button>}{' '}
                    {canEdit && (page ? <Link to={`${page}/${encodeURIComponent((r as { uuid?: string | null }).uuid ?? toUuid(r.id))}/edit`} className="btn btn-sm">{t('pep.forms.edit')}</Link> : <button type="button" className="btn btn-sm" onClick={() => setEditing(r)}>{t('pep.forms.edit')}</button>)}{' '}
                    {canDelete && <button type="button" className="btn btn-sm btn-danger" onClick={() => setDeleting(r)}>{t('settings.cat.delete')}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResultsCard>
      </div>
      {editing && form?.(editing === 'new' ? undefined : editing, () => setEditing(null))}
      {viewing && <ViewDialog title={name(viewing)} onClose={() => setViewing(null)} items={[...head.map((h, i): [string, ReactNode] => [String(h), cells(viewing)[i]]), ...(extra?.(viewing) ?? [])]} extra={viewExtra?.(viewing)} />}
      {deleting && <ConfirmDialog danger title={t('settings.cat.deleteTitle', { name: name(deleting) })} message={t('settings.cat.deleteMsg')} confirmLabel={t('settings.cat.delete')} busy={del.isPending} onConfirm={() => del.mutate(deleting)} onCancel={() => setDeleting(null)} />}
    </Page>
  )
}

/** Save dialog: validates, runs the mutation, refreshes `queryKey` and closes. */
export function SaveDialog({ title, queryKey, extraKeys = [], name, validate, save, onClose, children, wide }: {
  title: string; queryKey: string; extraKeys?: string[]; name: string; validate(): string | undefined; save(): Promise<unknown>; onClose(): void; children: ReactNode; wide?: boolean
}) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [error, setError] = useState<string>()
  const m = useMutation({
    mutationFn: save,
    onSuccess: async () => { await Promise.all([queryKey, ...extraKeys].map((k) => qc.invalidateQueries({ queryKey: [k] }))); toast(t('settings.cat.saved', { name }), 'ok'); onClose() },
    onError: (e) => setError(errText(e)),
  })
  const submit = () => { const v = validate(); if (v) return setError(v); setError(undefined); m.mutate() }
  const ro = useViewOnly()
  return (
    <Dialog title={title} onClose={onClose} className={wide ? 'w-[min(920px,calc(100vw-24px))]' : undefined}
      actions={ro ? <button type="button" className="btn" onClick={onClose}>{t('common.close')}</button> : <>
        <button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className="btn btn-primary" disabled={m.isPending} onClick={submit}>{m.isPending ? t('school.saving') : t('pep.forms.save')}</button>
      </>}>
      <fieldset disabled={ro} className="m-0 grid min-w-0 gap-4 border-0 p-0 sm:grid-cols-2">{children}</fieldset>
      {error && <p className="field-error" role="alert">{error}</p>}
    </Dialog>
  )
}

export const Active = ({ value, onChange }: { value: boolean; onChange(v: boolean): void }) => {
  const { t } = useTranslation()
  return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /> {t('settings.active')}</label>
}
export const activeBadge = (on: boolean, t: (k: string) => string) => <span className={`badge ${on ? 'badge-ok' : 'badge-neutral'}`}>{t(on ? 'settings.active' : 'settings.cat.inactive')}</span>
const int = (v: string) => (v === '' ? null : Math.max(0, Math.trunc(Number(v))))

/* ---------------- Subjects (disciplinas) ---------------- */

type Subject = { id: string; nome: string; nivel: string; ativo: boolean; quantidadeFaltasAceitaveis?: number | null }

export function SubjectsPage() {
  const { t } = useTranslation()
  const q = useQuery({ queryKey: ['setSubjects'], queryFn: () => gqlRequest(SubjectsQuery) })
  const rows = nodes<Subject>(q.data?.disciplinas)
  return (
    <Shell<Subject> kind="subjects" right="gradesManage" queryKey="setSubjects" rows={rows} query={q} name={(r) => r.nome} search={(r) => r.nome}
      head={[t('settings.col.name'), t('settings.edu.level'), t('settings.edu.absences'), t('fields.status')]}
      cells={(r) => [r.nome, t(`settings.edu.levels.${r.nivel}`), r.quantidadeFaltasAceitaveis ?? '—', activeBadge(r.ativo, t)]} cols={[0, 1, 3]}
      remove={(r) => runAsyncMutation(DeleteDisciplinaMutation, { id: toUuid(r.id) }, r.nome)}
      form={(row, close) => <SubjectDialog row={row} onClose={close} />} />
  )
}

function SubjectDialog({ row, onClose }: { row?: Subject; onClose(): void }) {
  const { t } = useTranslation()
  const [f, setF] = useState({ nome: row?.nome ?? '', nivel: row?.nivel ?? 'BASICA', faltas: row?.quantidadeFaltasAceitaveis != null ? String(row.quantidadeFaltasAceitaveis) : '', ativo: row?.ativo ?? true })
  const input = { nome: f.nome.trim(), nivel: f.nivel, quantidadeFaltasAceitaveis: int(f.faltas), ativo: f.ativo }
  return (
    <SaveDialog title={row ? row.nome : `${t('settings.item.subjects')}: ${t('settings.cat.new')}`} queryKey="setSubjects" extraKeys={['setGrades']} name={f.nome.trim()} onClose={onClose}
      validate={() => (!f.nome.trim() ? t('pep.forms.required') : undefined)}
      save={() => row ? runAsyncMutation(UpdateDisciplinaMutation, { id: toUuid(row.id), ...input }, input.nome) : runAsyncMutation(CreateDisciplinaMutation, input, input.nome)}>
      <label className="field sm:col-span-2"><span>{t('settings.col.name')} *</span><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></label>
      <label className="field"><span>{t('settings.edu.level')}</span>
        <Select value={f.nivel} onChange={(e) => setF({ ...f, nivel: e.target.value })}>{SUBJECT_LEVELS.map((l) => <option key={l} value={l}>{t(`settings.edu.levels.${l}`)}</option>)}</Select>
      </label>
      <label className="field"><span>{t('settings.edu.absences')}</span><input type="number" min={0} value={f.faltas} onChange={(e) => setF({ ...f, faltas: e.target.value })} /></label>
      <Active value={f.ativo} onChange={(v) => setF({ ...f, ativo: v })} />
    </SaveDialog>
  )
}

/* ---------------- Grades (classes) with their subjects and absence limits ---------------- */

type Grade = { id: string; codigo: string; nome: string; nivel?: string | null; ordem?: number | null; ativo: boolean
  disciplinasAssociadas: { edges: ({ node?: { id: string; quantidadeFaltasAceitaveis?: number | null; disciplina?: { id: string; nome: string } | null } | null } | null)[] } }

export function GradesPage() {
  const { t } = useTranslation()
  const q = useQuery({ queryKey: ['setGrades'], queryFn: () => gqlRequest(GradesQuery) })
  const rows = nodes<Grade>(q.data?.classes as never)
  return (
    <Shell<Grade> kind="grades" right="gradesManage" queryKey="setGrades" rows={rows} query={q} name={(r) => r.nome} search={(r) => `${r.codigo} ${r.nome}`}
      head={[t('settings.col.name'), t('settings.col.code'), t('settings.edu.level'), t('settings.cat.f.ordem'), t('settings.item.subjects'), t('fields.status')]}
      cells={(r) => [r.nome, r.codigo, r.nivel ?? '—', r.ordem ?? '—', nodes(r.disciplinasAssociadas).map((x) => x.disciplina?.nome).filter(Boolean).join(', ') || '—', activeBadge(r.ativo, t)]} cols={[0, 1, 2, 3, 5]}
      remove={(r) => runAsyncMutation(DeleteClasseMutation, { id: toUuid(r.id) }, r.nome)}
      form={(row, close) => <GradeDialog row={row} nextOrder={rows.reduce((m, r) => Math.max(m, r.ordem ?? 0), 0) + 1} onClose={close} />} />
  )
}

function GradeDialog({ row, nextOrder, onClose }: { row?: Grade; nextOrder: number; onClose(): void }) {
  const { t } = useTranslation()
  const subjects = useQuery({ queryKey: ['setSubjects'], queryFn: () => gqlRequest(SubjectsQuery) })
  const all = nodes<Subject>(subjects.data?.disciplinas)
  const [f, setF] = useState({ codigo: row?.codigo ?? '', nome: row?.nome ?? '', nivel: row?.nivel ?? 'EP1', ordem: String(row?.ordem ?? nextOrder), ativo: row?.ativo ?? true })
  // disciplinaId -> limit ('' = use the subject default)
  const [picked, setPicked] = useState<Record<string, string>>(() => Object.fromEntries(nodes(row?.disciplinasAssociadas).flatMap((x) => (x.disciplina ? [[x.disciplina.id, x.quantidadeFaltasAceitaveis != null ? String(x.quantidadeFaltasAceitaveis) : '']] : []))))
  const toggle = (id: string) => setPicked((p) => { const n = { ...p }; if (id in n) delete n[id]; else n[id] = ''; return n })
  const input = {
    codigo: f.codigo.trim(), nome: f.nome.trim(), nivel: f.nivel, ordem: int(f.ordem), ativo: f.ativo,
    disciplinas: Object.entries(picked).map(([id, lim]) => ({ disciplinaId: toUuid(id), quantidadeFaltasAceitaveis: int(lim) })),
  }
  return (
    <SaveDialog wide title={row ? row.nome : `${t('settings.item.grades')}: ${t('settings.cat.new')}`} queryKey="setGrades" extraKeys={['schoolLookups']} name={input.nome} onClose={onClose}
      validate={() => (!input.codigo || !input.nome ? t('pep.forms.required') : undefined)}
      save={() => row ? runAsyncMutation(UpdateClasseMutation, { id: toUuid(row.id), ...input }, input.nome) : runAsyncMutation(CreateClasseMutation, input, input.nome)}>
      <label className="field"><span>{t('settings.col.code')} *</span><input value={f.codigo} onChange={(e) => setF({ ...f, codigo: e.target.value })} /></label>
      <label className="field"><span>{t('settings.col.name')} *</span><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></label>
      <label className="field"><span>{t('settings.edu.level')}</span>
        <Select value={f.nivel} onChange={(e) => setF({ ...f, nivel: e.target.value })}>{GRADE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}</Select>
      </label>
      <label className="field"><span>{t('settings.cat.f.ordem')}</span><input type="number" min={0} value={f.ordem} onChange={(e) => setF({ ...f, ordem: e.target.value })} /></label>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-semibold">{t('settings.edu.subjectsOfGrade')}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {all.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-2 rounded-md border border-line px-3 py-2">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={d.id in picked} onChange={() => toggle(d.id)} /> {d.nome}</label>
              {d.id in picked && <input aria-label={t('settings.edu.limitFor', { name: d.nome })} className="w-20" type="number" min={0} placeholder={String(d.quantidadeFaltasAceitaveis ?? '')}
                value={picked[d.id]} onChange={(e) => setPicked({ ...picked, [d.id]: e.target.value })} />}
            </div>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-ink-3">{t('settings.edu.limitHint')}</p>
      </fieldset>
      <Active value={f.ativo} onChange={(v) => setF({ ...f, ativo: v })} />
    </SaveDialog>
  )
}

/* ---------------- District coordinations ---------------- */

export type Coord = { id: string; uuid?: string | null; ativo: boolean; observacoes?: string | null; distrito?: { id: string; uuid: string; name: string } | null
  coordenador?: { id: string; username: string } | null; tecnicoAdministrativo?: { id: string; username: string } | null
  tecnicosOperacionais?: ({ id: string; tecnico?: { id: string; username: string } | null } | null)[] | null }

export function usePepUsers() {
  const q = useQuery({ queryKey: ['pepUsers'], queryFn: () => fetchAllNodes(PepUsersQuery, {}, (r) => r.users), staleTime: 300_000 })
  return (q.data?.nodes ?? []).map((u) => ({ id: u.id, username: u.username, label: u.iUser ? `${u.iUser.otherNames} ${u.iUser.lastName}` : u.username }))
}

export function UserLink({ u, users }: { u?: { id: string; username: string } | null; users: { id: string; label: string }[] }) {
  if (!u) return <>—</>
  const label = users.find((x) => x.id === u.id)?.label ?? u.username
  return <Link to={`/settings/users/${encodeURIComponent(u.id)}`} className="font-semibold text-primary hover:underline">{label}</Link>
}

export function CoordinationsPage() {
  const { t } = useTranslation()
  const q = useQuery({ queryKey: ['setCoords'], queryFn: () => gqlRequest(CoordinationsQuery) })
  const users = usePepUsers()
  const rows = nodes<Coord>(q.data?.coordenacoesDistritais as never)
  return (
    <Shell<Coord> page="/settings/districtCoordinations" kind="districtCoordinations" right="districtCoordination" deleteRight="districtCoordinationDelete" queryKey="setCoords" rows={rows} query={q}
      name={(r) => r.distrito?.name ?? ''} search={(r) => `${r.distrito?.name} ${r.coordenador?.username} ${r.tecnicoAdministrativo?.username}`}
      head={[t('fields.district'), t('pep.reports.coordinator'), t('pep.forms.adminTech'), t('settings.edu.opTechs'), t('fields.status')]}
      cells={(r) => [r.distrito?.name ?? '—', <UserLink u={r.coordenador} users={users} />, <UserLink u={r.tecnicoAdministrativo} users={users} />,
        t('settings.edu.techCount', { count: (r.tecnicosOperacionais ?? []).filter((x) => x?.tecnico).length }), activeBadge(r.ativo, t)]} cols={[0, 1, 4]}
      extra={(r) => [[t('pep.sessions.notes'), r.observacoes]]}
      viewExtra={(r) => {
        const techs = (r.tecnicosOperacionais ?? []).map((x) => x?.tecnico).filter((x): x is { id: string; username: string } => !!x)
        return (
          <div className="mt-6">
            <h3 className="mb-2 text-[13px] font-semibold tracking-wide text-muted uppercase">{t('settings.edu.opTechs')} ({techs.length})</h3>
            {techs.length === 0 ? <p className="text-muted">{t('settings.edu.noTechs')}</p> : (
              <div className="overflow-hidden rounded-lg border border-line">
                <table className="w-full text-[15px]">
                  <thead className="bg-surface-2 text-left text-[13px] text-muted"><tr><th className="px-4 py-2">#</th><th className="px-4 py-2">{t('fields.name')}</th><th className="px-4 py-2">{t('users.username')}</th><th className="px-4 py-2 text-right" /></tr></thead>
                  <tbody>{techs.map((u, i) => {
                    const full = users.find((x) => x.id === u.id)
                    return (
                      <tr key={u.id} className="border-t border-line">
                        <td className="px-4 py-2 text-muted">{i + 1}</td>
                        <td className="px-4 py-2"><UserLink u={u} users={users} /></td>
                        <td className="px-4 py-2 text-muted">{full?.username ?? u.username}</td>
                        <td className="px-4 py-2 text-right"><Link to={`/settings/users/${encodeURIComponent(u.id)}`} className="btn btn-sm">{t('common.viewShort')}</Link></td>
                      </tr>)
                  })}</tbody>
                </table>
              </div>)}
          </div>)
      }}
      remove={(r) => runAsyncMutation(DeleteCoordenacaoDistritalMutation, { id: toUuid(r.id) }, r.distrito?.name ?? '')}
      form={(row, close) => <CoordinationDialog row={row} taken={rows.filter((r) => r.ativo && r.id !== row?.id).map((r) => r.distrito?.uuid ?? '')} onClose={close} />} />
  )
}

function CoordinationDialog({ row, taken, onClose }: { row?: Coord; taken: string[]; onClose(): void }) {
  const { t } = useTranslation()
  const users = usePepUsers()
  const districts = useLocations('D')
  const [f, setF] = useState({ district: row?.distrito?.uuid ?? '', coord: row?.coordenador?.id ?? '', admin: row?.tecnicoAdministrativo?.id ?? '', notes: row?.observacoes ?? '', ativo: row?.ativo ?? true })
  const [ops, setOps] = useState<string[]>(() => (row?.tecnicosOperacionais ?? []).flatMap((x) => (x?.tecnico ? [x.tecnico.id] : [])))
  const district = districts.data?.find((d) => d.uuid === f.district)
  const common = { coordenadorId: f.coord ? toUuid(f.coord) : '', tecnicoAdministrativoId: f.admin ? toUuid(f.admin) : null, tecnicosOperacionaisIds: ops.map(toUuid), ativo: f.ativo, observacoes: f.notes.trim() || null }
  const name = row?.distrito?.name ?? district?.name ?? ''
  return (
    <SaveDialog wide title={row ? `${t('settings.item.districtCoordinations')}: ${name}` : `${t('settings.item.districtCoordinations')}: ${t('settings.cat.new')}`} queryKey="setCoords" name={name} onClose={onClose}
      validate={() => (!f.district || !f.coord ? t('pep.forms.required') : !row && f.ativo && taken.includes(f.district) ? t('settings.edu.districtTaken') : undefined)}
      save={() => row ? runAsyncMutation(UpdateCoordenacaoDistritalMutation, { id: toUuid(row.id), ...common }, name) : runAsyncMutation(CreateCoordenacaoDistritalMutation, { distritoId: district!.id, ...common }, name)}>
      <label className="field"><span>{t('fields.district')} *</span>
        <Select value={f.district} disabled={!!row} onChange={(e) => setF({ ...f, district: e.target.value })}>
          <option value="">{t('pep.forms.choose')}</option>
          {(districts.data ?? []).map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
        </Select>
      </label>
      <label className="field"><span>{t('pep.reports.coordinator')} *</span>
        <Select value={f.coord} onChange={(e) => setF({ ...f, coord: e.target.value })}>
          <option value="">{t('pep.forms.choose')}</option>
          {users.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
        </Select>
      </label>
      <label className="field"><span>{t('pep.forms.adminTech')}</span>
        <Select value={f.admin} onChange={(e) => setF({ ...f, admin: e.target.value })}>
          <option value="">—</option>
          {users.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
        </Select>
      </label>
      <Active value={f.ativo} onChange={(v) => setF({ ...f, ativo: v })} />
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-semibold">{t('settings.edu.opTechs')}</legend>
        <div className="grid max-h-48 gap-1 overflow-y-auto sm:grid-cols-2">
          {users.map((u) => (
            <label key={u.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={ops.includes(u.id)} onChange={() => setOps((o) => (o.includes(u.id) ? o.filter((x) => x !== u.id) : [...o, u.id]))} /> {u.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field sm:col-span-2"><span>{t('pep.forms.notes')}</span><textarea rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></label>
    </SaveDialog>
  )
}

/* ---------------- Schools ---------------- */

type School = { id: string; nome: string; codigo?: string | null; nivel?: string | null; ativo: boolean; distrito?: { id: string; uuid: string; name: string } | null; localidade?: { id: string; uuid: string; name: string } | null }

export function SchoolsPage() {
  const { t } = useTranslation()
  const q = useQuery({ queryKey: ['setSchools'], queryFn: () => fetchAllNodes(SchoolsQuery, {}, (r) => r.escolas) })
  const rows = (q.data?.nodes ?? []) as School[]
  return (
    <Shell<School> kind="schools" right="schoolsManage" queryKey="setSchools" rows={rows} query={q} name={(r) => r.nome} search={(r) => `${r.codigo ?? ''} ${r.nome} ${r.distrito?.name ?? ''}`}
      head={[t('settings.col.name'), t('settings.col.code'), t('settings.edu.level'), t('fields.district'), t('groups.form.locality'), t('fields.status')]}
      cells={(r) => [r.nome, r.codigo ?? '—', r.nivel ?? '—', r.distrito?.name ?? '—', r.localidade?.name ?? '—', activeBadge(r.ativo, t)]} cols={[0, 3, 5]}
      remove={(r) => runAsyncMutation(DeleteEscolaMutation, { id: toUuid(r.id) }, r.nome)}
      form={(row, close) => <SchoolDialog row={row} onClose={close} />} />
  )
}

function SchoolDialog({ row, onClose }: { row?: School; onClose(): void }) {
  const { t } = useTranslation()
  const districts = useLocations('D')
  const [f, setF] = useState({ nome: row?.nome ?? '', codigo: row?.codigo ?? '', nivel: row?.nivel ?? 'EP1', district: row?.distrito?.uuid ?? '', locality: row?.localidade?.uuid ?? '', ativo: row?.ativo ?? true })
  const localities = useLocalities(f.district || null, !!f.district)
  const district = districts.data?.find((d) => d.uuid === f.district)
  const locality = localities.data?.find((d) => d.uuid === f.locality)
  const input = { nome: f.nome.trim(), codigo: f.codigo.trim() || null, nivel: f.nivel, distritoId: district?.id ?? null, localidadeId: locality?.id ?? null, ativo: f.ativo }
  return (
    <SaveDialog title={row ? row.nome : `${t('settings.item.schools')}: ${t('settings.cat.new')}`} queryKey="setSchools" extraKeys={['schoolLookups']} name={input.nome} onClose={onClose}
      validate={() => (!input.nome || !f.district ? t('pep.forms.required') : undefined)}
      save={() => row ? runAsyncMutation(UpdateEscolaMutation, { id: toUuid(row.id), ...input }, input.nome) : runAsyncMutation(CreateEscolaMutation, input, input.nome)}>
      <label className="field sm:col-span-2"><span>{t('settings.col.name')} *</span><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></label>
      <label className="field"><span>{t('settings.col.code')}</span><input value={f.codigo} onChange={(e) => setF({ ...f, codigo: e.target.value })} /></label>
      <label className="field"><span>{t('settings.edu.level')}</span>
        <Select value={f.nivel} onChange={(e) => setF({ ...f, nivel: e.target.value })}>{GRADE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}</Select>
      </label>
      <label className="field"><span>{t('fields.district')} *</span>
        <Select value={f.district} onChange={(e) => setF({ ...f, district: e.target.value, locality: '' })}>
          <option value="">{t('pep.forms.choose')}</option>
          {(districts.data ?? []).map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
        </Select>
      </label>
      <label className="field"><span>{t('groups.form.locality')}</span>
        <Select value={f.locality} disabled={!f.district} onChange={(e) => setF({ ...f, locality: e.target.value })}>
          <option value="">—</option>
          {(localities.data ?? []).map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
        </Select>
      </label>
      <Active value={f.ativo} onChange={(v) => setF({ ...f, ativo: v })} />
    </SaveDialog>
  )
}
