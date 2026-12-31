import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from './cn'
import { Icon, type IconName } from './icons'

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex w-full max-w-[1400px] flex-col gap-5 px-4 pt-5 pb-10 sm:px-8 sm:pt-7', className)}>{children}</div>
}

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-sm text-muted">{eyebrow}</p>}
        <h1 className="text-[22px] leading-8 font-bold sm:text-[28px] sm:leading-9">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to} className="text-[13px] font-semibold text-primary no-underline hover:underline">← {children}</Link>
}

export function Card({ title, children, className, pad = true, as: Tag = 'section', ...rest }: { title?: ReactNode; children: ReactNode; className?: string; pad?: boolean; as?: 'section' | 'div' | 'aside' } & Record<`aria-${string}`, string | undefined>) {
  return (
    <Tag className={cn('card', pad && 'p-[18px]', className)} {...rest}>
      {title && <h2 className={cn('card-title', !pad && 'flex items-center px-[18px] pt-[18px] pb-3 mb-0')}>{title}</h2>}
      {children}
    </Tag>
  )
}

const alertStyles = {
  error: 'border border-[#f5c2c2] bg-danger-soft text-danger',
  warn: 'border border-warn-line bg-warn-softer text-warn-strong',
  info: 'bg-primary-soft text-primary',
}
export function Alert({ kind, icon, children, role }: { kind: keyof typeof alertStyles; icon?: IconName; children: ReactNode; role?: 'alert' | 'status' }) {
  return (
    <div role={role ?? (kind === 'error' ? 'alert' : 'status')} className={cn('flex items-start gap-2.5 rounded-md px-3.5 py-3 text-sm', alertStyles[kind])}>
      <Icon name={icon ?? (kind === 'error' ? 'alert' : 'clock')} className="mt-px shrink-0" />
      <div className="flex-1">{children}</div>
    </div>
  )
}

export function FlagStripe({ className }: { className?: string }) {
  return (
    <div className={cn('flex h-1 shrink-0', className)} aria-hidden="true">
      <span className="flex-1 bg-flag-green" />
      <span className="flex-1 bg-flag-yellow" />
      <span className="flex-1 bg-flag-red" />
    </div>
  )
}

export function Chip({ label, onRemove, removeLabel }: { label: string; onRemove(): void; removeLabel: string }) {
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-primary-soft pr-1.5 pl-2.5 text-[13px] font-medium text-primary">
      {label}
      <button type="button" aria-label={removeLabel} onClick={onRemove} className="size-5 cursor-pointer rounded-full border-0 bg-transparent text-sm leading-none text-primary hover:bg-white/60">×</button>
    </span>
  )
}

/** Two-column content: wide main + narrow aside that wraps under on small screens. */
export function Columns({ main, side }: { main: ReactNode; side?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">{main}</div>
      {side && <aside className="flex flex-[1_1_280px] flex-col gap-4">{side}</aside>}
    </div>
  )
}
