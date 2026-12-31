import { toUuid } from '../common/relayId'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { ErrorState, Spinner } from '../../ui/states'
import { ageFrom, formatDate } from '../../ui/format'
import { toast } from '../../ui/toast'
import { Field, Picker, useDebounced, useDeleteSchoolRecord } from './parts'
import { AlunoListQuery, CreateModuloEducacionalMutation, ModuloEducacionalDetailQuery, SchoolFormLookupsQuery, UpdateModuloEducacionalMutation } from './queries'
import type { AlunoListQuery as AlunoListResult } from '../../gql/graphql'

type Aluno = NonNullable<NonNullable<NonNullable<AlunoListResult['alunos']>['edges'][number]>['node']>
const TRIMESTRES = [1, 2, 3] as const
type Faltas = Record<string, Record<number, string>> // disciplinaId -> trimestre -> count

/** The backend wants the database id ("1") for escola/classe, not the Relay id. */
const idOrNull = (id: string | null | undefined) => (id ? toUuid(id) : null)

export function AttendanceFormPage({ mode }: { mode: 'new' | 'view' | 'edit' }) {
  const { t, i18n } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const queryClient = useQueryClient()
  const readOnly = mode === 'view'
  const detail = useQuery({ queryKey: ['moduloEducacional', id], queryFn: () => gqlRequest(ModuloEducacionalDetailQuery, { id: id! }), enabled: mode !== 'new' && !!id })
  const lookups = useQuery({ queryKey: ['schoolFormLookups'], queryFn: () => gqlRequest(SchoolFormLookupsQuery), staleTime: 300_000 })
  const m = detail.data?.moduloEducacional
  const [aluno, setAluno] = useState<Aluno | null>(null)
  const [term, setTerm] = useState('')
  const q = useDebounced(term)
  const search = useQuery({ queryKey: ['alunos', 'pick', q], queryFn: () => gqlRequest(AlunoListQuery, { first: 8, search: q, ativo: true }), enabled: mode === 'new' && !aluno && q.length >= 2 })
  const [nome, setNome] = useState('')
  const [ano, setAno] = useState(String(new Date().getFullYear()))
  const [obs, setObs] = useState('')
  const [faltas, setFaltas] = useState<Faltas>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!m) return
    setNome(m.nome); setAno(String(m.anoRegisto ?? '')); setObs(m.observacoes ?? '')
    const f: Faltas = {}
    for (const d of m.disciplinas ?? []) { if (!d?.disciplina) continue; (f[d.disciplina.id] ??= {})[d.trimestre ?? 1] = String(d.numeroDeFaltas ?? 0) }
    setFaltas(f)
  }, [m])
  useEffect(() => { if (aluno) setNome(`${aluno.firstName ?? ''} ${aluno.lastName ?? ''}`.trim()) }, [aluno])

  const classes = (lookups.data?.classes?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const allDisc = (lookups.data?.disciplinas?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const classeId = mode === 'new' ? (aluno?.classeQueFrequenta?.id ?? aluno?.classe?.id) : (m?.classeQueFrequenta?.id ?? m?.classe?.id)
  const disciplinas = useMemo(() => {
    if (mode === 'new' && !aluno) return []
    const cl = classes.find((c) => c.id === classeId)
    const assoc = (cl?.disciplinasAssociadas?.edges ?? []).flatMap((e) => (e?.node?.disciplina ? [{ ...e.node.disciplina, limite: e.node.limiteFaltas ?? e.node.quantidadeFaltasAceitaveis ?? e.node.disciplina.quantidadeFaltasAceitaveis }] : []))
    const base = assoc.length ? assoc : allDisc.map((d) => ({ ...d, limite: d.quantidadeFaltasAceitaveis }))
    // keep disciplines already recorded even if the class changed
    const extra = Object.keys(faltas).filter((k) => !base.some((d) => d.id === k)).flatMap((k) => allDisc.filter((d) => d.id === k).map((d) => ({ ...d, limite: d.quantidadeFaltasAceitaveis })))
    return [...base, ...extra]
  }, [classes, allDisc, classeId, faltas, mode, aluno])

  const title = mode === 'new' ? t('school.modules.new') : m?.nome ?? t('school.student')
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.schoolAttendance'), to: '/school-attendance' }, { label: title }])
  const del = useDeleteSchoolRecord('modulo', () => navigate('/school-attendance'))

  const save = useMutation({
    mutationFn: () => {
      const rows = (nivel: string) => disciplinas.filter((d) => d.nivel === nivel).flatMap((d) => TRIMESTRES.flatMap((tr) => {
        const v = faltas[d.id]?.[tr]
        return v === undefined || v === '' ? [] : [{ disciplinaId: d.id, numeroDeFaltas: Number(v), trimestre: tr }]
      }))
      const common = { nome: nome.trim(), anoRegisto: Number(ano), observacoes: obs.trim() || null, disciplinasBasicas: rows('BASICA'), disciplinasAvancadas: rows('AVANCADA') }
      if (mode === 'new') {
        const a = aluno!
        return runAsyncMutation(CreateModuloEducacionalMutation, {
          ...common, alunoId: a.id, idMembroCrianca: a.idMembroCrianca ?? null, nomeEncarregado: a.nomeEncarregado ?? null, dataNascimento: a.dob ?? null,
          idDaCrianca: a.idDaCrianca ?? null, sexo: a.sexo ?? null, escolaId: idOrNull(a.escola?.id), escolaActualId: idOrNull(a.escola?.id),
          escolaridadeActual: a.escolaridadeActual ?? null, classeId: idOrNull(a.classe?.id), classeQueFrequentaId: idOrNull(a.classeQueFrequenta?.id),
          dadosEscolaresCorrectos: !!a.dadosEscolaresCorrectos, idade: ageFrom(a.dob) ?? null,
          informacoesLocalizacao: JSON.stringify({ distrito: a.distrito?.name ?? null, localidade: a.localidade?.name ?? null, pontoReferencia: a.pontoReferencia ?? null, meioResidencia: a.meioResidencia ?? null }),
        }, t('school.modules.createLabel', { name: common.nome }))
      }
      return runAsyncMutation(UpdateModuloEducacionalMutation, { ...common, id: toUuid(m!.id) }, t('school.modules.updateLabel', { name: common.nome }))
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['schoolModules'] })
      await queryClient.invalidateQueries({ queryKey: ['moduloEducacional'] })
      toast(t(mode === 'new' ? 'school.modules.created' : 'school.modules.updated'), 'ok')
      navigate(mode === 'new' ? '/school-attendance' : `/school-attendance/${id}`)
    },
    onError: (e) => toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error'),
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const err: Record<string, string> = {}
    if (mode === 'new' && !aluno) err.aluno = 'validation.required'
    if (!nome.trim()) err.nome = 'validation.required'
    if (!/^\d{4}$/.test(ano)) err.ano = 'validation.required'
    for (const d of disciplinas) for (const tr of TRIMESTRES) { const v = faltas[d.id]?.[tr]; if (v && (!/^\d+$/.test(v))) err[`f-${d.id}-${tr}`] = 'school.invalidNumber' }
    setErrors(err)
    if (Object.keys(err).length === 0) save.mutate()
  }

  if (mode !== 'new' && detail.isLoading) return <Page><Spinner /></Page>
  if (detail.isError) return <Page><ErrorState error={detail.error} onRetry={() => void detail.refetch()} /></Page>
  if (mode !== 'new' && !m) return <Page><Alert kind="warn">{t('school.notFound')}</Alert></Page>

  const info = mode === 'new' ? aluno && {
    escola: aluno.escola?.nome, classe: aluno.classeQueFrequenta?.nome ?? aluno.classe?.nome, encarregado: aluno.nomeEncarregado, dob: aluno.dob, idCrianca: aluno.idDaCrianca, distrito: aluno.distrito?.name, distritoEscola: aluno.escola?.distrito?.name,
  } : m && {
    escola: (m.escolaActual ?? m.escola)?.nome, classe: (m.classeQueFrequenta ?? m.classe)?.nome, encarregado: m.nomeEncarregado, dob: m.dataNascimento, idCrianca: m.idDaCrianca, distrito: m.aluno?.distrito?.name ?? null, distritoEscola: (m.escolaActual ?? m.escola)?.distrito?.name,
  }
  const options = (search.data?.alunos?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const setF = (d: string, tr: number, v: string) => setFaltas((p) => ({ ...p, [d]: { ...p[d], [tr]: v } }))

  return (
    <Page>
      <BackLink to="/school-attendance">{t('nav.schoolAttendance')}</BackLink>
      <PageHeader title={title}
        actions={readOnly && <div className="flex gap-2">
          {can('schoolManage') && <Link to={`/school-attendance/${id}/edit`} className="btn">{t('school.editBtn')}</Link>}
          {can('schoolDelete') && <button type="button" className="btn btn-danger" onClick={() => del.ask(toUuid(m!.id), m!.nome)}>{t('school.deleteBtn')}</button>}
        </div>} />
      <form onSubmit={submit} noValidate>
        <fieldset disabled={readOnly || save.isPending} className="grid gap-5">
          <Card title={t('school.student')}>
            <div className="grid gap-4">
              {mode === 'new' && <Picker<Aluno> label={t('school.student')} required picked={aluno} onPick={setAluno} term={term} setTerm={setTerm} options={options} error={errors.aluno}
                render={(a) => <><b>{`${a.firstName ?? ''} ${a.lastName ?? ''}`}</b> <span className="text-ink-3">· {a.idDaCrianca ?? ''} · {a.escola?.nome ?? ''}</span></>}
                describe={(a) => <><b>{`${a.firstName ?? ''} ${a.lastName ?? ''}`}</b><div className="text-ink-3">{a.idDaCrianca ?? ''}</div></>} />}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('school.modules.name')} required error={errors.nome}><input value={nome} onChange={(e) => { setNome(e.target.value); setErrors((p) => ({ ...p, nome: '' })) }} /></Field>
                <Field label={t('school.modules.year')} required error={errors.ano}><input inputMode="numeric" value={ano} onChange={(e) => setAno(e.target.value)} /></Field>
              </div>
              {info && <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                {([['school.school', info.escola], ['school.grade', info.classe], ['school.students.guardian', info.encarregado], ['school.students.dob', info.dob ? formatDate(info.dob, i18n.language) : null], ['school.students.idCrianca', info.idCrianca], ['school.studentDistrict', info.distrito], ['school.schoolDistrict', info.distritoEscola]] as const)
                  .filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-ink-3">{t(k)}</dt><dd className="font-medium">{v}</dd></div>)}
              </dl>}
            </div>
          </Card>
          <Card title={t('school.modules.absences')} pad={false}>
            {disciplinas.length === 0 ? <p className="p-5 text-sm text-ink-3">{t('school.modules.pickFirst')}</p> : (
              <table className="table">
                <thead><tr><th>{t('school.modules.subject')}</th><th>{t('school.modules.level')}</th>{TRIMESTRES.map((tr) => <th key={tr} className="text-right">{t('school.modules.term', { n: tr })}</th>)}<th className="text-right">{t('school.modules.limit')}</th></tr></thead>
                <tbody>
                  {disciplinas.map((d) => {
                    const total = TRIMESTRES.reduce((s, tr) => s + (Number(faltas[d.id]?.[tr]) || 0), 0)
                    const over = d.limite != null && total > d.limite
                    return (
                      <tr key={d.id}>
                        <td className="font-medium">{d.nome}</td>
                        <td>{t(`school.modules.levels.${d.nivel}`)}</td>
                        {TRIMESTRES.map((tr) => <td key={tr} className="text-right">
                          <input className="w-20 rounded-md border border-line px-2 py-1 text-right" inputMode="numeric" aria-label={`${d.nome} — ${t('school.modules.term', { n: tr })}`}
                            aria-invalid={!!errors[`f-${d.id}-${tr}`]} value={faltas[d.id]?.[tr] ?? ''} onChange={(e) => setF(d.id, tr, e.target.value)} />
                        </td>)}
                        <td className={`num ${over ? 'font-semibold text-danger' : ''}`}>{total} / {d.limite ?? '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </Card>
          <Card title={t('school.modules.notes')}>
            <textarea className="w-full rounded-md border border-line p-3" rows={3} value={obs} onChange={(e) => setObs(e.target.value)} aria-label={t('school.modules.notes')} />
          </Card>
          {!readOnly && <div className="flex justify-end gap-2">
            <Link to={mode === 'new' ? '/school-attendance' : `/school-attendance/${id}`} className="btn">{t('school.cancelBtn')}</Link>
            <button type="submit" className="btn btn-primary">{save.isPending ? t('school.saving') : t('school.saveBtn')}</button>
          </div>}
        </fieldset>
      </form>
      {del.dialog}
    </Page>
  )
}
