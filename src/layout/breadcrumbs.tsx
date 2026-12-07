import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface Crumb { label: string; to?: string }

const Ctx = createContext<{ crumbs: Crumb[]; set(c: Crumb[]): void }>({ crumbs: [], set: () => {} })

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [crumbs, set] = useState<Crumb[]>([])
  return <Ctx.Provider value={{ crumbs, set }}>{children}</Ctx.Provider>
}

/** Pages declare their trail (already translated); "Início" is always prepended by the top bar. */
export function useBreadcrumbs(crumbs: Crumb[]) {
  const { set } = useContext(Ctx)
  const key = JSON.stringify(crumbs)
  useEffect(() => {
    set(JSON.parse(key) as Crumb[])
  }, [key, set])
}

export const useCrumbs = () => useContext(Ctx).crumbs
