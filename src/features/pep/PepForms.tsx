import { Alert } from '../../ui/layout'
import { ComboBox, Select as SearchableSelect } from '../../ui/Select'
import { useViewOnly } from '../../ui/viewOnly'
import { useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { fetchAllNodes } from '../../api/fetchAll'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { Dialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { useLocations } from '../common/locations'
import { CoordinationsQuery } from '../settings/eduQueries'
import { toUuid } from '../common/relayId'
import {
  AGENDA_KEYS, AgendaEditor, AvaliacoesEditor, EncaminhamentosEditor, ModulosEditor, PASSOS, PassosEditor, TecnicosEditor, UserChecklist, emptyAgenda, parseList,
  type Agenda, type AvaliacaoRow, type EncRow, type ModuloRow, type PassoRow, type TecnicoRow,
} from './PepJsonParts'
import type { EncaminhamentoListQuery as RefQ, RelatoriosDistritaisQuery as DistQ, RelatoriosSupervisaoQuery as SupQ, RoteirosQuery as RoterosQueryAlias } from '../../gql/graphql'
import {
  CreateEncaminhamentoMutation, CreateRelatorioDistritalMutation, CreateRelatorioSupervisaoMutation, CreateRoteiroReuniaoMutation,
  PepLookupsQuery, PepUsersQuery, RelatoriosDistritaisQuery, SessaoDetailQuery, SessaoListQuery,
  UpdateEncaminhamentoMutation, UpdateRelatorioDistritalMutation, UpdateRelatorioSupervisaoMutation, UpdateRoteiroReuniaoMutation,
} from './queries'
import { useFamilyNames } from './familyNames'

type Node<C> = C extends { edges: (infer E)[] } ? NonNullable<NonNullable<E> extends { node?: infer N } ? N : never> : never
export type ReferralRow = Node<NonNullable<RefQ['encaminhamentosSessao']>>
export type DistrictRow = Node<NonNullable<DistQ['relatoriosDistritais']>>
export type SupervisionRow = Node<NonNullable<SupQ['relatoriosSupervisaoBimestral']>>
export type MeetingRow = Node<NonNullable<RoterosQueryAlias['roteirosReuniaoBimestral']>>

export const BIM = ['BIM1', 'BIM2', 'BIM3', 'BIM4', 'BIM5', 'BIM6'] as const
export const SUP_PERIODS = ['JAN_FEV', 'MAR_ABR', 'MAI_JUN', 'JUL_AGO', 'SET_OUT', 'NOV_DEZ'] as const
const STATUSES = ['PEND', 'PROC', 'CONC', 'CANC'] as const
const thisYear = new Date().getFullYear()
const YEARS = [thisYear, thisYear - 1, thisYear - 2]
const errText = (e: unknown) => (e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message)

function usePepUsers() {
  const q = useQuery({ queryKey: ['pepUsers'], queryFn: () => fetchAllNodes(PepUsersQuery, {}, (r) => r.users), staleTime: 300_000 })
  return (q.data?.nodes ?? []).map((u) => ({ id: u.id, uuid: toUuid(u.id), label: u.iUser ? `${u.iUser.otherNames} ${u.iUser.lastName}` : u.username }))
}

/** Shared dialog shell: runs `save`, invalidates `queryKey`, toasts and closes. */
function FormDialog({ title, queryKey, save, validate, onClose, onSaved, children, wide }: {
  title: string; queryKey: string[]; save(): Promise<unknown>; validate?(): string | undefined; onClose(): void; onSaved?(): void; children: ReactNode; wide?: boolean
}) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [error, setError] = useState<string>()
  const m = useMutation({
    mutationFn: save,
    onSuccess: async () => { await Promise.all(queryKey.map((k) => qc.invalidateQueries({ queryKey: [k] }))); toast(t('pep.forms.saved'), 'ok'); onClose(); onSaved?.() },
    onError: (e) => setError(errText(e)),
  })
  const submit = () => { const v = validate?.(); if (v) return setError(v); setError(undefined); m.mutate() }
  const ro = useViewOnly()
  return (
    <Dialog title={title} onClose={onClose} className={wide ? 'w-[min(920px,calc(100vw-24px))]' : undefined}
      actions={ro ? <button type="button" className="btn" onClick={onClose}>{t('common.close')}</button> : <>
        <button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className="btn btn-primary" disabled={m.isPending} onClick={submit}>{m.isPending ? t('school.saving') : t('pep.forms.save')}</button>
      </>}>
      <fieldset disabled={ro} className="m-0 grid min-w-0 gap-4 border-0 p-0 sm:grid-cols-2">{children}</fieldset>
      {error && <p className="field-error mt-3" role="alert">{error}</p>}
    </Dialog>
  )
}

const Text = ({ label, value, onChange, area, full }: { label: string; value: string; onChange(v: string): void; area?: boolean; full?: boolean }) => (
  <label className={`field ${area || full ? 'sm:col-span-2' : ''}`}><span>{label}</span>
    {area ? <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} /> : <input value={value} onChange={(e) => onChange(e.target.value)} />}
  </label>
)
const Num = ({ label, value, onChange }: { label: string; value: string; onChange(v: string): void }) => (
  <label className="field"><span>{label}</span><input type="number" min={0} inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)} /></label>
)
function Select({ label, value, onChange, options, empty }: { label: string; value: string; onChange(v: string): void; options: { value: string; label: string | null }[]; empty?: string }) {
  return (
    <label className="field"><span>{label}</span>
      <SearchableSelect value={value} onChange={(e) => onChange(e.target.value)}>
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label ?? o.value}</option>)}
      </SearchableSelect>
    </label>
  )
}
const intOrNull = (v: string) => (v === '' ? null : Math.max(0, Math.trunc(Number(v))))

