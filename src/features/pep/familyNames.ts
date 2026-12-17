import { useQueries } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { FamilyHeadQuery } from './queries'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** Some presences were saved with no nomeFamilia, others with a uuid in it: both count as missing. */
export const hasFamilyName = (s?: string | null): s is string => !!s?.trim() && !UUID.test(s.trim())

type Fam = { familiaId: string; nomeFamilia?: string | null }

/** Name of each family: nomeFamilia when it is a real name, else "Família <head>" looked up by familiaId. */
export function useFamilyNames(families: Fam[]) {
  const { t } = useTranslation()
  const unnamed = [...new Set(families.filter((x) => !hasFamilyName(x.nomeFamilia)).map((x) => x.familiaId))]
  const heads = useQueries({ queries: unnamed.map((id) => ({ queryKey: ['pepFamilyHead', id], staleTime: 600_000, queryFn: () => gqlRequest(FamilyHeadQuery, { id }) })) })
  const looked = new Map(heads.flatMap((h, i) => {
    // familiaId is the head's individual uuid (Registo de Presença); older rows may hold the group uuid.
    const p = h.data?.individual?.edges[0]?.node ?? h.data?.group?.edges[0]?.node?.head
    return p ? [[unnamed[i], t('pep.attendance.familyName', { name: `${p.firstName} ${p.lastName}` })] as const] : []
  }))
  const pending = heads.some((h) => h.isLoading)
  return (x: Fam) => (hasFamilyName(x.nomeFamilia) ? x.nomeFamilia.trim() : looked.get(x.familiaId) ?? (pending ? t('common.loading') : t('pep.forms.unknownFamily')))
}
