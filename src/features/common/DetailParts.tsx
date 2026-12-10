import type { ReactNode } from 'react'
import { cn } from '../../ui/cn'

/** White header band of a detail page (back link, title row, optional tabs). */
export function DetailHeader({ children, tabs }: { children: ReactNode; tabs?: ReactNode }) {
  return (
    <div className={cn('border-b border-line bg-white px-4 pt-5 sm:px-8', !tabs && 'pb-5')}>
      {children}
      {tabs}
    </div>
  )
}

export function Tabs<K extends string>({ tabs, active, onChange, label }: { tabs: { key: K; label: string }[]; active: K; onChange(k: K): void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="mt-4 flex gap-1 overflow-x-auto">
      {tabs.map((tb) => (
        <button
          key={tb.key}
          role="tab"
          id={`tab-${tb.key}`}
          aria-controls={`panel-${tb.key}`}
          aria-selected={active === tb.key}
          onClick={() => onChange(tb.key)}
          className={cn(
            'h-11 cursor-pointer border-0 bg-transparent px-3 text-sm whitespace-nowrap',
            active === tb.key ? 'font-semibold text-primary shadow-[inset_0_-3px_0_var(--color-primary)]' : 'font-medium text-muted hover:text-ink',
          )}
        >
          {tb.label}
        </button>
      ))}
    </div>
  )
}

export function Avatar({ text, size = 'lg' }: { text: string; size?: 'lg' | 'sm' }) {
  return (
    <div aria-hidden="true" className={cn('flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary', size === 'lg' ? 'size-16 text-[22px]' : 'size-8 text-xs')}>
      {text}
    </div>
  )
}
