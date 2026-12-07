import { useTranslation } from 'react-i18next'
import { cn } from '../../ui/cn'

/** pep_plus JSON lists: practices/challenges are [{ descricao, confirmacao: Sim/Não/N/A }]. */
export type CheckItem = { descricao: string; confirmacao: 'Sim' | 'Não' | 'N/A' }
/** Self-assessment is [{ descricao, avaliacao: 1-5 }]; the validator also demands "confirmacao", so we send both. */
export type ScoreItem = { descricao: string; avaliacao: number }

export const CAREGIVER_RANGES = ['0', '1-5', '6-10', '15+'] as const
/** Graphene exposes the choice as A_0 / A_1_5 / A_6_10 / A_15_; map it back to the stored value. */
export const rangeFromEnum = (v: string | null | undefined) => ({ A_0: '0', A_1_5: '1-5', A_6_10: '6-10', A_15_: '15+' } as Record<string, string>)[v ?? ''] ?? null

export const toCheckJson = (items: CheckItem[]) => {
  const ok = items.filter((i) => i.descricao.trim())
  return ok.length ? JSON.stringify(ok.map((i) => ({ descricao: i.descricao.trim(), confirmacao: i.confirmacao }))) : null
}
export const toScoreJson = (items: ScoreItem[]) => {
  const ok = items.filter((i) => i.descricao.trim())
  return ok.length ? JSON.stringify(ok.map((i) => ({ descricao: i.descricao.trim(), avaliacao: i.avaliacao, confirmacao: String(i.avaliacao) }))) : null
}

export function CheckList({ label, items, onChange }: { label: string; items: CheckItem[]; onChange(items: CheckItem[]): void }) {
  const { t } = useTranslation()
  const set = (i: number, patch: Partial<CheckItem>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[13px] font-semibold text-ink-2">{label}</legend>
      {items.map((it, i) => (
        <div key={i} className="field grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2">
          <input aria-label={`${label} ${i + 1}`} value={it.descricao} placeholder={t('pep.tools.describe')} onChange={(e) => set(i, { descricao: e.target.value })} />
          <div role="radiogroup" aria-label={t('pep.tools.observed')} className="flex gap-1">
            {(['Sim', 'Não', 'N/A'] as const).map((v) => (
              <button key={v} type="button" role="radio" aria-checked={it.confirmacao === v} className={cn('btn btn-sm', it.confirmacao === v && 'btn-primary')} onClick={() => set(i, { confirmacao: v })}>{t(`pep.tools.confirm.${v === 'N/A' ? 'NA' : v === 'Não' ? 'Nao' : 'Sim'}`)}</button>
            ))}
          </div>
          <button type="button" className="btn btn-sm" onClick={() => onChange(items.filter((_, j) => j !== i))}>{t('pep.plan.remove')}</button>
        </div>
      ))}
      <button type="button" className="btn btn-sm self-start" onClick={() => onChange([...items, { descricao: '', confirmacao: 'Sim' }])}>+ {t('pep.tools.addItem')}</button>
    </fieldset>
  )
}

export function ScoreList({ label, items, onChange }: { label: string; items: ScoreItem[]; onChange(items: ScoreItem[]): void }) {
  const { t } = useTranslation()
  const set = (i: number, patch: Partial<ScoreItem>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[13px] font-semibold text-ink-2">{label}</legend>
      {items.map((it, i) => (
        <div key={i} className="field grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2">
          <input aria-label={`${label} ${i + 1}`} value={it.descricao} placeholder={t('pep.tools.describe')} onChange={(e) => set(i, { descricao: e.target.value })} />
          <div role="radiogroup" aria-label={t('pep.tools.score')} className="flex gap-1">
            {[1, 2, 3, 4, 5].map((v) => (
              <button key={v} type="button" role="radio" aria-checked={it.avaliacao === v} className={cn('btn btn-sm w-9 px-0', it.avaliacao === v && 'btn-primary')} onClick={() => set(i, { avaliacao: v })}>{v}</button>
            ))}
          </div>
          <button type="button" className="btn btn-sm" onClick={() => onChange(items.filter((_, j) => j !== i))}>{t('pep.plan.remove')}</button>
        </div>
      ))}
      <button type="button" className="btn btn-sm self-start" onClick={() => onChange([...items, { descricao: '', avaliacao: 3 }])}>+ {t('pep.tools.addItem')}</button>
    </fieldset>
  )
}
