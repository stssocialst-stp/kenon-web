import { Select } from '../../ui/Select'
import { ViewOnly } from '../../ui/viewOnly'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatNumber } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useLocations } from '../common/locations'
import { useListParams } from '../common/useListParams'
import { CreateGrupoFamiliarMutation, DeleteGrupoFamiliarMutation, GrupoFamiliarListQuery, UpdateGrupoFamiliarMutation } from './queries'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/AuthContext'
import { runAsyncMutation } from '../../api/asyncMutation'
import { ConfirmDialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { toUuid } from '../common/relayId'
import { SaveDialog } from '../settings/EducationPages'

type Grupo = { id: string; uuid?: string | null; codigo: string; nome: string; numeroFamilias?: number | null; ativo: boolean; distrito?: { id: string } | null; localidade?: { id: string } | null }

function GrupoDialog({ row, onClose }: { row: Grupo | null; onClose(): void }) {
  const { t } = useTranslation()
  const districts = useLocations('D')
  const [nome, setNome] = useState(row?.nome ?? '')
  const [distrito, setDistrito] = useState(row?.distrito?.id ?? '')
  const [localidade, setLocalidade] = useState(row?.localidade?.id ?? '')
  const [familias, setFamilias] = useState(row?.numeroFamilias != null ? String(row.numeroFamilias) : '')
  const [ativo, setAtivo] = useState(row?.ativo ?? true)
  const dUuid = districts.data?.find((d) => d.id === distrito)?.uuid
  const locs = useLocations('W', dUuid, !!dUuid)
  const input = { nome: nome.trim(), distritoId: distrito, localidadeId: localidade || null, numeroFamilias: familias ? Number(familias) : null, ativo }
  return (
    <SaveDialog title={row ? row.codigo : t('pep.groups.new')} queryKey="pepGroups" name={input.nome} onClose={onClose}
      validate={() => (!input.nome || !distrito ? t('pep.forms.required') : familias && !/^\d+$/.test(familias) ? t('benefitPlans.form.positive') : undefined)}
      save={() => row ? runAsyncMutation(UpdateGrupoFamiliarMutation, { id: toUuid(row.uuid ?? row.id), ...input }, input.nome) : runAsyncMutation(CreateGrupoFamiliarMutation, input, input.nome)}>
      <label className="field sm:col-span-2"><span>{t('pep.groups.name')} *</span><input value={nome} onChange={(e) => setNome(e.target.value)} /></label>
      <label className="field"><span>{t('fields.district')} *</span>
        <Select value={distrito} onChange={(e) => { setDistrito(e.target.value); setLocalidade('') }}>
          <option value="">{t('common.select')}</option>
          {districts.data?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
      </label>
      <label className="field"><span>{t('pep.groups.locality')}</span>
        <Select value={localidade} disabled={!dUuid} onChange={(e) => setLocalidade(e.target.value)}>
          <option value="">—</option>
          {locs.data?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
      </label>
      <label className="field"><span>{t('pep.groups.families')}</span><input inputMode="numeric" value={familias} onChange={(e) => setFamilias(e.target.value)} /></label>
      <label className="check h-10 self-end"><input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} />{t('pep.groups.active')}</label>
    </SaveDialog>
  )
}

const FILTERS = ['q', 'district', 'active'] as const

export function FamilyGroupsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.pep') }, { label: t('nav.pepFamilyGroups') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: 'codigo' })
  const [search, setSearch] = useState(filters.q)
  const districts = useLocations('D')
  const district = districts.data?.find((d) => d.uuid === filters.district)
  // gruposFamiliares takes the district's Relay id (pep_plus decodes it).
  const vars = { first: pageSize, offset, search: filters.q || undefined, distritoId: district?.id, ativo: filters.active === '1' ? true : undefined }
  const list = useQuery({ queryKey: ['pepGroups', vars], queryFn: () => gqlRequest(GrupoFamiliarListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.gruposFamiliares?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.gruposFamiliares?.totalCount ?? 0
  const { can } = useAuth()
  const canEdit = can('pepFamilyGroup')
  const qc = useQueryClient()
  const [editing, setEditing] = useState<Grupo | null | undefined>(undefined)
  const [removing, setRemoving] = useState<Grupo | null>(null)
  const [viewing, setViewing] = useState<Grupo | null>(null)
  const del = useMutation({
    mutationFn: (g: Grupo) => runAsyncMutation(DeleteGrupoFamiliarMutation, { id: toUuid(g.uuid ?? g.id) }, g.nome),
    onSuccess: async () => { setRemoving(null); await qc.invalidateQueries({ queryKey: ['pepGroups'] }); toast(t('pep.groups.deleted'), 'ok') },
    onError: (e) => toast((e as Error).message, 'error'),
  })
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.district && { key: 'district', label: `${t('fields.district')}: ${district?.name ?? '…'}`, onRemove: () => update({ district: null }) },
    filters.active && { key: 'active', label: t('pep.groups.onlyActive'), onRemove: () => update({ active: null }) },
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader title={t('pep.groups.title')} subtitle={t('pep.groups.subtitle')}
        actions={canEdit ? <button type="button" className="btn btn-primary" onClick={() => setEditing(null)}>+ {t('pep.groups.new')}</button> : undefined} />
      {editing !== undefined && <GrupoDialog row={editing} onClose={() => setEditing(undefined)} />}
      {viewing && <ViewOnly><GrupoDialog row={viewing} onClose={() => setViewing(null)} /></ViewOnly>}
      {removing && <ConfirmDialog danger title={t('pep.groups.deleteTitle', { name: removing.nome })} message={t('pep.groups.deleteMsg')} confirmLabel={t('settings.cat.delete')} busy={del.isPending} onConfirm={() => del.mutate(removing)} onCancel={() => setRemoving(null)} />}
      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); update({ q: null, district: null, active: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('pep.groups.searchPlaceholder')} />
        <label className="field w-44">
          {t('fields.district')}
          <Select value={filters.district} onChange={(e) => update({ district: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
          </Select>
        </label>
        <label className="check h-10"><input type="checkbox" checked={filters.active === '1'} onChange={(e) => update({ active: e.target.checked ? '1' : null })} />{t('pep.groups.onlyActive')}</label>
      </FilterBar>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard total={total} label={t('pep.groups.countLabel', { count: total })} fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="people" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}>
        <table className="table">
          <thead><tr><th>{t('pep.groups.code')}</th><th>{t('pep.groups.name')}</th><th>{t('fields.district')}</th><th>{t('pep.groups.locality')}</th><th className="text-right">{t('pep.groups.families')}</th><th className="text-right">{t('pep.groups.sessions')}</th><th>{t('fields.status')}</th><th><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={8} />}
            {rows.map((g) => (
              <tr key={g.id}>
                <td className="font-mono text-[13px]">{g.codigo}</td>
                <td className="font-semibold">{g.nome}</td>
                <td>{g.distrito?.name ?? '—'}</td>
                <td>{g.localidade?.name ?? '—'}</td>
                <td className="num">{formatNumber(g.numeroFamilias, lang)}</td>
                <td className="num">{(g.sessaopepSet?.totalCount ?? 0) > 0 ? <Link to={`/pep/sessions?q=${encodeURIComponent(g.codigo.split('-')[0])}`}>{formatNumber(g.sessaopepSet?.totalCount, lang)}</Link> : '0'}</td>
                <td><span className={`badge ${g.ativo ? 'badge-ok' : 'badge-neutral'}`}>{g.ativo ? t('pep.groups.active') : t('pep.groups.inactive')}</span></td>
                <td className="text-right whitespace-nowrap">
                  <button type="button" className="btn btn-sm mr-1.5" onClick={() => setViewing(g)}>{t('common.viewShort')}</button>
                  {canEdit && <><button type="button" className="btn btn-sm mr-1.5" onClick={() => setEditing(g)}>{t('pep.forms.edit')}</button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => setRemoving(g)}>{t('settings.cat.delete')}</button></>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResultsCard>
    </Page>
  )
}
