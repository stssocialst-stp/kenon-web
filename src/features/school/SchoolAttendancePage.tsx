import { toUuid } from '../common/relayId'
import { Select } from '../../ui/Select'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { useAuth } from '../../auth/AuthContext'
import { Pagination } from '../../ui/Pagination'
import { Icon } from '../../ui/icons'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { Page, PageHeader } from '../../ui/layout'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useLocations } from '../common/locations'
import { useListParams } from '../common/useListParams'
import type { ModuloEducacionalFaixaDeFaltas } from '../../gql/graphql'
import { useDeleteSchoolRecord, useSchools } from './parts'
import { AlunoIdsByNiaQuery, ModulosEducacionaisQuery } from './queries'

const FILTERS = ['q', 'nia', 'school', 'district', 'faixa'] as const
const FAIXAS: ModuloEducacionalFaixaDeFaltas[] = ['LOW', 'MEDIUM', 'HIGH']
const FAIXA_BADGE: Record<ModuloEducacionalFaixaDeFaltas, string> = { LOW: 'badge-ok', MEDIUM: 'badge-warn', HIGH: 'badge-danger' }

export function SchoolAttendancePage() {
  const { t } = useTranslation()
  const { can } = useAuth()
  const del = useDeleteSchoolRecord('modulo')
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.school') }, { label: t('nav.schoolAttendance') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: 'nome' })
  const [search, setSearch] = useState(filters.q)
  const [nia, setNia] = useState(filters.nia)
  const districts = useLocations('D')
  const schools = useSchools()
  const district = districts.data?.find((d) => d.uuid === filters.district)
  const school = schools.find((s) => s.uuid === filters.school)
  const vars = {
    first: pageSize, offset, search: filters.q || undefined, escolaId: school?.id, distritoId: district?.id,
    faixa: (filters.faixa || undefined) as ModuloEducacionalFaixaDeFaltas | undefined,
  }
  // The backend has no NIA filter here: resolve the NIA to students (it can repeat) and filter by each alunoId.
  const list = useQuery({
    queryKey: ['schoolModules', vars, filters.nia],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      if (!filters.nia) return gqlRequest(ModulosEducacionaisQuery, vars)
      const ids = ((await gqlRequest(AlunoIdsByNiaQuery, { nia: filters.nia })).alunos?.edges ?? []).flatMap((e) => (e?.node ? [e.node.id] : []))
      const pages = await Promise.all(ids.map((alunoId) => gqlRequest(ModulosEducacionaisQuery, { ...vars, offset: 0, alunoId })))
      const edges = pages.flatMap((r) => r.modulosEducacionais?.edges ?? [])
      return { modulosEducacionais: { totalCount: edges.length, edges } }
    },
  })
  const rows = (list.data?.modulosEducacionais?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.modulosEducacionais?.totalCount ?? 0
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim(), nia: nia.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.nia && { key: 'nia', label: `NIA: ${filters.nia}`, onRemove: () => { setNia(''); update({ nia: null }) } },
    filters.district && { key: 'district', label: `${t('fields.district')}: ${district?.name ?? '…'}`, onRemove: () => update({ district: null }) },
    filters.school && { key: 'school', label: `${t('school.school')}: ${school?.nome ?? '…'}`, onRemove: () => update({ school: null }) },
    filters.faixa && { key: 'faixa', label: `${t('school.absences')}: ${t(`school.faixa.${filters.faixa}`)}`, onRemove: () => update({ faixa: null }) },
  ].filter((c) => !!c)
  const visibleSchools = district ? schools.filter((s) => s.distrito?.id === district.id) : schools

  return (
    <Page>
      <PageHeader title={t('nav.schoolAttendance')} subtitle={t('school.subtitle')}
        actions={can('schoolManage') && <Link to="/school-attendance/new" className="btn btn-primary">+ {t('school.modules.new')}</Link>} />
      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); setNia(''); update({ q: null, nia: null, school: null, district: null, faixa: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('school.searchPlaceholder')} />
        <label className="field w-40">NIA<input value={nia} onChange={(e) => setNia(e.target.value)} /></label>
        <label className="field w-40">
          {t('fields.district')}
          <Select value={filters.district} onChange={(e) => update({ district: e.target.value, school: null })}>
            <option value="">{t('common.all')}</option>
            {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
          </Select>
        </label>
        <label className="field w-52">
          {t('school.school')}
          <Select value={filters.school} onChange={(e) => update({ school: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {visibleSchools.map((s) => <option key={s.uuid} value={s.uuid}>{s.nome}</option>)}
          </Select>
        </label>
        <label className="field w-36">
          {t('school.absences')}
          <Select value={filters.faixa} onChange={(e) => update({ faixa: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {FAIXAS.map((f) => <option key={f} value={f}>{t(`school.faixa.${f}`)}</option>)}
          </Select>
        </label>
      </FilterBar>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard total={total} label={t('school.countLabel', { count: total })} fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="school" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}>
        <table className="table">
          <thead><tr><th>{t('school.student')}</th><th>NIA</th><th className="text-right">{t('school.age')}</th><th>{t('school.school')}</th><th>{t('school.grade')}</th><th>{t('school.absences')}</th><th className="hidden 2xl:table-cell">{t('school.performance')}</th><th>{t('school.dataOk')}</th><th className="w-1"><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={9} />}
            {rows.map((m) => {
              return (
                <tr key={m.id}>
                  <td>
                    <Link to={`/school-attendance/${m.id}`} className="font-semibold text-ink no-underline hover:underline">{m.nome}</Link>
                    <div className="text-[12px] text-ink-3">{m.aluno?.distrito?.name ?? (m.escolaActual ?? m.escola)?.distrito?.name ?? ''}{m.nomeEncarregado ? ` · ${m.nomeEncarregado}` : ''}</div>
                  </td>
                  <td className="font-mono text-[13px]">{m.aluno?.nia ?? '—'}</td>
                  <td className="num">{m.idade ?? '—'}</td>
                  <td>{(m.escolaActual ?? m.escola)?.nome ?? '—'}</td>
                  <td>{(m.classeQueFrequenta ?? m.classe)?.nome ?? '—'}</td>
                  <td className="whitespace-nowrap">
                    {/* faixaDeFaltas is not filled by the backend yet: always show the total absences from the subjects. */}
                    <span className="num">{(m.disciplinas ?? []).reduce((n, d) => n + (d?.numeroDeFaltas ?? 0), 0)}</span>
                    {m.faixaDeFaltas && <span className={`badge ml-2 ${FAIXA_BADGE[m.faixaDeFaltas]}`}>{t(`school.faixa.${m.faixaDeFaltas}`)}</span>}
                  </td>
                  <td className="hidden text-ink-2 2xl:table-cell">{m.aproveitamentoPrimeiroTrimestre || '—'}</td>
                  <td><span className={`badge whitespace-nowrap ${m.dadosEscolaresCorrectos ? 'badge-ok' : 'badge-warn'}`}>{m.dadosEscolaresCorrectos ? t('school.correct') : t('school.toCheck')}</span></td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <Link to={`/school-attendance/${m.id}`} className="btn btn-sm" aria-label={t('common.view', { name: m.nome })} title={t('common.viewShort')}><Icon name="eye" size={16} /></Link>
                      {can('schoolManage') && <Link to={`/school-attendance/${m.id}/edit`} className="btn btn-sm" aria-label={t('school.edit', { name: m.nome })} title={t('school.edit', { name: m.nome })}><Icon name="pencil" size={16} /></Link>}
                      {can('schoolDelete') && <button type="button" className="btn btn-sm" aria-label={t('school.remove', { name: m.nome })} title={t('school.remove', { name: m.nome })} onClick={() => del.ask(toUuid(m.id), m.nome)}><Icon name="trash" size={16} /></button>}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ResultsCard>
      {del.dialog}
    </Page>
  )
}
