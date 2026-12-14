import { Select } from '../../ui/Select'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { toast } from '../../ui/toast'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { readIndividual } from '../individuals/mapping'
import { IndividualDetailQuery, IndividualListQuery } from '../individuals/queries'
import { mainCategories, subcategoriesOf, useTicketLookups } from './mapping'
import { useLocations } from '../common/locations'
import { CreateTicketMutation, TicketByMutationQuery } from './queries'

interface Reporter { uuid: string; name: string; detail: string }
interface Form {
  title: string
  description: string
  dateOfIncident: string
  priorityId: string
  categoryId: string
  flagsId: string
  channelId: string
  reporterName: string
  reporterPhone: string
  reporterOtherContact: string
  mainCategoryId: string
  reporterDob: string
  reporterGender: string
  reporterDistrictId: string
  reporterLocality: string
  reporterIdNumber: string
  isAnonymous: boolean
  involvesChildren: boolean
}
const empty: Form = { title: '', description: '', dateOfIncident: '', priorityId: '', categoryId: '', flagsId: '', channelId: '', reporterName: '', reporterPhone: '', reporterOtherContact: '', mainCategoryId: '', reporterDob: '', reporterGender: '', reporterDistrictId: '', reporterLocality: '', reporterIdNumber: '', isAnonymous: false, involvesChildren: false }
type Errors = Partial<Record<keyof Form | 'reporter', string>>

