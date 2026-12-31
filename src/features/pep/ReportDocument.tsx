import { useEffect, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { fetchAllNodes } from '../../api/fetchAll'
import { formatDate, formatNumber } from '../../ui/format'
import { PepUsersQuery } from './queries'
import { AGENDA_KEYS, type EncRow, type TecnicoRow } from './PepJsonParts'
import type { DistrictRow, MeetingRow, SupervisionRow } from './PepForms'

/**
 * Read-only, printable view of a bimonthly report (district, supervision or meeting).
 * Rendered over the page; "Imprimir" prints only the document (see .print-doc rules in global.css).
 */
type Props =
  | { kind: 'district'; row: DistrictRow; onClose(): void }
  | { kind: 'supervision'; row: SupervisionRow; onClose(): void }
  | { kind: 'meetings'; row: MeetingRow; onClose(): void }

const list = <T,>(raw: unknown): T[] => {
  if (raw == null || raw === '') return []
  try { const v = typeof raw === 'string' ? JSON.parse(raw) : raw; return Array.isArray(v) ? v as T[] : [] } catch { return [] }
}
const obj = (raw: unknown): Record<string, unknown> => {
  try { const v = typeof raw === 'string' ? JSON.parse(raw) : raw; return v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {} } catch { return {} }
}

function usePeople() {
  const q = useQuery({ queryKey: ['pepUsers'], queryFn: () => fetchAllNodes(PepUsersQuery, {}, (r) => r.users), staleTime: 300_000 })
  const map = new Map((q.data?.nodes ?? []).map((u) => [u.id, u.iUser ? `${u.iUser.otherNames} ${u.iUser.lastName}` : u.username]))
  return (id: unknown) => map.get(String(id)) ?? String(id ?? '—')
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 break-inside-avoid">
      <h3 className="mb-2 border-b border-line pb-1 text-[13px] font-bold tracking-wide text-ink-2 uppercase">{title}</h3>
      {children}
    </section>
  )
}
const KV = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="grid grid-cols-1 gap-x-8 gap-y-1.5 sm:grid-cols-2 print:grid-cols-2">
    {items.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-dashed border-line py-1"><dt className="text-ink-3">{k}</dt><dd className="m-0 text-right font-semibold">{v ?? '—'}</dd></div>)}
  </dl>
)
const Text = ({ v }: { v?: string | null }) => <p className="m-0 whitespace-pre-wrap">{v?.trim() || '—'}</p>
function Table({ head, rows, num }: { head: string[]; rows: ReactNode[][]; num?: number[] }) {
  const { t } = useTranslation()
  if (!rows.length) return <p className="m-0 text-ink-3">{t('pep.json.none')}</p>
  return (
    <table className="w-full border-collapse text-[13px]">
      <thead><tr>{head.map((h, i) => <th key={h} className={`border border-line bg-surface-2 px-2 py-1 text-left font-semibold ${num?.includes(i) ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={`border border-line px-2 py-1 ${num?.includes(j) ? 'text-right tabular-nums' : ''}`}>{c}</td>)}</tr>)}</tbody>
    </table>
  )
}

export function ReportDocument(p: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const person = usePeople()
  const n = (v: unknown) => (v == null || v === '' ? '—' : formatNumber(Number(v), lang))
  const period = (per: string, y: number) => `${t(`pep.reports.periods.${per}`, { defaultValue: per })} ${y}`

  // Print only the document while it is open.
  useEffect(() => { document.body.classList.add('print-doc'); return () => document.body.classList.remove('print-doc') }, [])
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') p.onClose() }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [p])

  let title = '', subtitle = '', body: ReactNode = null
  if (p.kind === 'district') {
    const r = p.row
    title = t('pep.forms.districtTitle')
    subtitle = `${r.distrito.name} · ${period(r.periodo, r.ano)}`
    const tecs = list<TecnicoRow>(r.dadosTecnicos)
    const encs = list<EncRow>(r.dadosEncaminhamentos)
    body = <>
      <Section title={t('pep.doc.identification')}>
        <KV items={[[t('fields.district'), r.distrito.name], [t('pep.reports.period'), period(r.periodo, r.ano)],
          [t('pep.doc.dates'), r.periodoInicio ? `${formatDate(r.periodoInicio, lang)} – ${formatDate(r.periodoFim, lang)}` : '—'],
          [t('pep.reports.coordinator'), r.coordenadorDistrital?.username ?? '—'], [t('pep.forms.adminTech'), r.tecnicoAdministrativo?.username ?? '—']]} />
      </Section>
      <Section title={t('pep.doc.indicators')}>
        <KV items={[
          [t('pep.forms.f.numeroSessoesConduzidas'), `${n(r.numeroSessoesConduzidas)} / ${n(r.numeroSessoesEsperadas)} (${n(r.percentualSessoes)}%)`],
          [t('pep.forms.f.numeroFamiliasPresentes'), `${n(r.numeroFamiliasPresentes)} / ${n(r.numeroFamiliasEsperadas)} (${n(r.percentualFamilias)}%)`],
          [t('pep.forms.f.numeroLocalidadesAtendidas'), n(r.numeroLocalidadesAtendidas)], [t('pep.forms.f.numeroFamiliasAtendidas'), n(r.numeroFamiliasAtendidas)],
          [t('pep.forms.f.numeroTecnicosFormadores'), n(r.numeroTecnicosFormadores)], [t('pep.forms.f.numeroFamiliasMigraram'), n(r.numeroFamiliasMigraram)],
          [t('pep.forms.f.numeroSessoesPerdidas'), n(r.numeroSessoesPerdidas)],
        ]} />
      </Section>
      <Section title={t('pep.json.tecnicos')}>
        <Table num={[2, 3, 4, 5, 6, 7]} head={['tecnicoFormador', 'modulos', 'sessoesExecutadas', 'sessoesPerdidas', 'familiasPresentes', 'familiasMigraram', 'naoCompareceram2Sessoes', 'naoCompareceram1Sessao'].map((k) => t(`pep.json.f.${k}`))}
          rows={tecs.filter((x) => x.tecnicoFormador?.trim()).map((x) => [x.tecnicoFormador, x.modulos || '—', n(x.sessoesExecutadas), n(x.sessoesPerdidas), n(x.familiasPresentes), n(x.familiasMigraram), n(x.naoCompareceram2Sessoes), n(x.naoCompareceram1Sessao)])} />
      </Section>
      <Section title={t('pep.json.encaminhamentos')}>
        <Table num={[1]} head={[t('pep.referrals.type'), t('pep.json.f.quantidade')]} rows={encs.map((x) => [x.tipo, n(x.quantidade)])} />
      </Section>
      <Section title={t('pep.forms.notes')}><Text v={r.observacoes} /></Section>
    </>
  } else if (p.kind === 'supervision') {
    const r = p.row
    title = t('pep.forms.supervisionTitle')
    subtitle = `${r.distrito?.name ?? ''} · ${period(r.periodo, r.ano)}`
    const sups = list<string>(r.supervisores)
    const avals = list<{ idDoTecnico?: string; pontosPositivos?: string; pontosAprimorar?: string }>(r.avaliacoesTecnicos)
    const passos = list<{ passo: string; nota?: number | null }>(r.sessoesPep)
    const scored = passos.filter((x) => x.nota != null)
    const mods = Object.values(obj(r.modulosDificuldade)) as { description?: string; confirmacao?: boolean }[]
    body = <>
      <Section title={t('pep.doc.identification')}>
        <KV items={[[t('fields.district'), r.distrito?.name ?? '—'], [t('pep.reports.period'), period(r.periodo, r.ano)],
          [t('pep.reports.sessions'), n(r.numeroSessoes)], [t('pep.reports.trainers'), n(r.numeroTecnicosFormadores)]]} />
      </Section>
      <Section title={t('pep.json.supervisores')}><Text v={sups.map(person).join(', ')} /></Section>
      <Section title={t('pep.json.avaliacoes')}>
        <Table head={[t('pep.json.f.tecnico'), t('pep.json.f.pontosPositivos'), t('pep.json.f.pontosAprimorar')]}
          rows={avals.map((a) => [person(a.idDoTecnico), a.pontosPositivos || '—', a.pontosAprimorar || '—'])} />
      </Section>
      <Section title={t('pep.json.passos')}>
        <Table num={[1]} head={[t('pep.doc.step'), t('pep.doc.score')]} rows={passos.map((x) => [x.passo, x.nota == null ? '—' : n(x.nota)])} />
        {scored.length > 0 && <p className="mt-2 mb-0 text-right font-semibold">{t('pep.json.average', { avg: formatNumber(Math.round(scored.reduce((s, x) => s + Number(x.nota), 0) / scored.length * 10) / 10, lang), count: scored.length })}</p>}
      </Section>
      <Section title={t('pep.json.modulos')}>
        <Text v={mods.filter((m) => m.confirmacao).map((m) => m.description).join('\n') || '—'} />
      </Section>
      <Section title={t('pep.forms.notes')}><Text v={r.observacoes} /></Section>
    </>
  } else {
    const r = p.row
    title = t('pep.forms.meetingTitle')
    subtitle = r.dataReuniao ? formatDate(r.dataReuniao, lang) : ''
    const parts = list<string>(r.participantes).map(person)
    const manual = list<string>(r.participantesManuais)
    const agenda = (list<Record<string, boolean>>(r.resumoDaAgenda)[0] ?? {})
    body = <>
      <Section title={t('pep.doc.identification')}>
        <KV items={[[t('pep.reports.meetingDate'), r.dataReuniao ? formatDate(r.dataReuniao, lang) : '—'], [t('pep.reports.time'), String(r.horario ?? '').slice(0, 5) || '—'],
          [t('pep.forms.nationalCoordinator'), r.coordenadorNacional?.username ?? '—'], [t('pep.reports.nextMeeting'), r.dataProximaReuniao ? formatDate(r.dataProximaReuniao, lang) : '—']]} />
      </Section>
      <Section title={t('pep.json.participantes')}><Text v={[...parts, ...manual].join(', ')} /></Section>
      <Section title={t('pep.json.agenda')}>
        <ul className="m-0 grid list-none gap-1 p-0 sm:grid-cols-2 print:grid-cols-2">
          {AGENDA_KEYS.map((k) => <li key={k} className="flex gap-2"><span aria-hidden="true">{agenda[k] ? '☑' : '☐'}</span>{t(`pep.json.ag.${k}`)}</li>)}
        </ul>
      </Section>
      {(['principaisDesafios', 'oportunidadesMelhoria', 'apreciacaoRelatorios', 'planoAcao', 'proximaReuniao'] as const).map((k) => (
        <Section key={k} title={t(`pep.forms.f.${k}`)}><Text v={r[k] as string | null} /></Section>
      ))}
    </>
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/40 p-3 sm:p-8 print:static print:bg-white print:p-0" role="dialog" aria-modal="true" aria-label={title}>
      <div className="mx-auto max-w-[900px]">
        <div className="mb-3 flex justify-end gap-2 print:hidden">
          <button type="button" className="btn" onClick={p.onClose}>{t('common.close')}</button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>{t('pep.doc.print')}</button>
        </div>
        <article id="report-doc" className="rounded-lg bg-white px-8 py-8 shadow-lg print:rounded-none print:px-0 print:py-0 print:shadow-none">
          <header className="flex items-start justify-between gap-6 border-b-2 border-primary pb-4">
            <div>
              <p className="m-0 text-[12px] font-semibold tracking-wide text-ink-3 uppercase">{t('pep.doc.org')}</p>
              <h2 className="m-0 mt-1 text-[22px] leading-tight font-bold">{title}</h2>
              <p className="m-0 mt-1 text-ink-2">{subtitle}</p>
            </div>
            <div className="text-right text-[12px] text-ink-3">
              <p className="m-0 font-bold text-primary">KÉ NON · PEP+</p>
              <p className="m-0">{t('pep.doc.printedOn', { date: formatDate(new Date().toISOString().slice(0, 10), lang) })}</p>
            </div>
          </header>
          {body}
          <footer className="mt-10 grid grid-cols-2 gap-10 text-center text-[12px] text-ink-3 break-inside-avoid">
            <div><div className="mb-1 h-10 border-b border-ink-3" />{t('pep.doc.signPrepared')}</div>
            <div><div className="mb-1 h-10 border-b border-ink-3" />{t('pep.doc.signApproved')}</div>
          </footer>
        </article>
      </div>
    </div>
  )
}
