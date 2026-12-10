import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { restUpload } from '../../api/rest'
import { MutationFailedError, MutationTimeoutError, waitForMutation } from '../../api/asyncMutation'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { gqlRequest } from '../../api/client'
import { Select } from '../../ui/Select'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { cn } from '../../ui/cn'
import { toUuid } from '../common/relayId'
import { UploadPayrollsQuery, UploadPlansQuery } from './listUploadQueries'

const API = '/api/payroll/beneficiarios/importar/'
type Step = 'simulate' | 'confirm' | 'done'
type Result = { output: string; dry: boolean }

/** "Suspensos (fora da lista) : N" + "Graduados (fora da lista) : M" from the dry-run report. */
export function expectedExits(output: string): number | null {
  const n = (label: string) => { const m = new RegExp(`${label}\\s*\\(fora da lista\\)\\s*:\\s*(\\d+)`, 'i').exec(output); return m ? Number(m[1]) : null }
  const s = n('Suspensos'), g = n('Graduados')
  return s == null && g == null ? null : (s ?? 0) + (g ?? 0)
}

const ALERT = /(CONFLITOS|ERROS|SEM NIB V[ÁA]LIDO)\s*:\s*([1-9]\d*)/i
function Report({ text }: { text: string }) {
  let inFinal = false
  return (
    <pre className="max-h-[480px] overflow-auto rounded-lg border border-line bg-neutral-soft p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap">
      {text.split('\n').map((line, i) => {
        if (/Verifica[çc][ãa]o final/i.test(line)) inFinal = true
        return <div key={i} className={cn(ALERT.test(line) && 'bg-danger-soft font-semibold text-danger', inFinal && 'bg-ok-soft font-semibold text-ok')}>{line || ' '}</div>
      })}
    </pre>
  )
}

