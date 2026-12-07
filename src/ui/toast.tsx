import { useSyncExternalStore } from 'react'
import { cn } from './cn'
import { Icon } from './icons'

type Kind = 'ok' | 'error' | 'info'
interface Toast { id: number; kind: Kind; text: string }

let toasts: Toast[] = []
let seq = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function toast(text: string, kind: Kind = 'info', ms = 5000) {
  const id = ++seq
  toasts = [...toasts, { id, kind, text }]
  emit()
  setTimeout(() => dismiss(id), ms)
}
function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

const bg: Record<Kind, string> = { ok: 'bg-primary', error: 'bg-danger', info: 'bg-ink' }

export function Toaster() {
  const list = useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => toasts)
  return (
    <div className="fixed right-5 bottom-5 z-60 flex flex-col gap-2" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={cn('flex max-w-[420px] min-w-[280px] items-start gap-2.5 rounded-md px-3.5 py-3 text-sm text-white shadow-xl', bg[t.kind])}>
          <Icon name={t.kind === 'error' ? 'alert' : 'check'} className="mt-px shrink-0" />
          <span className="flex-1">{t.text}</span>
          <button className="cursor-pointer border-0 bg-transparent text-white/80 hover:text-white" onClick={() => dismiss(t.id)} aria-label="×">
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
