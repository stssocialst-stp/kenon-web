import { Children, isValidElement, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cn } from './cn'

export type ComboItem = { value: string; label: string; hint?: ReactNode; content?: ReactNode; disabled?: boolean }

function text(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(text).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return text(node.props.children)
  return ''
}

function collect(children: ReactNode, out: ComboItem[] = []): ComboItem[] {
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return
    const el = c as ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean; 'data-hint'?: ReactNode }>
    if (el.type === 'option') out.push({ value: String(el.props.value ?? text(el.props.children)), label: text(el.props.children), disabled: el.props.disabled, hint: el.props['data-hint'] })
    else collect(el.props.children, out)
  })
  return out
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

type Aria = {
  id?: string
  'aria-label'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-describedby'?: string
  'aria-required'?: boolean
}

export type ComboBoxProps = Aria & {
  items: ComboItem[]
  value: string
  onChange(value: string, item: ComboItem): void
  /** Server-side search: called (debounced) with what the user types; items are then shown as given, unfiltered. */
  onSearch?(q: string): void
  loading?: boolean
  /** Minimum characters before onSearch runs (server mode). */
  minChars?: number
  /** Label shown when the value is not among the items (e.g. a server result picked earlier). */
  selectedLabel?: string
  placeholder?: string
  disabled?: boolean
  className?: string
}

/**
 * Searchable combobox: the field itself is the search box. Local mode filters the items
 * (accent-insensitive); server mode (onSearch) lets the API search. Arrows + Enter pick,
 * Escape cancels. Each item may carry a supporting text (hint) shown on the right.
 */
export function ComboBox({ items, value, onChange, onSearch, loading, minChars = 2, selectedLabel, placeholder, disabled, className, ...aria }: ComboBoxProps) {
  const { t } = useTranslation()
  const selected = items.find((o) => o.value === value)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState<{ left: number; top: number; width: number; up: boolean } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const listId = useId()
  const server = !!onSearch
  const shown = useMemo(() => (server || !q ? items : items.filter((o) => norm(o.label).includes(norm(q)))), [items, q, server])
  const tooShort = server && q.trim().length < minChars

  useEffect(() => {
    if (!server || !open) return
    const h = setTimeout(() => onSearch!(q.trim().length >= minChars ? q.trim() : ''), 300)
    return () => clearTimeout(h)
  }, [q, open, server]) // eslint-disable-line react-hooks/exhaustive-deps

  const place = () => {
    const r = input.current?.getBoundingClientRect()
    if (!r) return
    const below = window.innerHeight - r.bottom
    const up = below < 280 && r.top > below
    setPos({ left: r.left, width: Math.max(r.width, 240), top: up ? r.top - 4 : r.bottom + 4, up })
  }
  useLayoutEffect(() => { if (open) place() }, [open])
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => { if (!pop.current?.contains(e.target as Node) && !input.current?.contains(e.target as Node)) { setOpen(false); setQ('') } }
    const move = () => place()
    document.addEventListener('mousedown', close)
    window.addEventListener('resize', move)
    window.addEventListener('scroll', move, true)
    return () => { document.removeEventListener('mousedown', close); window.removeEventListener('resize', move); window.removeEventListener('scroll', move, true) }
  }, [open])
  useEffect(() => { pop.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView?.({ block: "nearest" }) }, [active, open])

  const openList = () => { if (disabled || open) return; setQ(''); setActive(Math.max(0, items.findIndex((o) => o.value === value))); setOpen(true) }
  const pick = (o: ComboItem | undefined) => { if (!o || o.disabled) return; onChange(o.value, o); setOpen(false); setQ('') }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) openList(); else setActive((i) => Math.min(shown.length - 1, i + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)) }
    else if (e.key === 'Enter') { if (open) { e.preventDefault(); pick(shown[active]) } }
    else if (e.key === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); setQ('') } }
    else if (e.key === 'Tab') { setOpen(false); setQ('') }
  }
  const current = selected?.label ?? selectedLabel ?? ''
  const status = tooShort ? t('common.typeToSearch', { n: minChars }) : loading ? t('common.loading') : shown.length === 0 ? t('common.noResults') : null

  return (
    <div className={cn('relative', className?.includes('w-') && className)}>
      <input ref={input} {...aria} type="text" role="combobox" autoComplete="off" disabled={disabled}
        aria-expanded={open} aria-controls={open ? listId : undefined} aria-autocomplete="list"
        aria-activedescendant={open && shown[active] ? `${listId}-${active}` : undefined}
        className={cn('select-trigger w-full pr-9', !className?.includes('w-') && className, open ? 'cursor-text' : 'cursor-pointer')}
        value={open ? q : current}
        placeholder={open ? (current || t('common.search')) : placeholder ?? ''}
        onFocus={openList} onClick={openList}
        onChange={(e) => { if (!open) setOpen(true); setQ(e.target.value); setActive(0) }}
        onKeyDown={onKey} />
      {open && loading
        ? <span className="spinner pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" aria-hidden="true" />
        : <svg aria-hidden="true" viewBox="0 0 20 20" className={cn('pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted transition-transform', open && 'rotate-180')}>
            <path fill="currentColor" d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
          </svg>}
      {open && pos && createPortal(
        <div ref={pop} className="fixed z-[70] overflow-hidden rounded-lg border border-line bg-white shadow-xl"
          style={{ left: pos.left, width: pos.width, ...(pos.up ? { bottom: window.innerHeight - pos.top } : { top: pos.top }) }}>
          <ul id={listId} role="listbox" className="m-0 max-h-[300px] list-none overflow-y-auto p-1.5">
            {status && <li className="px-3 py-2.5 text-[15px] text-muted" role="presentation">{status}</li>}
            {!tooShort && shown.map((o, i) => (
              <li key={o.value + i} id={`${listId}-${i}`} data-i={i} role="option" aria-selected={o.value === value} aria-disabled={o.disabled || undefined}
                className={cn('flex cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-[15px] font-normal text-ink',
                  i === active && 'bg-hover', o.value === value && o.value && 'bg-primary-soft font-semibold text-primary', o.disabled && 'cursor-default opacity-50', !o.value && 'text-muted')}
                onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); pick(o) }}>
                <span className="min-w-0 truncate">{o.content ?? (o.label || '—')}</span>
                {o.hint && <span className="min-w-0 truncate text-sm font-normal text-muted">{o.hint}</span>}
                {o.value === value && o.value && <span aria-hidden="true" className="ml-auto">✓</span>}
              </li>
            ))}
          </ul>
        </div>,
        document.body,
      )}
    </div>
  )
}

export type SelectProps = Aria & {
  value?: string | number | readonly string[] | null
  onChange?(e: { target: { value: string } }): void
  children?: ReactNode
  disabled?: boolean
  className?: string
  required?: boolean
  name?: string
}

/** Drop-in for <select>: same props and <option> children (an option may carry data-hint); onChange gets { target: { value } }. */
export function Select({ value, onChange, children, required: _r, name: _n, ...rest }: SelectProps) {
  const items = useMemo(() => collect(children), [children])
  return <ComboBox {...rest} items={items} value={String(value ?? '')} placeholder={items.find((o) => !o.value)?.label} onChange={(v) => onChange?.({ target: { value: v } })} />
}
