import { useQuery } from '@tanstack/react-query'
import { graphql } from '../../gql'
import { gqlRequest } from '../../api/client'

/**
 * openIMIS location levels: R (região) → D (distrito) → W (município) → V (aldeia).
 * `parentLocationLevel` in list filters is the 0-based depth of that level.
 */
export const LOCATION_LEVEL = { R: 0, D: 1, W: 2, V: 3 } as const

const LocationsQuery = graphql(`
  query Locations($type: String, $parentUuid: String) {
    locations(type: $type, parent_Uuid: $parentUuid, orderBy: ["name"]) {
      edges {
        node {
          id
          uuid
          code
          name
          type
        }
      }
    }
  }
`)

export function useLocations(type: 'R' | 'D' | 'W' | 'V', parentUuid?: string | null, enabled = true) {
  return useQuery({
    queryKey: ['locations', type, parentUuid ?? null],
    queryFn: () => gqlRequest(LocationsQuery, { type, parentUuid: parentUuid ?? undefined }),
    select: (d) => (d.locations?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])),
    staleTime: 60 * 60 * 1000,
    enabled,
  })
}

/**
 * Mutations take the legacy integer location id. The GraphQL `id` is a Relay
 * global id (base64 of "LocationGQLType:<int>"), so decode it.
 */
export function decodeId(id: string): number | null {
  if (/^\d+$/.test(id)) return Number(id)
  try {
    const decoded = atob(id)
    const n = decoded.split(':').pop()
    return n && /^\d+$/.test(n) ? Number(n) : null
  } catch {
    return null
  }
}

/**
 * Localities under a district. STP localities are loaded as type V directly under the district;
 * older records may still be type W, so both are fetched and merged.
 */
export function useLocalities(parentUuid?: string | null, enabled = true) {
  return useQuery({
    queryKey: ['locations', 'VW', parentUuid ?? null],
    queryFn: () => fetchLocalities(parentUuid),
    staleTime: 60 * 60 * 1000,
    enabled,
  })
}

/** Localities (V and W) under a district, sorted by name. */
export async function fetchLocalities(parentUuid?: string | null) {
  const [v, w] = await Promise.all((['V', 'W'] as const).map((type) => gqlRequest(LocationsQuery, { type, parentUuid: parentUuid ?? undefined })))
  return [v, w].flatMap((d) => (d.locations?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))).sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', 'pt'))
}