/** /payrolls/upload-list — PFV monthly list: simulate (dry_run) then confirm with the expected number of exits. */
export function PayrollListUploadPage() {
  const { t } = useTranslation()
  const u = (k: string) => t(`payrolls.upload.${k}`)
  useBreadcrumbs([{ label: t('nav.section.payments') }, { label: t('nav.payrolls'), to: '/payrolls' }, { label: u('title') }])
  const plans = useQuery({ queryKey: ['uploadPlans'], queryFn: () => gqlRequest(UploadPlansQuery), staleTime: 300_000 })
  const payrolls = useQuery({ queryKey: ['uploadPayrolls'], queryFn: () => gqlRequest(UploadPayrollsQuery) })

  const [file, setFile] = useState<File | null>(null)
  const [fixes, setFixes] = useState<File | null>(null)
  const [plan, setPlan] = useState('')
  const [payroll, setPayroll] = useState('')
  const [sheet, setSheet] = useState('')
  const [benefitType, setBenefitType] = useState('')
  const [suspend, setSuspend] = useState(true)
  const [expected, setExpected] = useState('')
  const [step, setStep] = useState<Step>('simulate')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)

  const reset = () => { setStep('simulate'); setResult(null); setExpected('') }
  const validate = (dry: boolean): string | null => {
    if (!file) return u('errFile')
    if (!/\.xlsx$/i.test(file.name)) return u('errXlsx')
    if (fixes && !/\.csv$/i.test(fixes.name)) return u('errCsv')
    if (suspend && !plan) return u('errPlan')
    if (!dry && suspend && !/^\d+$/.test(expected.trim())) return u('errExpected')
    return null
  }
  const run = async (dry: boolean) => {
    const v = validate(dry)
    if (v) return setError(v)
    setError(null); setBusy(true)
    try {
      const f = new FormData()
      f.append('file', file!)
      if (fixes) f.append('correcoes', fixes)
      f.append('dry_run', String(dry))
      if (plan) f.append('benefit_plan_id', toUuid(plan))
      if (payroll) f.append('payroll_id', payroll)
      if (sheet.trim()) f.append('sheet', sheet.trim())
      if (benefitType.trim()) f.append('benefit_type', benefitType.trim())
      f.append('suspender_ausentes', String(suspend))
      if (!dry && suspend) f.append('suspensos_esperados', expected.trim())
      const res = await restUpload<{ clientMutationId?: string }>(API, f)
      if (!res.clientMutationId) throw new Error(u('errNoId'))
      const log = await waitForMutation(res.clientMutationId, { interval: 2000, maxInterval: 3000, timeout: 30 * 60_000 })
      let output = ''
      try { output = String((typeof log.jsonExt === 'string' ? JSON.parse(log.jsonExt) : log.jsonExt)?.output ?? '') } catch { output = String(log.jsonExt ?? '') }
      setResult({ output, dry })
      if (dry) { const n = expectedExits(output); setExpected(n == null ? '' : String(n)); setStep('confirm') } else setStep('done')
    } catch (e) {
      setError(e instanceof MutationFailedError ? e.details.join(' ') || e.message : e instanceof MutationTimeoutError ? t('errors.stillProcessing') : (e as Error).message)
    } finally { setBusy(false) }
  }

  const locked = step !== 'simulate' || busy
  const planRows = (plans.data?.benefitPlan?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const payrollRows = (payrolls.data?.payroll?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  return (
    <Page className="max-w-[1100px]">
      <BackLink to="/payrolls">{t('nav.payrolls')}</BackLink>
      <PageHeader title={u('title')} subtitle={u('subtitle')} />
      <ol className="flex flex-wrap gap-2 text-sm font-semibold">
        {(['simulate', 'confirm', 'done'] as const).map((s, i) => (
          <li key={s} className={cn('rounded-full border px-3 py-1', step === s ? 'border-primary bg-primary text-white' : 'border-line bg-white text-ink-2')}>{i + 1}. {u(`step.${s}`)}</li>
        ))}
      </ol>

      <Card title={u('files')}>
        <fieldset disabled={locked} className="m-0 grid min-w-0 gap-4 border-0 p-0 sm:grid-cols-2">
          <label className="field"><span>{u('file')} *</span><input type="file" accept=".xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
          <label className="field"><span>{u('fixes')}</span><input type="file" accept=".csv" onChange={(e) => setFixes(e.target.files?.[0] ?? null)} /></label>
          <label className="field"><span>{u('plan')}{suspend && ' *'}</span>
            <Select value={plan} onChange={(e) => setPlan(e.target.value)}>
              <option value="">{t('common.select')}</option>
              {planRows.map((p) => <option key={p.id} value={p.id}>{`${p.code} · ${p.name}`}</option>)}
            </Select>
          </label>
          <label className="field"><span>{u('payroll')}</span>
            <Select value={payroll} onChange={(e) => setPayroll(e.target.value)}>
              <option value="">{u('payrollNone')}</option>
              {payrollRows.map((p) => <option key={p.id} value={p.uuid ?? toUuid(p.id)}>{p.name}</option>)}
            </Select>
          </label>
          <label className="field"><span>{u('sheet')}</span><input value={sheet} onChange={(e) => setSheet(e.target.value)} /></label>
          <label className="field"><span>{u('benefitType')}</span><input value={benefitType} onChange={(e) => setBenefitType(e.target.value)} /></label>
          <label className="check sm:col-span-2"><input type="checkbox" checked={suspend} onChange={(e) => setSuspend(e.target.checked)} /> {u('suspend')}</label>
        </fieldset>
        <details className="mt-4 text-sm text-ink-2">
          <summary className="cursor-pointer font-semibold">{u('help.title')}</summary>
          <p className="mt-2">{u('help.csv')}</p>
          <pre className="mt-2 rounded bg-neutral-soft p-2 font-mono text-xs">tipo,index,valor_anterior,valor_novo,referencia</pre>
          <p className="mt-2">{u('help.types')}</p>
          <p className="mt-2 font-semibold text-warn">{u('help.excel')}</p>
        </details>
      </Card>

      {error && <Alert kind="error">{error}</Alert>}
      {busy && <Alert kind="info"><span className="spinner mr-2 size-4 align-middle" aria-hidden="true" />{u('running')}</Alert>}

      {step === 'simulate' && (
        <div className="flex justify-end"><button className="btn btn-primary" disabled={busy} onClick={() => void run(true)}>{u('simulate')}</button></div>
      )}

      {result && (
        <Card title={result.dry ? u('reportDry') : u('reportFinal')}>
          <Report text={result.output || '—'} />
        </Card>
      )}

      {step === 'confirm' && (
        <Card title={u('step.confirm')}>
          <div className="flex flex-wrap items-end gap-4">
            {suspend && (
              <label className="field w-64"><span>{u('expected')} *</span>
                <input inputMode="numeric" value={expected} onChange={(e) => setExpected(e.target.value)} />
              </label>
            )}
            <p className="flex-1 text-sm text-ink-2">{u('confirmHint')}</p>
            <button className="btn" disabled={busy} onClick={reset}>{u('back')}</button>
            <button className="btn btn-primary" disabled={busy} onClick={() => void run(false)}>{u('confirm')}</button>
          </div>
        </Card>
      )}

      {step === 'done' && <div className="flex justify-end"><button className="btn" onClick={reset}>{u('again')}</button></div>}
    </Page>
  )
}
