import { Select } from '../../ui/Select'
import { ViewOnly } from '../../ui/viewOnly'
import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ConfirmDialog } from '../../ui/Dialog'
import { runAsyncMutation, MutationFailedError } from '../../api/asyncMutation'
import { toast } from '../../ui/toast'
import { toUuid } from '../common/relayId'
import { UpdateEncaminhamentoMutation } from './queries'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDate } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useListParams } from '../common/useListParams'
import type { EncaminhamentoSessaoStatus } from '../../gql/graphql'
import { EncaminhamentoListQuery } from './queries'
import { useAuth } from '../../auth/AuthContext'
import { ReferralDialog, type ReferralRow } from './PepForms'
import { useFamilyNames } from './familyNames'

const FILTERS = ['q', 'status'] as const
const STATUSES: EncaminhamentoSessaoStatus[] = ['PEND', 'PROC', 'CONC', 'CANC']
const BADGE: Record<EncaminhamentoSessaoStatus, string> = { PEND: 'badge-warn', PROC: 'badge-info', CONC: 'badge-ok', CANC: 'badge-neutral' }

export function ReferralsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.pep') }, { label: t('nav.pepReferrals') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: '-dataEncaminhamento' })
  const [search, setSearch] = useState(filters.q)
  const vars = { first: pageSize, offset, search: filters.q || undefined, status: (filters.status || undefined) as EncaminhamentoSessaoStatus | undefined }
  const list = useQuery({ queryKey: ['pepReferrals', vars], queryFn: () => gqlRequest(EncaminhamentoListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.encaminhamentosSessao?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const famName = useFamilyNames(rows)
  const queryClient = useQueryClient()
  // As in the legacy list: a referral is cancelled (status CANC), never deleted.
  const [cancelling, setCancelling] = useState<ReferralRow | null>(null)
  const [busy, setBusy] = useState(false)
  const cancel = async () => {
    if (!cancelling) return
    setBusy(true)
    try {
      await runAsyncMutation(UpdateEncaminhamentoMutation, { id: toUuid(cancelling.id), status: 'CANC', tipoEncaminhamentoId: cancelling.tipoEncaminhamento?.id ? toUuid(cancelling.tipoEncaminhamento.id) : null, tecnicoResponsavelId: cancelling.tecnicoResponsavel?.id ? toUuid(cancelling.tecnicoResponsavel.id) : null, observacoes: cancelling.observacoes ?? null }, t('pep.referrals.cancelLabel', { code: cancelling.codigoEncaminhamento }))
      await queryClient.invalidateQueries({ queryKey: ['pepReferrals'] })
      toast(t('pep.referrals.cancelled'), 'ok'); setCancelling(null)
    } catch (e) { toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error') } finally { setBusy(false) }
  }
  const total = list.data?.encaminhamentosSessao?.totalCount ?? 0
  const { can } = useAuth()
  const canEdit = can('pepAttendance')
  const [editing, setEditing] = useState<ReferralRow | 'new' | null>(null)
  const [viewing, setViewing] = useState<ReferralRow | null>(null)
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.status && { key: 'status', label: `${t('fields.status')}: ${t(`pep.referrals.status.${filters.status}`)}`, onRemove: () => update({ status: null }) },
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader title={t('pep.referrals.title')} subtitle={t('pep.referrals.subtitle')}
        actions={canEdit && <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>{t('pep.forms.referralNew')}</button>} />
      {editing && <ReferralDialog row={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {cancelling && <ConfirmDialog title={t('pep.referrals.cancel')} message={t('pep.referrals.confirmCancel', { code: cancelling.codigoEncaminhamento })} confirmLabel={t('pep.referrals.cancel')} danger busy={busy} onConfirm={() => void cancel()} onCancel={() => setCancelling(null)} />}
      {viewing && <ViewOnly><ReferralDialog row={viewing} onClose={() => setViewing(null)} /></ViewOnly>}
      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, status: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('pep.referrals.searchPlaceholder')} />
        <label className="field w-44">
          {t('fields.status')}
          <Select value={filters.status} onChange={(e) => update({ status: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {STATUSES.map((s) => <option key={s} value={s}>{t(`pep.referrals.status.${s}`)}</option>)}
          </Select>
        </label>
      </FilterBar>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard total={total} label={t('pep.referrals.countLabel', { count: total })} fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="transfer" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}>
        <table className="table">
          <thead><tr><th>{t('pep.referrals.code')}</th><th>{t('pep.referrals.family')}</th><th>{t('pep.referrals.type')}</th><th>{t('pep.referrals.reason')}</th><th>{t('pep.referrals.session')}</th><th>{t('pep.referrals.date')}</th><th>{t('fields.status')}</th><th /></tr></thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={canEdit ? 8 : 7} />}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-[13px]">{r.codigoEncaminhamento}</td>
                <td><Link to={`/individuals/${r.familiaId}`} className="font-semibold text-ink no-underline hover:underline">{famName(r)}</Link></td>
                <td>{r.tipoEncaminhamento?.nome ?? '—'}</td>
                <td className="text-ink-2">{r.descricao}</td>
                <td>{r.sessao ? <Link to={`/pep/sessions/${r.sessao.id}`} className="font-mono text-[13px] text-primary">{r.sessao.codigoSessao}</Link> : '—'}</td>
                <td className="whitespace-nowrap tabular-nums">{formatDate(r.dataEncaminhamento, lang)}</td>
                <td><span className={`badge ${BADGE[r.status]}`}>{t(`pep.referrals.status.${r.status}`)}</span>{r.tecnicoResponsavel && <div className="text-[12px] text-ink-3">{r.tecnicoResponsavel.username}</div>}</td>
                <td className="text-right whitespace-nowrap"><button type="button" className="btn btn-sm" onClick={() => setViewing(r)}>{t('common.viewShort')}</button>{' '}{canEdit && <button type="button" className="btn btn-sm" onClick={() => setEditing(r)}>{t('pep.forms.edit')}</button>}{canEdit && r.status !== 'CANC' && r.status !== 'CONC' && <>{' '}<button type="button" className="btn btn-sm text-danger" onClick={() => setCancelling(r)}>{t('pep.referrals.cancel')}</button></>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResultsCard>
    </Page>
  )
}
