import type { TypedDocumentString } from '../gql/graphql'
import { gqlRequest } from './client'

/** The server's graphene RELAY_CONNECTION_MAX_LIMIT: never ask for more than this in one `first`. */
export const MAX_PAGE = 100

type Conn<N> = { totalCount?: number | null; edges: ReadonlyArray<{ node?: N | null } | null> } | null | undefined

/**
 * Loads every node of a connection, 100 at a time. The query must take `$first` and `$offset`
 * and select `totalCount`. `limit` stops early (for "first N" lists).
 */
export async function fetchAllNodes<R, V extends { first?: number | null; offset?: number | null }, N>(
  doc: TypedDocumentString<R, V>, vars: Omit<V, 'first' | 'offset'>, pick: (r: R) => Conn<N>, limit = Infinity,
): Promise<{ nodes: N[]; total: number }> {
  const nodes: N[] = []
  let total = 0
  for (let offset = 0; ; offset += MAX_PAGE) {
    const first = Math.min(MAX_PAGE, limit - offset)
    if (first <= 0) break
    const conn = pick(await gqlRequest(doc, { ...vars, first, offset } as V))
    total = conn?.totalCount ?? 0
    const page = (conn?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
    nodes.push(...page)
    if (page.length < first || offset + first >= total) break
  }
  return { nodes, total }
}
