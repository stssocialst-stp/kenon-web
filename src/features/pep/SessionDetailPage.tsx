import { toGlobalId, toUuid } from '../common/relayId'
import { decodeId } from '../common/locations'
import { Select } from '../../ui/Select'
import { rangeFromEnum } from './ToolFormParts'
import { useAuth } from '../../auth/AuthContext'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { runAsyncMutation } from '../../api/asyncMutation'
import { ConfirmDialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { SaveDialog } from '../settings/EducationPages'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { formatDate, formatDateTime } from '../../ui/format'
import { Alert, BackLink, Card, Page } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { DetailHeader, Tabs } from '../common/DetailParts'
import { DeleteSessaoPepMutation, SessaoDetailQuery, UpdateSessaoPepMutation } from './queries'
import { sessionProgress, STEP_KEYS } from './progress'
import { useFamilyNames } from './familyNames'
import { ExecutionAnswers, SupervisionAnswers } from './AnswerSections'

const TABS = ['summary', 'attendance', 'execution', 'supervision'] as const
type Tab = (typeof TABS)[number]
const ESTADO_BADGE: Record<string, string> = { PRES: 'badge-ok', FALT: 'badge-danger', ENCA: 'badge-warn', MIGR: 'badge-neutral' }

type Sessao = { uuid?: string | null; id: string; codigoSessao: string; dataSessao: string; horaSessao?: unknown; zona?: string | null; numeroFamilias: number; tempoDeslocamento?: number | null; temSupervisao: boolean; status: string; feedbackDocumentacao?: string | null; observacoes?: string | null; dataPlanejamento?: string | null; mesModuloAnterior?: string | null; distrito?: { id: string } | null; modulo?: { id: string } | null; grupoFamilia?: { id: string } | null; coordenadorDistrital?: { id: string } | null; tecnicoSocial?: { id: string } | null; tecnicosFormadores?: ({ id: string } | null)[] | null }
const DAYS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB']

function SessaoDialog({ s, onClose }: { s: Sessao; onClose(): void }) {
  const { t } = useTranslation()
  const [f, setF] = useState({ dataSessao: s.dataSessao, horaSessao: String(s.horaSessao ?? '').slice(0, 5), zona: s.zona ?? '', numeroFamilias: String(s.numeroFamilias ?? ''), tempoDeslocamento: s.tempoDeslocamento != null ? String(s.tempoDeslocamento) : '', temSupervisao: s.temSupervisao, status: s.status, feedbackDocumentacao: s.feedbackDocumentacao ?? '', observacoes: s.observacoes ?? '' })
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const input = {
    // pep_plus looks sessions and groups up by their integer id: the Relay id decodes to it, the uuid does not.
    id: toUuid(s.id), dataSessao: f.dataSessao, diaSemana: DAYS[new Date(f.dataSessao + 'T00:00:00').getDay()], horaSessao: f.horaSessao ? `${f.horaSessao}:00` : null,
    zona: f.zona || null, numeroFamilias: f.numeroFamilias ? Number(f.numeroFamilias) : null, tempoDeslocamento: f.tempoDeslocamento ? Number(f.tempoDeslocamento) : null,
    temSupervisao: f.temSupervisao, status: f.status,
    // pep_plus validates the whole session on update, so resend the planning fields the dialog does not edit.
    dataPlanejamento: s.dataPlanejamento ?? null, mesModuloAnterior: s.mesModuloAnterior ?? null,
    distritoId: s.distrito?.id ?? null, moduloId: s.modulo ? String(decodeId(s.modulo.id) ?? s.modulo.id) : null,
    grupoFamiliaId: s.grupoFamilia?.id ?? null, coordenadorDistritalId: s.coordenadorDistrital?.id ?? null,
    tecnicoSocialId: s.tecnicoSocial?.id ?? null, tecnicosFormadoresIds: s.tecnicosFormadores?.flatMap((u) => (u ? [u.id] : [])) ?? [], feedbackDocumentacao: f.feedbackDocumentacao || null, observacoes: f.observacoes || null,
  }
  return (
    <SaveDialog wide title={s.codigoSessao} queryKey="pepSession" extraKeys={['pepSessions']} name={s.codigoSessao} onClose={onClose}
      validate={() => (!f.dataSessao ? t('pep.forms.required') : [f.numeroFamilias, f.tempoDeslocamento].some((v) => v && !/^\d+$/.test(v)) ? t('benefitPlans.form.positive') : undefined)}
      save={() => runAsyncMutation(UpdateSessaoPepMutation, input, s.codigoSessao)}>
      <label className="field"><span>{t('pep.sessionForm.date')} *</span><input type="date" value={f.dataSessao} onChange={set('dataSessao')} /></label>
      <label className="field"><span>{t('pep.sessionForm.time')}</span><input type="time" value={f.horaSessao} onChange={set('horaSessao')} /></label>
      <label className="field"><span>{t('pep.sessionForm.zone')}</span><input value={f.zona} placeholder={t('pep.plan.zonePlaceholder')} onChange={set('zona')} /></label>
      <label className="field"><span>{t('fields.status')}</span>
        <Select value={f.status} onChange={set('status')}>{['PLAN', 'EXEC', 'CANC'].map((k) => <option key={k} value={k}>{t(`pep.sessions.status.${k}`)}</option>)}</Select>
      </label>
      <label className="field"><span>{t('pep.groups.families')}</span><input inputMode="numeric" value={f.numeroFamilias} onChange={set('numeroFamilias')} /></label>
      <label className="field"><span>{t('pep.sessionForm.travel')}</span><input inputMode="numeric" value={f.tempoDeslocamento} onChange={set('tempoDeslocamento')} /></label>
      <label className="check sm:col-span-2"><input type="checkbox" checked={f.temSupervisao} onChange={(e) => setF({ ...f, temSupervisao: e.target.checked })} />{t('pep.sessionForm.supervision')}</label>
      <label className="field sm:col-span-2"><span>{t('pep.sessionForm.feedback')}</span><textarea rows={2} value={f.feedbackDocumentacao} onChange={set('feedbackDocumentacao')} /></label>
      <label className="field sm:col-span-2"><span>{t('pep.sessionForm.notes')}</span><textarea rows={2} value={f.observacoes} onChange={set('observacoes')} /></label>
    </SaveDialog>
  )
}

export function SessionDetailPage() {
  const { id = '' } = useParams()
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [params, setParams] = useSearchParams()
  const { can } = useAuth()
  const tab = (TABS.includes(params.get('tab') as Tab) ? params.get('tab') : 'summary') as Tab
  const q = useQuery({ queryKey: ['pepSession', id], queryFn: () => gqlRequest(SessaoDetailQuery, { id: toGlobalId('SessaoPEPGQLType', id) }) })
  const s = q.data?.sessaoPep
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const navigate = useNavigate()
  const qc = useQueryClient()
  const del = useMutation({
    mutationFn: () => runAsyncMutation(DeleteSessaoPepMutation, { id: toUuid(s!.id) }, s!.codigoSessao),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['pepSessions'] }); toast(t('pep.sessionForm.deleted'), 'ok'); navigate('/pep/sessions', { replace: true }) },
    onError: (e) => toast((e as Error).message, 'error'),
  })
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.pep') }, { label: t('nav.pepSessions'), to: '/pep/sessions' }, { label: s?.codigoSessao ?? '…' }])

  const famName = useFamilyNames((q.data?.sessaoPep?.presencas?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])))
  if (q.isLoading) return <Spinner label={t('common.loading')} />
  if (q.isError) return <Page><ErrorState error={q.error} onRetry={() => void q.refetch()} /></Page>
  if (!s) return <Page><EmptyState icon="calendar" title={t('pep.sessions.notFound')}><Link to="/pep/sessions">{t('pep.sessions.backToList')}</Link></EmptyState></Page>

  const presencas = (s.presencas?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const supervisoes = (s.supervisoes?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const pr = sessionProgress({ ...s, supervisoes: { totalCount: supervisoes.length } })
  const present = presencas.filter((p) => p.estado === 'PRES').length
  const setTab = (k: Tab) => setParams((prev) => { const n = new URLSearchParams(prev); if (k === 'summary') n.delete('tab'); else n.set('tab', k); return n }, { replace: true })
  const weekday = new Date(s.dataSessao + 'T00:00:00').toLocaleDateString(lang, { weekday: 'long' })

  return (
    <>
      <DetailHeader tabs={<Tabs<Tab> label={t('pep.sessions.session')} active={tab} onChange={setTab} tabs={TABS.map((k) => ({ key: k, label: t(`pep.sessions.tabs.${k}`) }))} />}>
        <BackLink to="/pep/sessions">{t('nav.pepSessions')}</BackLink>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-[24px] leading-[34px] font-bold">{s.codigoSessao}</h1>
          <span className={`badge ${s.status === 'EXEC' ? 'badge-ok' : s.status === 'CANC' ? 'badge-neutral' : 'badge-info'}`}>{t(`pep.sessions.status.${s.status}`)}</span>
          {can('pepSessionUpdate') && <div className="ml-auto flex gap-2">
            <button type="button" className="btn" onClick={() => setDialog('edit')}>{t('pep.forms.edit')}</button>
            <button type="button" className="btn btn-danger" onClick={() => setDialog('delete')}>{t('settings.cat.delete')}</button>
          </div>}
        </div>
        <p className="mt-1 text-sm text-muted">{[s.modulo?.nome, s.distrito?.name, `${formatDate(s.dataSessao, lang)} ${String(s.horaSessao ?? '').slice(0, 5)}`].filter(Boolean).join(' · ')}</p>
        <ol className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
          {STEP_KEYS.map((k, i) => (
            <li key={k} className="flex items-center gap-2 text-sm">
              <span aria-hidden="true" className={cn('size-2.5 rounded-full', pr.steps[i] ? 'bg-primary' : 'border-2 border-line-strong')} />
              <span className={pr.steps[i] ? 'font-semibold' : 'text-muted'}>{t(`pep.sessions.steps.${k}`)}</span>
            </li>
          ))}
        </ol>
      </DetailHeader>
      {dialog === 'edit' && <SessaoDialog s={s} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <ConfirmDialog danger title={t('pep.sessionForm.deleteTitle', { code: s.codigoSessao })} message={t('pep.sessionForm.deleteMsg')} confirmLabel={t('settings.cat.delete')} busy={del.isPending} onConfirm={() => del.mutate()} onCancel={() => setDialog(null)} />}
      <Page>
        {pr.next && (
          <Alert kind="info">
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span>{t(`pep.sessions.next.${pr.next}`)}{pr.hint && ` · ${t(`pep.sessions.nextHint.${pr.hint}`)}`}.</span>
              {pr.next === 'attendance' && can('pepAttendance') && <Link to={`/pep/sessions/${s.id}/attendance`} className="btn btn-sm btn-primary">{t('pep.attendance.open')}</Link>}
              {pr.next === 'execution' && can('pepExecution') && <Link to={`/pep/sessions/${s.id}/execution`} className="btn btn-sm btn-primary">{t('pep.tools.execution.open')}</Link>}
              {pr.next === 'supervision' && can('pepSupervision') && <Link to={`/pep/sessions/${s.id}/supervision`} className="btn btn-sm btn-primary">{t('pep.tools.supervision.open')}</Link>}
            </span>
          </Alert>
        )}
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'summary' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card title={t('pep.sessions.details')}>
                <dl className="kv">
                  <dt>{t('pep.sessions.module')}</dt><dd>{s.modulo ? `${s.modulo.codigo} · ${s.modulo.nome}` : '—'}</dd>
                  <dt>{t('fields.district')}</dt><dd>{s.distrito?.name ?? '—'}</dd>
                  <dt>{t('pep.sessions.group')}</dt><dd>{s.grupoFamilia ? `${s.grupoFamilia.nome}${s.grupoFamilia.localidade ? ` (${s.grupoFamilia.localidade.name})` : ''}` : '—'}</dd>
                  <dt>{t('pep.sessions.date')}</dt><dd>{formatDate(s.dataSessao, lang)} · <span className="capitalize">{weekday}</span></dd>
                  <dt>{t('pep.sessions.time')}</dt><dd>{String(s.horaSessao ?? '').slice(0, 5)}</dd>
                  <dt>{t('pep.sessions.zone')}</dt><dd>{s.zona}</dd>
                  <dt>{t('pep.sessions.families')}</dt><dd>{s.numeroFamilias}</dd>
                  {s.tempoDeslocamento != null && <><dt>{t('pep.sessions.travel')}</dt><dd>{t('pep.sessions.minutes', { n: s.tempoDeslocamento })}</dd></>}
                  <dt>{t('pep.sessions.supervised')}</dt><dd>{s.temSupervisao ? '✓' : '—'}</dd>
                </dl>
              </Card>
              <Card title={t('pep.sessions.trainers')}>
                <dl className="kv">
                  <dt>{t('pep.sessions.coordinator')}</dt><dd>{s.coordenadorDistrital?.username ?? '—'}</dd>
                  <dt>{t('pep.sessions.socialWorker')}</dt><dd>{s.tecnicoSocial?.username ?? '—'}</dd>
                  <dt>{t('pep.sessions.trainers')}</dt><dd>{(s.tecnicosFormadores ?? []).map((u) => u?.username).filter(Boolean).join(', ') || '—'}</dd>
                  <dt>{t('pep.sessions.planningDate')}</dt><dd>{formatDate(s.dataPlanejamento, lang)}</dd>
                  {s.mesModuloAnterior && <><dt>{t('pep.sessions.previousModule')}</dt><dd>{s.mesModuloAnterior}</dd></>}
                  <dt>{t('pep.sessions.documentation')}</dt><dd>{s.feedbackDocumentacao || '—'}</dd>
                  {s.observacoes && <><dt>{t('pep.sessions.notes')}</dt><dd>{s.observacoes}</dd></>}
                </dl>
              </Card>
            </div>
          )}
          {tab === 'attendance' && (
            <section className="card overflow-hidden">
              {presencas.length === 0 ? <EmptyState icon="people" title={t('pep.sessions.attendanceEmpty')}>{can('pepAttendance') && s.status !== 'CANC' && <Link to={`/pep/sessions/${s.id}/attendance`} className="btn btn-primary mt-2">{t('pep.attendance.open')}</Link>}</EmptyState> : <>
                <p className="flex items-center justify-between border-b border-line px-4 py-3 text-sm">{t('pep.sessions.attendanceSummary', { present, total: presencas.length })}{can('pepAttendance') && s.status !== 'CANC' && presencas.length < s.numeroFamilias && <Link to={`/pep/sessions/${s.id}/attendance`} className="btn btn-sm">{t('pep.attendance.open')}</Link>}</p>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead><tr><th>{t('pep.sessions.family')}</th><th>{t('pep.sessions.state')}</th><th>{t('pep.sessions.referralCode')}</th><th>{t('pep.sessions.notes')}</th></tr></thead>
                    <tbody>
                      {presencas.map((p) => (
                        <tr key={p.id}>
                          <td><Link to={`/individuals/${p.familiaId}`} className="font-semibold text-ink no-underline hover:underline">{famName(p)}</Link></td>
                          <td><span className={`badge ${ESTADO_BADGE[p.estado] ?? 'badge-neutral'}`}>{t(`pep.sessions.estado.${p.estado}`)}</span></td>
                          <td className="font-mono text-[13px]">{p.codigoEncaminhamento ?? '—'}{p.tipoEncaminhamento && <span className="ml-1 font-sans text-muted">· {p.tipoEncaminhamento.nome}</span>}</td>
                          <td className="text-muted">{p.observacoes ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>}
            </section>
          )}
          {tab === 'execution' && (
            s.execucao ? (
              <Card title={t('pep.sessions.tabs.execution')} className="max-w-[860px]">
                <dl className="kv">
                  <dt>{t('pep.sessions.executedOn')}</dt><dd>{formatDateTime(s.execucao.dataExecucao, lang)}</dd>
                  <dt>{t('pep.sessions.trainer')}</dt><dd>{s.execucao.formador?.username ?? '—'}</dd>
                  <dt>{t('pep.sessions.locality')}</dt><dd>{s.execucao.localidade?.name ?? '—'}</dd>
                  <dt>{t('pep.tools.caregivers')}</dt><dd>{rangeFromEnum(s.execucao.numeroCuidadores) ? t(`pep.tools.range.${rangeFromEnum(s.execucao.numeroCuidadores)}`) : '—'}</dd>
                  <dt>{t('pep.sessions.needsReferral')}</dt><dd>{s.execucao.necessitaEncaminhamento ? '✓' : '—'}</dd>
                  <dt>{t('pep.toolLists.supervisor')}</dt><dd>{s.execucao.supervisor?.username ?? '—'}</dd>
                  <dt>{t('pep.sessions.notes')}</dt><dd>{s.execucao.observacoes || '—'}</dd>
                </dl>
                <ExecutionAnswers e={s.execucao} />
              </Card>
            ) : <Card><EmptyState icon="clock" title={t('pep.sessions.executionEmpty')}>{can('pepExecution') && s.status !== 'CANC' && <Link to={`/pep/sessions/${s.id}/execution`} className="btn btn-primary mt-2">{t('pep.tools.execution.open')}</Link>}</EmptyState></Card>
          )}
          {tab === 'supervision' && (
            supervisoes.length === 0 ? <Card><EmptyState icon="check" title={t('pep.sessions.supervisionEmpty')}>{can('pepSupervision') && s.status !== 'CANC' && <Link to={`/pep/sessions/${s.id}/supervision`} className="btn btn-primary mt-2">{t('pep.tools.supervision.open')}</Link>}</EmptyState></Card> : (
              <div className="flex flex-col gap-4">
                {supervisoes.map((v) => (
                  <Card key={v.id} title={`${formatDate(v.dataSupervisao, lang)} · ${v.supervisor?.username ?? ''}`} className="max-w-[860px]">
                    <dl className="kv">
                      <dt>{t('pep.sessions.strengths')}</dt><dd>{v.feedbackPontosFortes || '—'}</dd>
                      <dt>{t('pep.sessions.challenges')}</dt><dd>{v.feedbackDesafios || '—'}</dd>
                      <dt>{t('pep.sessions.commitment')}</dt><dd>{v.compromissoFormador || '—'}</dd>
                      <dt>{t('pep.sessions.needsReferral')}</dt><dd>{v.necessitaEncaminhamento ? '✓' : '—'}</dd>
                      <dt>{t('pep.sessions.trainer')}</dt><dd>{v.formador?.username ?? '—'}</dd>
                      <dt>{t('pep.sessions.locality')}</dt><dd>{v.localidade?.name ?? '—'}</dd>
                      <dt>{t('pep.tools.groupId')}</dt><dd>{v.identificadorGrupo || '—'}</dd>
                      <dt>{t('pep.tools.supervision.prevDate')}</dt><dd>{v.dataModuloAnterior ? formatDate(v.dataModuloAnterior, lang) : '—'}</dd>
                      <dt>{t('pep.sessions.notes')}</dt><dd>{v.observacoes || '—'}</dd>
                    </dl>
                    <SupervisionAnswers v={v} />
                  </Card>
                ))}
              </div>
            )
          )}
        </div>
      </Page>
    </>
  )
}
