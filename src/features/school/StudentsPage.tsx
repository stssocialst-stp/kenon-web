import { Select } from '../../ui/Select'
import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Pagination } from '../../ui/Pagination'
import { Icon } from '../../ui/icons'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { formatDate } from '../../ui/format'
import { Page, PageHeader } from '../../ui/layout'
import { FilterBar, ResultsCard, SearchField } from '../common/ListParts'
import { useLocations } from '../common/locations'
import { useListParams } from '../common/useListParams'
import type { AlunoEscolaridadeActual, AlunoSexo } from '../../gql/graphql'
import { ESCOLARIDADES, SEXOS, useDeleteSchoolRecord, useSchools } from './parts'
import { AlunoListQuery } from './queries'

const FILTERS = ['q', 'nia', 'district', 'school', 'level', 'sex', 'inactive'] as const

export function StudentsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { can } = useAuth()
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.school') }, { label: t('nav.schoolStudents') }])
  const { page, pageSize, offset, filters, update } = useListParams(FILTERS, { sort: 'name' })
  const [search, setSearch] = useState(filters.q)
  const [nia, setNia] = useState(filters.nia)
  const districts = useLocations('D')
  const schools = useSchools()
  const district = districts.data?.find((d) => d.uuid === filters.district)
  const school = schools.find((s) => s.uuid === filters.school)
  const vars = {
    first: pageSize, offset, search: filters.q || undefined, nia: filters.nia || undefined, distritoId: district?.id, escolaId: school?.id,
    escolaridadeActual: (filters.level || undefined) as AlunoEscolaridadeActual | undefined, sexo: (filters.sex || undefined) as AlunoSexo | undefined,
    ativo: filters.inactive === '1' ? undefined : true,
  }
  const list = useQuery({ queryKey: ['alunos', vars], queryFn: () => gqlRequest(AlunoListQuery, vars), placeholderData: keepPreviousData })
  const rows = (list.data?.alunos?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const total = list.data?.alunos?.totalCount ?? 0
  const del = useDeleteSchoolRecord('aluno')
  const submit = (e: FormEvent) => { e.preventDefault(); update({ q: search.trim(), nia: nia.trim() }) }
  const chips = [
    filters.q && { key: 'q', label: `${t('common.search')}: ${filters.q}`, onRemove: () => { setSearch(''); update({ q: null }) } },
    filters.nia && { key: 'nia', label: `NIA: ${filters.nia}`, onRemove: () => { setNia(''); update({ nia: null }) } },
    filters.district && { key: 'district', label: `${t('fields.district')}: ${district?.name ?? '…'}`, onRemove: () => update({ district: null }) },
    filters.school && { key: 'school', label: `${t('school.school')}: ${school?.nome ?? '…'}`, onRemove: () => update({ school: null }) },
    filters.level && { key: 'level', label: `${t('school.level')}: ${t(`school.levels.${filters.level}`)}`, onRemove: () => update({ level: null }) },
    filters.sex && { key: 'sex', label: `${t('fields.sex')}: ${t(`school.sexo.${filters.sex}`)}`, onRemove: () => update({ sex: null }) },
    filters.inactive && { key: 'inactive', label: t('school.students.includeInactive'), onRemove: () => update({ inactive: null }) },
  ].filter((c) => !!c)

  return (
    <Page>
      <PageHeader title={t('nav.schoolStudents')} subtitle={t('school.students.subtitle')}
        actions={can('schoolManage') && <Link to="/school/students/new" className="btn btn-primary">+ {t('school.students.new')}</Link>} />
      <FilterBar onSubmit={submit} chips={chips} onClearAll={() => { setSearch(''); setNia(''); update({ q: null, nia: null, district: null, school: null, level: null, sex: null, inactive: null }) }}>
        <SearchField value={search} onChange={setSearch} placeholder={t('school.students.searchPlaceholder')} />
        <label className="field w-40">NIA<input value={nia} onChange={(e) => setNia(e.target.value)} /></label>
        <label className="field w-40">{t('fields.district')}
          <Select value={filters.district} onChange={(e) => update({ district: e.target.value, school: null })}>
            <option value="">{t('common.all')}</option>
            {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
          </Select>
        </label>
        <label className="field w-48">{t('school.school')}
          <Select value={filters.school} onChange={(e) => update({ school: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {schools.filter((s) => !district || s.distrito?.id === district.id).map((s) => <option key={s.uuid} value={s.uuid}>{s.nome}</option>)}
          </Select>
        </label>
        <label className="field w-36">{t('school.level')}
          <Select value={filters.level} onChange={(e) => update({ level: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {ESCOLARIDADES.map((l) => <option key={l} value={l}>{t(`school.levels.${l}`)}</option>)}
          </Select>
        </label>
        <label className="field w-32">{t('fields.sex')}
          <Select value={filters.sex} onChange={(e) => update({ sex: e.target.value })}>
            <option value="">{t('common.all')}</option>
            {SEXOS.map((s) => <option key={s} value={s}>{t(`school.sexo.${s}`)}</option>)}
          </Select>
        </label>
        <label className="check h-10"><input type="checkbox" checked={filters.inactive === '1'} onChange={(e) => update({ inactive: e.target.checked ? '1' : null })} />{t('school.students.includeInactive')}</label>
      </FilterBar>
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      <ResultsCard total={total} label={t('school.students.countLabel', { count: total })} fetching={list.isFetching && !list.isLoading}
        footer={<>
          {!list.isLoading && rows.length === 0 && !list.isError && <EmptyState icon="school" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}
          {total > pageSize && <Pagination page={page} pageSize={pageSize} total={total} onPage={(p) => update({ page: p })} />}
        </>}>
        <table className="table">
          <thead><tr><th>{t('school.student')}</th><th>NIA</th><th>{t('fields.sex')}</th><th>{t('school.students.dob')}</th><th>{t('school.studentDistrict')}</th><th>{t('school.school')}</th><th>{t('school.schoolDistrict')}</th><th>{t('school.grade')}</th><th>{t('fields.status')}</th><th className="w-1"><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
          <tbody>
            {list.isLoading && <SkeletonRows cols={10} />}
            {rows.map((a) => {
              const name = `${a.firstName ?? ''} ${a.lastName ?? ''}`.trim() || '—'
              return (
                <tr key={a.id}>
                  <td><Link to={`/school/students/${a.id}`} className="font-semibold text-ink no-underline hover:underline">{name}</Link><div className="font-mono text-[12px] text-ink-3">{a.idDaCrianca ?? ''}</div></td>
                  <td className="font-mono text-[13px]">{a.nia ?? '—'}</td>
                  <td>{a.sexo ? t(`school.sexo.${a.sexo}`) : '—'}</td>
                  <td className="whitespace-nowrap tabular-nums">{a.dob ? formatDate(a.dob, lang) : '—'}</td>
                  <td>{a.distrito?.name ?? '—'}</td>
                  <td>{a.escola?.nome ?? '—'}</td>
                  <td>{a.escola?.distrito?.name ?? '—'}</td>
                  <td>{(a.classeQueFrequenta ?? a.classe)?.nome ?? (a.escolaridadeActual ? t(`school.levels.${a.escolaridadeActual}`) : '—')}</td>
                  <td><span className={`badge ${a.ativo ? 'badge-ok' : 'badge-neutral'}`}>{a.ativo ? t('pep.groups.active') : t('pep.groups.inactive')}</span></td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <Link to={`/school/students/${a.id}`} className="btn btn-sm" aria-label={t('common.view', { name })} title={t('common.viewShort')}><Icon name="eye" size={16} /></Link>
                      {can('schoolManage') && <Link to={`/school/students/${a.id}/edit`} className="btn btn-sm" aria-label={t('school.edit', { name })} title={t('school.edit', { name })}><Icon name="pencil" size={16} /></Link>}
                      {can('schoolDelete') && <button type="button" className="btn btn-sm" aria-label={t('school.remove', { name })} title={t('school.remove', { name })} onClick={() => del.ask(a.id, name)}><Icon name="trash" size={16} /></button>}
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
