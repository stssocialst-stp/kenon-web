import { graphql } from '../../gql'

export const TaskListQuery = graphql(`
  query TaskList($first: Int, $offset: Int, $status: TaskStatus, $source: String, $entityIds: [UUID], $search: String) {
    task(first: $first, offset: $offset, status: $status, source: $source, entityIds: $entityIds, entityString_Icontains: $search, isDeleted: false, orderBy: ["-dateCreated"]) {
      totalCount
      edges {
        node {
          id
          uuid
          source
          entityId
          entityString
          status
          businessEvent
          businessStatus
          businessData
          dateCreated
          userCreated { username }
          taskGroup { id uuid code }
        }
      }
    }
  }
`)

export const ResolveTaskMutation = graphql(`
  mutation ResolveTask($input: ResolveTaskMutationInput!) {
    resolveTask(input: $input) { clientMutationId internalId }
  }
`)

/** Same JSON the openIMIS frontends send: `{ "<user id>": "APPROVED" | "FAILED" }`. */
export const businessStatusFor = (userId: string, decision: 'APPROVED' | 'FAILED') => JSON.stringify({ [userId]: decision })

export const TaskDetailQuery = graphql(`
  query TaskDetail($id: ID!) {
    task(id: $id, first: 1) {
      edges { node { id uuid source entityId entityString status businessEvent businessStatus businessData dateCreated dateUpdated userCreated { username } taskGroup { id uuid code } } }
    }
  }
`)
