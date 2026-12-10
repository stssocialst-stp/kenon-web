import { Select } from '../../ui/Select'
import { useState, type FormEvent, type ReactNode } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDate } from '../../ui/format'
import { Dialog } from '../../ui/Dialog'
import { Page, PageHeader } from '../../ui/layout'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useListParams } from '../common/useListParams'
import type { PresencaSessaoEstado } from '../../gql/graphql'
import { ExecucoesListQuery, PresencasListQuery, SupervisoesListQuery } from './queries'
import { rangeFromEnum } from './ToolFormParts'

const ESTADOS: PresencaSessaoEstado[] = ['PRES', 'FALT', 'ENCA', 'MIGR']
const ESTADO_BADGE: Record<string, string> = { PRES: 'badge-ok', FALT: 'badge-danger', ENCA: 'badge-warn', MIGR: 'badge-neutral' }

/** Read-only details of one record, as label/value pairs. */
export function ViewDialog({ title, items, onClose, footer }: { title: string; items: [string, ReactNode][]; onClose(): void; footer?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <Dialog title={title} onClose={onClose} actions={<>{footer}<button type="button" className="btn" onClick={onClose}>{t('common.close')}</button></>}>
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {items.map(([k, v]) => (
          <div key={k}><dt className="text-[13px] text-muted">{k}</dt><dd className="mt-0.5 whitespace-pre-line">{v === null || v === undefined || v === '' ? '—' : v}</dd></div>
        ))}
      </dl>
    </Dialog>
  )
}

const yes = (t: (k: string) => string, v: boolean) => (v ? t('common.yes') : t('common.no'))

function ToolList({ titleKey, subtitleKey, count, head, children, list, rows, page, pageSize, total, update, filters }: {
  titleKey: string; subtitleKey: string; count: string; head: string[]; children: ReactNode; list: { isError: boolean; error: unknown; isLoading: boolean; isFetching: boolean; refetch(): unknown }
  rows: unknown[]; page: number; pageSize: number; total: number; update(p: Record<string, string | number | null>): void; filters: ReactNode
}) {
  const { t } = useTranslation()
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.pep') }, { label: t(titleKey) }])
  return (
    <Page>
      <PageHeader title={t(titleKey)} subtitle={t(subtitleKey)} />
      {filters}
      {list.isError && <ErrorState error={list.error as Error} onRetry={() => void list.refetch()} />}
      <ResultsCard total={total} label={count} fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="calendar" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}>
        <table className="table">
          <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}<th><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={head.length + 1} />}
            {children}
          </tbody>
        </table>
      </ResultsCard>
    </Page>
  )
}

const sessionLink = (s: { id: string; codigoSessao: string } | null | undefined, tab: string) =>
  s ? <Link className="font-mono text-[13px]" to={`/pep/sessions/${s.id}?tab=${tab}`}>{s.codigoSessao}</Link> : '—'

