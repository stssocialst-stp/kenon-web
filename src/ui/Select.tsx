import { Children, isValidElement, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cn } from './cn'

type Opt = { value: string; label: string; disabled?: boolean }

/** Lists up to this size stay a native <select>; longer ones get a search box. */
const SEARCH_FROM = 8

function text(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(text).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return text(node.props.children)
  return ''
}

function collect(children: ReactNode, out: Opt[] = []): Opt[] {
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return
    const el = c as ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean }>
    if (el.type === 'option') out.push({ value: String(el.props.value ?? text(el.props.children)), label: text(el.props.children), disabled: el.props.disabled })
    else collect(el.props.children, out)
  })
  return out
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export type SelectProps = {
  value?: string | number | readonly string[] | null
  onChange?(e: { target: { value: string } }): void
  children?: ReactNode
  disabled?: boolean
  className?: string
  id?: string
  'aria-label'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-describedby'?: string
  'aria-required'?: boolean
  required?: boolean
  name?: string
}

/**
 * Drop-in replacement for <select>: same props and <option> children, and onChange
 * gets an object with target.value. Short lists render the native control; long
 * ones open a list with a search box (accent-insensitive), arrow keys and Enter.
 */
export function Select(props: SelectProps) {
  const { value, onChange, children, disabled, className, ...rest } = props
  const options = useMemo(() => collect(children), [children])
  const current = String(value ?? '')
  if (options.length < SEARCH_FROM) {
    return <select {...rest} className={className} value={current} disabled={disabled} onChange={(e) => onChange?.({ target: { value: e.target.value } })}>{children}</select>
  }
  return <SearchSelect {...rest} className={className} value={current} disabled={disabled} options={options} onPick={(v) => onChange?.({ target: { value: v } })} />
}

function SearchSelect({ value, options, onPick, disabled, className, ...rest }: Omit<SelectProps, 'value' | 'onChange' | 'children'> & { value: string; options: Opt[]; onPick(v: string): void }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState<{ left: number; top: number; width: number; up: boolean } | null>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const listId = useId()
  const selected = options.find((o) => o.value === value)
  const shown = useMemo(() => (q ? options.filter((o) => norm(o.label).includes(norm(q))) : options), [options, q])

  const place = () => {
    const r = btn.current?.getBoundingClientRect()
    if (!r) return
    const up = window.innerHeight - r.bottom < 300 && r.top > window.innerHeight - r.bottom
    setPos({ left: r.left, width: Math.max(r.width, 220), top: up ? r.top - 4 : r.bottom + 4, up })
  }
  useLayoutEffect(() => { if (open) place() }, [open])
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => { if (!pop.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false) }
    const move = () => place()
    document.addEventListener('mousedown', close)
    window.addEventListener('resize', move)
    window.addEventListener('scroll', move, true)
    return () => { document.removeEventListener('mousedown', close); window.removeEventListener('resize', move); window.removeEventListener('scroll', move, true) }
  }, [open])
  useEffect(() => { pop.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' }) }, [active])

  const openList = () => { if (disabled) return; setQ(''); setActive(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(true) }
  const pick = (o: Opt | undefined) => { if (!o || o.disabled) return; onPick(o.value); setOpen(false); btn.current?.focus() }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(shown.length - 1, i + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)) }
    else if (e.key === 'Enter') { e.preventDefault(); pick(shown[active]) }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); btn.current?.focus() }
    else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <>
      <button ref={btn} type="button" {...rest} disabled={disabled} role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined}
        className={cn('select-trigger flex items-center justify-between gap-2 text-left', className)}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => { if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openList() } }}>
        <span className={cn('truncate', !selected?.value && 'text-muted-2')}>{selected?.label ?? ''}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0 text-muted"><path fill="currentColor" d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" /></svg>
      </button>
      {open && pos && createPortal(
        <div ref={pop} className="fixed z-[70] flex max-h-[300px] flex-col overflow-hidden rounded-md border border-line bg-white shadow-xl"
          style={{ left: pos.left, width: pos.width, ...(pos.up ? { bottom: window.innerHeight - pos.top } : { top: pos.top }) }}>
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setActive(0) }} onKeyDown={onKey}
            placeholder={t('common.search')} aria-label={t('common.search')} aria-controls={listId} aria-activedescendant={shown[active] ? `${listId}-${active}` : undefined}
            className="h-9 w-full border-0 border-b border-line px-2.5 text-sm outline-none" />
          <ul id={listId} role="listbox" className="m-0 list-none overflow-y-auto p-1">
            {shown.length === 0 && <li className="px-2.5 py-2 text-sm text-muted">{t('common.noResults')}</li>}
            {shown.map((o, i) => (
              <li key={o.value + i} id={`${listId}-${i}`} data-i={i} role="option" aria-selected={o.value === value} aria-disabled={o.disabled || undefined}
                className={cn('cursor-pointer rounded px-2.5 py-1.5 text-sm font-normal text-ink', i === active && 'bg-hover', o.value === value && 'font-semibold', o.disabled && 'cursor-default text-muted-2', !o.value && 'text-muted')}
                onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); pick(o) }}>
                {o.label || '—'}
              </li>
            ))}
          </ul>
        </div>,
        document.body,
      )}
    </>
  )
}