export function GrievanceFormPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const prefillId = params.get('individual')
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.grievances'), to: '/grievances' }, { label: t('grievances.form.title') }])
  const lookups = useTicketLookups()
  const [form, setForm] = useState<Form>(empty)
  const [reporter, setReporter] = useState<Reporter | null>(null)
  const [term, setTerm] = useState('')
  const [debounced, setDebounced] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string[] | null>(null)
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }))

  useEffect(() => { const h = setTimeout(() => setDebounced(term.trim()), 300); return () => clearTimeout(h) }, [term])
  const prefill = useQuery({ queryKey: ['individual', prefillId], enabled: !!prefillId, queryFn: () => gqlRequest(IndividualDetailQuery, { id: prefillId! }) })
  useEffect(() => {
    const n = prefill.data?.individual?.edges[0]?.node
    if (n) {
      const v = readIndividual(n)
      setReporter({ uuid: n.uuid ?? n.id, name: v.fullName, detail: [v.idNumber, v.legacyDistrict].filter(Boolean).join(' · ') })
    }
  }, [prefill.data])
  const matches = useQuery({
    queryKey: ['reporterSearch', debounced],
    enabled: debounced.length >= 2 && !reporter,
    queryFn: () => gqlRequest(IndividualListQuery, { search: debounced, first: 6 }),
  })
  const options = (matches.data?.individual?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))

  const districts = useLocations('D', null, !form.isAnonymous && !reporter)
  const subs = form.mainCategoryId ? subcategoriesOf(lookups.data?.categories, form.mainCategoryId) : []
  const validate = (): Errors => {
    const e: Errors = {}
    if (!form.title.trim()) e.title = 'validation.required'
    if (!form.description.trim()) e.description = 'validation.required'
    if (!form.mainCategoryId) e.mainCategoryId = 'validation.required'
    else if (!form.categoryId) e.categoryId = 'validation.required'
    if (!form.channelId) e.channelId = 'validation.required'
    if (!form.isAnonymous && !reporter && !form.reporterName.trim()) e.reporter = 'validation.required'
    if (!form.isAnonymous && !reporter) {
      if (!form.reporterDob) e.reporterDob = 'validation.required'
      else if (form.reporterDob > new Date().toISOString().slice(0, 10)) e.reporterDob = 'validation.dobFuture'
      if (!form.reporterGender) e.reporterGender = 'validation.required'
      if (!form.reporterDistrictId) e.reporterDistrictId = 'validation.required'
    }
    if (form.dateOfIncident && form.dateOfIncident > new Date().toISOString().slice(0, 10)) e.dateOfIncident = 'validation.dobFuture'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    setSaving(true)
    setSubmitError(null)
    const title = form.title.trim()
    const who = form.isAnonymous ? {} : reporter
      ? { reporterType: 'Individual', reporterId: reporter.uuid, reporterName: reporter.name }
      : { reporterName: form.reporterName.trim(), reporterPhone: form.reporterPhone.trim() || undefined, reporterOtherContact: form.reporterOtherContact.trim() || undefined,
          reporterDob: form.reporterDob, reporterGender: form.reporterGender, reporterDistrictId: form.reporterDistrictId,
          reporterLocality: form.reporterLocality.trim() || undefined, reporterIdNumber: form.reporterIdNumber.trim() || undefined }
    try {
      const cmid = await runAsyncMutation(CreateTicketMutation, {
        title,
        description: form.description.trim(),
        status: 'RECEIVED',
        categoryId: form.categoryId,
        flagsId: form.flagsId || undefined,
        channelId: form.channelId,
        priorityId: form.priorityId || undefined,
        dateOfIncident: form.dateOfIncident || undefined,
        isAnonymous: form.isAnonymous,
        involvesChildren: form.involvesChildren,
        ...who,
      }, t('grievances.createLabel', { title }))
      const created = await gqlRequest(TicketByMutationQuery, { clientMutationId: cmid })
      await queryClient.invalidateQueries({ queryKey: ['tickets'] })
      await queryClient.invalidateQueries({ queryKey: ['ticketCounts'] })
      toast(t('grievances.created'), 'ok')
      const id = created.tickets?.edges[0]?.node?.id
      navigate(id ? `/grievances/${id}` : '/grievances', { replace: true })
    } catch (err) {
      if (err instanceof MutationFailedError) setSubmitError(err.details.length ? err.details : [err.message])
      else if (err instanceof MutationTimeoutError) setSubmitError([t('errors.stillProcessing')])
      else setSubmitError([(err as Error).message])
      setSaving(false)
    }
  }

  const field = (k: keyof Errors, label: string, input: ReactNode, hint?: ReactNode, required = false, className?: string) => (
    <label className={cn('field', className)}>
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      {input}
      {errors[k] ? <span className="field-error" id={`err-${k}`}>{t(errors[k]!)}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
  const aria = (k: keyof Errors, required = false) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `err-${k}` : undefined, 'aria-required': required || undefined })
  const lookupSelect = (k: 'priorityId' | 'categoryId' | 'channelId' | 'flagsId' | 'mainCategoryId', options: { id: string; nome: string }[] | undefined, required: boolean) => (
    <Select value={form[k]} onChange={(e) => set(k, e.target.value)} {...aria(k, required)}>
      <option value="">{t('common.select')}</option>
      {options?.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
    </Select>
  )
  const grid = 'grid gap-4 md:grid-cols-2'

  return (
    <Page className="max-w-[920px]!">
      <BackLink to="/grievances">{t('nav.grievances')}</BackLink>
      <PageHeader title={t('grievances.form.title')} subtitle={t('individuals.requiredHint')} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Card title={`1. ${t('grievances.form.whatHappened')}`}>
          <div className={grid}>
            {field('title', t('grievances.form.titleField'), <input value={form.title} onChange={(e) => set('title', e.target.value)} {...aria('title', true)} />, t('grievances.form.titleHint'), true, 'md:col-span-2')}
            {field('description', t('grievances.description'), <textarea rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} {...aria('description', true)} />, undefined, true, 'md:col-span-2')}
            {field('dateOfIncident', t('grievances.incidentDate'), <input type="date" value={form.dateOfIncident} max={new Date().toISOString().slice(0, 10)} onChange={(e) => set('dateOfIncident', e.target.value)} {...aria('dateOfIncident')} />)}
            <label className="check self-end pb-2.5">
              <input type="checkbox" checked={form.involvesChildren} onChange={(e) => set('involvesChildren', e.target.checked)} />
              {t('grievances.involvesChildren')}
            </label>
          </div>
        </Card>

        <Card title={`2. ${t('grievances.form.who')}`}>
          <label className="check mb-4">
            <input type="checkbox" checked={form.isAnonymous} onChange={(e) => set('isAnonymous', e.target.checked)} />
            {t('grievances.form.anonymous')}
          </label>
          {!form.isAnonymous && (reporter ? (
            <div className="flex items-center justify-between gap-3 rounded-md border border-line bg-subtle px-4 py-3">
              <div>
                <p className="font-semibold">{reporter.name}</p>
                {reporter.detail && <p className="text-sm text-muted">{reporter.detail}</p>}
              </div>
              <button type="button" className="btn btn-sm" onClick={() => { setReporter(null); setTerm('') }}>{t('grievances.form.change')}</button>
            </div>
          ) : (
            <div className={grid}>
              <div className="md:col-span-2">
                {field('reporter', t('grievances.form.reporterSearch'), <input value={term} onChange={(e) => setTerm(e.target.value)} role="combobox" aria-expanded={options.length > 0} aria-controls="reporter-options" autoComplete="off" {...aria('reporter')} />, t('grievances.form.reporterSearchHint'))}
                {options.length > 0 && (
                  <ul id="reporter-options" role="listbox" className="mt-1 overflow-hidden rounded-md border border-line bg-white shadow-sm">
                    {options.map((o) => {
                      const v = readIndividual(o)
                      return (
                        <li key={o.id} role="option" aria-selected={false}>
                          <button type="button" className="w-full cursor-pointer border-0 bg-transparent px-3 py-2 text-left text-sm hover:bg-hover" onClick={() => setReporter({ uuid: o.uuid ?? o.id, name: v.fullName, detail: [v.idNumber, o.distrito].filter(Boolean).join(' · ') })}>
                            <b>{v.fullName}</b>{v.nickname && <span className="text-muted"> “{v.nickname}”</span>}
                            <span className="block text-xs text-muted-2">{[v.idNumber, o.distrito].filter(Boolean).join(' · ')}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
              {field('reporterName', t('grievances.form.reporterName'), <input value={form.reporterName} onChange={(e) => set('reporterName', e.target.value)} />)}
              {field('reporterPhone', t('grievances.form.phone'), <input type="tel" value={form.reporterPhone} onChange={(e) => set('reporterPhone', e.target.value)} />)}
              {field('reporterOtherContact', t('grievances.form.otherContact'), <input value={form.reporterOtherContact} onChange={(e) => set('reporterOtherContact', e.target.value)} />)}
              {!reporter && <>
                {field('reporterDob', t('grievances.form.dob'), <input type="date" max={new Date().toISOString().slice(0, 10)} value={form.reporterDob} onChange={(e) => set('reporterDob', e.target.value)} />, undefined, true)}
                {field('reporterGender', t('grievances.form.gender'), <Select value={form.reporterGender} onChange={(e) => set('reporterGender', e.target.value)}><option value="">—</option><option value="M">{t('grievances.form.male')}</option><option value="F">{t('grievances.form.female')}</option></Select>, undefined, true)}
                {field('reporterDistrictId', t('grievances.form.district'), <Select value={form.reporterDistrictId} onChange={(e) => set('reporterDistrictId', e.target.value)}><option value="">—</option>{(districts.data ?? []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select>, undefined, true)}
                {field('reporterLocality', t('grievances.form.locality'), <input value={form.reporterLocality} onChange={(e) => set('reporterLocality', e.target.value)} />)}
                {field('reporterIdNumber', t('grievances.form.idNumber'), <input value={form.reporterIdNumber} onChange={(e) => set('reporterIdNumber', e.target.value)} />)}
              </>}
            </div>
          ))}
        </Card>

        <Card title={`3. ${t('grievances.form.classification')}`}>
          <div className="grid gap-4 md:grid-cols-3">
            {field('mainCategoryId', t('grievances.category'), <Select value={form.mainCategoryId} onChange={(e) => { const v = e.target.value; setForm((f) => ({ ...f, mainCategoryId: v, categoryId: v && subcategoriesOf(lookups.data?.categories, v).length === 0 ? v : '' })) }} aria-required><option value="">{t('common.select')}</option>{mainCategories(lookups.data?.categories).map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}</Select>, undefined, true)}
            {subs.length > 0 && field('categoryId', t('grievances.subcategory'), lookupSelect('categoryId', subs, true), undefined, true)}
            {field('channelId', t('grievances.channel'), lookupSelect('channelId', lookups.data?.channels, true), undefined, true)}
            {field('priorityId', t('grievances.priority'), lookupSelect('priorityId', lookups.data?.priorities, false))}
            {field('flagsId', t('grievances.flags'), lookupSelect('flagsId', lookups.data?.flags, false))}
          </div>
        </Card>

        {submitError && <Alert kind="error"><ul>{submitError.map((m) => <li key={m}>{m}</li>)}</ul></Alert>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={() => navigate('/grievances')}>{t('common.cancel')}</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving && <span className="spinner size-4" aria-hidden="true" />}{t('grievances.form.submit')}</button>
        </div>
      </form>
    </Page>
  )
}