/** Ferramenta 2: Registo de Presença das Famílias. */
export function AttendanceListPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { page, pageSize, offset, filters, update } = useListParams(['q', 'estado'] as const, { sort: '' })
  const [search, setSearch] = useState(filters.q)
  const vars = { first: pageSize, offset, search: filters.q || undefined, estado: (filters.estado || undefined) as PresencaSessaoEstado | undefined }
  const list = useQuery({ queryKey: ['pepPresencas', vars], queryFn: () => gqlRequest(PresencasListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.presencasSessao?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.presencasSessao?.totalCount ?? 0
  const [view, setView] = useState<(typeof rows)[number] | null>(null)
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.estado && { key: 'estado', label: t(`pep.sessions.estado.${filters.estado}`), onRemove: () => update({ estado: null }) },
  ].filter((c) => !!c)
  return (
    <>
      <ToolList titleKey="nav.pepAttendance" subtitleKey="pep.toolLists.attendanceSub" count={t('pep.toolLists.count', { count: total })} list={list} rows={rows} page={page} pageSize={pageSize} total={total} update={update}
        head={[t('pep.sessions.session'), t('pep.sessions.date'), t('fields.district'), t('pep.sessions.family'), t('pep.sessions.state'), t('pep.sessions.referralCode')]}
        filters={<FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, estado: null }) }}>
          <SearchField value={search} onChange={setSearch} placeholder={t('pep.toolLists.familySearch')} />
          <label className="field w-44">{t('pep.sessions.state')}
            <Select value={filters.estado} onChange={(e) => update({ estado: e.target.value })}>
              <option value="">{t('common.all')}</option>
              {ESTADOS.map((s) => <option key={s} value={s}>{t(`pep.sessions.estado.${s}`)}</option>)}
            </Select>
          </label>
        </FilterBar>}>
        {rows.map((p) => (
          <tr key={p.id}>
            <td>{sessionLink(p.sessao, 'attendance')}</td>
            <td>{p.sessao ? formatDate(p.sessao.dataSessao, lang) : '—'}</td>
            <td>{p.sessao?.distrito?.name ?? '—'}</td>
            <td><span className="font-semibold">{p.nomeFamilia ?? '—'}</span> <span className="font-mono text-[12px] text-muted">{p.familiaId}</span></td>
            <td><span className={`badge ${ESTADO_BADGE[p.estado]}`}>{t(`pep.sessions.estado.${p.estado}`)}</span></td>
            <td className="font-mono text-[13px]">{p.codigoEncaminhamento ?? '—'}</td>
            <td className="text-right"><button type="button" className="btn btn-sm" onClick={() => setView(p)}>{t('common.viewShort')}</button></td>
          </tr>
        ))}
      </ToolList>
      {view && <ViewDialog title={view.nomeFamilia ?? view.familiaId} onClose={() => setView(null)}
        footer={view.sessao && <Link className="btn" to={`/pep/sessions/${view.sessao.id}?tab=attendance`}>{t('pep.toolLists.openSession')}</Link>}
        items={[
          [t('pep.sessions.session'), view.sessao?.codigoSessao], [t('pep.sessions.date'), view.sessao ? formatDate(view.sessao.dataSessao, lang) : null],
          [t('pep.sessions.family'), `${view.nomeFamilia ?? ''} (${view.familiaId})`], [t('pep.sessions.state'), t(`pep.sessions.estado.${view.estado}`)],
          [t('pep.sessions.referralCode'), view.codigoEncaminhamento], [t('pep.toolLists.referralType'), view.tipoEncaminhamento?.nome],
          [t('pep.sessions.notes'), view.observacoes],
        ]} />}
    </>
  )
}