/* ---------------- Referrals ---------------- */

export function ReferralDialog({ row, onClose }: { row?: ReferralRow; onClose(): void }) {
  const { t } = useTranslation()
  const users = usePepUsers()
  const lookups = useQuery({ queryKey: ['pepLookups'], queryFn: () => gqlRequest(PepLookupsQuery), staleTime: 300_000 })
  const types = (lookups.data?.tiposEncaminhamento?.edges ?? []).flatMap((e) => (e?.node ? [{ value: e.node.id, label: e.node.nome }] : []))
  const [f, setF] = useState({
    session: '', family: '', code: `ENC-${String(Math.floor(1000 + Math.random() * 9000))}`, reason: '',
    type: row?.tipoEncaminhamento?.id ?? '', status: row?.status ?? 'PEND', tech: row?.tecnicoResponsavel?.id ?? '', notes: row?.observacoes ?? '',
  })
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v, ...(k === 'session' ? { family: '' } : {}) }))
  const [sessionQ, setSessionQ] = useState('')
  const [sessionLabel, setSessionLabel] = useState('')
  const sessions = useQuery({ queryKey: ['pepRefSessions', sessionQ], queryFn: () => gqlRequest(SessaoListQuery, { first: 20, offset: 0, codigo: sessionQ || undefined }), enabled: !row })
  const detail = useQuery({ queryKey: ['pepSession', f.session], queryFn: () => gqlRequest(SessaoDetailQuery, { id: f.session }), enabled: !row && !!f.session })
  const families = (detail.data?.sessaoPep?.presencas.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const fam = families.find((x) => x.familiaId === f.family)
  const famName = useFamilyNames(families)
  const common = { tipoEncaminhamentoId: f.type ? toUuid(f.type) : null, status: f.status, tecnicoResponsavelId: f.tech ? toUuid(f.tech) : null, observacoes: f.notes.trim() || null }
  return (
    <FormDialog title={row ? t('pep.forms.referralEdit', { code: row.codigoEncaminhamento }) : t('pep.forms.referralNew')} queryKey={['pepReferrals']} onClose={onClose}
      validate={() => (!row && (!f.session || !fam || !f.code.trim() || !f.reason.trim()) ? t('pep.forms.required') : undefined)}
      save={() => row
        ? runAsyncMutation(UpdateEncaminhamentoMutation, { id: toUuid(row.id), ...common }, t('pep.forms.referralEdit', { code: row.codigoEncaminhamento }))
        : runAsyncMutation(CreateEncaminhamentoMutation, { sessaoId: toUuid(f.session), familiaId: fam!.familiaId, nomeFamilia: famName.toSave(fam!), codigoEncaminhamento: f.code.trim(), descricao: f.reason.trim(), ...common }, t('pep.forms.referralNew'))}>
      {row ? (
        <p className="text-ink-2 sm:col-span-2"><b className="text-ink">{row.nomeFamilia}</b> · {row.descricao}{row.sessao ? ` · ${row.sessao.codigoSessao}` : ''}</p>
      ) : (<>
        <label className="field"><span>{t('pep.referrals.session')} *</span>
          <ComboBox aria-label={t('pep.referrals.session')} value={f.session} onChange={(v, it) => { set('session')(v); setSessionLabel(it.label) }}
            onSearch={setSessionQ} minChars={0} loading={sessions.isFetching} selectedLabel={sessionLabel} placeholder={t('pep.forms.findSession')}
            items={(sessions.data?.sessoesPep?.edges ?? []).flatMap((e) => (e?.node ? [{ value: e.node.id, label: `${e.node.codigoSessao} · ${e.node.grupoFamilia?.nome ?? ''}` }] : []))} />
        </label>
        <Select label={`${t('pep.referrals.family')} *`} value={f.family} onChange={set('family')} empty={f.session && !families.length && !detail.isLoading ? t('pep.forms.noFamilies') : t('pep.forms.choose')}
          options={families.map((x) => ({ value: x.familiaId, label: famName(x) }))} />
        <Text label={`${t('pep.referrals.code')} *`} value={f.code} onChange={set('code')} />
        <Text label={`${t('pep.referrals.reason')} *`} value={f.reason} onChange={set('reason')} full />
      </>)}
      <Select label={t('pep.referrals.type')} value={f.type} onChange={set('type')} empty="—" options={types} />
      <Select label={t('fields.status')} value={f.status} onChange={set('status')} options={STATUSES.map((s) => ({ value: s, label: t(`pep.referrals.status.${s}`) }))} />
      <Select label={t('pep.referrals.responsible')} value={f.tech} onChange={set('tech')} empty="—" options={users.map((u) => ({ value: u.id, label: u.label }))} />
      <Text label={t('pep.forms.notes')} value={f.notes} onChange={set('notes')} area />
    </FormDialog>
  )
}

