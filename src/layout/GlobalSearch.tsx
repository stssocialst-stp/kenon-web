import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { graphql } from '../gql'
import { gqlRequest } from '../api/client'
import { cn } from '../ui/cn'
import { Overlay } from '../ui/Dialog'
import { Icon } from '../ui/icons'

const GlobalSearchQuery = graphql(`
  query GlobalSearch($term: String!, $first: Int) {
    globalSearch(term: $term, first: $first) {
      type
      id
      uuid
      label
      sublabel
    }
  }
`)

/** Where each globalSearch result type opens. Unknown types are listed but not clickable. */
export function resultPath(type: string, id: string, uuid?: string | null): string | null {
  const key = uuid || id
  switch (type.toLowerCase()) {
    case 'individual': return `/individuals/${key}`
    case 'group': return `/groups/${key}`
    case 'ticket': return `/grievances/${key}`
    case 'payroll': return `/payrolls/${key}`
    case 'benefitplan':
    case 'benefit_plan': return `/benefit-plans/${key}`
    default: return null
  }
}

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return v
}

export function GlobalSearch({ onClose }: { onClose(): void }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [term, setTerm] = useState('')
  const [active, setActive] = useState(0)
  const q = useDebounced(term.trim(), 250)
  const { data, isFetching } = useQuery({
    queryKey: ['globalSearch', q],
    queryFn: () => gqlRequest(GlobalSearchQuery, { term: q, first: 10 }),
    enabled: q.length >= 2,
  })
  const results = (q.length >= 2 ? data?.globalSearch ?? [] : []).filter((r): r is NonNullable<typeof r> => !!r)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const open = (i: number) => {
    const r = results[i]
    const path = r && resultPath(r.type, r.id, r.uuid)
    if (path) {
      navigate(path)
      onClose()
    }
  }

  return (
    <Overlay onClose={onClose}>
      <div className="w-[min(640px,calc(100vw-32px))] overflow-hidden rounded-[10px] bg-white shadow-2xl" role="dialog" aria-modal="true" aria-label={t('search.title')}>
        <label className="flex items-center gap-2.5 border-b border-line px-4 py-3.5">
          <Icon name="search" />
          <input
            autoFocus
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="gs-results"
            aria-label={t('search.title')}
            placeholder={t('search.placeholder')}
            value={term}
            onChange={(e) => { setTerm(e.target.value); setActive(0) }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
              if (e.key === 'Enter') open(active)
            }}
            className="flex-1 border-0 text-base outline-none"
          />
          {isFetching && <span className="spinner size-4" />}
        </label>
        <ul id="gs-results" role="listbox" className="m-0 max-h-[360px] list-none overflow-y-auto p-1.5">
          {q.length < 2 && <li className="p-5 text-center text-muted">{t('search.hint')}</li>}
          {q.length >= 2 && !isFetching && results.length === 0 && <li className="p-5 text-center text-muted">{t('search.noResults', { term: q })}</li>}
          {results.map((r, i) => (
            <li
              key={`${r.type}-${r.id}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => open(i)}
              className={cn('flex items-center gap-3 rounded-md px-3 py-2.5', resultPath(r.type, r.id, r.uuid) && 'cursor-pointer', i === active && 'bg-hover')}
            >
              <span className="badge badge-neutral">{t(`search.type.${r.type.toLowerCase()}`, { defaultValue: r.type })}</span>
              <span className="flex flex-col">
                <strong className="text-sm">{r.label}</strong>
                {r.sublabel && <span className="text-xs text-muted-2">{r.sublabel}</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Overlay>
  )
}
