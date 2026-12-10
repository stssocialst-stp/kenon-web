import { Select } from '../../ui/Select'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { Dialog } from '../../ui/Dialog'
import { formatDate } from '../../ui/format'
import { toast } from '../../ui/toast'
import { GroupListQuery } from '../groups/queries'
import { IndividualListQuery } from '../individuals/queries'
import { readIndividual } from '../individuals/mapping'
import { Picker, useDebounced } from '../school/parts'
import { CreateBeneficiaryMutation, CreateGroupBeneficiaryMutation, UpdateBeneficiaryMutation, UpdateGroupBeneficiaryMutation } from './queries'

export const BENEFICIARY_STATUSES = ['POTENTIAL', 'ACTIVE', 'GRADUATED', 'SUSPENDED'] as const
export type BeneficiaryStatusValue = (typeof BENEFICIARY_STATUSES)[number]

const errText = (e: unknown) => (e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message)
const CONCURRENCY = 4
const today = () => new Date().toISOString().slice(0, 10)

/** Refreshes the beneficiary list, the status counts and the plan header after a change. */
function useRefresh() {
  const qc = useQueryClient()
  return async () => {
    await Promise.all([qc.invalidateQueries({ queryKey: ['beneficiaries'] }), qc.invalidateQueries({ queryKey: ['beneficiaryCounts'] })])
  }
}

type Subject = { id: string; uuid: string; label: string; sub: string }

export function AddBeneficiaryDialog({ planId, isGroup, onClose }: { planId: string; isGroup: boolean; onClose(): void }) {
  const { t, i18n } = useTranslation()
  const refresh = useRefresh()
  const [term, setTerm] = useState('')
  const q = useDebounced(term)
  const [picked, setPicked] = useState<Subject | null>(null)
  const [status, setStatus] = useState<BeneficiaryStatusValue>('POTENTIAL')
  const [from, setFrom] = useState(today())
  const [error, setError] = useState<string>()
  const search = useQuery({
    queryKey: ['beneficiaryPick', isGroup, q],
    enabled: !picked && q.length >= 2,
    queryFn: async (): Promise<Subject[]> => {
      if (isGroup) {
        const r = await gqlRequest(GroupListQuery, { first: 8, search: q })
        return (r.group?.edges ?? []).flatMap((e) => (e?.node?.uuid ? [e.node] : [])).map((g) => ({
          id: g.id, uuid: g.uuid!, label: g.code, sub: g.head ? `${g.head.firstName} ${g.head.lastName}` : t('groups.noHead'),
        }))
      }
      const r = await gqlRequest(IndividualListQuery, { first: 8, search: q })
      return (r.individual?.edges ?? []).flatMap((e) => (e?.node?.uuid ? [e.node] : [])).map((i) => {
        const v = readIndividual(i)
        return { id: i.id, uuid: i.uuid!, label: v.fullName, sub: [formatDate(i.dob, i18n.language), i.location?.name].filter(Boolean).join(' · ') }
      })
    },
  })
  const add = useMutation({
    mutationFn: () => {
      const label = t('benefitPlans.ben.addLabel', { name: picked!.label })
      const base = { benefitPlanId: planId, status, dateValidFrom: from }
      return isGroup
        ? runAsyncMutation(CreateGroupBeneficiaryMutation, { ...base, groupId: picked!.uuid }, label)
        : runAsyncMutation(CreateBeneficiaryMutation, { ...base, individualId: picked!.uuid }, label)
    },
    onSuccess: async () => { await refresh(); toast(t('benefitPlans.ben.added', { name: picked!.label }), 'ok'); onClose() },
    onError: (e) => toast(errText(e), 'error'),
  })
  return (
    <Dialog title={t(isGroup ? 'benefitPlans.ben.addGroup' : 'benefitPlans.ben.addIndividual')} onClose={onClose} className="w-[min(600px,calc(100vw-32px))]"
      actions={<>
        <button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className="btn btn-primary" disabled={add.isPending} onClick={() => { if (!picked) { setError('validation.required'); return } add.mutate() }}>
          {add.isPending ? t('school.saving') : t('benefitPlans.ben.add')}
        </button>
      </>}>
      <Picker<Subject> label={t(isGroup ? 'benefitPlans.ben.group' : 'benefitPlans.ben.individual')} required picked={picked} onPick={(s) => { setPicked(s); setError(undefined) }}
        term={term} setTerm={setTerm} options={search.data ?? []} error={error}
        render={(s) => <><b>{s.label}</b> <span className="text-ink-3">· {s.sub}</span></>} describe={(s) => <><b>{s.label}</b><div className="text-ink-3">{s.sub}</div></>} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field"><span>{t('fields.status')}</span>
          <Select value={status} onChange={(e) => setStatus(e.target.value as BeneficiaryStatusValue)}>
            {BENEFICIARY_STATUSES.map((s) => <option key={s} value={s}>{t(`benefitPlans.status.${s}`)}</option>)}
          </Select>
        </label>
        <label className="field"><span>{t('benefitPlans.ben.from')}</span><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
      </div>
    </Dialog>
  )
}

/**
 * Changes the status of one or many beneficiaries. The backend has no bulk mutation, so each one
 * is sent in turn; the ones that fail (e.g. the plan is full) are reported and the rest still go.
 */
export function useChangeStatus(planId: string, isGroup: boolean) {
  const { t } = useTranslation()
  const refresh = useRefresh()
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const run = async (items: { uuid: string; name: string; dateValidFrom?: string | null }[], status: BeneficiaryStatusValue) => {
    setProgress({ done: 0, total: items.length })
    const failed: string[] = []
    let done = 0
    const one = async (b: (typeof items)[number]) => {
      const label = t('benefitPlans.ben.statusLabel', { name: b.name, status: t(`benefitPlans.status.${status}`) })
      const input = { id: b.uuid, benefitPlanId: planId, status, dateValidFrom: b.dateValidFrom ?? undefined }
      try {
        if (isGroup) await runAsyncMutation(UpdateGroupBeneficiaryMutation, input, label)
        else await runAsyncMutation(UpdateBeneficiaryMutation, input, label)
      } catch (e) {
        failed.push(`${b.name}: ${errText(e)}`)
      }
      setProgress({ done: ++done, total: items.length })
    }
    // A few at a time: fast enough for a page of 20, gentle on the server.
    const queue = [...items]
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => { for (let b = queue.shift(); b; b = queue.shift()) await one(b) }))
    await refresh()
    setProgress(null)
    const ok = items.length - failed.length
    if (ok) toast(t('benefitPlans.ben.statusDone', { count: ok, status: t(`benefitPlans.status.${status}`) }), 'ok')
    if (failed.length) toast(t('benefitPlans.ben.statusFailed', { count: failed.length }) + ' ' + failed.slice(0, 3).join(' · '), 'error')
    return failed.length === 0
  }
  return { run, progress }
}
