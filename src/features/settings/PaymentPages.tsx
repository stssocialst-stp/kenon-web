import { Select } from '../../ui/Select'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { fetchAllNodes } from '../../api/fetchAll'
import { runAsyncMutation } from '../../api/asyncMutation'
import { formatDate } from '../../ui/format'
import { decodeId, useLocations, useLocalities } from '../common/locations'
import { toUuid } from '../common/relayId'
import { BenefitPlanListQuery } from '../benefitPlans/queries'
import { PepUsersQuery } from '../pep/queries'
import { SaveDialog, Shell, nodes } from './EducationPages'
import {
  CalculationRulesQuery, CreatePaymentPlanMutation, CreatePaymentPointMutation, DeletePaymentPlanMutation, DeletePaymentPointMutation,
  PaymentPlansQuery, PaymentPointsQuery, UpdatePaymentPlanMutation, UpdatePaymentPointMutation,
} from './payQueries'

/* ---------------- Payment points ---------------- */

type Point = { id: string; uuid?: string | null; name: string; location: { id: string; uuid: string; name: string; type: string; parent?: { uuid: string } | null }; ppm?: { id: string; username: string } | null }

export function PaymentPointsPage() {
  const { t } = useTranslation()
  const q = useQuery({ queryKey: ['setPoints'], queryFn: () => gqlRequest(PaymentPointsQuery) })
  const rows = nodes<Point>(q.data?.paymentPoint as never)
  return (
    <Shell<Point> kind="paymentPoints" right="paymentPointManage" deleteRight="paymentPointDelete" queryKey="setPoints" rows={rows} query={q} name={(r) => r.name} search={(r) => `${r.name} ${r.location.name}`}
      head={[t('settings.col.name'), t('settings.pay.location'), t('settings.pay.manager')]}
      cells={(r) => [r.name, r.location.name, r.ppm?.username ?? '—']}
      remove={(r) => runAsyncMutation(DeletePaymentPointMutation, { ids: [toUuid(r.uuid ?? r.id)] }, r.name)}
      form={(row, close) => <PointDialog row={row} onClose={close} />} />
  )
}

