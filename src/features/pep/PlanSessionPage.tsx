import { Select } from '../../ui/Select'
import { fetchAllNodes } from '../../api/fetchAll'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { toUuid } from '../common/relayId'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { toast } from '../../ui/toast'
import { formatDate } from '../../ui/format'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { decodeId, useLocations } from '../common/locations'
import { CreateSessaoPepMutation, GrupoFamiliarListQuery, SessaoListQuery, PepLookupsQuery, PepUsersQuery } from './queries'
import { CoordinationsQuery } from '../settings/eduQueries'
import { MONTH_CODES, sessionCode, weekdayCode } from './sessionCode'

type Planned = { key: number; date: string; time: string; zone: string; travel: string; groupId: string; supervised: boolean }
const today = () => new Date().toISOString().slice(0, 10)
let nextKey = 1
const blank = (): Planned => ({ key: nextKey++, date: '', time: '09:00', zone: '', travel: '', groupId: '', supervised: false })

export function PlanSessionPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  useBreadcrumbs([{ label: t('nav.pep'), to: '/pep/sessions' }, { label: t('pep.plan.title') }])
  const districts = useLocations('D')
  const lookups = useQuery({ queryKey: ['pepLookups'], queryFn: () => gqlRequest(PepLookupsQuery), staleTime: 300_000 })
  const users = useQuery({ queryKey: ['pepUsers'], queryFn: () => fetchAllNodes(PepUsersQuery, {}, (r) => r.users), staleTime: 300_000 })
  const [head, setHead] = useState({ district: '', coordinator: '', trainer: '', module: '', previousMonth: '', planningDate: today(), notes: '', feedback: '' })
  const [code, setCode] = useState<string | null>(null)
  const [sessions, setSessions] = useState<Planned[]>([blank()])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)

  const district = districts.data?.find((d) => d.uuid === head.district)
  const modules = (lookups.data?.modulosPep?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const module = modules.find((m) => m.id === head.module)
  const userList = users.data?.nodes ?? []
  // District coordinations: picking a district fills its coordinator and narrows trainers to its técnicos (as in the legacy form).
  const coords = useQuery({ queryKey: ['coordinations'], queryFn: () => gqlRequest(CoordinationsQuery, {}), staleTime: 300_000 })
  const coordOf = (uuid: string) => (coords.data?.coordenacoesDistritais?.edges ?? []).flatMap((e) => (e?.node && e.node.ativo !== false && e.node.distrito?.uuid === uuid ? [e.node] : []))[0]
  const coord = head.district ? coordOf(head.district) : undefined
  const tecnicoIds = new Set((coord?.tecnicosOperacionais ?? []).flatMap((x) => (x?.tecnico?.id ? [x.tecnico.id] : [])))
  const noCoord = !!head.district && !coords.isLoading && !coord
  const noTechs = !!coord && tecnicoIds.size === 0
  // Trainers come only from the district coordination; without it there are none to choose.
  const trainerList = head.district ? userList.filter((u) => tecnicoIds.has(u.id) || u.id === head.trainer) : []
  const pickDistrict = (uuid: string) => {
    const c = uuid ? coordOf(uuid) : undefined
    const ids = new Set((c?.tecnicosOperacionais ?? []).flatMap((x) => (x?.tecnico?.id ? [x.tecnico.id] : [])))
    setHead((h) => ({ ...h, district: uuid, coordinator: c?.coordenador?.id ?? '', trainer: ids.size && !ids.has(h.trainer) ? (ids.size === 1 ? [...ids][0] : '') : h.trainer }))
    setErrors((e) => ({ ...e, district: '', coordinator: c?.coordenador ? '' : e.coordinator }))
  }
  const userName = (u: (typeof userList)[number]) => (u.iUser ? `${u.iUser.otherNames} ${u.iUser.lastName}` : u.username)
  const groupsQ = useQuery({
    queryKey: ['pepGroups', 'district', district?.id],
    queryFn: () => gqlRequest(GrupoFamiliarListQuery, { first: 100, offset: 0, distritoId: district!.id, ativo: true }),
    enabled: !!district,
  })
  const groups = (groupsQ.data?.gruposFamiliares?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const firstDate = sessions.find((s) => s.date)?.date
  const autoCode = district && module && firstDate ? sessionCode(district.code ?? '', module.codigo, firstDate) : ''
  const baseCode = code ?? autoCode
  const totalFamilies = sessions.reduce((a, s) => a + (groups.find((g) => g.id === s.groupId)?.numeroFamilias ?? 0), 0)

  const setH = (k: keyof typeof head, v: string) => { setHead((h) => ({ ...h, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })) }
  const setS = (key: number, patch: Partial<Planned>) => { setSessions((list) => list.map((s) => (s.key === key ? { ...s, ...patch } : s))); setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith(`${key}.`)))) }

  const validate = () => {
    const e: Record<string, string> = {}
    for (const k of ['district', 'coordinator', 'trainer', 'module', 'previousMonth', 'planningDate', 'feedback'] as const) if (!head[k]) e[k] = 'validation.required'
    if (!baseCode.trim()) e.code = 'validation.required'
    for (const s of sessions) {
      if (!s.date) e[`${s.key}.date`] = 'validation.required'
      else if (head.planningDate && s.date < head.planningDate) e[`${s.key}.date`] = 'pep.plan.dateBeforePlanning'
      if (!s.time) e[`${s.key}.time`] = 'validation.required'
      if (!s.zone.trim()) e[`${s.key}.zone`] = 'validation.required'
      if (s.travel === '' || Number(s.travel) < 0) e[`${s.key}.travel`] = 'validation.required'
      if (!s.groupId) e[`${s.key}.groupId`] = 'validation.required'
      else if (!(groups.find((g) => g.id === s.groupId)?.numeroFamilias)) e[`${s.key}.groupId`] = 'pep.plan.groupEmpty'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setSubmitError(null)
    if (!validate()) { document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); return }
    setSaving(true)
    let done = 0
    try {
      // Codes are unique: when the base is taken (same district, module and month), continue its -n series.
      const taken = new Set((await gqlRequest(SessaoListQuery, { first: 100, offset: 0, codigo: baseCode.trim() })).sessoesPep?.edges.flatMap((e) => (e?.node ? [e.node.codigoSessao] : [])) ?? [])
      const codes: string[] = []
      for (let n = 0; codes.length < sessions.length; n++) { const c = n === 0 ? baseCode.trim() : `${baseCode.trim()}-${n + 1}`; if (!taken.has(c)) codes.push(c) }
      for (const [i, s] of sessions.entries()) {
        const g = groups.find((x) => x.id === s.groupId)!
        // A code can still be taken by a record the list does not show (e.g. a deleted session): on a duplicate, take the next free -n and retry.
        let codigo = codes[i]
        const isDup = (e: unknown) => e instanceof MutationFailedError && /CodigoSessao|codigo_sessao/i.test([e.message, ...e.details].join(' ')) && /duplicate|unique/i.test([e.message, ...e.details].join(' '))
        for (let attempt = 0; ; attempt++) {
          try {
        await runAsyncMutation(CreateSessaoPepMutation, {
          codigoSessao: codigo,
          dataPlanejamento: head.planningDate,
          coordenadorDistritalId: head.coordinator,
          tecnicosFormadoresIds: [head.trainer],
          distritoId: district!.id,
          // modulo_id is not decoded by pep_plus (convert_ids_in_session_data), so send the integer id.
          moduloId: String(decodeId(head.module) ?? head.module),
          mesModuloAnterior: head.previousMonth,
          diaSemana: weekdayCode(s.date),
          dataSessao: s.date,
          horaSessao: s.time.length === 5 ? `${s.time}:00` : s.time,
          zona: s.zone.trim(),
          numeroFamilias: g.numeroFamilias,
          grupoFamiliaId: g.id,
          tempoDeslocamento: Number(s.travel),
          feedbackDocumentacao: head.feedback.trim(),
          temSupervisao: s.supervised,
          observacoes: head.notes.trim() || null,
          status: 'PLAN',
        }, t('pep.plan.createLabel', { code: codigo }))
            break
          } catch (e) {
            if (!isDup(e) || attempt >= 20) throw isDup(e) ? new Error(t('pep.plan.codeTaken', { code: codigo })) : e
            taken.add(codigo)
            let n = 1; let next = codigo
            while (taken.has(next) || codes.includes(next)) next = `${baseCode.trim()}-${++n}`
            codes[i] = next; codigo = next
          }
        }
        done++
      }
      await queryClient.invalidateQueries({ queryKey: ['pepSessions'] })
      toast(t('pep.plan.created', { count: sessions.length }), 'ok')
      navigate('/pep/sessions', { replace: true })
    } catch (err) {
      const prefix = done > 0 ? [t('pep.plan.partial', { done, total: sessions.length })] : []
      if (err instanceof MutationFailedError) setSubmitError([...prefix, ...(err.details.length ? err.details : [err.message])])
      else if (err instanceof MutationTimeoutError) setSubmitError([...prefix, t('errors.stillProcessing')])
      else setSubmitError([...prefix, (err as Error).message])
      if (done > 0) setSessions((list) => list.slice(done))
      setSaving(false)
    }
  }

  const field = (k: string, label: string, input: ReactNode, hint?: ReactNode, required = false, className?: string) => (
    <label className={cn('field', className)}>
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      {input}
      {errors[k] && !(k === 'code' && baseCode) ? <span className="field-error" id={`err-${k}`}>{t(errors[k])}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
  const aria = (k: string, required = true) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `err-${k}` : undefined, 'aria-required': required || undefined })
  const monthNames = useMemo(() => MONTH_CODES.map((_, i) => new Date(2026, i, 1).toLocaleDateString(lang, { month: 'long' })), [lang])
  const weekday = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(lang, { weekday: 'long' })

  return (
    <Page className="max-w-[980px]!">
      <BackLink to="/pep/sessions">{t('nav.pepSessions')}</BackLink>
      <PageHeader title={t('pep.plan.title')} subtitle={t('pep.plan.subtitle')} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-4 pb-24">
        <Card title={`1. ${t('pep.plan.basics')}`}>
          <div className="grid gap-4 md:grid-cols-3">
            {field('code', t('pep.plan.code'), code === null
              ? <div className="flex h-10 items-center gap-2 font-mono text-[15px]">{autoCode || <span className="font-sans text-sm text-muted">{t('pep.plan.codePending')}</span>}{autoCode && <button type="button" className="link-btn" onClick={() => setCode(autoCode)}>{t("pep.plan.editCode")}</button>}</div>
              : <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="font-mono" {...aria('code')} />,
              t('pep.plan.codeHint'), false, 'md:col-span-3')}
            {(noCoord || noTechs) && (
              <div className="md:col-span-3">
                <Alert kind="warn" icon="alert" role="alert">
                  <span><strong>{noCoord ? t('pep.plan.noCoordTitle', { district: district?.name ?? '' }) : t('pep.plan.noTechsTitle', { district: district?.name ?? '' })}</strong>{' '}
                    {t('pep.plan.noCoordBody')}{' '}
                    <Link to={coord ? `/settings/districtCoordinations/${encodeURIComponent(coord.uuid ?? toUuid(coord.id))}/edit` : '/settings/districtCoordinations/new'} className="font-semibold underline">{t('pep.plan.noCoordLink')}</Link></span>
                </Alert>
              </div>)}
            {field('district', t('fields.district'), (
              <Select value={head.district} onChange={(e) => { pickDistrict(e.target.value); setSessions((l) => l.map((s) => ({ ...s, groupId: '' }))) }} {...aria('district')}>
                <option value="">{t('common.select')}</option>
                {districts.data?.map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
              </Select>), undefined, true)}
            {field('coordinator', t('pep.plan.coordinator'), (
              <input readOnly tabIndex={-1} className="cursor-default bg-surface-2" {...aria('coordinator')}
                value={head.coordinator ? (userList.find((u) => u.id === head.coordinator) ? userName(userList.find((u) => u.id === head.coordinator)!) : coord?.coordenador?.username ?? '') : ''}
                placeholder={head.district ? t('pep.plan.noCoordination') : t('pep.plan.pickDistrictFirst')} />
            ), coord?.coordenador ? t('pep.plan.coordFromDistrict') : undefined, true)}
            {field('trainer', t('pep.plan.trainer'), (
              <Select value={head.trainer} disabled={!trainerList.length} onChange={(e) => setH('trainer', e.target.value)} {...aria('trainer')}>
                <option value="">{!head.district ? t('pep.plan.pickDistrictFirst') : trainerList.length ? t('common.select') : t('pep.plan.noTrainers')}</option>
                {trainerList.map((u) => <option key={u.id} value={u.id}>{userName(u)}</option>)}
              </Select>), tecnicoIds.size ? t('pep.plan.trainersFromDistrict') : undefined, true)}
            {field('module', t('pep.plan.module'), (
              <Select value={head.module} onChange={(e) => setH('module', e.target.value)} {...aria('module')}>
                <option value="">{t('common.select')}</option>
                {modules.map((m) => <option key={m.id} value={m.id}>{m.codigo} · {m.nome}</option>)}
              </Select>), undefined, true)}
            {field('previousMonth', t('pep.plan.previousMonth'), (
              <Select value={head.previousMonth} onChange={(e) => setH('previousMonth', e.target.value)} {...aria('previousMonth')}>
                <option value="">{t('common.select')}</option>
                {MONTH_CODES.map((m, i) => <option key={m} value={m}>{monthNames[i]}</option>)}
              </Select>), undefined, true)}
            {field('planningDate', t('pep.plan.planningDate'), <input type="date" value={head.planningDate} onChange={(e) => setH('planningDate', e.target.value)} {...aria('planningDate')} />, undefined, true)}
            {field('notes', t('pep.plan.notes'), <textarea rows={2} value={head.notes} onChange={(e) => setH('notes', e.target.value)} />, undefined, false, 'md:col-span-3')}
          </div>
        </Card>

        <Card title={`2. ${t('pep.plan.planned')} (${sessions.length})`}>
          <div className="flex flex-col gap-4">
            {sessions.map((s, i) => {
              const g = groups.find((x) => x.id === s.groupId)
              const k = (f: string) => `${s.key}.${f}`
              return (
                <fieldset key={s.key} className="rounded-md border border-line p-4">
                  <legend className="flex w-full items-center justify-between px-1 text-sm font-semibold">
                    <span>{t('pep.plan.sessionN', { n: i + 1 })}{s.date && ` · ${weekday(s.date)}, ${formatDate(s.date, lang)}`}</span>
                  </legend>
                  <div className="grid gap-4 md:grid-cols-4">
                    {field(k('date'), t('pep.plan.date'), <input type="date" value={s.date} min={head.planningDate || undefined} onChange={(e) => setS(s.key, { date: e.target.value })} {...aria(k('date'))} />, s.date ? weekday(s.date) : undefined, true)}
                    {field(k('time'), t('pep.plan.time'), <input type="time" value={s.time} onChange={(e) => setS(s.key, { time: e.target.value })} {...aria(k('time'))} />, undefined, true)}
                    {field(k('zone'), t('pep.plan.zone'), <input value={s.zone} placeholder={t('pep.plan.zonePlaceholder')} onChange={(e) => setS(s.key, { zone: e.target.value })} {...aria(k('zone'))} />, undefined, true)}
                    {field(k('travel'), t('pep.plan.travel'), <input type="number" min={0} inputMode="numeric" value={s.travel} onChange={(e) => setS(s.key, { travel: e.target.value })} {...aria(k('travel'))} />, undefined, true)}
                    {field(k('groupId'), t('pep.plan.group'), (
                      <Select value={s.groupId} disabled={!district} onChange={(e) => setS(s.key, { groupId: e.target.value })} {...aria(k('groupId'))}>
                        <option value="">{district ? t('common.select') : t('pep.plan.pickDistrictFirst')}</option>
                        {groups.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
                      </Select>), undefined, true, 'md:col-span-2')}
                    {field(k('families'), t('pep.plan.families'), <input readOnly value={g?.numeroFamilias ?? ''} className="bg-subtle" />, t('pep.plan.familiesHint'))}
                    <div className="field">
                      <span>{t('pep.plan.supervised')}</span>
                      <div className="flex h-10 items-center gap-4">
                        <label className="check"><input type="radio" name={`sup-${s.key}`} checked={s.supervised} onChange={() => setS(s.key, { supervised: true })} />{t('common.yes')}</label>
                        <label className="check"><input type="radio" name={`sup-${s.key}`} checked={!s.supervised} onChange={() => setS(s.key, { supervised: false })} />{t('common.no')}</label>
                      </div>
                    </div>
                  </div>
                  {sessions.length > 1 && <button type="button" className="btn btn-sm mt-3" onClick={() => setSessions((l) => l.filter((x) => x.key !== s.key))}>{t('pep.plan.remove')}</button>}
                </fieldset>
              )
            })}
            <button type="button" className="btn self-start" onClick={() => setSessions((l) => [...l, blank()])}>+ {t('pep.plan.add')}</button>
          </div>
        </Card>

        <Card title={`3. ${t('pep.plan.documentation')}`}>
          {field('feedback', t('pep.plan.feedback'), <textarea rows={3} value={head.feedback} onChange={(e) => setH('feedback', e.target.value)} {...aria('feedback')} />, undefined, true)}
        </Card>

        {submitError && <Alert kind="error"><ul>{submitError.map((m) => <li key={m}>{m}</li>)}</ul></Alert>}
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white/95 py-3 backdrop-blur lg:left-sidebar">
          <div className="mx-auto flex max-w-[980px] items-center justify-between gap-3 px-4 sm:px-8">
            <span className="text-sm text-muted">{t('pep.plan.summary', { count: sessions.length, families: totalFamilies })}</span>
            <div className="flex gap-2">
              <button type="button" className="btn" onClick={() => navigate('/pep/sessions')}>{t('common.cancel')}</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving && <span className="spinner size-4" aria-hidden="true" />}{t('pep.plan.submit')}</button>
            </div>
          </div>
        </div>
      </form>
    </Page>
  )
}
