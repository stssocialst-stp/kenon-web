import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

/**
 * List state (page, sort, filters) lives in the URL so that "back" from a
 * detail page returns to the same filtered page and links can be shared.
 */
export function useListParams<K extends string>(filterKeys: readonly K[], defaults: { sort: string; pageSize?: number }) {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page') ?? 1) || 1)
  const sort = params.get('sort') ?? defaults.sort
  const pageSize = defaults.pageSize ?? 20
  const filters = useMemo(() => Object.fromEntries(filterKeys.map((k) => [k, params.get(k) ?? ''])) as Record<K, string>, [params, filterKeys])

  const update = useCallback(
    (patch: Partial<Record<K | 'page' | 'sort', string | number | null>>) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(patch)) {
          if (v === null || v === '' || v === undefined) next.delete(k)
          else next.set(k, String(v))
        }
        if (!('page' in patch)) next.delete('page') // filter/sort change → back to page 1
        return next
      })
    },
    [setParams],
  )

  return { page, sort, pageSize, filters, update, offset: (page - 1) * pageSize }
}

export function toggleSort(current: string, field: string) {
  return current === field ? `-${field}` : field
}
export function sortIndicator(current: string, field: string) {
  return current === field ? ' ↑' : current === `-${field}` ? ' ↓' : ''
}
