import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './cn'

export function Overlay({ children, onClose }: { children: ReactNode; onClose(): void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/45 pt-[12vh]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {children}
    </div>
  )
}

/** Modal dialog: focuses the first control, closes on Escape / backdrop click, restores focus. */
export function Dialog({ title, children, onClose, actions, className }: { title: string; children?: ReactNode; onClose(): void; actions?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('input, button, [tabindex]')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [onClose])
  return (
    <Overlay onClose={onClose}>
      <div className={cn('flex w-[min(520px,calc(100vw-32px))] flex-col gap-3.5 rounded-[10px] bg-white p-[22px] shadow-2xl', className)} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <h2 className="text-lg font-bold">{title}</h2>
        {children}
        {actions && <div className="flex justify-end gap-2">{actions}</div>}
      </div>
    </Overlay>
  )
}

export function ConfirmDialog({ title, message, confirmLabel, danger, busy, onConfirm, onCancel }: {
  title: string
  message: ReactNode
  confirmLabel: string
  danger?: boolean
  busy?: boolean
  onConfirm(): void
  onCancel(): void
}) {
  const { t } = useTranslation()
  return (
    <Dialog
      title={title}
      onClose={onCancel}
      actions={
        <>
          <button className="btn" onClick={onCancel} disabled={busy}>{t('common.cancel')}</button>
          <button className={cn('btn', danger ? 'btn-danger' : 'btn-primary')} onClick={onConfirm} disabled={busy}>
            {busy && <span className="spinner size-3.5 border-t-white" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-ink-2">{message}</p>
    </Dialog>
  )
}
