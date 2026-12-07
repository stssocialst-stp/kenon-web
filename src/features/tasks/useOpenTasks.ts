import { useQuery } from '@tanstack/react-query'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { TaskListQuery } from './queries'

/** Tasks waiting for a decision (status RECEIVED), for the sidebar badge and the home card. */
export function useOpenTasks(first = 5) {
  const { can } = useAuth()
  const q = useQuery({
    queryKey: ['tasks', 'open-summary', first],
    enabled: can('tasksSearch'),
    staleTime: 60 * 1000,
    queryFn: () => gqlRequest(TaskListQuery, { status: 'RECEIVED', first }),
  })
  return {
    count: q.data?.task?.totalCount ?? null,
    rows: (q.data?.task?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])),
    query: q,
  }
}
