import type { FormEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../ui/icons'
import { Chip } from '../../ui/layout'
import { formatNumber } from '../../ui/format'

export function FilterBar({ onSubmit, children, chips, onClearAll }: {
  onSubmit(e: FormEvent): void
  children: ReactNode
  chips: { key: string; label: string; onRemove(): void }[]
  onClearAll(): void
}) {
  const { t } = useTranslation()
  return (
    <section className="card" aria-label={t('common.filters')}>
      <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3 p-4">
        {children}
        <button type="submit" className="btn btn-primary">{t('common.search')}</button>
      </form>
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-line-soft px-4 py-3">
          <span className="mr-1 text-[13px] text-muted">{t('common.activeFilters')}</span>
          {chips.map((c) => <Chip key={c.key} label={c.label} onRemove={c.onRemove} removeLabel={t('common.removeFilter', { label: c.label })} />)}
          <button type="button" className="link-btn ml-1" onClick={onClearAll}>{t('common.clearAll')}</button>
        </div>
      )}
    </section>
  )
}

export function SearchField({ value, onChange, placeholder }: { value: string; onChange(v: string): void; placeholder: string }) {
  const { t } = useTranslation()
  return (
    <label className="field flex-[1_1_300px] max-sm:basis-full">
      {t('common.search')}
      <span className="relative block">
        <Icon name="search" size={16} strokeWidth={2} className="pointer-events-none absolute top-3 left-3 text-muted-2" />
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="pl-9!" />
      </span>
    </label>
  )
}

export function ResultsCard({ total, label, fetching, children, footer }: { total: number; label: string; fetching: boolean; children: ReactNode; footer?: ReactNode }) {
  const { t, i18n } = useTranslation()
  return (
    <section className="card overflow-hidden" aria-label={t('common.results')}>
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p><b className="tabular-nums">{formatNumber(total, i18n.language)}</b> <span className="text-muted">{label}</span></p>
        {fetching && <span className="spinner size-4" aria-label={t('common.loading')} />}
      </div>
      <div className="overflow-x-auto">{children}</div>
      {footer}
    </section>
  )
}
