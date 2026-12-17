import { toUuid } from '../common/relayId'
import { toGlobalId } from '../common/relayId'
import { Select } from '../../ui/Select'
import { fetchAllNodes } from '../../api/fetchAll'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { toast } from '../../ui/toast'
import { formatDate } from '../../ui/format'
import { Spinner } from '../../ui/states'
import { ErrorState } from '../../ui/states'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { useLocations } from '../common/locations'
import { CreateExecucaoSessaoMutation, CreateSupervisaoSessaoMutation, PepUsersQuery, SessaoDetailQuery } from './queries'
import { CAREGIVER_RANGES, CheckList, ScoreList, toCheckJson, toScoreJson, type CheckItem, type ScoreItem } from './ToolFormParts'

type Kind = 'execution' | 'supervision'

function useToolBase(kind: Kind) {
  const { id = '' } = useParams()
  const { t } = useTranslation()
  const session = useQuery({ queryKey: ['pepSession', id], queryFn: () => gqlRequest(SessaoDetailQuery, { id: toGlobalId('SessaoPEPGQLType', id) }) })
  const users = useQuery({ queryKey: ['pepUsers'], queryFn: () => fetchAllNodes(PepUsersQuery, {}, (r) => r.users), staleTime: 300_000 })
  const s = session.data?.sessaoPep ?? null
  const villages = useLocations('W', s?.distrito?.uuid ?? null, !!s?.distrito?.uuid)
  useBreadcrumbs([{ label: t('nav.pep'), to: '/pep/sessions' }, { label: s?.codigoSessao ?? '…', to: `/pep/sessions/${id}` }, { label: t(`pep.tools.${kind}.title`) }])
  const userList = users.data?.nodes ?? []
  const userName = (u: (typeof userList)[number]) => (u.iUser ? `${u.iUser.otherNames} ${u.iUser.lastName}` : u.username)
  const byUsername = (name?: string | null) => userList.find((u) => u.username === name)?.id ?? ''
  return { id, session, s, userList, userName, byUsername, villages: villages.data ?? [] }
}

function useSubmit(id: string, kind: Kind) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [submitError, setSubmitError] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)
  const run = async (fn: () => Promise<unknown>) => {
    setSubmitError(null)
    setSaving(true)
    try {
      await fn()
      await queryClient.invalidateQueries({ queryKey: ['pepSession', id] })
      await queryClient.invalidateQueries({ queryKey: ['pepSessions'] })
      toast(t(`pep.tools.${kind}.saved`), 'ok')
      navigate(`/pep/sessions/${id}?tab=${kind}`, { replace: true })
    } catch (err) {
      if (err instanceof MutationFailedError) setSubmitError(err.details.length ? err.details : [err.message])
      else if (err instanceof MutationTimeoutError) setSubmitError([t('errors.stillProcessing')])
      else setSubmitError([(err as Error).message])
      setSaving(false)
    }
  }
  return { run, submitError, saving }
}