/** Ferramenta 3: Execução de Sessão. */
export function ExecutionListPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { page, pageSize, offset, filters, update } = useListParams(['ref'] as const, { sort: '' })
  const vars = { first: pageSize, offset, encaminhamento: filters.ref === '1' ? true : undefined }
  const list = useQuery({ queryKey: ['pepExecucoes', vars], queryFn: () => gqlRequest(ExecucoesListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.execucoesSessao?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.execucoesSessao?.totalCount ?? 0
  const [view, setView] = useState<(typeof rows)[number] | null>(null)
  const range = (v: string) => t(`pep.tools.range.${rangeFromEnum(v)}`)
  return (
    <>
      <ToolList titleKey="nav.pepExecution" subtitleKey="pep.toolLists.executionSub" count={t('pep.toolLists.count', { count: total })} list={list} rows={rows} page={page} pageSize={pageSize} total={total} update={update}
        head={[t('pep.sessions.session'), t('pep.sessions.executedOn'), t('fields.district'), t('pep.sessions.trainer'), t('pep.tools.caregivers'), t('pep.sessions.needsReferral')]}
        filters={<FilterBar onSubmit={(e) => e.preventDefault()} chips={filters.ref ? [{ key: 'ref', label: t('pep.sessions.needsReferral'), onRemove: () => update({ ref: null }) }] : []} onClearAll={() => update({ ref: null })}>
          <label className="check h-10"><input type="checkbox" checked={filters.ref === '1'} onChange={(e) => update({ ref: e.target.checked ? '1' : null })} />{t('pep.sessions.needsReferral')}</label>
        </FilterBar>}>
        {rows.map((x) => (
          <tr key={x.id}>
            <td>{sessionLink(x.sessao, 'execution')}</td>
            <td>{formatDate(x.dataExecucao, lang)}</td>
            <td>{x.sessao?.distrito?.name ?? '—'}</td>
            <td>{x.formador?.username ?? '—'}</td>
            <td>{range(x.numeroCuidadores)}</td>
            <td>{yes(t, x.necessitaEncaminhamento)}</td>
            <td className="text-right"><button type="button" className="btn btn-sm" onClick={() => setView(x)}>{t('common.viewShort')}</button></td>
          </tr>
        ))}
      </ToolList>
      {view && <ViewDialog title={view.sessao?.codigoSessao ?? ''} onClose={() => setView(null)}
        footer={view.sessao && <Link className="btn" to={`/pep/sessions/${view.sessao.id}?tab=execution`}>{t('pep.toolLists.openSession')}</Link>}
        items={[
          [t('pep.sessions.executedOn'), formatDate(view.dataExecucao, lang)], [t('fields.district'), view.sessao?.distrito?.name],
          [t('pep.sessions.trainer'), view.formador?.username], [t('pep.sessions.locality'), view.localidade?.name],
          [t('pep.tools.caregivers'), range(view.numeroCuidadores)], [t('pep.sessions.needsReferral'), yes(t, view.necessitaEncaminhamento)],
          [t('pep.sessions.notes'), view.observacoes],
        ]} />}
    </>
  )
}

/** Ferramenta 4: Supervisão de Sessão. */
export function SupervisionListPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { page, pageSize, offset, filters, update } = useListParams(['ref'] as const, { sort: '' })
  const vars = { first: pageSize, offset, encaminhamento: filters.ref === '1' ? true : undefined }
  const list = useQuery({ queryKey: ['pepSupervisoes', vars], queryFn: () => gqlRequest(SupervisoesListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.supervisoesSessao?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.supervisoesSessao?.totalCount ?? 0
  const [view, setView] = useState<(typeof rows)[number] | null>(null)
  const range = (v: string) => t(`pep.tools.range.${rangeFromEnum(v)}`)
  return (
    <>
      <ToolList titleKey="nav.pepSupervision" subtitleKey="pep.toolLists.supervisionSub" count={t('pep.toolLists.count', { count: total })} list={list} rows={rows} page={page} pageSize={pageSize} total={total} update={update}
        head={[t('pep.sessions.session'), t('pep.sessions.date'), t('fields.district'), t('pep.toolLists.supervisor'), t('pep.toolLists.participants'), t('pep.sessions.needsReferral')]}
        filters={<FilterBar onSubmit={(e) => e.preventDefault()} chips={filters.ref ? [{ key: 'ref', label: t('pep.sessions.needsReferral'), onRemove: () => update({ ref: null }) }] : []} onClearAll={() => update({ ref: null })}>
          <label className="check h-10"><input type="checkbox" checked={filters.ref === '1'} onChange={(e) => update({ ref: e.target.checked ? '1' : null })} />{t('pep.sessions.needsReferral')}</label>
        </FilterBar>}>
        {rows.map((x) => (
          <tr key={x.id}>
            <td>{sessionLink(x.sessao, 'supervision')}</td>
            <td>{formatDate(x.dataSupervisao, lang)}</td>
            <td>{x.sessao?.distrito?.name ?? '—'}</td>
            <td>{x.supervisor?.username ?? '—'}</td>
            <td>{range(x.numeroParticipantes)}</td>
            <td>{yes(t, x.necessitaEncaminhamento)}</td>
            <td className="text-right"><button type="button" className="btn btn-sm" onClick={() => setView(x)}>{t('common.viewShort')}</button></td>
          </tr>
        ))}
      </ToolList>
      {view && <ViewDialog title={view.sessao?.codigoSessao ?? ''} onClose={() => setView(null)}
        footer={view.sessao && <Link className="btn" to={`/pep/sessions/${view.sessao.id}?tab=supervision`}>{t('pep.toolLists.openSession')}</Link>}
        items={[
          [t('pep.sessions.date'), formatDate(view.dataSupervisao, lang)], [t('pep.toolLists.supervisor'), view.supervisor?.username],
          [t('pep.toolLists.participants'), range(view.numeroParticipantes)], [t('pep.sessions.needsReferral'), yes(t, view.necessitaEncaminhamento)],
          [t('pep.sessions.strengths'), view.feedbackPontosFortes], [t('pep.sessions.challenges'), view.feedbackDesafios],
          [t('pep.sessions.commitment'), view.compromissoFormador],
        ]} />}
    </>
  )
}
