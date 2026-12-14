import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useViewOnly } from './viewOnly'
import { useTranslation } from 'react-i18next'
import { cn } from './cn'

export function Overlay({ children, onClose }: { children: ReactNode; onClose(): void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 px-3 pt-[6vh] pb-[6vh] sm:pt-[10vh]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {children}
    </div>
  )
}

/** Modal dialog: focuses the first control, closes on Escape / backdrop click, restores focus. */
export function Dialog(props: { title: string; children?: ReactNode; onClose(): void; actions?: ReactNode; className?: string }) {
  // Read-only records ("Visualizar") open as a page over the content area instead of a modal.
  return useViewOnly() ? <ViewPage {...props} /> : <Modal {...props} />
}

/** Full-page read-only view over the main area; the topbar and menu stay; Escape or Voltar close it. */
function ViewPage({ title, children, onClose, actions }: { title: string; children?: ReactNode; onClose(): void; actions?: ReactNode }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  // Runs once per opening: callers pass inline onClose, so depending on it re-ran this on every
  // keystroke and stole the focus from the field being typed in.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [])
  return createPortal(
    <div ref={ref} tabIndex={-1} role="region" aria-label={title} className="fixed inset-x-0 top-topbar bottom-0 z-[15] overflow-y-auto bg-canvas outline-none lg:left-sidebar">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5 px-4 pt-5 pb-12 sm:px-8 sm:pt-7">
        <button type="button" className="self-start border-0 bg-transparent p-0 text-[13px] font-semibold text-primary hover:underline" onClick={onClose}>← {t('common.back')}</button>
        <h1 className="text-[22px] leading-8 font-bold sm:text-[28px] sm:leading-9">{title}</h1>
        <section className="card p-5 sm:p-7 [&_fieldset]:sm:grid-cols-2 [&_fieldset]:lg:grid-cols-3">{children}</section>
        {actions && <div className="flex flex-wrap justify-end gap-2">{actions}</div>}
      </div>
    </div>,
    document.body,
  )
}

function Modal({ title, children, onClose, actions, className }: { title: string; children?: ReactNode; onClose(): void; actions?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  // Runs once per opening (see ViewPage): re-running it on each render moved the focus while typing.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('input, textarea, select, button, [tabindex]')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [])
  return (
    <Overlay onClose={onClose}>
      <div className={cn('flex flex-col', !className?.includes('w-[') && 'w-[min(680px,calc(100vw-24px))]', 'gap-5 rounded-xl bg-white p-5 shadow-2xl sm:p-7', className)} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <h2 className="text-xl font-bold">{title}</h2>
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