/* ---------------- District bimonthly report ---------------- */

const DIST_NUMS = ['numeroLocalidadesAtendidas', 'numeroFamiliasAtendidas', 'numeroTecnicosFormadores', 'numeroSessoesConduzidas', 'numeroSessoesEsperadas', 'numeroFamiliasPresentes', 'numeroFamiliasEsperadas', 'numeroFamiliasMigraram', 'numeroSessoesPerdidas'] as const

export function DistrictReportDialog({ row, onClose, onSaved }: { row?: DistrictRow; onClose(): void; onSaved?(key: { district: string; period: string; year: number }): void }) {
  const { t } = useTranslation()
  const users = usePepUsers()
  const districts = useLocations('D')
  const [f, setF] = useState<Record<string, string>>(() => ({
    district: row?.distrito.id ?? '', period: row?.periodo ?? 'BIM1', year: String(row?.ano ?? thisYear),
    coordinator: row?.coordenadorDistrital.id ?? '', admin: row?.tecnicoAdministrativo?.id ?? '', notes: row?.observacoes ?? '',
    ...Object.fromEntries(DIST_NUMS.map((k) => [k, row ? String(row[k]) : ''])),
  }))
  const set = (k: string) => (v: string) => setF((s) => ({ ...s, [k]: v }))
  const [tecs, setTecs] = useState<TecnicoRow[]>(() => parseList<TecnicoRow>(row?.dadosTecnicos))
  const [encs, setEncs] = useState<EncRow[]>(() => parseList<EncRow>(row?.dadosEncaminhamentos))
  const lookups = useQuery({ queryKey: ['pepLookups'], queryFn: () => gqlRequest(PepLookupsQuery), staleTime: 300_000 })
  const typeNames = (lookups.data?.tiposEncaminhamento?.edges ?? []).flatMap((e) => (e?.node ? [e.node.nome] : []))
  const n = (k: string) => intOrNull(f[k]) ?? 0
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0)
  const metrics = {
    ...Object.fromEntries(DIST_NUMS.map((k) => [k, n(k)])),
    percentualSessoes: pct(n('numeroSessoesConduzidas'), n('numeroSessoesEsperadas')),
    percentualFamilias: pct(n('numeroFamiliasPresentes'), n('numeroFamiliasEsperadas')),
    mediaFamiliaPresente: n('numeroSessoesConduzidas') ? Math.round((n('numeroFamiliasPresentes') / n('numeroSessoesConduzidas')) * 10) / 10 : 0,
    mediaFamiliaEsperada: n('numeroSessoesEsperadas') ? Math.round((n('numeroFamiliasEsperadas') / n('numeroSessoesEsperadas')) * 10) / 10 : 0,
    observacoes: f.notes.trim() || null,
    dadosTecnicos: JSON.stringify(tecs.filter((x) => x.tecnicoFormador.trim()).map((x) => ({ ...x, tecnicoFormador: x.tecnicoFormador.trim(), modulos: x.modulos.trim() }))),
    dadosEncaminhamentos: JSON.stringify(encs.filter((x) => x.quantidade > 0)),
  }
  // On create the backend fills the coordinator and every count from the district's sessions: send only what the user typed, so blanks are auto-filled instead of saved as 0.
  const filled = (k: string) => (f[k] ?? '').trim() !== ''
  const both = (a: string, b: string) => filled(a) && filled(b)
  const createMetrics = Object.fromEntries(Object.entries(metrics).filter(([k]) =>
    (DIST_NUMS as readonly string[]).includes(k) ? filled(k)
      : k === 'percentualSessoes' || k === 'mediaFamiliaEsperada' ? both('numeroSessoesConduzidas', 'numeroSessoesEsperadas') && (k === 'percentualSessoes' || filled('numeroFamiliasEsperadas'))
      : k === 'percentualFamilias' ? both('numeroFamiliasPresentes', 'numeroFamiliasEsperadas')
      : k === 'mediaFamiliaPresente' ? both('numeroFamiliasPresentes', 'numeroSessoesConduzidas')
      : true))
  const label = t('pep.forms.districtTitle')
  // Coordinator and admin technician come from the district coordination (read-only), as in session planning.
  const coords = useQuery({ queryKey: ['coordinations'], queryFn: () => gqlRequest(CoordinationsQuery, {}), staleTime: 300_000, enabled: !row })
  const coord = (coords.data?.coordenacoesDistritais?.edges ?? []).flatMap((e) => (e?.node && e.node.ativo !== false && e.node.distrito?.id === f.district ? [e.node] : []))[0]
  const noCoord = !row && !!f.district && !coords.isLoading && !coord
  // One report per district + period + year: catch it before the backend's unique constraint.
  const sameYear = useQuery({ queryKey: ['pepRepDistrict', 'dup', f.year], queryFn: () => gqlRequest(RelatoriosDistritaisQuery, { first: 100, offset: 0, ano: Number(f.year) }), enabled: !row && !!f.district })
  const dup = !row && !!f.district && (sameYear.data?.relatoriosDistritais?.edges ?? []).some((e) => e?.node?.distrito?.id === f.district && e.node.periodo === f.period)
  const uname = (u?: { id: string; username: string } | null) => (u ? users.find((x) => x.id === u.id)?.label ?? u.username : '')
  const distName = (districts.data ?? []).find((d) => d.id === f.district)?.name ?? ''
  return (
    <FormDialog wide title={row ? `${label} · ${row.distrito.name}` : label} queryKey={['pepRepDistrict']} onClose={onClose} onSaved={() => onSaved?.({ district: f.district, period: f.period, year: Number(f.year) })}
      validate={() => {
        if (!row && !f.district) return t('pep.forms.required')
        if (noCoord) return t('pep.plan.noCoordTitle', { district: distName })
        if (dup) return t('pep.forms.reportExists')
        if (n('numeroSessoesConduzidas') > n('numeroSessoesEsperadas') || n('numeroFamiliasPresentes') > n('numeroFamiliasEsperadas')) return t('pep.forms.overExpected')
      }}
      save={() => row
        ? runAsyncMutation(UpdateRelatorioDistritalMutation, { id: toUuid(row.id), ...metrics }, label)
        : runAsyncMutation(CreateRelatorioDistritalMutation, { distritoId: f.district, periodo: f.period, ano: Number(f.year), ...(coord?.coordenador ? { coordenadorDistritalId: toUuid(coord.coordenador.id) } : {}), ...(coord?.tecnicoAdministrativo ? { tecnicoAdministrativoId: toUuid(coord.tecnicoAdministrativo.id) } : {}), ...createMetrics }, label)}>
      <Select label={`${t('fields.district')} *`} value={f.district} onChange={set('district')} empty={t('pep.forms.choose')} options={(districts.data ?? []).map((d) => ({ value: d.id, label: d.name }))} />
      <div className="grid grid-cols-2 gap-3">
        <Select label={t('pep.reports.period')} value={f.period} onChange={set('period')} options={BIM.map((p) => ({ value: p, label: t(`pep.reports.periods.${p}`) }))} />
        <Select label={t('pep.reports.year')} value={f.year} onChange={set('year')} options={YEARS.map((y) => ({ value: String(y), label: String(y) }))} />
      </div>
      {row ? <p className="text-ink-2 sm:col-span-2">{t('pep.forms.fixedOnEdit')}</p> : (<>
        <label className="field"><span>{t('pep.reports.coordinator')}</span>
          <input readOnly tabIndex={-1} className="cursor-default bg-surface-2" value={uname(coord?.coordenador)} placeholder={f.district ? '—' : t('pep.plan.pickDistrictFirst')} /></label>
        <label className="field"><span>{t('pep.forms.adminTech')}</span>
          <input readOnly tabIndex={-1} className="cursor-default bg-surface-2" value={uname(coord?.tecnicoAdministrativo)} placeholder={f.district ? '—' : t('pep.plan.pickDistrictFirst')} /></label>
        {dup && <div className="sm:col-span-2"><Alert kind="warn" icon="alert" role="alert"><span><strong>{t('pep.forms.reportExistsTitle', { district: distName, period: t(`pep.reports.periods.${f.period}`), year: f.year })}</strong>{' '}{t('pep.forms.reportExistsBody')}{' '}
          {onSaved && <button type="button" className="link-btn font-semibold underline" onClick={() => { onSaved({ district: f.district, period: f.period, year: Number(f.year) }); onClose() }}>{t('pep.forms.openReport')}</button>}</span></Alert></div>}
        {noCoord && <div className="sm:col-span-2"><Alert kind="warn" icon="alert" role="alert"><span><strong>{t('pep.plan.noCoordTitle', { district: distName })}</strong>{' '}{t('pep.forms.noCoordReport')}{' '}
          <a href={`${import.meta.env.BASE_URL}settings/districtCoordinations/new`} className="font-semibold underline">{t('pep.plan.noCoordLink')}</a></span></Alert></div>}
      </>)}
      {/* On create the backend computes numbers, técnicos and referrals from the district's sessions; they are only reviewed/adjusted on edit. */}
      {!row ? <div className="sm:col-span-2"><Alert kind="info" icon="chart">{t('pep.forms.autoFillCreate')}</Alert></div> : (<>
        {DIST_NUMS.map((k) => <Num key={k} label={t(`pep.forms.f.${k}`)} value={f[k]} onChange={set(k)} />)}
        <p className="text-ink-2 sm:col-span-2">{t('pep.forms.computed', { s: metrics.percentualSessoes, f: metrics.percentualFamilias })}</p>
        <TecnicosEditor rows={tecs} onChange={setTecs} />
        <EncaminhamentosEditor rows={encs} types={typeNames} onChange={setEncs} />
      </>)}
      <Text label={t('pep.forms.notes')} value={f.notes} onChange={set('notes')} area />
    </FormDialog>
  )
}