function PointDialog({ row, onClose }: { row?: Point; onClose(): void }) {
  const { t } = useTranslation()
  const users = useQuery({ queryKey: ['pepUsers'], queryFn: () => fetchAllNodes(PepUsersQuery, {}, (r) => r.users), staleTime: 300_000 })
  const districts = useLocations('D')
  const loc = row?.location
  const [f, setF] = useState({ name: row?.name ?? '', district: (loc?.type === 'D' ? loc.uuid : loc?.parent?.uuid) ?? '', locality: loc?.type === 'W' ? loc.id : '', ppm: row?.ppm?.id ?? '' })
  const localities = useLocalities(f.district || null, !!f.district)
  const locationId = decodeId(f.locality || districts.data?.find((d) => d.uuid === f.district)?.id || '')
  const input = { name: f.name.trim(), locationId: locationId ?? 0, ppmId: f.ppm ? toUuid(f.ppm) : '' }
  return (
    <SaveDialog title={row ? row.name : `${t('settings.item.paymentPoints')}: ${t('settings.cat.new')}`} queryKey="setPoints" extraKeys={['payrollFormOptions']} name={input.name} onClose={onClose}
      validate={() => (!input.name || !locationId || !f.ppm ? t('pep.forms.required') : undefined)}
      save={() => row ? runAsyncMutation(UpdatePaymentPointMutation, { id: toUuid(row.uuid ?? row.id), ...input }, input.name) : runAsyncMutation(CreatePaymentPointMutation, input, input.name)}>
      <label className="field sm:col-span-2"><span>{t('settings.col.name')} *</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="field"><span>{t('fields.district')} *</span>
        <Select value={f.district} onChange={(e) => setF({ ...f, district: e.target.value, locality: '' })}>
          <option value="">{t('pep.forms.choose')}</option>
          {(districts.data ?? []).map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
        </Select>
      </label>
      <label className="field"><span>{t('groups.form.locality')}</span>
        <Select value={f.locality} disabled={!f.district} onChange={(e) => setF({ ...f, locality: e.target.value })}>
          <option value="">—</option>
          {(localities.data ?? []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
      </label>
      <label className="field sm:col-span-2"><span>{t('settings.pay.manager')} *</span>
        <Select value={f.ppm} onChange={(e) => setF({ ...f, ppm: e.target.value })}>
          <option value="">{t('pep.forms.choose')}</option>
          {(users.data?.nodes ?? []).map((u) => <option key={u.id} value={u.id}>{u.iUser ? `${u.iUser.otherNames} ${u.iUser.lastName}` : u.username}</option>)}
        </Select>
      </label>
    </SaveDialog>
  )
}

/* ---------------- Payment plans ---------------- */

type Plan = { id: string; code?: string | null; name?: string | null; calculation: string; benefitPlanId?: string | null; periodicity: number; dateValidFrom: string; dateValidTo?: string | null; jsonExt?: string | null }

function useRefs() {
  const rules = useQuery({ queryKey: ['calcRules'], queryFn: () => gqlRequest(CalculationRulesQuery), staleTime: 3_600_000 })
  const plans = useQuery({ queryKey: ['benefitPlans', 'all'], queryFn: () => fetchAllNodes(BenefitPlanListQuery, {}, (r) => r.benefitPlan), staleTime: 300_000 })
  return {
    rules: (rules.data?.calculationRules?.calculationRules ?? []).flatMap((r) => (r?.uuid ? [{ uuid: String(r.uuid), label: r.description || r.calculationClassName || String(r.uuid) }] : [])),
    plans: (plans.data?.nodes ?? []).map((p) => ({ id: toUuid(p.id), label: `${p.code} · ${p.name}` })),
  }
}

export function PaymentPlansPage() {
  const { t, i18n } = useTranslation()
  const q = useQuery({ queryKey: ['setPlans'], queryFn: () => gqlRequest(PaymentPlansQuery) })
  const rows = nodes<Plan>(q.data?.paymentPlan as never)
  const refs = useRefs()
  return (
    <Shell<Plan> kind="paymentPlans" right="paymentPlanManage" deleteRight="paymentPlanDelete" queryKey="setPlans" rows={rows} query={q} name={(r) => r.name ?? r.code ?? ''} search={(r) => `${r.code} ${r.name}`}
      head={[t('settings.col.name'), t('settings.col.code'), t('settings.pay.benefitPlan'), t('settings.pay.periodicity'), t('settings.pay.validity')]} cols={[0, 1, 2, 4]}
      extra={(r) => [[t('settings.pay.rule'), refs.rules.find((x) => x.uuid === r.calculation)?.label ?? '—'], [t('settings.pay.params'), r.jsonExt && r.jsonExt !== '{}' ? <code className="text-[12px]">{r.jsonExt}</code> : '—']]}
      cells={(r) => [r.name ?? '—', r.code ?? '—', refs.plans.find((p) => p.id === r.benefitPlanId)?.label ?? '—', r.periodicity,
        `${formatDate(r.dateValidFrom, i18n.language)}${r.dateValidTo ? ` – ${formatDate(r.dateValidTo, i18n.language)}` : ''}`]}
      remove={(r) => runAsyncMutation(DeletePaymentPlanMutation, { uuids: [toUuid(r.id)] }, r.name ?? '')}
      form={(row, close) => <PlanDialog row={row} refs={refs} onClose={close} />} />
  )
}

function PlanDialog({ row, refs, onClose }: { row?: Plan; refs: ReturnType<typeof useRefs>; onClose(): void }) {
  const { t } = useTranslation()
  const [f, setF] = useState({
    code: row?.code ?? '', name: row?.name ?? '', calculation: row?.calculation ?? '', benefitPlanId: row?.benefitPlanId ?? '', periodicity: String(row?.periodicity ?? 1),
    from: row?.dateValidFrom?.slice(0, 10) ?? new Date().toISOString().slice(0, 10), to: row?.dateValidTo?.slice(0, 10) ?? '', params: row?.jsonExt && row.jsonExt !== '{}' ? row.jsonExt : '',
  })
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const input = {
    code: f.code.trim(), name: f.name.trim(), calculation: f.calculation, benefitPlanId: f.benefitPlanId, benefitPlanType: 'benefitplan',
    periodicity: Math.max(1, Math.trunc(Number(f.periodicity) || 1)), dateValidFrom: f.from, dateValidTo: f.to || null, jsonExt: f.params.trim() || null,
  }
  return (
    <SaveDialog wide title={row ? row.name ?? row.code ?? '' : `${t('settings.item.paymentPlans')}: ${t('settings.cat.new')}`} queryKey="setPlans" extraKeys={['payrollFormOptions']} name={input.name} onClose={onClose}
      validate={() => {
        if (!input.code || !input.name || !input.calculation || !input.benefitPlanId || !input.dateValidFrom) return t('pep.forms.required')
        if (input.dateValidTo && input.dateValidTo < input.dateValidFrom) return t('settings.pay.badDates')
        if (input.jsonExt) try { JSON.parse(input.jsonExt) } catch { return t('settings.pay.badJson') }
      }}
      save={() => row ? runAsyncMutation(UpdatePaymentPlanMutation, { id: toUuid(row.id), ...input }, input.name) : runAsyncMutation(CreatePaymentPlanMutation, input, input.name)}>
      <label className="field"><span>{t('settings.col.code')} *</span><input value={f.code} onChange={set('code')} /></label>
      <label className="field"><span>{t('settings.col.name')} *</span><input value={f.name} onChange={set('name')} /></label>
      <label className="field"><span>{t('settings.pay.benefitPlan')} *</span>
        <Select value={f.benefitPlanId} onChange={set('benefitPlanId')}><option value="">{t('pep.forms.choose')}</option>{refs.plans.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</Select>
      </label>
      <label className="field"><span>{t('settings.pay.rule')} *</span>
        <Select value={f.calculation} onChange={set('calculation')}><option value="">{t('pep.forms.choose')}</option>{refs.rules.map((r) => <option key={r.uuid} value={r.uuid}>{r.label}</option>)}</Select>
      </label>
      <label className="field"><span>{t('settings.pay.periodicity')}</span><input type="number" min={1} value={f.periodicity} onChange={set('periodicity')} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="field"><span>{t('settings.pay.from')} *</span><input type="date" value={f.from} onChange={set('from')} /></label>
        <label className="field"><span>{t('settings.pay.to')}</span><input type="date" value={f.to} onChange={set('to')} /></label>
      </div>
      <label className="field sm:col-span-2"><span>{t('settings.pay.params')}</span>
        <textarea rows={4} className="font-mono text-[13px]" placeholder='{"calculation_rule": {"fixed_batch": 1500}}' value={f.params} onChange={set('params')} />
      </label>
    </SaveDialog>
  )
}
