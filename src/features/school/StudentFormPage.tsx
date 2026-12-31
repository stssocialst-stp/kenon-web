import { toUuid } from '../common/relayId'
import { Select } from '../../ui/Select'
import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { ErrorState, Spinner } from '../../ui/states'
import { toast } from '../../ui/toast'
import { fetchLocalities, useLocations, useLocalities } from '../common/locations'
import { IndividualListQuery } from '../individuals/queries'
import type { IndividualListQuery as IndividualListResult } from '../../gql/graphql'
import { ESCOLARIDADES, Field, Picker, SEXOS, useDebounced, useDeleteSchoolRecord, useSchools } from './parts'
import { ComboBox } from '../../ui/Select'
import { Dialog } from '../../ui/Dialog'
import { GroupListQuery } from '../groups/queries'
import { IndividualHouseholdQuery } from './queries'
import { AlunoDetailQuery, ChangeIndividualGroupMutation, CreateAlunoMutation, SchoolFormLookupsQuery, UpdateAlunoMutation } from './queries'

type Form = {
  firstName: string; lastName: string; dob: string; sexo: string; idMembroCrianca: string; idDaCrianca: string; nomeEncarregado: string
  distrito: string; localidade: string; pontoReferencia: string; meioResidencia: string; escolaId: string; escolaridadeActual: string
  classeId: string; classeQueFrequentaId: string; dadosEscolaresCorrectos: boolean; ativo: boolean
}
const EMPTY: Form = {
  firstName: '', lastName: '', dob: '', sexo: '', idMembroCrianca: '', idDaCrianca: '', nomeEncarregado: '', distrito: '', localidade: '',
  pontoReferencia: '', meioResidencia: '', escolaId: '', escolaridadeActual: '', classeId: '', classeQueFrequentaId: '', dadosEscolaresCorrectos: false, ativo: true,
}
type Ind = NonNullable<NonNullable<NonNullable<IndividualListResult['individual']>['edges'][number]>['node']>
const orNull = (v: string) => v.trim() || null