function Field({ label, error, hint, required, className, children }: { label: string; error?: string; hint?: ReactNode; required?: boolean; className?: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <label className={cn('field', className)}>
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      {children}
      {error ? <span className="field-error">{t(error)}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

function Shell({ kind, base, children, onSubmit, submitError, saving }: { kind: Kind; base: ReturnType<typeof useToolBase>; children: ReactNode; onSubmit(e: FormEvent): void; submitError: string[] | null; saving: boolean }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { s, session, id } = base
  if (session.isLoading) return <Spinner label={t('common.loading')} />
  if (session.isError) return <Page><ErrorState error={session.error} onRetry={() => void session.refetch()} /></Page>
  if (!s) return <Page><ErrorState error={new Error(t('pep.sessions.notFound'))} /></Page>
  return (
    <Page className="max-w-[980px]!">
      <BackLink to={`/pep/sessions/${id}`}>{s.codigoSessao}</BackLink>
      <PageHeader title={t(`pep.tools.${kind}.title`)} subtitle={[s.grupoFamilia?.nome, s.modulo?.nome, formatDate(s.dataSessao, i18n.language)].filter(Boolean).join(' · ')} />
      <form onSubmit={onSubmit} noValidate className="mt-2 flex flex-col gap-4">
        {children}
        {submitError && <Alert kind="error"><ul>{submitError.map((m) => <li key={m}>{m}</li>)}</ul></Alert>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={() => navigate(`/pep/sessions/${id}`)}>{t('common.cancel')}</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving && <span className="spinner size-4" aria-hidden="true" />}{t(`pep.tools.${kind}.submit`)}</button>
        </div>
      </form>
    </Page>
  )
}

const UserSelect = ({ value, onChange, base, empty }: { value: string; onChange(v: string): void; base: ReturnType<typeof useToolBase>; empty: string }) => (
  <Select value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">{empty}</option>
    {base.userList.map((u) => <option key={u.id} value={u.id}>{base.userName(u)}</option>)}
  </Select>
)

/** Ferramenta 3 — relatório de execução da sessão. */
export function ExecutionPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const base = useToolBase('execution')
  const { s } = base
  const sub = useSubmit(base.id, 'execution')
  const [f, setF] = useState<{ formador: string | null; supervisor: string; localidade: string; cuidadores: string; outras: string; outrosDesafios: string; encaminhamento: boolean; notes: string }>({ formador: null, supervisor: '', localidade: '', cuidadores: '', outras: '', outrosDesafios: '', encaminhamento: false, notes: '' })
  const [praticas, setPraticas] = useState<CheckItem[]>([{ descricao: '', confirmacao: 'Sim' }])
  const [desafios, setDesafios] = useState<CheckItem[]>([])
  const [fortes, setFortes] = useState<ScoreItem[]>([])
  const [atencao, setAtencao] = useState<ScoreItem[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const formador = f.formador ?? base.byUsername(s?.tecnicosFormadores?.[0]?.username ?? user?.username)
  const presentCount = (s?.presencas?.edges ?? []).filter((e) => e?.node?.estado === 'PRES').length

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!formador) errs.formador = 'validation.required'
    if (!f.cuidadores) errs.cuidadores = 'validation.required'
    setErrors(errs)
    if (Object.keys(errs).length || !s) return
    void sub.run(() => runAsyncMutation(CreateExecucaoSessaoMutation, {
      sessaoId: s.id, formadorId: formador, supervisorId: f.supervisor || null, localidadeId: f.localidade || null,
      numeroCuidadores: f.cuidadores, praticasPositivas: toCheckJson(praticas), outrasPraticasPositivas: f.outras.trim() || null,
      desafiosTransmissao: toCheckJson(desafios), outrosDesafios: f.outrosDesafios.trim() || null, necessitaEncaminhamento: f.encaminhamento,
      autoAvaliacaoPontosFortes: toScoreJson(fortes), autoAvaliacaoPontosAtencao: toScoreJson(atencao), observacoes: f.notes.trim() || null,
    }, t('pep.tools.execution.label', { code: s.codigoSessao })))
  }

  return (
    <Shell kind="execution" base={base} onSubmit={submit} submitError={sub.submitError} saving={sub.saving}>
      {s?.execucao && <Alert kind="warn">{t('pep.tools.execution.already')}</Alert>}
      <Card title={`1. ${t('pep.tools.who')}`}>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label={t('pep.plan.trainer')} required error={errors.formador}><UserSelect base={base} value={formador} empty={t('common.select')} onChange={(v) => setF({ ...f, formador: v })} /></Field>
          <Field label={t('pep.tools.supervisor')}><UserSelect base={base} value={f.supervisor} empty={t('pep.tools.none')} onChange={(v) => setF({ ...f, supervisor: v })} /></Field>
          <Field label={t('pep.sessions.locality')}>
            <Select value={f.localidade} onChange={(e) => setF({ ...f, localidade: e.target.value })}>
              <option value="">{s?.grupoFamilia?.localidade?.name ?? t('common.select')}</option>
              {base.villages.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </Select>
          </Field>
          <Field label={t('pep.tools.caregivers')} required error={errors.cuidadores} hint={t('pep.tools.caregiversHint', { count: presentCount })}>
            <Select value={f.cuidadores} onChange={(e) => setF({ ...f, cuidadores: e.target.value })}>
              <option value="">{t('common.select')}</option>
              {CAREGIVER_RANGES.map((r) => <option key={r} value={r}>{t(`pep.tools.range.${r}`)}</option>)}
            </Select>
          </Field>
        </div>
      </Card>
      <Card title={`2. ${t('pep.tools.practices')}`}>
        <div className="flex flex-col gap-5">
          <CheckList label={t('pep.tools.positive')} items={praticas} onChange={setPraticas} />
          <Field label={t('pep.tools.otherPositive')}><textarea rows={2} value={f.outras} onChange={(e) => setF({ ...f, outras: e.target.value })} /></Field>
          <CheckList label={t('pep.tools.challenges')} items={desafios} onChange={setDesafios} />
          <Field label={t('pep.tools.otherChallenges')}><textarea rows={2} value={f.outrosDesafios} onChange={(e) => setF({ ...f, outrosDesafios: e.target.value })} /></Field>
          <label className="check"><input type="checkbox" checked={f.encaminhamento} onChange={(e) => setF({ ...f, encaminhamento: e.target.checked })} />{t('pep.sessions.needsReferral')}</label>
        </div>
      </Card>
      <Card title={`3. ${t('pep.tools.selfAssessment')}`}>
        <div className="flex flex-col gap-5">
          <ScoreList label={t('pep.tools.strengths')} items={fortes} onChange={setFortes} />
          <ScoreList label={t('pep.tools.attention')} items={atencao} onChange={setAtencao} />
          <Field label={t('pep.sessions.notes')}><textarea rows={3} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
        </div>
      </Card>
    </Shell>
  )
}

/** Ferramenta 4 — supervisão da sessão pelo coordenador. */
export function SupervisionPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const base = useToolBase('supervision')
  const { s } = base
  const sub = useSubmit(base.id, 'supervision')
  const today = new Date().toISOString().slice(0, 10)
  const [f, setF] = useState<{ supervisor: string | null; formador: string | null; date: string; prevDate: string; groupId: string | null; participantes: string; encaminhamento: boolean; strengths: string; challenges: string; commitment: string; notes: string }>(
    { supervisor: null, formador: null, date: today, prevDate: '', groupId: null, participantes: '', encaminhamento: false, strengths: '', challenges: '', commitment: '', notes: '' })
  const [estrategias, setEstrategias] = useState<CheckItem[]>([{ descricao: '', confirmacao: 'Sim' }])
  const [desafios, setDesafios] = useState<CheckItem[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const supervisor = f.supervisor ?? base.byUsername(user?.username)
  const formador = f.formador ?? base.byUsername(s?.execucao?.formador?.username ?? s?.tecnicosFormadores?.[0]?.username)
  const groupCode = f.groupId ?? s?.grupoFamilia?.codigo ?? ''

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!supervisor) errs.supervisor = 'validation.required'
    if (!formador) errs.formador = 'validation.required'
    if (!f.date) errs.date = 'validation.required'
    else if (s && f.date < s.dataSessao) errs.date = 'pep.tools.supervision.beforeSession'
    if (!groupCode.trim()) errs.group = 'validation.required'
    if (!f.strengths.trim()) errs.strengths = 'validation.required'
    setErrors(errs)
    if (Object.keys(errs).length || !s) return
    void sub.run(() => runAsyncMutation(CreateSupervisaoSessaoMutation, {
      sessaoId: s.id, supervisorId: supervisor, formadorId: formador, grupoId: s.grupoFamilia?.id ? toUuid(s.grupoFamilia.id) : null,
      dataSupervisao: f.date, dataModuloAnterior: f.prevDate || null, identificadorGrupo: groupCode.trim(),
      numeroParticipantes: f.participantes || null, praticasPositivasEstrategias: toCheckJson(estrategias), desafiosTransmissao: toCheckJson(desafios),
      necessitaEncaminhamento: f.encaminhamento, feedbackPontosFortes: f.strengths.trim(), feedbackDesafios: f.challenges.trim() || null,
      compromissoFormador: f.commitment.trim() || null, observacoes: f.notes.trim() || null,
    }, t('pep.tools.supervision.label', { code: s.codigoSessao })))
  }

  return (
    <Shell kind="supervision" base={base} onSubmit={submit} submitError={sub.submitError} saving={sub.saving}>
      {s && !s.execucao && <Alert kind="warn">{t('pep.tools.supervision.notExecuted')}</Alert>}
      <Card title={`1. ${t('pep.tools.who')}`}>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label={t('pep.tools.supervisor')} required error={errors.supervisor}><UserSelect base={base} value={supervisor} empty={t('common.select')} onChange={(v) => setF({ ...f, supervisor: v })} /></Field>
          <Field label={t('pep.plan.trainer')} required error={errors.formador}><UserSelect base={base} value={formador} empty={t('common.select')} onChange={(v) => setF({ ...f, formador: v })} /></Field>
          <Field label={t('pep.tools.groupId')} required error={errors.group}><input className="font-mono" value={groupCode} onChange={(e) => setF({ ...f, groupId: e.target.value })} /></Field>
          <Field label={t('pep.tools.supervision.date')} required error={errors.date}><input type="date" value={f.date} max={today} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          <Field label={t('pep.tools.supervision.prevDate')}><input type="date" value={f.prevDate} onChange={(e) => setF({ ...f, prevDate: e.target.value })} /></Field>
          <Field label={t('pep.tools.participants')}>
            <Select value={f.participantes} onChange={(e) => setF({ ...f, participantes: e.target.value })}>
              <option value="">{t('common.select')}</option>
              {CAREGIVER_RANGES.map((r) => <option key={r} value={r}>{t(`pep.tools.range.${r}`)}</option>)}
            </Select>
          </Field>
        </div>
      </Card>
      <Card title={`2. ${t('pep.tools.observation')}`}>
        <div className="flex flex-col gap-5">
          <CheckList label={t('pep.tools.strategies')} items={estrategias} onChange={setEstrategias} />
          <CheckList label={t('pep.tools.challenges')} items={desafios} onChange={setDesafios} />
          <label className="check"><input type="checkbox" checked={f.encaminhamento} onChange={(e) => setF({ ...f, encaminhamento: e.target.checked })} />{t('pep.sessions.needsReferral')}</label>
        </div>
      </Card>
      <Card title={`3. ${t('pep.tools.feedback')}`}>
        <div className="grid gap-4">
          <Field label={t('pep.sessions.strengths')} required error={errors.strengths}><textarea rows={3} value={f.strengths} onChange={(e) => setF({ ...f, strengths: e.target.value })} /></Field>
          <Field label={t('pep.sessions.challenges')}><textarea rows={3} value={f.challenges} onChange={(e) => setF({ ...f, challenges: e.target.value })} /></Field>
          <Field label={t('pep.tools.commitment')}><textarea rows={2} value={f.commitment} onChange={(e) => setF({ ...f, commitment: e.target.value })} /></Field>
          <Field label={t('pep.sessions.notes')}><textarea rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
        </div>
      </Card>
    </Shell>
  )
}
