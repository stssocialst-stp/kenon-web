import { Select } from '../../ui/Select'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { toUuid } from '../common/relayId'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { toast } from '../../ui/toast'
import { formatDate, formatNumber } from '../../ui/format'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { isOpenEnd, OPEN_END } from './openEnd'
import { criteriaJsonExt, RULE_FIELDS, type Rule } from './criteria'
import { BenefitPlanByMutationQuery, BenefitPlanCodeQuery, BenefitPlanDetailQuery, CreateBenefitPlanMutation, UpdateBenefitPlanMutation } from './queries'

type Form = { code: string; name: string; type: 'GROUP' | 'INDIVIDUAL'; description: string; from: string; to: string; max: string; ceiling: string; institution: string }
const INITIAL: Form = { code: '', name: '', type: 'GROUP', description: '', from: '', to: '', max: '', ceiling: '', institution: '' }
type Errors = Partial<Record<keyof Form, string>>

export function BenefitPlanFormPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.benefitPlans'), to: '/benefit-plans' }, { label: t(useParams().id ? 'benefitPlans.form.editTitle' : 'benefitPlans.form.title') }])
  const [form, setForm] = useState<Form>(INITIAL)
  const [rules, setRules] = useState<Rule[]>([])
  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)
  const { id: rawId } = useParams()
  const editId = rawId ? toUuid(rawId) : null
  const existing = useQuery({ queryKey: ['benefitPlan', editId], enabled: !!editId, queryFn: () => gqlRequest(BenefitPlanDetailQuery, { id: editId! }) })
  const orig = existing.data?.benefitPlan?.edges[0]?.node
  useEffect(() => {
    if (!orig) return
    setForm({ code: orig.code, name: orig.name, type: orig.type as Form['type'], description: orig.description ?? '', from: String(orig.dateValidFrom).slice(0, 10), to: orig.dateValidTo && !isOpenEnd(orig.dateValidTo) ? String(orig.dateValidTo).slice(0, 10) : '', max: orig.maxBeneficiaries != null ? String(orig.maxBeneficiaries) : '', ceiling: orig.ceilingPerBeneficiary != null ? String(orig.ceilingPerBeneficiary) : '', institution: orig.institution ?? '' })
  }, [orig])
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })) }

  const validate = () => {
    const e: Errors = {}
    if (!form.code.trim()) e.code = 'validation.required'
    else if (/\s/.test(form.code)) e.code = 'benefitPlans.form.codeSpaces'
    if (!form.name.trim()) e.name = 'validation.required'
    if (!form.from) e.from = 'validation.required'
    if (form.to && form.from && form.to < form.from) e.to = 'benefitPlans.form.toBeforeFrom'
    if (form.max && (!/^\d+$/.test(form.max) || Number(form.max) < 1)) e.max = 'benefitPlans.form.positive'
    if (form.ceiling && !(Number(form.ceiling) > 0)) e.ceiling = 'benefitPlans.form.positive'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setSubmitError(null)
    if (!validate()) { document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); return }
    setSaving(true)
    try {
      const code = form.code.trim().toUpperCase()
      const base = { code, name: form.name.trim(), type: form.type, description: form.description.trim() || null,
        dateValidFrom: form.from,
        // dateValidTo is Date! in the schema: an empty end date is sent as the agreed sentinel 2099-12-31.
        dateValidTo: form.to || OPEN_END,
        maxBeneficiaries: form.max ? Number(form.max) : null, ceilingPerBeneficiary: form.ceiling || null,
        institution: form.institution.trim() || null }
      if (editId && orig) {
        if (code !== orig.code) {
          const d = await gqlRequest(BenefitPlanCodeQuery, { code })
          if ((d.benefitPlan?.totalCount ?? 0) > 0) { setErrors({ code: 'benefitPlans.form.codeTaken' }); setSaving(false); return }
        }
        await runAsyncMutation(UpdateBenefitPlanMutation, { id: editId, ...base }, t('benefitPlans.form.updateLabel', { name: base.name }))
        await queryClient.invalidateQueries({ queryKey: ['benefitPlans'] })
        await queryClient.invalidateQueries({ queryKey: ['benefitPlan', editId] })
        toast(t('benefitPlans.form.updated'), 'ok')
        navigate(`/benefit-plans/${rawId}`, { replace: true })
        return
      }
      const dup = await gqlRequest(BenefitPlanCodeQuery, { code })
      if ((dup.benefitPlan?.totalCount ?? 0) > 0) { setErrors({ code: 'benefitPlans.form.codeTaken' }); setSaving(false); return }
      const cmid = await runAsyncMutation(CreateBenefitPlanMutation, { ...base, jsonExt: criteriaJsonExt(rules) }, t('benefitPlans.form.createLabel', { name: form.name.trim() }))
      const created = await gqlRequest(BenefitPlanByMutationQuery, { clientMutationId: cmid })
      await queryClient.invalidateQueries({ queryKey: ['benefitPlans'] })
      toast(t('benefitPlans.form.created'), 'ok')
      const id = created.benefitPlan?.edges[0]?.node?.id
      navigate(id ? `/benefit-plans/${id}` : '/benefit-plans', { replace: true })
    } catch (err) {
      if (err instanceof MutationFailedError) setSubmitError(err.details.length ? err.details : [err.message])
      else if (err instanceof MutationTimeoutError) setSubmitError([t('errors.stillProcessing')])
      else setSubmitError([(err as Error).message])
      setSaving(false)
    }
  }

  const field = (k: keyof Form, label: string, input: ReactNode, hint?: ReactNode, required = false, className?: string) => (
    <label className={cn('field', className)}>
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      {input}
      {errors[k] ? <span className="field-error" id={`err-${k}`}>{t(errors[k]!)}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
  const aria = (k: keyof Form, required = false) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `err-${k}` : undefined, 'aria-required': required || undefined })
  const setRule = (i: number, patch: Partial<Rule>) => setRules((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)))

  return (
    <Page className="max-w-[1100px]!">
      <BackLink to="/benefit-plans">{t('nav.benefitPlans')}</BackLink>
      <PageHeader title={t(editId ? 'benefitPlans.form.editTitle' : 'benefitPlans.form.title')} subtitle={t('individuals.requiredHint')} />
      <form onSubmit={submit} noValidate className="mt-2 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex flex-col gap-4">
          <Card title={`1. ${t('benefitPlans.form.identification')}`}>
            <div className="grid gap-4 md:grid-cols-[200px_minmax(0,1fr)]">
              {field('code', t('benefitPlans.form.code'), <input value={form.code} onChange={(e) => set('code', e.target.value.toUpperCase())} className="font-mono" maxLength={30} {...aria('code', true)} />, t('benefitPlans.form.codeHint'), true)}
              {field('name', t('benefitPlans.form.name'), <input value={form.name} onChange={(e) => set('name', e.target.value)} {...aria('name', true)} />, undefined, true)}
            </div>
            <fieldset className="mt-4">
              <legend className="mb-2 text-[13px] font-semibold text-ink-2">{t('benefitPlans.form.type')} *</legend>
              <div className="grid gap-2 md:grid-cols-2">
                {(['GROUP', 'INDIVIDUAL'] as const).map((k) => (
                  <label key={k} className={cn('flex cursor-pointer flex-col gap-1 rounded-md border p-3 text-sm', form.type === k ? 'border-primary bg-primary-soft' : 'border-line')}>
                    <span className="flex items-center gap-2 font-semibold"><input type="radio" name="type" checked={form.type === k} onChange={() => set('type', k)} />{t(`benefitPlans.type.${k}`)}</span>
                    <span className="text-xs text-muted">{t(`benefitPlans.form.typeHint.${k}`)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-4">{field('description', t('benefitPlans.form.description'), <textarea rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} />)}</div>
          </Card>

          <Card title={`2. ${t('benefitPlans.form.validity')}`}>
            <div className="grid gap-4 md:grid-cols-2">
              {field('from', t('benefitPlans.form.from'), <input type="date" value={form.from} onChange={(e) => set('from', e.target.value)} {...aria('from', true)} />, undefined, true)}
              {field('to', t('benefitPlans.form.to'), <input type="date" value={form.to} min={form.from || undefined} onChange={(e) => set('to', e.target.value)} {...aria('to', false)} />, t('benefitPlans.form.toHint'))}
              {field('max', t('benefitPlans.form.max'), <input inputMode="numeric" value={form.max} onChange={(e) => set('max', e.target.value.replace(/\D/g, ''))} {...aria('max')} />, t('benefitPlans.form.maxHint'))}
              {field('ceiling', t('benefitPlans.form.ceiling'), <input inputMode="decimal" value={form.ceiling} onChange={(e) => set('ceiling', e.target.value.replace(',', '.'))} {...aria('ceiling')} />, t('benefitPlans.form.ceilingHint'))}
              {field('institution', t('benefitPlans.form.institution'), <input value={form.institution} onChange={(e) => set('institution', e.target.value)} />, undefined, false, 'md:col-span-2')}
            </div>
          </Card>

          {!editId && <Card title={<>3. {t('benefitPlans.form.rules')} <span className="font-normal text-muted">({t('common.optional')})</span></>}>
            <p className="mb-3 text-sm text-muted">{t('benefitPlans.form.rulesHint')}</p>
            <div className="flex flex-col gap-2">
              {rules.map((r, i) => {
                const f = RULE_FIELDS.find((x) => x.key === r.field) ?? RULE_FIELDS[0]
                return (
                  <div key={i} className="field grid grid-cols-[auto_1fr_1fr_1fr_auto] items-center gap-2">
                    <span className="w-6 text-xs text-muted">{i > 0 ? t('benefitPlans.form.and') : ''}</span>
                    <Select aria-label={t('benefitPlans.form.ruleField')} value={r.field} onChange={(e) => setRule(i, { field: e.target.value, op: RULE_FIELDS.find((x) => x.key === e.target.value)!.ops[0] })}>
                      {RULE_FIELDS.map((x) => <option key={x.key} value={x.key}>{t(`benefitPlans.form.fields.${x.key}`)}</option>)}
                    </Select>
                    <Select aria-label={t('benefitPlans.form.ruleOp')} value={r.op} onChange={(e) => setRule(i, { op: e.target.value })}>
                      {f.ops.map((o) => <option key={o} value={o}>{t(`benefitPlans.form.ops.${o}`)}</option>)}
                    </Select>
                    <input aria-label={t('benefitPlans.form.ruleValue')} inputMode={f.type === 'integer' ? 'numeric' : undefined} value={r.value} onChange={(e) => setRule(i, { value: e.target.value })} />
                    <button type="button" className="btn btn-sm" onClick={() => setRules((rs) => rs.filter((_, j) => j !== i))}>{t('pep.plan.remove')}</button>
                  </div>
                )
              })}
              <button type="button" className="btn self-start" onClick={() => setRules((rs) => [...rs, { field: 'PMT', op: 'lt', value: '' }])}>+ {t('benefitPlans.form.addRule')}</button>
            </div>
          </Card>}
          {submitError && <Alert kind="error"><ul>{submitError.map((m) => <li key={m}>{m}</li>)}</ul></Alert>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn" onClick={() => navigate('/benefit-plans')}>{t('common.cancel')}</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving && <span className="spinner size-4" aria-hidden="true" />}{t(editId ? 'common.save' : 'benefitPlans.form.submit')}</button>
          </div>
        </div>
        <aside className="lg:sticky lg:top-[calc(var(--spacing-topbar,64px)+16px)] lg:self-start">
          <section className="card p-5">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">{t('benefitPlans.form.preview')}</p>
            <p className="mt-2 text-lg font-bold">{form.name || '—'}</p>
            <p className="font-mono text-sm text-muted">{form.code || '—'}</p>
            <p className="mt-2 text-sm">{t(`benefitPlans.type.${form.type}`)} · {form.from ? formatDate(form.from, lang) : '…'} – {form.to ? formatDate(form.to, lang) : '…'}</p>
            <p className="mt-1 text-sm text-muted">{form.max ? t('benefitPlans.form.places', { n: formatNumber(Number(form.max), lang) }) : t('benefitPlans.form.noLimit')}</p>
            {rules.some((r) => r.value.trim()) && <p className="mt-1 text-sm text-muted">{t('benefitPlans.form.rulesCount', { count: rules.filter((r) => r.value.trim()).length })}</p>}
          </section>
        </aside>
      </form>
    </Page>
  )
}