export function StudentFormPage({ mode }: { mode: 'new' | 'view' | 'edit' }) {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const queryClient = useQueryClient()
  const readOnly = mode === 'view'
  const detail = useQuery({ queryKey: ['aluno', id], queryFn: () => gqlRequest(AlunoDetailQuery, { id: id! }), enabled: mode !== 'new' && !!id })
  const lookups = useQuery({ queryKey: ['schoolFormLookups'], queryFn: () => gqlRequest(SchoolFormLookupsQuery), staleTime: 300_000 })
  const [f, setF] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Form | 'individual', string>>>({})
  const [source, setSource] = useState<'existing' | 'new'>('existing')
  const [ind, setInd] = useState<Ind | null>(null)
  const [term, setTerm] = useState('')
  const q = useDebounced(term)
  const indSearch = useQuery({ queryKey: ['individuals', 'pick', q], queryFn: () => gqlRequest(IndividualListQuery, { first: 8, search: q }), enabled: mode === 'new' && source === 'existing' && !ind && q.length >= 2 })
  const indOptions = (indSearch.data?.individual?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const a = detail.data?.aluno
  const niar = a?.nia ?? '—'
  const [moving, setMoving] = useState(false)
  useEffect(() => {
    if (!a) return
    setF({
      firstName: a.firstName ?? '', lastName: a.lastName ?? '', dob: a.dob ?? '', sexo: a.sexo ?? '', idMembroCrianca: a.idMembroCrianca ?? '', idDaCrianca: a.idDaCrianca ?? '',
      nomeEncarregado: a.nomeEncarregado ?? '', distrito: a.distrito?.uuid ?? '', localidade: a.localidade?.id ?? '', pontoReferencia: a.pontoReferencia ?? '',
      meioResidencia: a.meioResidencia ?? '', escolaId: a.escola?.id ?? '', escolaridadeActual: a.escolaridadeActual ?? '', classeId: a.classe?.id ?? '',
      classeQueFrequentaId: a.classeQueFrequenta?.id ?? '', dadosEscolaresCorrectos: !!a.dadosEscolaresCorrectos, ativo: !!a.ativo,
    })
  }, [a])
  const name = a ? `${a.firstName ?? ''} ${a.lastName ?? ''}`.trim() : ''
  const title = mode === 'new' ? t('school.students.new') : name || t('school.student')
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.schoolStudents'), to: '/school/students' }, { label: title }])
  const districts = useLocations('D')
  const localities = useLocalities(f.distrito || null, !!f.distrito)
  const district = districts.data?.find((d) => d.uuid === f.distrito)
  const schools = useSchools()
  const classes = (lookups.data?.classes?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  /** Fill what the registry already knows about the picked individual; fields the user typed are kept. */
  const prefill = async (i: Ind) => {
    let je: Record<string, unknown> = {}
    try { je = typeof i.jsonExt === 'string' ? JSON.parse(i.jsonExt) : ((i.jsonExt as Record<string, unknown>) ?? {}) } catch { /* ignore */ }
    const r = ((je.csu2026 as { respostas?: Record<string, unknown> } | undefined)?.respostas ?? {}) as Record<string, unknown>
    const norm = (x: unknown) => String(x ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
    const hh = await gqlRequest(IndividualHouseholdQuery, { id: i.uuid ?? i.id }).catch(() => null)
    const g = hh?.individual?.edges?.[0]?.node?.groupindividuals?.edges?.[0]?.node?.group
    const loc = g?.location
    const distName = norm(loc?.type === 'D' ? loc.name : loc?.parent?.type === 'D' ? loc.parent.name : (i.distrito ?? je.distrito))
    const d = districts.data?.find((x) => norm(x.name) === distName)
    const sexo = String(i.sexo ?? je.sexo ?? '')
    const school = schools.find((x) => norm(x.nome) === norm(r['F10-b']))
    // "8", "8ª" and "8ª Classe" all match the same grade.
    const gnorm = (x: unknown) => norm(x).replace(/ª|º/g, '').replace(/classe/g, '').replace(/\s+/g, ' ').trim()
    // CSU stores e.g. "8ªclasse": compare by the grade number.
    const f11 = String(r.F11 ?? '').match(/\d+/)?.[0]
    const grade = f11 ? classes.find((x) => String(x.nome).match(/\d+/)?.[0] === f11) ?? classes.find((x) => gnorm(x.nome) === gnorm(r.F11)) : r.F11 ? classes.find((x) => gnorm(x.nome) === gnorm(r.F11)) : undefined
    const gradeNum = Number((gnorm(grade?.nome ?? r.F11).match(/\d+/) ?? [])[0])
    const level = gradeNum >= 1 && gradeNum <= 4 ? 'EP1' : gradeNum <= 6 && gradeNum >= 5 ? 'EP2' : gradeNum >= 7 && gradeNum <= 9 ? 'ESG1' : gradeNum >= 10 && gradeNum <= 12 ? 'ESG2' : ''
    // Household placed on the district itself: find the locality by name (from the individual or the household's CSU data).
    let gje: Record<string, unknown> = {}
    try { gje = typeof g?.jsonExt === 'string' ? JSON.parse(g.jsonExt) : ((g?.jsonExt as unknown as Record<string, unknown>) ?? {}) } catch { /* ignore */ }
    const agg = (gje.csu2026_agregado ?? {}) as { localidade?: unknown; respostas?: Record<string, unknown> }
    const pontoReferencia = String(agg.respostas?.['A8-a'] ?? '').trim()
    let localidade = ''
    if (loc && loc.type !== 'R' && d?.uuid) {
      const locName = loc.type === 'D' ? norm(agg.localidade ?? je.localidade) : norm(loc.name)
      if (locName) {
        const list = await queryClient.fetchQuery({ queryKey: ['locations', 'VW', d.uuid], queryFn: () => fetchLocalities(d.uuid), staleTime: 60 * 60 * 1000 }).catch(() => [])
        localidade = list.find((l) => norm(l.name) === locName)?.id ?? ''
      }
    }
    const head = g?.head ? `${g.head.firstName ?? ''} ${g.head.lastName ?? ''}`.trim() : ''
    // A new pick replaces every auto-filled field (also clearing what the previous person had).
    setF((p) => ({
      ...p,
      sexo: (SEXOS as readonly string[]).includes(sexo) ? sexo : '',
      nomeEncarregado: head,
      distrito: d?.uuid || '',
      localidade,
      pontoReferencia: pontoReferencia || p.pontoReferencia,
      escolaridadeActual: level || p.escolaridadeActual,
      escolaId: school?.id || '',
      classeQueFrequentaId: grade?.id || '',
      classeId: grade?.id || '',
    }))
  }
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setF((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: undefined })) }
  const del = useDeleteSchoolRecord('aluno', () => navigate('/school/students'))

  const save = useMutation({
    mutationFn: async () => {
      const common = {
        sexo: orNull(f.sexo), idMembroCrianca: orNull(f.idMembroCrianca), nomeEncarregado: orNull(f.nomeEncarregado), distritoId: district?.id ?? null,
        localidadeId: orNull(f.localidade), pontoReferencia: orNull(f.pontoReferencia), meioResidencia: orNull(f.meioResidencia), escolaId: f.escolaId ? toUuid(f.escolaId) : null,
        escolaridadeActual: orNull(f.escolaridadeActual), classeId: f.classeId ? toUuid(f.classeId) : null, classeQueFrequentaId: f.classeQueFrequentaId ? toUuid(f.classeQueFrequentaId) : null,
        dadosEscolaresCorrectos: f.dadosEscolaresCorrectos, ativo: f.ativo,
      }
      if (mode === 'new') {
        const label = t('school.students.createLabel', { name: `${f.firstName} ${f.lastName}`.trim() })
        if (source === 'existing') return runAsyncMutation(CreateAlunoMutation, { ...common, individualId: ind!.uuid }, t('school.students.createLabel', { name: `${ind!.firstName} ${ind!.lastName}` }))
        return runAsyncMutation(CreateAlunoMutation, { ...common, firstName: f.firstName.trim(), lastName: f.lastName.trim(), dob: f.dob }, label)
      }
      return runAsyncMutation(UpdateAlunoMutation, { ...common, id: toUuid(a!.id), idDaCrianca: orNull(f.idDaCrianca) }, t('school.students.updateLabel', { name }))
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['alunos'] })
      await queryClient.invalidateQueries({ queryKey: ['aluno'] })
      toast(t(mode === 'new' ? 'school.students.created' : 'school.students.updated'), 'ok')
      navigate(mode === 'new' ? '/school/students' : `/school/students/${id}`)
    },
    onError: (e) => toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error'),
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const err: typeof errors = {}
    if (mode === 'new' && source === 'existing') { if (!ind) err.individual = 'validation.required' } else if (mode === 'new') {
      if (!f.firstName.trim()) err.firstName = 'validation.required'
      if (!f.lastName.trim()) err.lastName = 'validation.required'
      if (!f.dob) err.dob = 'validation.required'
    }
    setErrors(err)
    if (Object.keys(err).length === 0) save.mutate()
  }

  if (mode !== 'new' && detail.isLoading) return <Page><Spinner /></Page>
  if (detail.isError) return <Page><ErrorState error={detail.error} onRetry={() => void detail.refetch()} /></Page>
  if (mode !== 'new' && !a) return <Page><Alert kind="warn">{t('school.notFound')}</Alert></Page>

  return (
    <Page>
      <BackLink to="/school/students">{t('nav.schoolStudents')}</BackLink>
      <PageHeader title={title} subtitle={a?.idDaCrianca ?? undefined}
        actions={readOnly && <div className="flex gap-2">
          {can('schoolManage') && a?.individual?.uuid && <button type="button" className="btn" onClick={() => setMoving(true)}>{t('school.changeGroup.title')}</button>}
          {can('schoolManage') && <Link to={`/school/students/${id}/edit`} className="btn">{t('school.editBtn')}</Link>}
          {can('schoolDelete') && <button type="button" className="btn btn-danger" onClick={() => del.ask(toUuid(a!.id), name)}>{t('school.deleteBtn')}</button>}
        </div>} />
      {moving && a?.individual?.uuid && <ChangeGroupDialog individualId={a.individual.uuid} name={name} nia={a.nia ?? ''} onClose={() => setMoving(false)} />}
      <form onSubmit={submit} noValidate>
        <fieldset disabled={readOnly || save.isPending} className="grid gap-5">
          <Card title={t('school.students.identity')}>
            {mode === 'new' && <div className="mb-4 grid gap-4">
              <div role="radiogroup" className="flex flex-wrap gap-6">
                <label className="check"><input type="radio" checked={source === 'existing'} onChange={() => setSource('existing')} />{t('school.students.linkExisting')}</label>
                <label className="check"><input type="radio" checked={source === 'new'} onChange={() => { setSource('new'); setInd(null) }} />{t('school.students.createNew')}</label>
              </div>
              {source === 'existing' && <Picker<Ind> label={t('school.students.individual')} required loading={indSearch.isFetching} picked={ind} term={term} setTerm={setTerm} options={indOptions} error={errors.individual}
                onPick={(i) => { setInd(i); setErrors((p) => ({ ...p, individual: undefined })); if (i) void prefill(i); else setF(EMPTY) }}
                render={(i) => <><b>{i.firstName} {i.lastName}</b> <span className="text-ink-3">· {i.dob ?? ''} · {i.location?.name ?? ''}</span></>}
                describe={(i) => <><b>{i.firstName} {i.lastName}</b><div className="text-ink-3">{i.dob ?? ''}</div></>} />}
            </div>}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {!(mode === 'new' && source === 'existing') && <>
              <Field label={t('fields.firstName')} required={mode === 'new'} error={errors.firstName}><input value={f.firstName} disabled={mode !== 'new'} onChange={(e) => set('firstName', e.target.value)} /></Field>
              <Field label={t('fields.lastName')} required={mode === 'new'} error={errors.lastName}><input value={f.lastName} disabled={mode !== 'new'} onChange={(e) => set('lastName', e.target.value)} /></Field>
              <Field label={t('school.students.dob')} required={mode === 'new'} error={errors.dob}><input type="date" value={f.dob} disabled={mode !== 'new'} onChange={(e) => set('dob', e.target.value)} /></Field>
              </>}
              <Field label={t('fields.sex')}><Select value={f.sexo} onChange={(e) => set('sexo', e.target.value)}><option value="">—</option>{SEXOS.map((s) => <option key={s} value={s}>{t(`school.sexo.${s}`)}</option>)}</Select></Field>
              {/* NIA is not in UpdateAlunoMutationInput, so it is shown read-only in edit as well. */}
              {mode !== 'new' && <Field label={t('school.students.niar')}><input value={niar} readOnly disabled={!readOnly} /></Field>}
              {readOnly ? null : <Field label={t('school.students.idMembro')}><input value={f.idMembroCrianca} onChange={(e) => set('idMembroCrianca', e.target.value)} /></Field>}
              {mode !== 'new' && <Field label={t('school.students.idCrianca')}><input value={f.idDaCrianca} onChange={(e) => set('idDaCrianca', e.target.value)} /></Field>}
              <Field label={t('school.students.guardian')}><input value={f.nomeEncarregado} onChange={(e) => set('nomeEncarregado', e.target.value)} /></Field>
            </div>
            {mode !== 'new' && <p className="mt-3 text-sm text-ink-3">{t('school.students.nameFromIndividual')}</p>}
          </Card>
          <Card title={t('school.students.residence')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('fields.district')}><Select value={f.distrito} onChange={(e) => { set('distrito', e.target.value); set('localidade', '') }}><option value="">—</option>{districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}</Select></Field>
              <Field label={t('school.students.locality')}><Select value={f.localidade} onChange={(e) => set('localidade', e.target.value)} disabled={!f.distrito}><option value="">—</option>{localities.data?.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}{f.localidade && !localities.data?.some((l) => l.id === f.localidade) && <option value={f.localidade}>{a?.localidade?.name}</option>}</Select></Field>
              <Field label={t('school.students.reference')}><input value={f.pontoReferencia} onChange={(e) => set('pontoReferencia', e.target.value)} /></Field>
              <Field label={t('school.students.medium')}><input value={f.meioResidencia} onChange={(e) => set('meioResidencia', e.target.value)} /></Field>
            </div>
          </Card>
          <Card title={t('school.students.schooling')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('school.school')}><Select value={f.escolaId} onChange={(e) => set('escolaId', e.target.value)}><option value="">—</option>{schools.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}</Select></Field>
              <Field label={t('school.level')}><Select value={f.escolaridadeActual} onChange={(e) => set('escolaridadeActual', e.target.value)}><option value="">—</option>{ESCOLARIDADES.map((l) => <option key={l} value={l}>{t(`school.levels.${l}`)}</option>)}</Select></Field>
              <Field label={t('school.class')}><Select value={f.classeId} onChange={(e) => set('classeId', e.target.value)}><option value="">—</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</Select></Field>
              <Field label={t('school.classAttending')}><Select value={f.classeQueFrequentaId} onChange={(e) => set('classeQueFrequentaId', e.target.value)}><option value="">—</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</Select></Field>
            </div>
            <div className="mt-4 flex flex-wrap gap-6">
              <label className="check"><input type="checkbox" checked={f.dadosEscolaresCorrectos} onChange={(e) => set('dadosEscolaresCorrectos', e.target.checked)} />{t('school.dataCorrect')}</label>
              <label className="check"><input type="checkbox" checked={f.ativo} onChange={(e) => set('ativo', e.target.checked)} />{t('pep.groups.active')}</label>
            </div>
          </Card>
          {!readOnly && <div className="flex justify-end gap-2">
            <Link to={mode === 'new' ? '/school/students' : `/school/students/${id}`} className="btn">{t('school.cancelBtn')}</Link>
            <button type="submit" className="btn btn-primary">{save.isPending ? t('school.saving') : t('school.saveBtn')}</button>
          </div>}
        </fieldset>
      </form>
      {del.dialog}
    </Page>
  )
}

