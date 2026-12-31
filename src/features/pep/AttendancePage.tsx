import { toUuid } from '../common/relayId'
import { toGlobalId } from '../common/relayId'
import { Select } from '../../ui/Select'
import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { toast } from '../../ui/toast'
import { formatDate } from '../../ui/format'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { Alert, BackLink, Page, PageHeader } from '../../ui/layout'
import { SearchField } from '../common/ListParts'
import { RegistrarPresencasBatchMutation, PepLookupsQuery, SessaoDetailQuery, GrupoFamiliarMembrosQuery } from './queries'

const ESTADOS = ['PRES', 'FALT', 'ENCA', 'MIGR'] as const
type Estado = (typeof ESTADOS)[number]
type Mark = { estado: Estado | ''; tipo: string; codigo: string; notes: string }
const EMPTY: Mark = { estado: '', tipo: '', codigo: '', notes: '' }

/**
 * Ferramenta 2. A "família" of PresencaSessao is a free-text id in pep_plus; we use the
 * household head's individual uuid (same as the detail page link), with "Família <apelido>" as name.
 */
export function AttendancePage() {
  const { id = '' } = useParams()
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const session = useQuery({ queryKey: ['pepSession', id], queryFn: () => gqlRequest(SessaoDetailQuery, { id: toGlobalId('SessaoPEPGQLType', id) }) })
  const s = session.data?.sessaoPep
  useBreadcrumbs([{ label: t('nav.pep'), to: '/pep/sessions' }, { label: s?.codigoSessao ?? '…', to: `/pep/sessions/${id}` }, { label: t('pep.attendance.title') }])
  const lookups = useQuery({ queryKey: ['pepLookups'], queryFn: () => gqlRequest(PepLookupsQuery), staleTime: 300_000 })
  const tipos = (lookups.data?.tiposEncaminhamento?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const [q, setQ] = useState('')
  // Families = active members (agregados) of the session's family group.
  const groupCode = s?.grupoFamilia?.codigo
  const families = useQuery({
    queryKey: ['pepGroups', 'members', groupCode, false, q],
    queryFn: () => gqlRequest(GrupoFamiliarMembrosQuery, { codigo: groupCode, ativos: true, search: q || undefined }),
    enabled: !!groupCode,
  })
  const [marks, setMarks] = useState<Record<string, Mark & { name: string }>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)

  const done = new Map((s?.presencas?.edges ?? []).flatMap((e) => (e?.node ? [[e.node.familiaId, e.node] as const] : [])))
  const rows = (families.data?.gruposFamiliares?.edges[0]?.node?.membros?.edges ?? []).flatMap((e) => (e?.node?.agregado ? [e.node.agregado] : []))
  const memberCount = families.data?.gruposFamiliares?.edges[0]?.node?.membros?.totalCount ?? 0
  const selected = Object.entries(marks).filter(([, m]) => m.estado)
  const setMark = (familyId: string, name: string, patch: Partial<Mark>) => {
    setMarks((all) => ({ ...all, [familyId]: { ...EMPTY, ...all[familyId], name, ...patch } }))
    setErrors((e) => { const n = { ...e }; delete n[familyId]; return n })
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setSubmitError(null)
    const e: Record<string, string> = {}
    for (const [fid, m] of selected) if (m.estado === 'ENCA' && !m.tipo) e[fid] = 'pep.attendance.typeRequired'
    setErrors(e)
    if (Object.keys(e).length || !s) return
    setSaving(true)
    try {
      // One call for the whole list: the backend saves every family or none.
      await runAsyncMutation(RegistrarPresencasBatchMutation, {
        sessaoId: s.id,
        presencas: selected.map(([fid, m]) => ({
          familiaId: fid, nomeFamilia: m.name, estado: m.estado,
          tipoEncaminhamentoId: m.estado === 'ENCA' && m.tipo ? toUuid(m.tipo) : null,
          codigoEncaminhamento: m.estado === 'ENCA' ? m.codigo.trim() || null : null,
          observacoes: m.notes.trim() || null,
        })),
      }, t('pep.attendance.batchLabel', { count: selected.length, code: s.codigoSessao }))
      setMarks({})
      await queryClient.invalidateQueries({ queryKey: ['pepSession', id] })
      await queryClient.invalidateQueries({ queryKey: ['pepSessions'] })
      toast(t('pep.attendance.saved', { count: selected.length }), 'ok')
      navigate(`/pep/sessions/${id}?tab=attendance`, { replace: true })
    } catch (err) {
      if (err instanceof MutationFailedError) setSubmitError(err.details.length ? err.details : [err.message])
      else if (err instanceof MutationTimeoutError) setSubmitError([t('errors.stillProcessing')])
      else setSubmitError([(err as Error).message])
      await queryClient.invalidateQueries({ queryKey: ['pepSession', id] })
      setSaving(false)
    }
  }

  if (session.isError) return <Page><ErrorState error={session.error} onRetry={() => void session.refetch()} /></Page>

  return (
    <Page>
      <BackLink to={`/pep/sessions/${id}`}>{s?.codigoSessao ?? t('nav.pepSessions')}</BackLink>
      <PageHeader title={t('pep.attendance.title')}
        subtitle={s ? t('pep.attendance.subtitle', { group: s.grupoFamilia?.nome ?? '—', date: formatDate(s.dataSessao, lang), expected: memberCount || s.numeroFamilias, done: done.size }) : '…'} />
      <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4 pb-24">
        <div className="max-w-md"><SearchField value={q} onChange={setQ} placeholder={t('pep.attendance.search')} /></div>
        <div className="card overflow-x-auto">
          <table className="table">
            <thead><tr><th>{t('pep.sessions.family')}</th><th>{t('pep.sessions.state')}</th><th>{t('pep.attendance.referral')}</th><th>{t('pep.sessions.notes')}</th></tr></thead>
            <tbody>
              {(families.isLoading || session.isLoading) && <SkeletonRows cols={4} />}
              {rows.map((g) => {
                const head = g.head
                // familiaId = the household uuid; older records used the head's uuid.
                const fid = g.uuid ?? g.id
                const name = t('pep.attendance.familyName', { name: head?.lastName ?? g.code })
                const prev = done.get(fid) ?? (head?.uuid ? done.get(head.uuid) : undefined)
                const m = marks[fid] ?? EMPTY
                return (
                  <tr key={g.id}>
                    <td>
                      <span className="font-semibold">{name}</span>
                      <div className="text-[12px] text-ink-3">{g.code} · {head?.firstName} {head?.lastName} · {g.location?.name ?? ''}</div>
                    </td>
                    <td>
                      {prev ? <span className="badge badge-neutral">{t('pep.attendance.already', { state: t(`pep.sessions.estado.${prev.estado}`) })}</span> : (
                        <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-1">
                          {ESTADOS.map((e) => (
                            <button key={e} type="button" role="radio" aria-checked={m.estado === e}
                              className={`btn btn-sm ${m.estado === e ? 'btn-primary' : ''}`}
                              onClick={() => setMark(fid, name, { estado: m.estado === e ? '' : e })}>{t(`pep.sessions.estado.${e}`)}</button>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>
                      {m.estado === 'ENCA' && (
                        <div className="field gap-1">
                          <Select aria-label={t('pep.attendance.type')} value={m.tipo} aria-invalid={!!errors[fid]} onChange={(e) => setMark(fid, name, { tipo: e.target.value })}>
                            <option value="">{t('pep.attendance.type')}…</option>
                            {tipos.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
                          </Select>
                          <input aria-label={t('pep.attendance.code')} placeholder={t('pep.attendance.code')} value={m.codigo} onChange={(e) => setMark(fid, name, { codigo: e.target.value })} />
                          {errors[fid] && <span className="field-error">{t(errors[fid])}</span>}
                        </div>
                      )}
                    </td>
                    <td>{m.estado && <div className="field"><input aria-label={t('pep.sessions.notes')} value={m.notes} onChange={(e) => setMark(fid, name, { notes: e.target.value })} /></div>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!families.isLoading && rows.length === 0 && s && (q || memberCount > 0
            ? <EmptyState icon="people" title={t('common.noResults')}>{t('pep.attendance.noFamilies')}</EmptyState>
            : <div className="p-4"><Alert kind="warn" icon="alert" role="alert"><span>{t('pep.attendance.noGroupFamilies')}{' '}
                {groupCode && <Link to={`/pep/family-groups/${encodeURIComponent(groupCode)}`} className="font-semibold underline">{t('pep.attendance.openGroup')}</Link>}</span></Alert></div>)}
        </div>
        {submitError && <Alert kind="error"><ul>{submitError.map((x) => <li key={x}>{x}</li>)}</ul></Alert>}
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white/95 py-3 backdrop-blur lg:left-sidebar">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-8">
            <span className="text-sm text-muted">{t('pep.attendance.selected', { count: selected.length })}</span>
            <div className="flex gap-2">
              <button type="button" className="btn" onClick={() => navigate(`/pep/sessions/${id}`)}>{t('common.cancel')}</button>
              <button type="submit" className="btn btn-primary" disabled={saving || selected.length === 0}>{saving && <span className="spinner size-4" aria-hidden="true" />}{t('pep.attendance.submit')}</button>
            </div>
          </div>
        </div>
      </form>
    </Page>
  )
}
