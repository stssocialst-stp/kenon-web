import { Select } from '../../ui/Select'
import { useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, MutationTimeoutError, runAsyncMutation } from '../../api/asyncMutation'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { toast } from '../../ui/toast'
import { formatDate, formatNumber } from '../../ui/format'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { BenefitPlanListQuery } from '../benefitPlans/queries'
import { PAYMENT_METHODS } from './mapping'
import { CreatePayrollMutation, PayrollFormOptionsQuery } from './queries'

const STEPS = ['plan', 'beneficiaries', 'payment', 'review'] as const
type Form = { benefitPlan: string; paymentPlan: string; cycle: string; method: string; point: string; paymentDate: string; name: string; confirmed: boolean }
const INITIAL: Form = { benefitPlan: '', paymentPlan: '', cycle: '', method: 'StrategyBistpPayment', point: '', paymentDate: '', name: '', confirmed: false }

/** The legacy screen sends Relay ids decoded to UUIDs; ours are already UUIDs in the mocks, so strip any Relay wrapper. */
function toUuid(id: string): string {
  try {
    const raw = atob(id)
    const v = raw.slice(raw.indexOf(':') + 1)
    return /^[0-9a-f-]{36}$/i.test(v) ? v : id
  } catch {
    return id
  }
}

export function PayrollFormPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  useBreadcrumbs([{ label: t('nav.section.payments') }, { label: t('nav.payrolls'), to: '/payrolls' }, { label: t('payrolls.form.title') }])
  const [step, setStep] = useState(0)
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState<Form>(() => ({ ...INITIAL, benefitPlan: searchParams.get('plan') ?? '' }))
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({})
  const [submitError, setSubmitError] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)
  const plans = useQuery({ queryKey: ['benefitPlans', 'form'], queryFn: () => gqlRequest(BenefitPlanListQuery, { first: 100, orderBy: ['name'] }) })
  const planList = (plans.data?.benefitPlan?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const plan = planList.find((p) => p.id === form.benefitPlan)
  const options = useQuery({ queryKey: ['payrollFormOptions', plan?.uuid ?? plan?.id], queryFn: () => gqlRequest(PayrollFormOptionsQuery, { benefitPlanId: plan?.uuid ?? plan?.id }), enabled: !!plan })
  const paymentPlans = (options.data?.paymentPlan?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const points = (options.data?.paymentPoint?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const cycles = (options.data?.paymentCycle?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const cycle = cycles.find((c) => c.id === form.cycle)
  const point = points.find((p) => p.id === form.point)
  const paymentPlan = paymentPlans.find((p) => p.id === form.paymentPlan)
  const beneficiaries = plan ? (plan.type === 'GROUP' ? plan.groupbeneficiarySet?.totalCount : plan.beneficiarySet?.totalCount) ?? 0 : 0

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => {
      const next = { ...f, [k]: v }
      if (k === 'benefitPlan') { next.paymentPlan = ''; next.name = '' }
      return next
    })
    setErrors((e) => ({ ...e, [k]: undefined }))
  }
  const suggestedName = plan && cycle ? `${plan.name} — ${cycle.code}` : ''

  const validate = (s: number) => {
    const e: Partial<Record<keyof Form, string>> = {}
    if (s === 0) {
      if (!form.benefitPlan) e.benefitPlan = 'validation.required'
      if (!form.paymentPlan) e.paymentPlan = 'validation.required'
      if (!form.cycle) e.cycle = 'validation.required'
    }
    if (s === 1 && beneficiaries === 0) e.benefitPlan = 'payrolls.form.noBeneficiaries'
    if (s === 2) {
      if (!form.method) e.method = 'validation.required'
      if (form.method === 'StrategyBistpPayment' && !form.paymentDate) e.paymentDate = 'payrolls.form.dateRequiredBistp'
      if (form.paymentDate && form.paymentDate < new Date().toISOString().slice(0, 10)) e.paymentDate = 'payrolls.form.datePast'
    }
    if (s === 3) {
      if (!(form.name || suggestedName).trim()) e.name = 'validation.required'
      if (!form.confirmed) e.confirmed = 'payrolls.form.confirmRequired'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }
  const next = () => { if (validate(step)) setStep((s) => Math.min(s + 1, STEPS.length - 1)) }

  const submit = async () => {
    if (!validate(3)) return
    setSubmitError(null)
    setSaving(true)
    const name = (form.name || suggestedName).trim()
    try {
      await runAsyncMutation(CreatePayrollMutation, {
        name,
        paymentPlanId: toUuid(form.paymentPlan),
        paymentCycleId: toUuid(form.cycle),
        paymentPointId: form.point ? toUuid(form.point) : null,
        paymentMethod: form.method,
        paymentDate: form.paymentDate || null,
        status: 'PENDING_APPROVAL',
        jsonExt: JSON.stringify({ advanced_criteria: [] }),
      }, t('payrolls.form.createLabel', { name }))
      await queryClient.invalidateQueries({ queryKey: ['payrolls'] })
      await queryClient.invalidateQueries({ queryKey: ['payrollCounts'] })
      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
      toast(t('payrolls.form.created'), 'ok')
      navigate('/payrolls', { replace: true })
    } catch (err) {
      if (err instanceof MutationFailedError) setSubmitError(err.details.length ? err.details : [err.message])
      else if (err instanceof MutationTimeoutError) setSubmitError([t('errors.stillProcessing')])
      else setSubmitError([(err as Error).message])
      setSaving(false)
    }
  }

  const field = (k: keyof Form, label: string, input: ReactNode, hint?: ReactNode, required = false) => (
    <label className="field">
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      {input}
      {errors[k] ? <span className="field-error" id={`err-${k}`}>{t(errors[k]!)}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
  const aria = (k: keyof Form) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `err-${k}` : undefined })
  const methodLabel = (m: string) => t(`payrolls.methods.${m}`)
  const row = (label: string, value: ReactNode, onEdit?: () => void) => (
    <div className="flex items-baseline justify-between gap-4 border-b border-line-soft py-2.5 text-sm last:border-0">
      <span className="text-muted">{label}</span>
      <span className="text-right font-medium">{value}{onEdit && <button type="button" className="link-btn ml-2" onClick={onEdit}>{t('payrolls.form.change')}</button>}</span>
    </div>
  )

  return (
    <Page className="max-w-[860px]!">
      <BackLink to="/payrolls">{t('nav.payrolls')}</BackLink>
      <PageHeader title={t('payrolls.form.title')} eyebrow={t('payrolls.form.stepOf', { n: step + 1, total: STEPS.length })} />
      <ol className="mt-5 grid grid-cols-4 gap-2" aria-label={t('payrolls.form.steps')}>
        {STEPS.map((k, i) => (
          <li key={k} aria-current={i === step ? 'step' : undefined} className={cn('flex items-center gap-2 border-t-[3px] pt-2 text-sm', i < step ? 'border-primary text-ink' : i === step ? 'border-primary font-semibold text-primary' : 'border-line text-muted')}>
            <span className={cn('flex size-6 items-center justify-center rounded-full text-xs font-bold', i < step ? 'bg-primary text-white' : i === step ? 'bg-primary-soft text-primary' : 'bg-subtle text-muted')}>{i < step ? '✓' : i + 1}</span>
            {t(`payrolls.form.step.${k}`)}
          </li>
        ))}
      </ol>

      <div className="mt-5 flex flex-col gap-4">
        {step === 0 && (
          <Card title={`1. ${t('payrolls.form.step.plan')}`}>
            <div className="grid gap-4 md:grid-cols-2">
              {field('benefitPlan', t('payrolls.form.benefitPlan'), (
                <Select value={form.benefitPlan} onChange={(e) => set('benefitPlan', e.target.value)} {...aria('benefitPlan')}>
                  <option value="">{t('common.select')}</option>
                  {planList.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.name}</option>)}
                </Select>), undefined, true)}
              {field('paymentPlan', t('payrolls.form.paymentPlan'), (
                <Select value={form.paymentPlan} disabled={!plan} onChange={(e) => set('paymentPlan', e.target.value)} {...aria('paymentPlan')}>
                  <option value="">{plan ? (paymentPlans.length ? t('common.select') : t('payrolls.form.noPaymentPlan')) : t('payrolls.form.pickPlanFirst')}</option>
                  {paymentPlans.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.name}</option>)}
                </Select>), t('payrolls.form.paymentPlanHint'), true)}
              {field('cycle', t('payrolls.cycle'), (
                <Select value={form.cycle} disabled={!plan} onChange={(e) => set('cycle', e.target.value)} {...aria('cycle')}>
                  <option value="">{t('common.select')}</option>
                  {cycles.map((c) => <option key={c.id} value={c.id}>{c.code} · {formatDate(c.startDate, lang)} – {formatDate(c.endDate, lang)}</option>)}
                </Select>), undefined, true)}
            </div>
          </Card>
        )}
        {step === 1 && plan && (
          <Card title={`2. ${t('payrolls.form.step.beneficiaries')}`}>
            <p className="text-[28px] font-bold tabular-nums">{formatNumber(beneficiaries, lang)}</p>
            <p className="text-sm text-muted">{t(plan.type === 'GROUP' ? 'payrolls.form.activeGroups' : 'payrolls.form.activeIndividuals')}</p>
            {errors.benefitPlan && <p className="field-error mt-2">{t(errors.benefitPlan)}</p>}
            <Alert kind="info"><span>{t('payrolls.form.criteriaNote')}</span></Alert>
          </Card>
        )}
        {step === 2 && (
          <Card title={`3. ${t('payrolls.form.step.payment')}`}>
            <fieldset className="mb-4">
              <legend className="mb-2 text-[13px] font-semibold text-ink-2">{t('payrolls.method')} *</legend>
              <div className="grid gap-2 md:grid-cols-3">
                {PAYMENT_METHODS.map((m) => (
                  <label key={m} className={cn('flex cursor-pointer flex-col gap-1 rounded-md border p-3 text-sm', form.method === m ? 'border-primary bg-primary-soft' : 'border-line')}>
                    <span className="flex items-center gap-2 font-semibold"><input type="radio" name="method" checked={form.method === m} onChange={() => set('method', m)} />{methodLabel(m)}</span>
                    <span className="text-xs text-muted">{t(`payrolls.methodHints.${m}`)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-4 md:grid-cols-2">
              {field('point', t('payrolls.form.point'), (
                <Select value={form.point} onChange={(e) => set('point', e.target.value)}>
                  <option value="">{t('payrolls.form.noPoint')}</option>
                  {points.map((p) => <option key={p.id} value={p.id}>{p.name}{p.location?.name ? ` · ${p.location.name}` : ''}</option>)}
                </Select>))}
              {field('paymentDate', t('payrolls.form.paymentDate'), <input type="date" min={new Date().toISOString().slice(0, 10)} value={form.paymentDate} onChange={(e) => set('paymentDate', e.target.value)} {...aria('paymentDate')} />,
                form.method === 'StrategyBistpPayment' ? t('payrolls.form.dateRequiredBistp') : undefined, form.method === 'StrategyBistpPayment')}
            </div>
          </Card>
        )}
        {step === 3 && plan && (
          <Card title={`4. ${t('payrolls.form.step.review')}`}>
            <div className="mb-4 grid grid-cols-2 gap-3">
              <div className="rounded-md bg-subtle p-3"><p className="text-xs text-muted">{t('payrolls.form.step.beneficiaries')}</p><p className="text-xl font-bold tabular-nums">{formatNumber(beneficiaries, lang)}</p></div>
              <div className="rounded-md bg-subtle p-3"><p className="text-xs text-muted">{t('payrolls.form.amount')}</p><p className="text-sm font-medium">{t('payrolls.form.amountServer')}</p></div>
            </div>
            {row(t('payrolls.form.benefitPlan'), `${plan.code} · ${plan.name}`, () => setStep(0))}
            {row(t('payrolls.form.paymentPlan'), paymentPlan ? `${paymentPlan.code} · ${paymentPlan.name}` : '—', () => setStep(0))}
            {row(t('payrolls.cycle'), cycle?.code ?? '—', () => setStep(0))}
            {row(t('payrolls.method'), methodLabel(form.method), () => setStep(2))}
            {row(t('payrolls.form.point'), point?.name ?? '—', () => setStep(2))}
            {row(t('payrolls.form.paymentDate'), form.paymentDate ? formatDate(form.paymentDate, lang) : '—', () => setStep(2))}
            <div className="mt-4">{field('name', t('payrolls.form.name'), <input value={form.name || suggestedName} onChange={(e) => set('name', e.target.value)} {...aria('name')} />, undefined, true)}</div>
            <label className="check mt-4 items-start">
              <input type="checkbox" checked={form.confirmed} onChange={(e) => set('confirmed', e.target.checked)} {...aria('confirmed')} />
              <span>{t('payrolls.form.confirm')}</span>
            </label>
            {errors.confirmed && <p className="field-error mt-1">{t(errors.confirmed)}</p>}
            <Alert kind="info"><span><b>{t('payrolls.form.nothingPaid')}</b> {t('payrolls.form.nothingPaidText')}</span></Alert>
          </Card>
        )}
        {submitError && <Alert kind="error"><ul>{submitError.map((m) => <li key={m}>{m}</li>)}</ul></Alert>}
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-muted">{t('payrolls.form.stepOf', { n: step + 1, total: STEPS.length })}</span>
          <div className="flex gap-2">
            {step === 0 ? <button type="button" className="btn" onClick={() => navigate('/payrolls')}>{t('common.cancel')}</button>
              : <button type="button" className="btn" onClick={() => setStep((s) => s - 1)}>{t('payrolls.form.back')}</button>}
            {step < STEPS.length - 1
              ? <button type="button" className="btn btn-primary" onClick={next}>{t('payrolls.form.next')}</button>
              : <button type="button" className="btn btn-primary" disabled={saving} onClick={() => void submit()}>{saving && <span className="spinner size-4" aria-hidden="true" />}{t('payrolls.form.submit')}</button>}
          </div>
        </div>
      </div>
    </Page>
  )
}
