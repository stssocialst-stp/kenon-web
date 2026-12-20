import { Select } from '../../ui/Select'
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useBlocker, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { TaskListQuery } from '../tasks/queries'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog } from '../../ui/Dialog'
import { cn } from '../../ui/cn'
import { Alert, BackLink, Card, Columns, Page, PageHeader } from '../../ui/layout'
import { ErrorState, Spinner } from '../../ui/states'
import { ageFrom, formatDate } from '../../ui/format'
import { toast } from '../../ui/toast'
import { decodeId, useLocations, useLocalities } from '../common/locations'
import { buildJsonExt, emptyForm, readIndividual, validate, type FormErrors, type IndividualForm } from './mapping'
import { CreateIndividualMutation, DuplicateCandidatesQuery, IndividualByMutationQuery, IndividualDetailQuery, UpdateIndividualMutation } from './queries'
import { toUuid } from '../common/relayId'

export function IndividualFormPage() {
  const { id: rawId } = useParams()
  const id = rawId ? toUuid(rawId) : undefined
  const isEdit = !!id
  const { t } = useTranslation()
  const existing = useQuery({ queryKey: ['individual', id], queryFn: () => gqlRequest(IndividualDetailQuery, { id: id! }), enabled: isEdit })
  const node = existing.data?.individual?.edges[0]?.node

  const initial = useMemo<IndividualForm | null>(() => {
    if (!isEdit) return emptyForm
    if (!node) return null
    const v = readIndividual(node)
    const chain: { id: string; type: string }[] = []
    for (let l: { id: string; type: string; parent?: unknown } | null | undefined = node.location; l; l = l.parent as typeof l) chain.push({ id: l.id, type: l.type })
    return {
      firstName: node.firstName,
      lastName: node.lastName,
      nickname: v.nickname ?? '',
      sex: v.sex ?? '',
      dob: node.dob?.slice(0, 10) ?? '',
      dobEstimated: v.dobEstimated,
      idNumber: v.idNumber ?? '',
      nib: v.nib ?? '',
      phone: v.phone ?? '',
      districtId: chain.find((c) => c.type === 'D')?.id ?? '',
      subLocationId: chain.find((c) => c.type === 'W')?.id ?? '',
    }
  }, [isEdit, node])

  if (isEdit && existing.isLoading) return <Spinner label={t('common.loading')} />
  if (isEdit && existing.isError) return <Page><ErrorState error={existing.error} onRetry={() => void existing.refetch()} /></Page>
  if (!initial) return <Page><ErrorState error={new Error(t('individuals.notFound'))} /></Page>
  return <Form key={id ?? 'new'} initial={initial} existing={node ? { uuid: node.uuid ?? node.id, jsonExt: readIndividual(node).ext, name: `${node.firstName} ${node.lastName}` } : null} />
}