/* ---------------- Supervision bimonthly report ---------------- */

export function SupervisionReportDialog({ row, onClose }: { row?: SupervisionRow; onClose(): void }) {
  const { t } = useTranslation()
  const districts = useLocations('D')
  const [f, setF] = useState({
    district: row?.distrito?.id ?? '', period: row?.periodo ?? 'JAN_FEV', year: String(row?.ano ?? thisYear),
    sessions: row ? String(row.numeroSessoes) : '', trainers: row ? String(row.numeroTecnicosFormadores) : '', notes: row?.observacoes ?? '',
  })
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }))
  const users = usePepUsers()
  const lookups = useQuery({ queryKey: ['pepLookups'], queryFn: () => gqlRequest(PepLookupsQuery), staleTime: 300_000 })
  const [sups, setSups] = useState<string[]>(() => parseList<string>(row?.supervisores))
  const [avals, setAvals] = useState<AvaliacaoRow[]>(() => parseList<AvaliacaoRow>(row?.avaliacoesTecnicos))
  const [passos, setPassos] = useState<PassoRow[]>(() => { const old = parseList<PassoRow>(row?.sessoesPep); return PASSOS.map((p) => ({ passo: p, nota: old.find((x) => x.passo === p)?.nota ?? null })) })
  const [modsTouched, setMods] = useState<ModuloRow[] | null>(null)
  const oldMods = parseList<ModuloRow>(row?.modulosDificuldade)
  const mods: ModuloRow[] = modsTouched ?? (lookups.data?.modulosPep?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).map((m) => {
    const key = `modulo${m.ordem ?? m.codigo}`
    return { modulo: key, description: `Módulo ${m.ordem ?? ''}: ${m.nome}`, confirmacao: oldMods.find((x) => x.modulo === key)?.confirmacao ?? false }
  })
  const label = t('pep.forms.supervisionTitle')
  const input = {
    supervisores: JSON.stringify(sups), avaliacoesTecnicos: JSON.stringify(avals.filter((a) => a.idDoTecnico)),
    sessoesPep: JSON.stringify(passos.filter((p) => p.nota != null)), modulosDificuldade: JSON.stringify(mods), distritoId: f.district, periodo: f.period, ano: Number(f.year), numeroSessoes: intOrNull(f.sessions) ?? 0, numeroTecnicosFormadores: intOrNull(f.trainers) ?? 0, observacoes: f.notes.trim() || null }
  return (
    <FormDialog wide title={row?.distrito ? `${label} · ${row.distrito.name}` : label} queryKey={['pepRepSup']} onClose={onClose}
      validate={() => (!f.district || f.sessions === '' || f.trainers === '' ? t('pep.forms.required') : undefined)}
      save={() => row ? runAsyncMutation(UpdateRelatorioSupervisaoMutation, { id: toUuid(row.id), ...input }, label) : runAsyncMutation(CreateRelatorioSupervisaoMutation, input, label)}>
      <Select label={`${t('fields.district')} *`} value={f.district} onChange={set('district')} empty={t('pep.forms.choose')} options={(districts.data ?? []).map((d) => ({ value: d.id, label: d.name }))} />
      <div className="grid grid-cols-2 gap-3">
        <Select label={t('pep.reports.period')} value={f.period} onChange={set('period')} options={SUP_PERIODS.map((p) => ({ value: p, label: t(`pep.reports.periods.${p}`) }))} />
        <Select label={t('pep.reports.year')} value={f.year} onChange={set('year')} options={YEARS.map((y) => ({ value: String(y), label: String(y) }))} />
      </div>
      <Num label={`${t('pep.reports.sessions')} *`} value={f.sessions} onChange={set('sessions')} />
      <Num label={`${t('pep.reports.trainers')} *`} value={f.trainers} onChange={set('trainers')} />
      <UserChecklist title={t('pep.json.supervisores')} users={users} value={sups} onChange={setSups} />
      <AvaliacoesEditor rows={avals} users={users} onChange={setAvals} />
      <PassosEditor rows={passos} onChange={setPassos} />
      <ModulosEditor rows={mods} onChange={setMods} />
      <Text label={t('pep.forms.notes')} value={f.notes} onChange={set('notes')} area />
    </FormDialog>
  )
}

