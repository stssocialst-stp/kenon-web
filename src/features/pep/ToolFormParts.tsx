import { useTranslation } from 'react-i18next'
import { cn } from '../../ui/cn'

export const CAREGIVER_RANGES = ['0', '1-5', '6-10', '15+'] as const
/** Graphene exposes the choice as A_0 / A_1_5 / A_6_10 / A_15_; map it back to the stored value. */
export const rangeFromEnum = (v: string | null | undefined) => ({ A_0: '0', A_1_5: '1-5', A_6_10: '6-10', A_15_: '15+' } as Record<string, string>)[v ?? ''] ?? null

/** Answers keyed by question text. pep_plus stores them as [{ descricao, confirmacao }], like the legacy frontend. */
export type Answers = Record<string, string | boolean>
export const toAnswersJson = (questions: readonly string[], a: Answers) => {
  const list = questions.filter((q) => a[q] !== undefined && a[q] !== false).map((q) => ({ descricao: q, confirmacao: a[q] }))
  return list.length ? JSON.stringify(list) : null
}
export type AnswerItem = { descricao: string; confirmacao: string | boolean | number | null; avaliacao?: number }
export function parseAnswers(raw: unknown): AnswerItem[] {
  let v = raw
  for (let i = 0; i < 2 && typeof v === 'string'; i++) { try { v = JSON.parse(v) } catch { return [] } }
  return Array.isArray(v) ? v.filter((x): x is AnswerItem => !!x && typeof x === 'object' && 'descricao' in x) : []
}

/** One row per fixed question with the legacy answer options; clicking the chosen option again clears it. */
export function ChoiceTable({ title, hint, questions, options, value, onChange }: { title: string; hint?: string; questions: readonly string[]; options: readonly string[]; value: Answers; onChange(a: Answers): void }) {
  const answered = questions.filter((q) => value[q] !== undefined).length
  return (
    <fieldset className="flex flex-col">
      <legend className="text-[15px] font-semibold text-ink">{title}</legend>
      <p className="mb-2 text-[13px] text-ink-3">{hint ? `${hint} · ` : ''}{answered}/{questions.length}</p>
      <div className="divide-y divide-line-soft rounded-md border border-line">
        {questions.map((q) => (
          <div key={q} role="radiogroup" aria-label={q} className="grid items-center gap-2 px-3 py-2 lg:grid-cols-[minmax(0,1fr)_auto]">
            <span className="text-sm">{q}</span>
            <div className="flex flex-wrap gap-1">
              {options.map((o) => {
                const on = value[q] === o
                return (
                  <button key={o} type="button" role="radio" aria-checked={on} aria-label={`${q}: ${o}`}
                    className={cn('btn btn-sm min-w-10 whitespace-nowrap', on && 'btn-primary')}
                    onClick={() => { const n = { ...value }; if (on) delete n[q]; else n[q] = o; onChange(n) }}>{o}</button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  )
}

/** Legacy "selecione até N itens" checklist: answers are { descricao, confirmacao: true }. */
export function PickList({ title, hint, questions, max, value, onChange }: { title: string; hint: string; questions: readonly string[]; max: number; value: Answers; onChange(a: Answers): void }) {
  const chosen = questions.filter((q) => value[q] === true).length
  return (
    <fieldset className="flex flex-col">
      <legend className="text-[15px] font-semibold text-ink">{title}</legend>
      <p className="mb-2 text-[13px] text-ink-3">{hint} · {chosen}/{max}</p>
      <div className="grid gap-1.5">
        {questions.map((q) => {
          const on = value[q] === true
          return (
            <label key={q} className={cn('check items-start rounded-md border px-3 py-2 text-sm', on ? 'border-primary bg-surface-2' : 'border-line', !on && chosen >= max && 'opacity-50')}>
              <input type="checkbox" checked={on} disabled={!on && chosen >= max} onChange={() => { const n = { ...value }; if (on) delete n[q]; else n[q] = true; onChange(n) }} />{q}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Read-only list of stored answers, for the "Visualizar" views. */
export function AnswersView({ title, raw, extra }: { title: string; raw: unknown; extra?: string | null }) {
  const { t } = useTranslation()
  const items = parseAnswers(raw)
  const show = (v: AnswerItem['confirmacao'], a?: number) => (v === true ? t('common.yes') : v === false ? t('common.no') : v ?? a ?? '—')
  return (
    <section className="mt-5">
      <h3 className="mb-2 text-[13px] font-semibold tracking-wide text-muted uppercase">{title}</h3>
      {items.length === 0 && !extra ? <p className="text-sm text-ink-3">—</p> : (
        <ul className="divide-y divide-line-soft rounded-md border border-line text-sm">
          {items.map((i) => <li key={i.descricao} className="flex justify-between gap-4 px-3 py-1.5"><span>{i.descricao}</span><b className="whitespace-nowrap">{String(show(i.confirmacao, i.avaliacao))}</b></li>)}
          {extra && <li className="px-3 py-1.5 whitespace-pre-line"><span className="text-ink-3">{t('pep.tools.other')}: </span>{extra}</li>}
        </ul>
      )}
    </section>
  )
}