function Form({ initial, existing }: { initial: IndividualForm; existing: { uuid: string; jsonExt: Record<string, unknown>; name: string } | null }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string[] | null>(null)
  const [estimatedAge, setEstimatedAge] = useState(() => (initial.dobEstimated ? String(ageFrom(initial.dob) ?? '') : ''))
  const [dismissedDup, setDismissedDup] = useState<string | null>(null)
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  const title = existing ? t('individuals.editTitle') : t('individuals.enrolTitle')
  useBreadcrumbs([
    { label: t('nav.section.beneficiaries') },
    { label: t('nav.individuals'), to: '/individuals' },
    ...(existing ? [{ label: existing.name, to: `/individuals/${existing.uuid}` }] : []),
    { label: existing ? t('common.editShort') : t('individuals.enrol') },
  ])

  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !saving && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!dirty) return
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onUnload)
    return () => window.removeEventListener('beforeunload', onUnload)
  }, [dirty])

  const districts = useLocations('D')
  const districtUuid = districts.data?.find((d) => d.id === form.districtId)?.uuid
  const municipalities = useLocalities(districtUuid, !!districtUuid)

  const set = <K extends keyof IndividualForm>(k: K, v: IndividualForm[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  // Possible duplicate: same last name + date of birth (only when creating).
  const dupKey = !existing && form.lastName.trim().length > 1 && form.dob ? `${form.lastName.trim()}|${form.dob}` : null
  const dup = useQuery({
    queryKey: ['dup', dupKey],
    queryFn: () => gqlRequest(DuplicateCandidatesQuery, { lastName: form.lastName.trim(), dob: form.dob }),
    enabled: !!dupKey,
    staleTime: 30_000,
  })
  const dupNodes = dupKey && dismissedDup !== dupKey ? (dup.data?.individual?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])) : []

  const applyEstimatedAge = (val: string) => {
    setEstimatedAge(val)
    const n = Number(val)
    if (val && Number.isInteger(n) && n >= 0 && n <= 120) set('dob', `${new Date().getFullYear() - n}-01-01`)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    setSaving(true)
    setSubmitError(null)
    const locationId = decodeId(form.subLocationId || form.districtId) ?? undefined
    const base = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      dob: form.dob,
      nib: form.nib.replace(/\s/g, '') || null,
      jsonExt: buildJsonExt(form, existing?.jsonExt, form.dobEstimated && estimatedAge !== '' ? Number(estimatedAge) : null),
      locationId,
    }
    const name = `${base.firstName} ${base.lastName}`
    try {
      if (existing) {
        await runAsyncMutation(UpdateIndividualMutation, { ...base, id: existing.uuid }, t('individuals.updateLabel', { name }))
        await queryClient.invalidateQueries({ queryKey: ['individual', existing.uuid] })
        await queryClient.invalidateQueries({ queryKey: ['individuals'] })
        // With maker-checker on, the update only opens a task: say so, or the edit looks lost.
        const pending = await gqlRequest(TaskListQuery, { first: 1, offset: 0, status: 'ACCEPTED', entityIds: [existing.uuid] }).then((r) => (r.task?.totalCount ?? 0) > 0).catch(() => false)
        toast(t(pending ? 'individuals.updatePending' : 'individuals.updated', { name }), 'ok')
        setForm(initial) // clear dirty state before leaving
        navigate(`/individuals/${existing.uuid}`, { replace: true, flushSync: true })
      } else {
        const cmid = await runAsyncMutation(CreateIndividualMutation, base, t('individuals.createLabel', { name }))
        const created = await gqlRequest(IndividualByMutationQuery, { clientMutationId: cmid })
        const n = created.individual?.edges[0]?.node
        await queryClient.invalidateQueries({ queryKey: ['individuals'] })
        toast(t('individuals.created', { name }), 'ok')
        setForm(initial)
        navigate(n ? `/individuals/${n.uuid ?? n.id}` : '/individuals', { replace: true, flushSync: true })
      }
    } catch (err) {
      if (err instanceof MutationFailedError) setSubmitError(err.details.length ? err.details : [err.message])
      else if (err instanceof MutationTimeoutError) setSubmitError([t('errors.stillProcessing')])
      else setSubmitError([(err as Error).message])
      setSaving(false)
    }
  }

  const field = (k: keyof IndividualForm, label: string, input: ReactNode, hint?: ReactNode, required = false, className?: string) => (
    <label className={cn('field', className)}>
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      {input}
      {errors[k] ? <span className="field-error" id={`err-${k}`}>{t(errors[k]!)}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
  const inputProps = (k: keyof IndividualForm) => ({
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? `err-${k}` : undefined,
    'aria-required': ['firstName', 'lastName', 'sex', 'dob', 'districtId'].includes(k) || undefined,
  })
  const age = ageFrom(form.dob)
  const grid = 'grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2'

  return (
    <form onSubmit={submit} noValidate className="flex flex-1 flex-col">
      <Page className="flex-1">
        <BackLink to={existing ? `/individuals/${existing.uuid}` : '/individuals'}>{existing ? existing.name : t('nav.individuals')}</BackLink>
        <PageHeader title={title} subtitle={t('individuals.requiredHint')} />
        {submitError && (
          <Alert kind="error">
            <strong>{t('errors.saveFailed')}</strong>
            <ul className="mt-1 mb-0 pl-[18px]">{submitError.map((m) => <li key={m}>{m}</li>)}</ul>
          </Alert>
        )}
        <Columns
          main={
            <>
              <Card title={`1. ${t('individuals.section.identity')}`}>
                <div className={grid}>
                  {field('firstName', t('fields.firstName'), <input value={form.firstName} onChange={(e) => set('firstName', e.target.value)} autoComplete="off" {...inputProps('firstName')} />, t('individuals.nameHint'), true)}
                  {field('lastName', t('fields.lastName'), <input value={form.lastName} onChange={(e) => set('lastName', e.target.value)} autoComplete="off" {...inputProps('lastName')} />, undefined, true)}
                  {field('nickname', t('fields.nickname'), <input value={form.nickname} onChange={(e) => set('nickname', e.target.value)} />)}
                  {field('sex', t('fields.sex'), (
                    <Select value={form.sex} onChange={(e) => set('sex', e.target.value as IndividualForm['sex'])} {...inputProps('sex')}>
                      <option value="">{t('common.select')}</option>
                      <option value="F">{t('sex.F')}</option>
                      <option value="M">{t('sex.M')}</option>
                    </Select>
                  ), undefined, true)}
                  <label className="check md:col-span-2">
                    <input type="checkbox" checked={form.dobEstimated} onChange={(e) => set('dobEstimated', e.target.checked)} />
                    {t('individuals.dobUnknown')}
                  </label>
                  {form.dobEstimated
                    ? field('dob', t('fields.estimatedAge'), <input type="number" min={0} max={120} value={estimatedAge} onChange={(e) => applyEstimatedAge(e.target.value)} {...inputProps('dob')} />, form.dob ? t('individuals.estimatedDobHint', { date: formatDate(form.dob, i18n.language) }) : undefined, true)
                    : field('dob', t('fields.dob'), <input type="date" value={form.dob} max={new Date().toISOString().slice(0, 10)} onChange={(e) => set('dob', e.target.value)} {...inputProps('dob')} />, age != null ? t('fields.ageYears', { count: age }) : undefined, true)}
                </div>
              </Card>

              <Card title={`2. ${t('individuals.section.documents')}`}>
                <div className={grid}>
                  {field('idNumber', t('fields.idNumber'), <input value={form.idNumber} onChange={(e) => set('idNumber', e.target.value)} placeholder="ex.: 184211" />)}
                  {field('nib', t('fields.nib'), <input value={form.nib} inputMode="numeric" onChange={(e) => set('nib', e.target.value)} {...inputProps('nib')} />, t('individuals.nibHint'))}
                  {field('phone', t('fields.phone'), <input value={form.phone} type="tel" onChange={(e) => set('phone', e.target.value)} {...inputProps('phone')} />)}
                </div>
              </Card>

              <Card title={`3. ${t('individuals.section.address')}`}>
                <div className={grid}>
                  {field('districtId', t('fields.district'), (
                    <Select value={form.districtId} onChange={(e) => { set('districtId', e.target.value); set('subLocationId', '') }} {...inputProps('districtId')}>
                      <option value="">{t('common.select')}</option>
                      {districts.data?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </Select>
                  ), undefined, true)}
                  {field('subLocationId', t('fields.municipality'), (
                    <Select value={form.subLocationId} onChange={(e) => set('subLocationId', e.target.value)} disabled={!form.districtId}>
                      <option value="">{form.districtId ? t('common.select') : t('individuals.pickDistrictFirst')}</option>
                      {municipalities.data?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </Select>
                  ))}
                </div>
                <p className="mt-2.5 text-[13px] text-muted-2">{t('individuals.cascadeHint')}</p>
              </Card>
            </>
          }
          side={
            <>
              {dupNodes.length > 0 && (
                <section className="rounded-lg border border-warn-line bg-warn-softer p-4 text-warn-strong" aria-live="polite">
                  <p className="font-bold text-warn">{t('individuals.possibleDuplicate')}</p>
                  <p className="mt-1 mb-2.5 text-[13px]">{t('individuals.possibleDuplicateBody', { count: dupNodes.length })}</p>
                  {dupNodes.map((d) => (
                    <div key={d.id} className="mb-2 rounded-md border border-warn-line bg-white p-2.5 text-[13px] text-ink">
                      <b>{d.firstName} {d.lastName}</b><br />
                      <span className="text-muted-2">{formatDate(d.dob, i18n.language)} · {d.location?.name ?? '—'}</span><br />
                      <Link to={`/individuals/${d.uuid ?? d.id}`} target="_blank" rel="noreferrer" className="font-semibold">{t('individuals.openRecord')}</Link>
                    </div>
                  ))}
                  <button type="button" className="link-btn text-warn" onClick={() => setDismissedDup(dupKey)}>{t('individuals.notSamePerson')}</button>
                </section>
              )}
              {!existing && (
                <Card as="div" className="text-[13px]">
                  <p className="mb-1 font-bold">{t('individuals.checkWhileTyping')}</p>
                  <p className="text-muted">{t('individuals.checkWhileTypingBody')}</p>
                </Card>
              )}
            </>
          }
        />
      </Page>
      <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-line bg-white px-4 sm:px-8 py-3 shadow-[0_-4px_12px_rgba(0,0,0,.04)]">
        <span className="mr-auto text-[13px] text-muted-2">{dirty ? t('form.unsaved') : t('form.noChanges')}</span>
        <Link to={existing ? `/individuals/${existing.uuid}` : '/individuals'} className="btn">{t('common.cancel')}</Link>
        <button type="submit" className="btn btn-primary" disabled={saving || (!!existing && !dirty)}>
          {saving && <span className="spinner size-3.5 border-t-white" />}
          {saving ? t('form.saving') : existing ? t('common.save') : t('individuals.enrol')}
        </button>
      </div>
      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title={t('form.leaveTitle')}
          message={t('form.leaveMessage')}
          confirmLabel={t('form.leave')}
          danger
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        />
      )}
    </form>
  )
}
