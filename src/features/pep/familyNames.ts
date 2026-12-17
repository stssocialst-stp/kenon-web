import { useQueries } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { FamilyGroupHeadQuery, FamilyHeadQuery } from './queries'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** Some presences were saved with no nomeFamilia, others with a uuid in it: both count as missing. */
export const hasFamilyName = (s?: string | null): s is string => !!s?.trim() && !UUID.test(s.trim())

type Fam = { familiaId: string; nomeFamilia?: string | null }

/** Name of each family: nomeFamilia when it is a real name, else "Família <head>" looked up by familiaId. */
export function useFamilyNames(families: Fam[]) {
  const { t } = useTranslation()
  const unnamed = [...new Set(families.filter((x) => !hasFamilyName(x.nomeFamilia)).map((x) => x.familiaId))]
  const heads = useQueries({ queries: unnamed.map((id) => ({ queryKey: ['pepFamilyHead', id], staleTime: 600_000, queryFn: async () => {
    const ind = await gqlRequest(FamilyHeadQuery, { id }).catch(() => null)
    const p = ind?.individual?.edges[0]?.node
    if (p) return p
    const g = await gqlRequest(FamilyGroupHeadQuery, { id }).catch(() => null)
    return g?.group?.edges[0]?.node?.head ?? null
  } })) })
  const looked = new Map(heads.flatMap((h, i) => {
    // familiaId is the head's individual uuid (Registo de Presença); older rows may hold the group uuid.
    const p = h.data
    return p ? [[unnamed[i], t('pep.attendance.familyName', { name: `${p.firstName} ${p.lastName}` })] as const] : []
  }))
  const pending = heads.some((h) => h.isLoading)
  /** Real name only (to save): '' while unknown, never a placeholder. */
  const value = (x: Fam) => (hasFamilyName(x.nomeFamilia) ? x.nomeFamilia.trim() : looked.get(x.familiaId) ?? '')
  /** To save: the backend requires a name, so an unknown family keeps its id. */
  const toSave = (x: Fam) => value(x) || x.familiaId
  /** What to show: the name, or "A carregar…" / "Família desconhecida". */
  const label = (x: Fam) => value(x) || (pending ? t('common.loading') : t('pep.forms.unknownFamily'))
  return Object.assign(label, { value, toSave })
}