/** Moves the student's individual to another household: the NIA is the household code, so this is how the NIA changes. */
function ChangeGroupDialog({ individualId, name, nia, onClose }: { individualId: string; name: string; nia: string; onClose(): void }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [q, setQ] = useState('')
  const [target, setTarget] = useState('')
  const [label, setLabel] = useState('')
  const [confirmBenef, setConfirmBenef] = useState(false)
  const [error, setError] = useState<string>()
  const groups = useQuery({ queryKey: ['groups', 'pick', q], queryFn: () => gqlRequest(GroupListQuery, { first: 20, search: q || undefined }), enabled: q.length >= 2 })
  const items = (groups.data?.group?.edges ?? []).flatMap((e) => (e?.node?.uuid && e.node.code !== nia ? [{ value: e.node.uuid, label: `${e.node.code}${e.node.location ? ` · ${e.node.location.name}` : ''}` }] : []))
  const m = useMutation({
    mutationFn: (allow: boolean) => runAsyncMutation(ChangeIndividualGroupMutation, { individualId, targetGroupId: target, allowBeneficiaryGroup: allow || undefined }, t('school.changeGroup.label', { name, code: label.split(' · ')[0] })),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['aluno'] }); await qc.invalidateQueries({ queryKey: ['alunos'] }); toast(t('school.changeGroup.done'), 'ok'); onClose() },
    onError: (e) => {
      const d = e instanceof MutationFailedError ? e.details.join(' ') : (e as Error).message
      if (d.includes('group_has_active_beneficiary')) { setConfirmBenef(true); setError(undefined) }
      else setError(d.includes('individual_is_head') ? t('school.changeGroup.isHead') : d)
    },
  })
  return (
    <Dialog title={t('school.changeGroup.title')} onClose={onClose}
      actions={<><button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className={confirmBenef ? 'btn btn-danger' : 'btn btn-primary'} disabled={!target || m.isPending} onClick={() => m.mutate(confirmBenef)}>
          {m.isPending ? t('school.saving') : confirmBenef ? t('school.changeGroup.confirmAnyway') : t('school.changeGroup.submit')}</button></>}>
      <p className="mb-3 text-sm text-muted">{t('school.changeGroup.hint', { name, nia })}</p>
      <label className="field"><span>{t('school.changeGroup.target')} *</span>
        <ComboBox aria-label={t('school.changeGroup.target')} value={target} onChange={(v, it) => { setTarget(v); setLabel(it.label); setConfirmBenef(false) }} onSearch={setQ} minChars={2} loading={groups.isFetching} selectedLabel={label} placeholder={t('school.changeGroup.search')} items={items} />
      </label>
      {confirmBenef && <p className="mt-3 rounded-md border border-line bg-surface-2 p-3 text-sm" role="alert">{t('school.changeGroup.beneficiaryWarn')}</p>}
      {error && <p className="field-error mt-3" role="alert">{error}</p>}
    </Dialog>
  )
}
