import { rangeFromEnum } from './ToolFormParts'
import { useAuth } from '../../auth/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { formatDate, formatDateTime } from '../../ui/format'
import { Alert, BackLink, Card, Page } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { DetailHeader, Tabs } from '../common/DetailParts'
import { SessaoDetailQuery } from './queries'
import { sessionProgress, STEP_KEYS } from './progress'

const TABS = ['summary', 'attendance', 'execution', 'supervision'] as const
type Tab = (typeof TABS)[number]
const ESTADO_BADGE: Record<string, string> = { PRES: 'badge-ok', FALT: 'badge-danger', ENCA: 'badge-warn', MIGR: 'badge-neutral' }

export function SessionDetailPage() {
  const { id = '' } = useParams()
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [params, setParams] = useSearchParams()
  const { can } = useAuth()
  const tab = (TABS.includes(params.get('tab') as Tab) ? params.get('tab') : 'summary') as Tab
  const q = useQuery({ queryKey: ['pepSession', id], queryFn: () => gqlRequest(SessaoDetailQuery, { id }) })
  const s = q.data?.sessaoPep
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.pep') }, { label: t('nav.pepSessions'), to: '/pep/sessions' }, { label: s?.codigoSessao ?? '…' }])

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
                          <td><Link to={`/individuals/${p.familiaId}`} className="font-semibold text-ink no-underline hover:underline">{p.nomeFamilia ?? p.familiaId}</Link></td>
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
              <Card title={t('pep.sessions.tabs.execution')} className="max-w-[640px]">
                <dl className="kv">
                  <dt>{t('pep.sessions.executedOn')}</dt><dd>{formatDateTime(s.execucao.dataExecucao, lang)}</dd>
                  <dt>{t('pep.sessions.trainer')}</dt><dd>{s.execucao.formador?.username ?? '—'}</dd>
                  <dt>{t('pep.sessions.locality')}</dt><dd>{s.execucao.localidade?.name ?? '—'}</dd>
                  <dt>{t('pep.tools.caregivers')}</dt><dd>{rangeFromEnum(s.execucao.numeroCuidadores) ? t(`pep.tools.range.${rangeFromEnum(s.execucao.numeroCuidadores)}`) : '—'}</dd>
                  <dt>{t('pep.sessions.needsReferral')}</dt><dd>{s.execucao.necessitaEncaminhamento ? '✓' : '—'}</dd>
                  <dt>{t('pep.sessions.notes')}</dt><dd>{s.execucao.observacoes || '—'}</dd>
                </dl>
              </Card>
            ) : <Card><EmptyState icon="clock" title={t('pep.sessions.executionEmpty')}>{can('pepExecution') && s.status !== 'CANC' && <Link to={`/pep/sessions/${s.id}/execution`} className="btn btn-primary mt-2">{t('pep.tools.execution.open')}</Link>}</EmptyState></Card>
          )}
          {tab === 'supervision' && (
            supervisoes.length === 0 ? <Card><EmptyState icon="check" title={t('pep.sessions.supervisionEmpty')}>{can('pepSupervision') && s.status !== 'CANC' && <Link to={`/pep/sessions/${s.id}/supervision`} className="btn btn-primary mt-2">{t('pep.tools.supervision.open')}</Link>}</EmptyState></Card> : (
              <div className="flex flex-col gap-4">
                {supervisoes.map((v) => (
                  <Card key={v.id} title={`${formatDate(v.dataSupervisao, lang)} · ${v.supervisor?.username ?? ''}`} className="max-w-[720px]">
                    <dl className="kv">
                      <dt>{t('pep.sessions.strengths')}</dt><dd>{v.feedbackPontosFortes || '—'}</dd>
                      <dt>{t('pep.sessions.challenges')}</dt><dd>{v.feedbackDesafios || '—'}</dd>
                      <dt>{t('pep.sessions.commitment')}</dt><dd>{v.compromissoFormador || '—'}</dd>
                      <dt>{t('pep.sessions.needsReferral')}</dt><dd>{v.necessitaEncaminhamento ? '✓' : '—'}</dd>
                    </dl>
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
