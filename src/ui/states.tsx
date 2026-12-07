import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ForbiddenError } from '../api/client'
import { Icon, type IconName } from './icons'

export function EmptyState({ icon = 'inbox', title, children }: { icon?: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-4 py-7 text-center text-muted">
      <Icon name={icon} size={28} />
      <strong className="text-ink">{title}</strong>
      {children && <div className="text-[13px]">{children}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?(): void }) {
  const { t } = useTranslation()
  const forbidden = error instanceof ForbiddenError
  return (
    <div className="flex items-start gap-2.5 rounded-md border border-[#f5c2c2] bg-danger-soft px-3.5 py-3 text-sm text-danger" role="alert">
      <Icon name="alert" className="mt-px shrink-0" />
      <div className="flex-1">
        <strong>{forbidden ? t('errors.forbidden') : t('errors.loadFailed')}</strong>
        {!forbidden && error instanceof Error && <div className="mt-0.5 text-[13px]">{error.message}</div>}
      </div>
      {onRetry && !forbidden && <button className="btn btn-sm" onClick={onRetry}>{t('common.retry')}</button>}
    </div>
  )
}

export function SkeletonRows({ cols, rows = 6 }: { cols: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r} aria-hidden="true">
          {Array.from({ length: cols }, (_, c) => (
            <td key={c}><div className={c === 0 ? 'skeleton w-15' : 'skeleton w-[70%]'} /></td>
          ))}
        </tr>
      ))}
    </>
  )
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2.5 p-6 text-muted" role="status">
      <span className="spinner" />
      {label}
    </div>
  )
}