/* ---------------- Bimonthly meeting minutes ---------------- */

const MEET_TEXT = ['principaisDesafios', 'oportunidadesMelhoria', 'apreciacaoRelatorios', 'planoAcao', 'proximaReuniao'] as const

export function MeetingDialog({ row, onClose }: { row?: MeetingRow; onClose(): void }) {
  const { t } = useTranslation()
  const users = usePepUsers()
  const [f, setF] = useState<Record<string, string>>(() => ({
    date: row?.dataReuniao ?? new Date().toISOString().slice(0, 10), time: String(row?.horario ?? '10:00').slice(0, 5),
    coordinator: row?.coordenadorNacional?.id ?? '', next: row?.dataProximaReuniao ?? '',
    ...Object.fromEntries(MEET_TEXT.map((k) => [k, row?.[k] ?? ''])),
  }))
  const set = (k: string) => (v: string) => setF((s) => ({ ...s, [k]: v }))
  const [parts, setParts] = useState<string[]>(() => parseList<string>(row?.participantes))
  const [manual, setManual] = useState(() => parseList<string>(row?.participantesManuais).join('\n'))
  const [agenda, setAgenda] = useState<Agenda>(() => ({ ...emptyAgenda(), ...(parseList<Partial<Agenda>>(row?.resumoDaAgenda)[0] ?? {}) }))
  const label = t('pep.forms.meetingTitle')
  const input = {
    participantes: JSON.stringify(parts), participantesManuais: JSON.stringify(manual.split('\n').map((x) => x.trim()).filter(Boolean)),
    resumoDaAgenda: JSON.stringify([Object.fromEntries(AGENDA_KEYS.map((k) => [k, !!agenda[k]]))]),
    dataReuniao: f.date, horario: `${f.time}:00`, coordenadorNacionalId: f.coordinator ? toUuid(f.coordinator) : '', dataProximaReuniao: f.next || null,
    ...Object.fromEntries(MEET_TEXT.map((k) => [k, f[k].trim() || null])),
  }
  return (
    <FormDialog wide title={label} queryKey={['pepRepMeet']} onClose={onClose}
      validate={() => (!f.date || !f.time || !f.coordinator ? t('pep.forms.required') : f.next && f.next <= f.date ? t('pep.forms.nextAfter') : undefined)}
      save={() => row ? runAsyncMutation(UpdateRoteiroReuniaoMutation, { id: toUuid(row.id), ...input }, label) : runAsyncMutation(CreateRoteiroReuniaoMutation, input, label)}>
      <div className="grid grid-cols-2 gap-3">
        <label className="field"><span>{t('pep.reports.meetingDate')} *</span><input type="date" value={f.date} onChange={(e) => set('date')(e.target.value)} /></label>
        <label className="field"><span>{t('pep.reports.time')} *</span><input type="time" value={f.time} onChange={(e) => set('time')(e.target.value)} /></label>
      </div>
      <Select label={`${t('pep.forms.nationalCoordinator')} *`} value={f.coordinator} onChange={set('coordinator')} empty={t('pep.forms.choose')} options={users.map((u) => ({ value: u.id, label: u.label }))} />
      {MEET_TEXT.map((k) => <Text key={k} label={t(`pep.forms.f.${k}`)} value={f[k]} onChange={set(k)} area />)}
      <label className="field"><span>{t('pep.reports.nextMeeting')}</span><input type="date" value={f.next} onChange={(e) => set('next')(e.target.value)} /></label>
      <UserChecklist title={t('pep.json.participantes')} users={users} value={parts} onChange={setParts} />
      <label className="field sm:col-span-2"><span>{t('pep.json.manuais')}</span><textarea rows={3} value={manual} placeholder={t('pep.json.manuaisHint')} onChange={(e) => setManual(e.target.value)} /></label>
      <AgendaEditor value={agenda} onChange={setAgenda} />
    </FormDialog>
  )
}
